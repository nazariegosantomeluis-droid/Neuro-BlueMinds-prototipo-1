"""Pase emulado completo de la v5: todas las rutas del adulto a 1280×800, 800×1280 y 390×844, en claro y
oscuro, con axe (WCAG 2 A y AA, 2.1 y 2.2 AA), desbordes horizontales, objetivos táctiles, errores de
consola, sin conexión y un perfil lento. NO es una prueba física.

  AUTIPAL_AXE=ruta/axe.min.js python pase_v5.py CARPETA [--capturas]
"""
import asyncio, json, pathlib, sys, time
from playwright.async_api import async_playwright
sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from base import *
from emulado import AUDITAR_PAGINA

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'salida'); OUT.mkdir(parents=True, exist_ok=True)
CAPTURAS = '--capturas' in sys.argv
SOLO = [a.split('=')[1] for a in sys.argv if a.startswith('--ancho=')]  # repetir solo un ancho
CHROME = '/usr/bin/google-chrome'
VISTAS = [(1280, 800), (800, 1280), (390, 844)]
N = 'nino=demo-nino'
# nombre, ruta, JavaScript opcional para llegar a un estado que no tiene dirección propia
RUTAS = [
    ('inicio', 'inicio', None), ('nueva-sesion', 'inicio?ir=nueva-sesion', None), ('sesion-directa', f'inicio?ir=nueva-sesion&{N}', None), ('ninos', 'ninos', None),
    ('perfil-ruta', f'perfil?{N}', None), ('perfil-consentimiento', f'perfil?{N}&vista=consentimiento', None),
    ('panel', f'panel?{N}', None), ('panel-sesion', f'panel?{N}&sesion=11', None),
    *[(f'aprendizaje-{v}', f'aprendizaje?{N}&vista={v}', None) for v in ('resumen', 'mapa', 'recomendaciones', 'evolucion', 'plan', 'generalizacion', 'contexto', 'familia', 'decisiones', 'informe', 'asistente', 'habilidades')],
    ('sesiones', 'sesiones', None), ('sesion-abierta', 'sesiones?sesion=DN-11', None),
    ('certificado', 'sesiones', "(() => { const c = document.querySelector('.nb-certificado'); c.open = true; c.scrollIntoView({block: 'center'}); })()"),
    ('origen', f'aprendizaje?{N}&vista=resumen', "document.querySelector('.nb-origen').click()"),
    ('cierre-sesion', 'sesiones', "document.querySelector('[data-completar]').click()"),
    ('galeria', 'galeria', None), ('galeria-items', 'galeria?actividad=ACT-02&ver=items', None),
    ('biblioteca', 'biblioteca', None), ('prototipo-18', 'prototipo?actividad=ACT-18', None), ('prototipo-19', 'prototipo?actividad=ACT-19', None),
    ('modelos', 'modelos', None), ('modelos-nino', f'modelos?{N}', None), ('clinico', f'clinico?{N}', None),
    ('ajustes', 'ajustes', None), *[(f'ajustes-{k}', f'ajustes?seccion={k}', None) for k in ('preferencias', 'tableta', 'equipo', 'pin', 'personas', 'privacidad', 'datos', 'modo', 'experto', 'ia', 'revision')],
    # v9: las partes de la hoja, sus paneles propios y el buscador antes y después de escribir.
    ('hoja-plan', f'perfil?{N}&parte=plan', None), ('hoja-avance', f'perfil?{N}&parte=avance', None), ('hoja-ficha', f'perfil?{N}&parte=ficha', None),
    ('historia', f'perfil?{N}&vista=historia', None), ('sesion-panel', f'perfil?{N}&sesion=DN-10', None),
    ('buscador-resultados', f'perfil?{N}', "(() => { document.querySelector('[data-buscar-abrir]').click(); setTimeout(() => { const c = document.querySelector('[data-buscar]'); c.value = 'informe'; c.dispatchEvent(new Event('input', { bubbles: true })); }, 200); })()"),
    ('buscador-nada', 'inicio', "(() => { document.querySelector('[data-buscar-abrir]').click(); setTimeout(() => { const c = document.querySelector('[data-buscar]'); c.value = 'zzzz'; c.dispatchEvent(new Event('input', { bubbles: true })); }, 200); })()"),
    ('calibracion', 'calibracion', None), ('ayuda', 'ayuda', None), ('creditos', 'creditos', None), ('revision', 'revision', None), ('latencia', 'latencia', None),
    ('buscador', 'inicio', "document.querySelector('[data-buscar-abrir]').click()"),
]
CERRAR = "document.querySelectorAll('dialog[open]').forEach((d) => d.close())"
MOVIMIENTO = """() => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity || (a.effect?.getTiming().duration || 0) > 450).length"""

# v6: botones que se ven vacíos (sin texto y con su dibujo oculto). axe no los detecta si llevan aria-label.
MUDOS = """() => [...document.querySelectorAll('button, a.boton, [role=button]')].filter((b) => b.checkVisibility({ visibilityProperty: true }) && !b.innerText.trim()
  && ![...b.querySelectorAll('svg, img')].some((x) => x.getBoundingClientRect().width > 4)).map((b) => b.getAttribute('aria-label') || b.className).slice(0, 6)"""


async def contexto(b, w, h, esquema, **extra):
    c = await b.new_context(viewport={'width': w, 'height': h}, color_scheme=esquema, locale='es-MX', service_workers='block', has_touch=w < 1280, **extra)
    await c.route('https://autipal.local/**', servir)
    return c


async def axe(pg):
    return await pg.evaluate("""async () => { const r = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
      return r.violations.map((v) => ({ id: v.id, impacto: v.impact, n: v.nodes.length, donde: v.nodes.slice(0, 4).map((x) => x.target.join(' ') + ' | ' + (x.failureSummary || '').split('\\n')[1]) })); }""")


async def recorrer(b, w, h, esquema):
    c = await contexto(b, w, h, esquema); pg = await c.new_page(); errores = []; actual = {'r': 'entrada'}; escuchar(pg, errores, actual)
    out = {}
    await pg.goto(BASE + 'index.html'); await pg.wait_for_selector('input[name=nombre]', timeout=60000); await pg.wait_for_timeout(700)
    async def medir(nombre, js=None):
        await pg.evaluate(AXE)
        a = await pg.evaluate(AUDITAR_PAGINA)
        out[nombre] = {'desborde': a['ancho'] - a['vw'], 'chicos': a['chicos'] + a['muyChicos'], 'letra_chica': a['letraChica'], 'axe': await axe(pg), 'animaciones_largas': await pg.evaluate(MOVIMIENTO), 'mudos': await pg.evaluate(MUDOS)}
        if CAPTURAS: await pg.screenshot(path=str(OUT / f'{nombre}-{w}-{"oscuro" if esquema == "dark" else "claro"}.png'))
    await medir('entrada')
    await preparar(pg)
    await pg.evaluate("localStorage.setItem('nbm.recorrido', 'visto'); localStorage.setItem('nbm.cambio-v9', 'visto')")
    for nombre, ruta, js in RUTAS:
        actual['r'] = nombre
        await pg.evaluate(CERRAR); await pg.evaluate("location.hash = '#creditos'"); await pg.wait_for_timeout(120)
        await pg.evaluate(f"location.hash = '#{ruta}'")
        # Con evaluate y no con wait_for_function: la CSP de la aplicación no permite evaluar texto en la página.
        for _ in range(120):
            if await pg.evaluate("document.querySelector('h1') !== null && !document.querySelector('[aria-busy=true], [data-calculando]')"): break
            await pg.wait_for_timeout(250)
        else: errores.append(f'{nombre}: no terminó de cargar')
        await pg.wait_for_timeout(750)
        if js: await pg.evaluate(js); await pg.wait_for_timeout(650)
        await medir(nombre)
    await c.close()
    return {'vista': f'{w}x{h}', 'tema': esquema, 'rutas': out, 'errores': errores}


async def lento(b):
    """4G lento (1,6 Mb/s, 150 ms por petición) y CPU ×4: primera carga y cambio entre pantallas."""
    c = await contexto(b, 800, 1280, 'light'); pg = await c.new_page(); errores = []; escuchar(pg, errores, {'r': 'lento'})
    cdp = await c.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    ESTADO.update(latencia_ms=150, kbps=1600, bytes=0, peticiones=0); t = time.perf_counter()
    await pg.goto(BASE + 'index.html'); await pg.wait_for_selector('input[name=nombre]', timeout=120000)
    r = {'primera_carga_ms': round((time.perf_counter() - t) * 1000), 'bytes': ESTADO['bytes'], 'peticiones': ESTADO['peticiones']}
    ESTADO.update(latencia_ms=0, kbps=0); await preparar(pg); await pg.evaluate("localStorage.setItem('nbm.recorrido', 'visto'); localStorage.setItem('nbm.cambio-v9', 'visto')"); ESTADO.update(latencia_ms=150, kbps=1600)
    r['navegacion_ms'] = {}
    for ruta in ('inicio', 'ninos', 'sesiones', 'galeria', 'modelos', 'ajustes', f'panel?{N}'):
        await pg.evaluate("location.hash = '#creditos'"); await pg.wait_for_timeout(400)
        t = time.perf_counter(); await pg.evaluate(f"document.querySelector('h1')?.remove(); location.hash = '#{ruta}'")
        await pg.wait_for_selector('h1', timeout=30000); r['navegacion_ms'][ruta] = round((time.perf_counter() - t) * 1000)
    ESTADO.update(latencia_ms=0, kbps=0); r['errores'] = errores; await c.close(); return r


async def sin_conexion(p):
    """Con el servidor local real y el trabajador de servicio: instala la caché, corta la red y recarga."""
    import subprocess
    srv = subprocess.Popen(['node', str(RAIZ / 'tools/servir-local.mjs'), '--puerto', '8123'], cwd=str(RAIZ), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(40):
        await asyncio.sleep(0.5)
        if _vivo('http://localhost:8123/'): break
    try:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--no-proxy-server'])
        c = await b.new_context(viewport={'width': 1280, 'height': 800}, locale='es-MX'); pg = await c.new_page(); errores = []
        base = 'http://localhost:8123/' if _vivo('http://localhost:8123/') else None
        if not base: return {'error': 'no se pudo levantar servir-local.mjs'}
        await pg.goto(base + 'index.html'); await pg.wait_for_selector('input[name=nombre]', timeout=60000)
        esperados = len(json.loads((RAIZ / 'sw-archivos.json').read_text())['archivos'])
        en_cache = 0
        for _ in range(120):
            en_cache = await pg.evaluate("(async () => { let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n; })()")
            if en_cache >= esperados and await pg.evaluate("Boolean(navigator.serviceWorker.controller)"): break
            await pg.wait_for_timeout(1000)
        await c.set_offline(True); escuchar(pg, errores, {'r': 'sin-conexion'})
        await pg.reload(); await pg.wait_for_selector('input[name=nombre]', timeout=30000)
        await pg.fill('input[name=nombre]', 'LN'); await pg.click('button[type=submit]'); await pg.wait_for_selector('[data-pin-generado]')
        pin = (await pg.inner_text('[data-pin-generado]')).replace(' ', ''); await pg.fill('input[name=confirmar]', pin); await pg.click('button[type=submit]'); await pg.wait_for_timeout(1500)
        await pg.evaluate("document.querySelector('[data-crear-demo], [data-primeros-nino]')?.click()"); await pg.wait_for_timeout(2500)
        vistas = 0
        for ruta in ('inicio', 'ninos', 'sesiones', 'galeria', 'modelos', 'ajustes', f'panel?{N}', f'aprendizaje?{N}&vista=resumen'):
            await pg.evaluate(f"location.hash = '#{ruta}'"); await pg.wait_for_timeout(900); vistas += await pg.locator('h1').count() > 0
        await b.close()
        return {'archivos_en_cache': en_cache, 'esperados': esperados, 'pantallas_sin_red': f'{vistas} de 8', 'errores': errores}
    finally: srv.terminate()


def _vivo(u):
    import urllib.request
    try: return urllib.request.build_opener(urllib.request.ProxyHandler({})).open(u, timeout=2).status == 200
    except Exception: return False


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        vistas = []
        elegidas = [v for v in VISTAS if not SOLO or str(v[0]) in SOLO]
        for w, h in elegidas: vistas += await asyncio.gather(*[recorrer(b, w, h, e) for e in ('light', 'dark')]); print(w, 'x', h, 'listo', flush=True)
        r = {'nota': 'Emulación con Chromium. Nada de esto es una prueba física.', 'vistas': vistas}
        resumen(vistas); guardar(r)
        r['lento'] = await lento(b); await b.close(); guardar(r)
        r['sin_conexion'] = await sin_conexion(p); guardar(r)
    print('\nlento', r['lento']); print('sin conexión', r['sin_conexion'])


def guardar(r):
    (OUT / 'pase-v5.json').write_text(json.dumps(r, ensure_ascii=False, indent=1))


def resumen(vistas):
    for v in vistas:
        malos = {k: x for k, x in v['rutas'].items() if x['desborde'] > 0 or x['axe'] or x['chicos'] or x['letra_chica'] or x['animaciones_largas'] or x['mudos']}
        print(f"\n== {v['vista']} {v['tema']}: {len(v['rutas'])} pantallas, {len(v['errores'])} errores de consola, {len(malos)} con hallazgos")
        for e in v['errores'][:6]: print('  consola:', e[:200])
        for k, x in malos.items():
            print(f"  {k}: desborde {x['desborde']}, toque {x['chicos'][:3]}, letra {x['letra_chica'][:2]}, animaciones {x['animaciones_largas']}, botones vacíos {x['mudos']}")
            for a in x['axe']: print('     axe', a['id'], a['n'], a['donde'][:2])

if __name__ == '__main__':
    asyncio.run(main())
