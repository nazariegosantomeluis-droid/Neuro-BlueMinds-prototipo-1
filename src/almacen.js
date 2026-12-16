// Almacén local cifrado (H6.2; Arquitectura 9.3; RNF-06). Los registros de la tableta (ensayos,
// sesiones, padrón de niños y auditoría) se guardan en IndexedDB cifrados con AES-GCM de 256 bits
// (WebCrypto). La llave se deriva del PIN del terapeuta con PBKDF2-SHA-256 de 600,000 iteraciones
// y una sal aleatoria de 16 bytes; nunca se guarda: vive en memoria como llave no exportable
// mientras la aplicación está desbloqueada. Sin el PIN, lo que hay en IndexedDB no se puede leer.
//
// Desviación de Arquitectura 9.3 por la decisión D1 (aplicación web): el navegador no tiene acceso
// al almacén seguro de llaves del sistema operativo, así que la llave se deriva del PIN; la
// seguridad depende de que el PIN no sea trivial (8 dígitos o más) y del bloqueo de la tableta.
//
// Personas (tanda 13): cada persona que usa la tableta (terapeuta o administrador) tiene su propio PIN.
// Los registros se cifran con una sola llave de datos, aleatoria, de 256 bits; esa llave se guarda
// envuelta (cifrada con AES-GCM) una vez por persona, con la llave que se deriva de su PIN. Así cada
// quien abre la tableta con su PIN, el administrador da de alta y de baja a las personas sin volver a
// cifrar los registros, y la auditoría sabe quién hizo cada cosa. El nombre y el rol de cada persona
// se guardan sin cifrar (la pantalla del PIN los muestra para elegir): no son datos de niños. Un
// almacén de versiones anteriores (un solo PIN, versión 0.1.0) se convierte al abrirlo: su llave pasa
// a ser la llave de datos y su PIN, el del administrador; los registros no se vuelven a cifrar.
//
// Para que el resto de la aplicación siga igual, el almacén ofrece una interfaz síncrona como la de
// localStorage (getItem y setItem) sobre una copia en memoria; cada setItem se cifra y se escribe en
// IndexedDB en segundo plano, en orden (listo() espera a que terminen). Cada valor se cifra con un
// vector inicial aleatorio de 12 bytes y su clave como dato adicional autenticado, así que no se
// puede mover un valor cifrado de una clave a otra.

export const PBKDF2_ITERACIONES = 600000;
// Decisión P12 (1 dic 2026; revisión integral SEG-04): el PIN nuevo tiene 8 dígitos o más. Con 6 y
// 600,000 iteraciones, quien copie la base prueba todos los PIN en unas 38 h con un hilo; con 8, en
// unas 3,800 h. Un PIN de 6 o 7 dígitos creado antes sigue abriendo la tableta (PIN_MINIMO_ANTERIOR).
export const PIN_MINIMO = 8;
export const PIN_MINIMO_ANTERIOR = 6;
export const VERSION_ALMACEN = '0.2.0';
// «familia» (etapa 3, lote L3): ligada a UN código de niño; solo ve el espacio de ese niño (src/perfiles.js).
export const ROLES = ['administrador', 'terapeuta', 'familia'];
export const CODIGO_FAMILIA_MAXIMO = 40;
export const NOMBRE_MAXIMO = 40;
const META = '__meta__';
const INTENTOS = '__intentos__';
// Freno de intentos (H8.5; MASVS-AUTH): después de 5 PIN equivocados seguidos, cada intento más
// espera 30 s, el doble cada vez, hasta 15 min. La cuenta se guarda en IndexedDB (recargar la página
// no la reinicia) y vuelve a cero con el PIN correcto.
export const INTENTOS_LIBRES = 5;
export const ESPERA_INICIAL_MS = 30000;
export const ESPERA_MAXIMA_MS = 15 * 60000;
export const esperaTrasFallos = (fallos) => (fallos < INTENTOS_LIBRES ? 0 : Math.min(ESPERA_MAXIMA_MS, ESPERA_INICIAL_MS * 2 ** (fallos - INTENTOS_LIBRES)));
const VERIFICADOR = 'neuro-blueminds: PIN correcto';

const texto = new TextEncoder();
const deTexto = new TextDecoder();
// Por trozos: String.fromCharCode(...bytes) con cientos de miles de bytes excede el número de
// argumentos que admite el navegador, y el registro de una tableta pasa de 100 KB en pocas sesiones.
const aBase64 = (bytes) => {
  const b = new Uint8Array(bytes);
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};
const deBase64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

// Los 256 bits que PBKDF2 da para el PIN: son los mismos que usa derivarLlave (la llave de una
// tableta de la versión 0.1.0 se recupera así para convertirla en llave de datos).
async function bitsDelPin(pin, sal, iteraciones, cripto) {
  const base = await cripto.subtle.importKey('raw', texto.encode(pin), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await cripto.subtle.deriveBits({ name: 'PBKDF2', salt: sal, iterations: iteraciones, hash: 'SHA-256' }, base, 256));
}
const llaveDeDatos = (bytes, cripto) => cripto.subtle.importKey('raw', bytes, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);

// Llave AES-GCM de 256 bits derivada del PIN (no exportable).
export async function derivarLlave(pin, sal, iteraciones = PBKDF2_ITERACIONES, cripto = globalThis.crypto) {
  const base = await cripto.subtle.importKey('raw', texto.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return cripto.subtle.deriveKey({ name: 'PBKDF2', salt: sal, iterations: iteraciones, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// El sobre se guarda como bytes en IndexedDB: pasar a base64 varios MB en cada ensayo bloqueaba el
// hilo principal (revisión integral, COD-01). Los sobres en base64 de versiones anteriores se leen.
export async function cifrar(llave, clave, valor, cripto = globalThis.crypto) {
  const iv = cripto.getRandomValues(new Uint8Array(12));
  const datos = await cripto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: texto.encode(clave) }, llave, texto.encode(valor));
  return { iv, datos: new Uint8Array(datos) };
}

const aBytes = (x) => (typeof x === 'string' ? deBase64(x) : x);

export async function descifrar(llave, clave, sobre, cripto = globalThis.crypto) {
  const claro = await cripto.subtle.decrypt({ name: 'AES-GCM', iv: aBytes(sobre.iv), additionalData: texto.encode(clave) }, llave, aBytes(sobre.datos));
  return deTexto.decode(claro);
}

// PIN generados por la tableta (tanda 14, decisión de Luis del 7 de diciembre): nadie elige su PIN.
// 8 dígitos con el generador criptográfico; cada byte de 250 a 255 se descarta para que los 10
// dígitos salgan con la misma probabilidad. Se descartan los triviales (todos iguales o en secuencia).
export function esPinTrivial(pin) {
  const d = [...String(pin)].map(Number);
  const paso = (k) => d.every((x, i) => i === 0 || x === (d[i - 1] + k + 10) % 10);
  return paso(0) || paso(1) || paso(-1);
}
export function generarPin({ longitud = PIN_MINIMO, cripto = globalThis.crypto } = {}) {
  for (;;) {
    let pin = '';
    const b = new Uint8Array(1);
    while (pin.length < longitud) {
      cripto.getRandomValues(b);
      if (b[0] < 250) pin += String(b[0] % 10);
    }
    if (!esPinTrivial(pin)) return pin;
  }
}

export const pinValido = (pin, { minimo = PIN_MINIMO } = {}) => /^\d+$/.test(String(pin ?? '')) && String(pin).length >= minimo;

// IndexedDB con una sola tabla de pares clave → valor (lo cifrado y la sal).
export function abrirIDB(nombre = 'neuro-blueminds', tabla = 'datos', idb = globalThis.indexedDB) {
  const abrir = new Promise((resolve, reject) => {
    const req = idb.open(nombre, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(tabla);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  const op = (modo, fn) =>
    abrir.then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(tabla, modo);
          const req = fn(tx.objectStore(tabla));
          tx.oncomplete = () => resolve(req?.result);
          tx.onerror = () => reject(tx.error);
        }),
    );
  return {
    get: (k) => op('readonly', (t) => t.get(k)),
    put: (k, v) => op('readwrite', (t) => t.put(v, k)),
    del: (k) => op('readwrite', (t) => t.delete(k)),
    claves: () => op('readonly', (t) => t.getAllKeys()),
  };
}

// Tabla en memoria con la misma interfaz (pruebas y navegadores sin IndexedDB).
export function memoriaIDB() {
  const m = new Map();
  return { mapa: m, get: async (k) => structuredClone(m.get(k)), put: async (k, v) => void m.set(k, structuredClone(v)), del: async (k) => void m.delete(k), claves: async () => [...m.keys()] };
}

const nuevoId = (cripto) => [...cripto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('');
const publica = (p) => ({ id: p.id, nombre: p.nombre, rol: p.rol, ...(p.rol === 'familia' ? { codigo: p.codigo ?? null } : {}) });
export const nombreValido = (n) => typeof n === 'string' && n.trim().length > 0 && n.trim().length <= NOMBRE_MAXIMO;

// Envoltura de la llave de datos para una persona: su PIN, una sal propia y la llave cifrada con el
// id de la persona como dato autenticado.
async function envolver({ id, nombre, rol, pin, bytes, iteraciones, cripto, creada, codigo = null }) {
  const sal = cripto.getRandomValues(new Uint8Array(16));
  const kek = await derivarLlave(pin, sal, iteraciones, cripto);
  return { id, nombre: nombre.trim(), rol, ...(rol === 'familia' ? { codigo } : {}), sal: aBase64(sal), iteraciones, llave: await cifrar(kek, `persona:${id}`, aBase64(bytes), cripto), creada };
}
async function desenvolver(persona, pin, cripto) {
  const kek = await derivarLlave(String(pin ?? ''), deBase64(persona.sal), persona.iteraciones, cripto);
  return deBase64(await descifrar(kek, `persona:${persona.id}`, persona.llave, cripto));
}

// db: abrirIDB() o memoriaIDB(). claves: las que guarda el almacén (los registros).
export function crearAlmacen({ db, claves, cripto = globalThis.crypto, ahora = () => Date.now() }) {
  let llave = null;
  let persona = null; // la que abrió la tableta: { id, nombre, rol }
  const memoria = new Map();
  let cola = Promise.resolve();
  let error = null;

  // Al desbloquear se recupera TODO lo guardado, no solo la lista inicial de claves. Hallazgo del lote
  // L8: lo que se agregó después (plan de aprendizaje, decisiones, ACT-20, IA, variantes, prototipos)
  // se guardaba cifrado pero no volvía tras recargar. Las claves internas (__meta__, __intentos__) no
  // son datos. Una clave que no descifra hace fallar el desbloqueo, igual que antes (integridad).
  async function cargar() {
    memoria.clear();
    const guardadas = (await db.claves?.()) ?? [];
    const todas = [...new Set([...claves, ...guardadas])].filter((k) => typeof k === 'string' && k !== META && k !== INTENTOS);
    for (const k of todas) {
      const sobre = await db.get(k);
      if (sobre) memoria.set(k, await descifrar(llave, k, sobre, cripto));
    }
  }

  // Las escrituras de una misma clave que todavía esperan en la cola se juntan: solo se cifra la
  // última (revisión integral, COD-01).
  const pendientes = new Map();
  function escribir(k, v) {
    const yaEnCola = pendientes.has(k);
    pendientes.set(k, { v, l: llave });
    if (yaEnCola) return;
    cola = cola
      .then(async () => {
        const { v: valor, l } = pendientes.get(k);
        pendientes.delete(k);
        await db.put(k, await cifrar(l, k, valor, cripto));
      })
      .catch((e) => {
        error = e;
      });
  }

  return {
    get desbloqueado() {
      return Boolean(llave);
    },
    get error() {
      return error;
    },
    configurado: async () => Boolean(await db.get(META)),
    // Primer uso: crea el PIN y, si hay registros sin cifrar (versiones anteriores, en localStorage),
    // los pasa al almacén cifrado y los borra de donde estaban.
    // Las personas registradas (sin PIN ni llaves); [] en un almacén de un solo PIN (versión 0.1.0).
    async personas() {
      return ((await db.get(META))?.personas ?? []).map(publica);
    },
    get persona() {
      return persona;
    },
    async crearPin(pin, { previo = null, iteraciones = PBKDF2_ITERACIONES, nombre = 'Administrador' } = {}) {
      if (!pinValido(pin)) throw new Error(`El PIN debe tener al menos ${PIN_MINIMO} dígitos.`);
      if (!nombreValido(nombre)) throw new Error(`Escribe un nombre de 1 a ${NOMBRE_MAXIMO} caracteres.`);
      if (await db.get(META)) throw new Error('El PIN ya existe en este dispositivo.');
      const bytes = cripto.getRandomValues(new Uint8Array(32));
      llave = await llaveDeDatos(bytes, cripto);
      const p = await envolver({ id: nuevoId(cripto), nombre, rol: 'administrador', pin, bytes, iteraciones, cripto, creada: new Date(ahora()).toISOString() });
      await db.put(META, { version: VERSION_ALMACEN, verificador: await cifrar(llave, META, VERIFICADOR, cripto), personas: [p] });
      persona = publica(p);
      memoria.clear();
      for (const k of claves) {
        const v = previo?.getItem(k);
        if (v !== null && v !== undefined) {
          memoria.set(k, v);
          escribir(k, v);
        }
      }
      await cola;
      for (const k of claves) previo?.removeItem(k);
      return true;
    },
    // Milisegundos que faltan para poder intentar otra vez (0 si se puede).
    async espera() {
      const i = (await db.get(INTENTOS)) ?? { fallos: 0, hasta: 0 };
      return Math.max(0, i.hasta - ahora());
    },
    // Devuelve true si el PIN es el correcto (y descifra los registros a memoria). Mientras dure la
    // espera por intentos fallidos, no prueba el PIN y devuelve false.
    // personaId: quién escribe el PIN; sin ella se prueba con cada persona (y con el PIN único de la
    // versión 0.1.0, que al abrirse se convierte: su llave pasa a ser la de datos y su PIN, el del
    // administrador).
    async desbloquear(pin, { personaId = null } = {}) {
      const meta = await db.get(META);
      if (!meta) return false;
      const intentos = (await db.get(INTENTOS)) ?? { fallos: 0, hasta: 0 };
      if (intentos.hasta > ahora()) return false;
      let correcto = false;
      try {
        if (meta.personas) {
          for (const p of meta.personas.filter((x) => !personaId || x.id === personaId)) {
            let l;
            try {
              l = await llaveDeDatos(await desenvolver(p, pin, cripto), cripto);
            } catch {
              continue;
            }
            if ((await descifrar(l, META, meta.verificador, cripto)) === VERIFICADOR) {
              llave = l;
              persona = publica(p);
              correcto = true;
              break;
            }
          }
        } else {
          const bytes = await bitsDelPin(String(pin ?? ''), deBase64(meta.sal), meta.iteraciones, cripto);
          const l = await llaveDeDatos(bytes, cripto);
          if ((await descifrar(l, META, meta.verificador, cripto)) === VERIFICADOR) {
            llave = l;
            correcto = true;
            const p = await envolver({ id: nuevoId(cripto), nombre: 'Administrador', rol: 'administrador', pin: String(pin), bytes, iteraciones: meta.iteraciones, cripto, creada: new Date(ahora()).toISOString() });
            await db.put(META, { version: VERSION_ALMACEN, verificador: meta.verificador, personas: [p], convertido_de: meta.version ?? '0.1.0' });
            persona = publica(p);
          }
        }
      } catch {
        correcto = false;
      }
      if (!correcto) {
        const fallos = intentos.fallos + 1;
        await db.put(INTENTOS, { fallos, hasta: ahora() + esperaTrasFallos(fallos) });
        return false;
      }
      await db.put(INTENTOS, { fallos: 0, hasta: 0 });
      await cargar();
      return true;
    },
    // Alta de una persona. Solo el administrador que abrió la tableta, que confirma su propio PIN
    // (con él se recupera la llave de datos para envolverla con el PIN nuevo).
    async agregarPersona({ nombre, rol = 'terapeuta', pin, codigo = null }, { pinAdministrador, iteraciones = PBKDF2_ITERACIONES } = {}) {
      const meta = await this._metaDeAdministrador();
      if (!nombreValido(nombre)) throw new Error(`Escribe un nombre de 1 a ${NOMBRE_MAXIMO} caracteres.`);
      if (!ROLES.includes(rol)) throw new Error('Elige el rol: administrador, terapeuta o familia.');
      const cod = typeof codigo === 'string' ? codigo.trim() : '';
      if (rol === 'familia' && (!cod || cod.length > CODIGO_FAMILIA_MAXIMO)) throw new Error('Elige el niño de esta familia: un PIN de familia abre solo el espacio de un niño.');
      if (!pinValido(pin)) throw new Error(`El PIN debe tener al menos ${PIN_MINIMO} dígitos.`);
      if (meta.personas.some((p) => p.nombre.toLowerCase() === nombre.trim().toLowerCase())) throw new Error('Ya hay una persona con ese nombre.');
      const bytes = await this._bytesConPin(meta, pinAdministrador);
      const p = await envolver({ id: nuevoId(cripto), nombre, rol, pin, bytes, iteraciones, cripto, creada: new Date(ahora()).toISOString(), codigo: rol === 'familia' ? cod : null });
      await db.put(META, { ...meta, personas: [...meta.personas, p] });
      return publica(p);
    },
    // Baja de una persona (no la propia; siempre queda al menos un administrador).
    async quitarPersona(id, { pinAdministrador } = {}) {
      const meta = await this._metaDeAdministrador();
      if (id === persona.id) throw new Error('No puedes darte de baja a ti misma: pídeselo a otro administrador.');
      const quedan = meta.personas.filter((p) => p.id !== id);
      if (quedan.length === meta.personas.length) throw new Error('Esa persona no está registrada.');
      if (!quedan.some((p) => p.rol === 'administrador')) throw new Error('Debe quedar al menos un administrador.');
      await this._bytesConPin(meta, pinAdministrador);
      await db.put(META, { ...meta, personas: quedan });
      return true;
    },
    // PIN nuevo para otra persona (lo genera la tableta; el administrador confirma con el suyo). Sirve
    // cuando alguien olvida su PIN: no hay forma de recuperarlo, pero sí de darle uno nuevo.
    async restablecerPin(id, { pinAdministrador, pin, iteraciones = PBKDF2_ITERACIONES } = {}) {
      const meta = await this._metaDeAdministrador();
      if (!pinValido(pin)) throw new Error(`El PIN nuevo debe tener al menos ${PIN_MINIMO} dígitos.`);
      const otra = meta.personas.find((p) => p.id === id);
      if (!otra) throw new Error('Esa persona no está registrada.');
      const bytes = await this._bytesConPin(meta, pinAdministrador);
      const nueva = await envolver({ ...otra, pin, bytes, iteraciones, cripto });
      await db.put(META, { ...meta, personas: meta.personas.map((p) => (p.id === id ? nueva : p)) });
      return true;
    },
    // Cambio del PIN de quien abrió la tableta.
    async cambiarPin(pinActual, pinNuevo, { iteraciones = PBKDF2_ITERACIONES } = {}) {
      if (!llave || !persona) throw new Error('Abre la tableta con tu PIN.');
      if (!pinValido(pinNuevo)) throw new Error(`El PIN nuevo debe tener al menos ${PIN_MINIMO} dígitos.`);
      const meta = await db.get(META);
      const yo = meta.personas.find((p) => p.id === persona.id);
      const bytes = await this._bytesConPin(meta, pinActual);
      const nueva = await envolver({ ...yo, pin: pinNuevo, bytes, iteraciones, cripto });
      await db.put(META, { ...meta, personas: meta.personas.map((p) => (p.id === yo.id ? nueva : p)) });
      return true;
    },
    async _metaDeAdministrador() {
      if (!llave || !persona) throw new Error('Abre la tableta con tu PIN.');
      if (persona.rol !== 'administrador') throw new Error('Solo un administrador puede dar de alta o de baja a las personas.');
      return db.get(META);
    },
    // Llave de datos (bytes) con el PIN de quien abrió la tableta; error si no es su PIN.
    async _bytesConPin(meta, pin) {
      const yo = meta.personas.find((p) => p.id === persona.id);
      try {
        return await desenvolver(yo, pin, cripto);
      } catch {
        throw new Error('Tu PIN no es correcto.');
      }
    },
    // Olvida la llave y la copia en memoria (lo pendiente de escribir termina antes).
    async bloquear() {
      await cola;
      llave = null;
      persona = null;
      memoria.clear();
    },
    listo: () => cola,
    // Interfaz de localStorage para createLog. Bloqueado, no hay datos y no se escribe nada.
    storage: {
      getItem: (k) => (llave ? (memoria.get(k) ?? null) : null),
      setItem(k, v) {
        if (!llave) throw new Error('El almacén está bloqueado: escribe el PIN.');
        memoria.set(k, String(v));
        escribir(k, String(v));
      },
      removeItem(k) {
        memoria.delete(k);
        cola = cola.then(() => db.del(k));
      },
    },
  };
}
