# Preparación de Cloudflare (sin publicar)

Fecha: 2026-12-14. Rama: `revision-especialistas`.

**No se desplegó nada.** No se crearon recursos en ninguna cuenta, no se pidieron ni guardaron contraseñas y no hay claves en el repositorio. Esta guía deja todo listo para cuando se autorice el despliegue.

## 1. Arquitectura propuesta

```
Especialista ──► Cloudflare Access (identidad: correo autorizado + código de un solo uso)
                    │  token firmado (Cf-Access-Jwt-Assertion)
                    ▼
        Proyecto de Pages «autipal-revision»
        ├─ functions/_middleware.js  → verifica el token en CADA petición (falla cerrado)
        ├─ archivos estáticos (dist-revision/: la aplicación + escenarios ficticios)
        └─ functions/api/redactor.js → asistente en el mismo origen, modo SIMULADO
```

Las decisiones de esta arquitectura:

- **Cloudflare Pages** sirve la aplicación estática, que no necesita compilación. **Pages Functions** sirve el intermediario de IA en el mismo origen (`/api/redactor`). La política de seguridad del contenido (`connect-src 'self'`) no cambia, y una sola aplicación de Access protege la página y la API.
- **Doble barrera:**
  1. Cloudflare Access pide la identidad antes de llegar al sitio.
  2. El middleware comprueba el token: firma RS256 con las llaves del equipo, emisor, audiencia, caducidad y validez. **Desde la fase 3**, además, el correo del token debe estar en `ACCESS_CORREOS`, la lista del propio sitio.

  Si la política de Access se abriera por error a «Everyone» o a un dominio entero, solo entrarían los correos de la lista. Sin `ACCESS_EQUIPO`, `ACCESS_AUD` o `ACCESS_CORREOS`, todo responde 503. La lista son datos personales: va como **secreto**, nunca en el repositorio (una prueba lo comprueba). `robots.txt` y `noindex` son capas extra, no la barrera.
- **El Worker aparte** (`docs/servidor/redactor/worker.mjs`) sigue disponible para la aplicación publicada en GitHub Pages. Ahora también funciona en modo simulado por omisión y, si se le configuran `ACCESS_EQUIPO` y `ACCESS_AUD`, exige el token de Access.

## 2. Compatibilidad verificada

Verificado con Wrangler 4.173.1, instalado solo en la carpeta temporal de la sesión, sin cuenta y sin desplegar:

| Comprobación | Resultado |
| --- | --- |
| `wrangler pages functions build` en `docs/servidor/revision/` | «Compiled Worker successfully»: paquete de 51 KB con el middleware, la API y el núcleo |
| `wrangler deploy --dry-run` del Worker | 34.6 KB (11.1 KB comprimido). Variables: `REDACTOR_ORIGEN` y `REDACTOR_MODO="simulado"` |
| APIs que usa el código | Solo `Request`, `Response`, `fetch`, `crypto.subtle`, `AbortController`, `TextEncoder`/`TextDecoder` y `atob`: estándar en Workers. El servidor Node es el único que usa `node:fs`, y está en `servidor.mjs`, fuera del paquete |
| Tamaño del entorno | `dist-revision/` ocupa unos 20 MB: 482 archivos de la aplicación más 7 escenarios. Por debajo de los límites conocidos de Pages (20 000 archivos y 25 MiB por archivo; no los verifiqué hoy: confírmalos en la documentación antes de desplegar) |

Wrangler anuncia una herramienta nueva (`cf`). **No se instaló.** Si se quiere usar, hace falta tu autorización.

## 3. Variables y secretos por entorno

`docs/servidor/revision/wrangler.toml` ya trae los valores no secretos:

| | Producción (`autipal-revision.pages.dev`) | Vista previa (URL por despliegue) | Local (`wrangler pages dev`) |
| --- | --- | --- | --- |
| `REDACTOR_MODO` | `simulado` | `apagado` | `simulado` |
| `REDACTOR_ORIGEN` | `https://autipal-revision.pages.dev` | igual | `http://localhost:8788` |
| `ACCESS_EQUIPO`, `ACCESS_AUD` | **los pone el propietario** (no son secretos) | los de la aplicación de vistas previas | no: `REVISION_ACCESO_LOCAL=1`, que solo vale en localhost |
| Secretos | ninguno en esta fase | ninguno | `.dev.vars` (fuera de Git; ejemplo en `.dev.vars.ejemplo`) |

La IA real no se configura en esta fase. Si se autoriza más adelante, hay que seguir `docs/ai/server-controls.md`:

1. Los secretos se guardan con `npx wrangler pages secret put … --project-name autipal-revision`.
2. El libro de gasto es el Durable Object `PresupuestoIA`, que define y exporta el Worker `autipal-redactor`. Pages no puede definir clases propias, así que se enlaza con `script_name`.
3. Los bloques comentados se activan en los dos `wrangler.toml`.

Las tareas con datos de un niño no salen hasta que se ponga `REDACTOR_DATOS_NINO_EXTERNO`, después de la revisión legal.

## 4. Lo que tiene que configurar el propietario de la cuenta

Los pasos 1 a 3 son en el panel de Cloudflare. No hace falta compartir ninguna contraseña.

1. **Activar Zero Trust** (Cloudflare One) y elegir el **nombre del equipo**, que luego será `ACCESS_EQUIPO`. Según la página de precios, el plan Free cuesta 0 USD y admite hasta 50 usuarios.
   - No pude confirmar si el alta pide un método de pago.
   - **Si lo pide, decide tú antes de introducirlo.** Esta guía no lo requiere.
2. **Método de acceso:** «One-time PIN». El especialista recibe un código en su correo y no necesita cuenta.
3. **Aplicación de Access para el dominio**, siguiendo los pasos de la documentación de Pages:
   1. Workers & Pages → `autipal-revision` → Settings → **Enable access policy**. Eso protege las vistas previas.
   2. En Access → Applications, edita la aplicación creada y, en **Public hostname**, quita el comodín (`*`) para que cubra `autipal-revision.pages.dev`. Guarda.
   3. Vuelve a **Enable access policy** para proteger otra vez las vistas previas. Deben quedar **dos** aplicaciones: el dominio y las vistas previas.
   4. **Política:** Allow, con «Emails» igual a los correos de Cervantes-Saldaña, González Ureña y los tuyos. Nada de «Everyone» ni de dominios enteros.
   5. Copia la etiqueta **AUD** de cada aplicación (Additional settings). Esa es `ACCESS_AUD`.
4. Escribe `ACCESS_EQUIPO` y `ACCESS_AUD` en `wrangler.toml`, en sus entornos, o en el panel (Settings → Variables).
5. Guarda la lista de correos como **secreto**: `npx wrangler pages secret put ACCESS_CORREOS --project-name autipal-revision`. Son los mismos correos de la política, separados por comas. Para quitar a alguien, actualiza el secreto y la política.

## 5. Conectar el repositorio

Se recomienda la **carga directa con Wrangler** y no la integración con Git, por tres razones:

- `dist-revision/` se genera con herramientas del repositorio y no se sube a Git.
- La integración con Git publicaría cada rama como vista previa.
- La carpeta de funciones no está en la raíz.

Si más adelante se prefiere la integración con Git, la configuración es:

- Comando de compilación: `node tools/escenarios-revision.mjs && node tools/construir-revision.mjs`.
- Salida: `dist-revision`.
- Funciones: copiar `docs/servidor/revision/functions` a la raíz durante la compilación. Esa adaptación todavía no está hecha.

## 6. Despliegue, cuando se autorice

```bash
node tools/escenarios-revision.mjs        # solo si cambió el simulador o el motor
node tools/construir-revision.mjs         # crea dist-revision/
cd docs/servidor/revision
npx wrangler login                        # abre el navegador; no se escribe la contraseña aquí
npx wrangler pages project create autipal-revision --production-branch revision-especialistas
npx wrangler pages deploy                 # usa pages_build_output_dir de wrangler.toml
```

Qué crea cada comando y si tiene coste:

| Comando | Recurso | Coste |
| --- | --- | --- |
| `pages project create` | Un proyecto de Pages | Plan Free: 0 USD (500 compilaciones al mes; las cargas directas no compilan) |
| `pages deploy` | Un despliegue y la URL `*.pages.dev` | 0 USD. Las funciones usan la cuota gratuita de Workers (100 000 peticiones al día) |
| Aplicaciones de Access (panel) | 2 aplicaciones de Zero Trust | Plan Free: 0 USD hasta 50 usuarios |
| Durable Object `PresupuestoIA` (**no en esta fase**) | Una clase SQLite en el Worker `autipal-redactor` | Plan Free (Durable Objects con SQLite disponibles en el plan gratuito desde abril de 2025); no se crea hasta que se autorice la IA real |

Las cuotas gratuitas de la tabla son las conocidas del plan Free y no las verifiqué hoy; confírmalas en la página de precios de Cloudflare antes de desplegar. Ninguno de estos recursos activa facturación automática. **No se crean recursos de pago.**

**Comprobación después de desplegar**, antes de enviar el enlace a nadie:

1. Abrir la URL en una ventana privada. Debe pedir el correo, nunca mostrar la aplicación.
2. `curl -I https://autipal-revision.pages.dev/` debe dar 302 hacia Access, o 403.
3. Con un correo no autorizado, el acceso debe negarse.

## 7. Recuperación

- **Volver a una versión anterior:** panel → `autipal-revision` → Deployments → «Rollback».
- **Cerrar el entorno de inmediato:** borrar la variable `ACCESS_AUD`. El middleware responde 503 en todo. También se puede borrar el proyecto.
- **Apagar el asistente:** `REDACTOR_MODO=apagado` y desplegar otra vez.

## 8. Riesgos

- **Política de Access demasiado amplia (mitigado en la fase 3).** La lista `ACCESS_CORREOS` del propio sitio filtra aunque la política se abra. Queda el riesgo de que alguien añada un correo de más a los dos sitios: hay que revisarlos al terminar la revisión.
- **Sin aplicación de Access, el sitio queda cerrado (503), no abierto.** Lo garantiza el middleware y lo comprueban las pruebas.
- **Las vistas previas tienen otra URL.** El asistente está apagado en ellas (`REDACTOR_MODO=apagado`) y necesitan su propia aplicación de Access.
- **Los datos de los especialistas se quedan en su navegador.** Aunque son ficticios, la aplicación los guarda cifrados en ese navegador. Borrarlos es responsabilidad de cada especialista: Ajustes, o los datos del sitio en el navegador.

## 9. Despliegue desde GitHub, por versiones (15 de diciembre de 2026)

Así nadie tiene que instalar Wrangler ni pegar claves en un chat. El flujo `.github/workflows/desplegar-revision.yml` hace esto:

- **Cuándo despliega:** solo cuando se crea una etiqueta `revision-vN` (por ejemplo, `revision-v1`) sobre un commit de `revision-especialistas`, y solo si la variable del repositorio `DESPLEGAR_REVISION` vale `si`.
- **Antes de publicar:** corre toda la suite y la revisión del banco; si algo falla, no publica.
- **La primera vez:** crea el proyecto `autipal-revision` (plan Free, 0 USD) y después publica.

Lo pone Luis, en GitHub y en Cloudflare, nunca en el repositorio:

| Dónde | Qué | Notas |
| --- | --- | --- |
| Cloudflare → My Profile → API Tokens → Create custom token | Token con un solo permiso: **Account → Cloudflare Pages → Edit**, limitado a su cuenta | Se copia una sola vez |
| Cloudflare → Workers & Pages (barra lateral) | **Account ID** | |
| GitHub → Settings → Secrets and variables → Actions → *Secrets* | `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` | Cifrados por GitHub; no aparecen en los registros |
| GitHub → Settings → Environments → `revision-especialistas` | (Opcional) «Required reviewers»: Luis | Cada despliegue espera su aprobación |
| GitHub → Settings → Secrets and variables → Actions → *Variables* | `DESPLEGAR_REVISION` = `si` | Para apagar los despliegues, bórrala |

**Orden recomendado:**
1. Zero Trust: nombre del equipo y método «One-time PIN» (sección 4, pasos 1 y 2).
2. Token, Account ID, secretos y variable (tabla de arriba).
3. Primera etiqueta: `revision-v1`. El sitio queda creado pero responde **503** en todo, porque todavía no tiene `ACCESS_EQUIPO`, `ACCESS_AUD` ni `ACCESS_CORREOS`. Es lo esperado: falla cerrado.
4. Aplicaciones de Access y política por correo (sección 4, paso 3). El nombre del equipo y la etiqueta AUD **no son secretos**: van en `wrangler.toml`, porque cuando existe ese archivo es la fuente de las variables del proyecto. La lista de correos **sí es secreta**: Pages → `autipal-revision` → Settings → Variables and Secrets → *Add* → tipo **Secret**, o `npx wrangler pages secret put ACCESS_CORREOS --project-name autipal-revision`.
5. Segunda etiqueta: `revision-v2`. Se comprueba lo de la sección 6: ventana privada, `curl -I` y un correo no autorizado.
6. Se envía el enlace a los especialistas junto con `docs/validation/specialist-review-package.md`.

**Para apagar todo de inmediato:**
- Borrar la variable `DESPLEGAR_REVISION`, para que no haya más despliegues.
- Quitar `ACCESS_AUD` de `wrangler.toml` y crear una etiqueta nueva; o, más rápido, borrar el proyecto en el panel. El sitio responde 503.
