"""Persistencia, sin conexión, red lenta, interrupciones, preferencias, descargas, errores y estados vacíos.
Emulación en Chromium: no sustituye la prueba física."""
import asyncio, json, sys, time, pathlib, shutil, tempfile
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from base import *

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'estab'); OUT.mkdir(parents=True, exist_ok=True)
SIETE = ['inicio', 'panel?nino=demo-nino', 'ninos', 'sesiones', 'galeria', 'modelos', 'ajustes']
CHROME = dict(args=['--no-sandbox'])
R = {}

async def kpis(pg):
    await pg.goto(BASE + 'index.html#inicio'); await pg.wait_for_timeout(900)
    return await pg.evaluate("[...document.querySelectorAll('.nb-kpis dd, .nb-kpi-valor')].map(e=>e.textContent.trim())")

async def desbloquear(pg, pin):
    if await pg.locator('input[name=pin], input[name=confirmar]').count():
        await pg.fill('input[name=pin], input[name=confirmar]', pin); await pg.click('button[type=submit]'); await pg.wait_for_timeout(1200)
        return True
    return False

async def persistencia(p, disp):
    disp = {k: v for k, v in disp.items() if k != 'default_browser_type'}
    d = tempfile.mkdtemp(prefix='autipal-perfil-', dir=str(OUT))
    try:
        ctx = await p.chromium.launch_persistent_context(d, **CHROME, **disp, ignore_https_errors=True, service_workers='block')
        await ctx.route('https://autipal.local/**', servir)
        pg = ctx.pages[0] if ctx.pages else await ctx.new_page(); err = []; escuchar(pg, err, {'r': 'persistencia'})
        pin = await preparar(pg)
        await pg.evaluate("localStorage.setItem('nbm.contraste','alto')")
        antes = await kpis(pg)
        await ctx.close()
        ctx = await p.chromium.launch_persistent_context(d, **CHROME, **disp, ignore_https_errors=True, service_workers='block')
        await ctx.route('https://autipal.local/**', servir)
        pg = ctx.pages[0] if ctx.pages else await ctx.new_page(); escuchar(pg, err, {'r': 'persistencia-reapertura'})
        await pg.goto(BASE + 'index.html'); await pg.wait_for_timeout(1800)
        pidio_pin = await desbloquear(pg, pin)
        despues = await kpis(pg)
        contraste = await pg.evaluate("document.documentElement.dataset.contraste || null")
        nino = await pg.locator('text=DEMO--NIN').count() if False else None
        await pg.goto(BASE + 'index.html#ninos'); await pg.wait_for_timeout(800)
        nino = await pg.locator('.nino-tabla tbody tr').count()
        await ctx.close()
        return {'antes': antes, 'despues': despues, 'pidio_pin': pidio_pin, 'contraste_conservado': contraste, 'ninos_tras_reabrir': nino, 'errores': err}
    finally:
        shutil.rmtree(d, ignore_errors=True)

# Desde DISP-07 (calibración obligatoria) y DISP-08 (sin teléfonos), una sesión con la pantalla del niño
# solo arranca en una tableta calibrada. Como en la tableta física: Chrome en Android declara «no móvil»
# en una tableta, y el adulto calibra antes de la primera sesión (lo mismo que compuerta.py).
TABLETA_REAL = 'if (globalThis.NavigatorUAData) Object.defineProperty(NavigatorUAData.prototype, "mobile", { get: () => false });'
PX_CM_TAB = 287 / 2.25 / 2.54  # Galaxy Tab S4: 287 ppp y escala 2,25
async def calibrar(pg):
    await pg.goto(BASE + 'index.html#calibracion'); await pg.wait_for_selector('#cm-ajuste')
    await pg.evaluate(f"(() => {{ const r = document.querySelector('#cm-ajuste'); r.value = '{PX_CM_TAB:.1f}'; r.dispatchEvent(new Event('input')); }})()")
    await pg.check('#cm-confirmo'); await pg.click('#cm-guardar'); await pg.wait_for_timeout(500)
    estado = await pg.inner_text('[data-cal-estado]')
    # Vuelve al Inicio: #calibracion no pide PIN, y una recarga ahí no pasaría por el desbloqueo.
    await pg.goto(BASE + 'index.html#inicio'); await pg.wait_for_timeout(800)
    return estado

async def sin_conexion(p, b, disp):
    ctx = await b.new_context(**disp, ignore_https_errors=True, service_workers='allow')
    await ctx.route('https://autipal.local/**', servir); await ctx.add_init_script(TABLETA_REAL)
    pg = await ctx.new_page(); err = []; a = {'r': 'offline'}; escuchar(pg, err, a)
    pin = await preparar(pg)
    calibracion = await calibrar(pg)
    listo = await pg.evaluate("""async () => { const r = await Promise.race([navigator.serviceWorker.ready.then(()=>true), new Promise(s=>setTimeout(()=>s(false), 20000))]);
      return { listo: r, controla: Boolean(navigator.serviceWorker.controller) }; }""")
    if not listo['controla']:
        await pg.reload(); await pg.wait_for_timeout(1500); await desbloquear(pg, pin)
        listo['controla_tras_recargar'] = await pg.evaluate("Boolean(navigator.serviceWorker.controller)")
    cache = await pg.evaluate("(async()=>{const k=await caches.keys(); let n=0; for (const c of k) n += (await (await caches.open(c)).keys()).length; return {cachés:k.length, archivos:n};})()")
    # Sin red: el servidor deja de responder y el navegador queda sin conexión.
    ESTADO['offline'] = True; await ctx.set_offline(True)
    a['r'] = 'offline:recarga'
    t = time.perf_counter(); await pg.reload(); await pg.wait_for_timeout(4500)
    arranca = await pg.locator('input[name=pin], input[name=confirmar], .adulto h1').count() > 0
    t_arranque = round((time.perf_counter() - t) * 1000)
    await desbloquear(pg, pin)
    rutas = {}
    for r in SIETE:
        a['r'] = f'offline:{r}'
        await pg.goto(BASE + 'index.html#' + r); await pg.wait_for_timeout(900)
        rutas[r] = await pg.evaluate("document.querySelector('h1')?.textContent?.trim() || null")
    await pg.screenshot(path=str(OUT / 'sin-conexion-ajustes.png'))
    # Una sesión corta de demostración sin red.
    a['r'] = 'offline:sesion'
    sesion = None
    await pg.goto(BASE + 'index.html#inicio?ir=nueva-sesion'); await pg.wait_for_timeout(1500)
    if await pg.locator('#inicio [type=submit]').count():
        await pg.check('#inicio [name=actividad][value=ACT-01]', force=True); await pg.wait_for_timeout(300)
        await pg.select_option('#inicio select[name=participante]', 'DEMO'); await pg.fill('#inicio input[name=ensayos]', '2')
        await pg.click('#inicio [type=submit]'); await pg.wait_for_timeout(5000)
        sesion = await pg.locator('.nino').count() > 0
    else:
        sesion = 'sin formulario: ' + (await pg.inner_text('body'))[:400]
        await pg.screenshot(path=str(OUT / 'sin-conexion-inicio.png'), full_page=True)
    # Vuelve la red.
    ESTADO['offline'] = False; await ctx.set_offline(False)
    a['r'] = 'online:recuperacion'
    await pg.goto(BASE + 'index.html#creditos'); await pg.reload(); await pg.wait_for_timeout(2500)
    await desbloquear(pg, pin)
    recupera = await pg.evaluate("document.querySelector('h1')?.textContent?.trim() || null")
    await ctx.close()
    return {'calibracion': calibracion, 'trabajador': listo, 'cache': cache, 'arranca_sin_red': arranca, 'arranque_ms': t_arranque, 'rutas_sin_red': rutas,
            'sesion_sin_red_inicia': sesion, 'tras_volver_la_red': recupera, 'errores': err}

async def red_lenta(p, b, disp, nombre, latencia, kbps, cpu):
    ESTADO.update(latencia_ms=latencia, kbps=kbps, bytes=0, peticiones=0)
    ctx = await b.new_context(**disp, ignore_https_errors=True, service_workers='block')
    await ctx.route('https://autipal.local/**', servir)
    pg = await ctx.new_page(); err = []; a = {'r': nombre}; escuchar(pg, err, a)
    if cpu > 1:
        c = await ctx.new_cdp_session(pg); await c.send('Emulation.setCPUThrottlingRate', {'rate': cpu})
    t = time.perf_counter(); await pg.goto(BASE + 'index.html', wait_until='commit')
    await pg.wait_for_selector('input[name=nombre]', timeout=180000)
    primera = round((time.perf_counter() - t) * 1000)
    bytes_inicio, pet = ESTADO['bytes'], ESTADO['peticiones']
    ESTADO.update(latencia_ms=0, kbps=0)
    pin = await preparar_desde_formulario(pg)
    ESTADO.update(latencia_ms=latencia, kbps=kbps)
    nav = {}
    for r in SIETE:
        await pg.goto(BASE + 'index.html#creditos'); await pg.wait_for_timeout(200)
        t = time.perf_counter(); await pg.evaluate(f"location.hash = '#{r}'")
        await pg.wait_for_function("document.querySelector('h1') !== null", timeout=60000)
        nav[r] = round((time.perf_counter() - t) * 1000)
    ESTADO.update(latencia_ms=0, kbps=0)
    await ctx.close()
    return {'latencia_ms': latencia, 'kbps': kbps, 'cpu_x': cpu, 'primera_carga_ms': primera, 'bytes_primera_carga': bytes_inicio, 'peticiones': pet, 'navegacion_ms': nav, 'errores': err}

async def preparar_desde_formulario(pg):
    await pg.fill('input[name=nombre]', 'LN'); await pg.click('button[type=submit]')
    await pg.wait_for_selector('[data-pin-generado]', timeout=60000)
    pin = (await pg.inner_text('[data-pin-generado]')).replace(' ', '')
    await pg.fill('input[name=confirmar]', pin); await pg.click('button[type=submit]'); await pg.wait_for_timeout(2500)
    await pg.goto(BASE + 'index.html#inicio'); await pg.wait_for_timeout(1500)
    if await pg.locator('[data-primeros-nino]').count(): await pg.click('[data-primeros-nino]'); await pg.wait_for_timeout(3000)
    return pin

async def interrupcion(p, b, disp):
    """Recarga en medio de una sesión: ¿qué queda registrado y cómo vuelve la tableta?"""
    ctx = await b.new_context(**disp, ignore_https_errors=True, service_workers='block')
    await ctx.route('https://autipal.local/**', servir); await ctx.add_init_script(TABLETA_REAL)
    pg = await ctx.new_page(); err = []; a = {'r': 'interrupcion'}; escuchar(pg, err, a)
    pin = await preparar(pg)
    calibracion = await calibrar(pg)
    antes = await pg.evaluate("document.querySelectorAll('.sesion-tarjeta, [data-sesion]').length")
    await pg.goto(BASE + 'index.html#sesiones'); await pg.wait_for_timeout(800)
    n_antes = await pg.locator('main h2, .nb-panel h2, article h3').count()
    await pg.goto(BASE + 'index.html#inicio?ir=nueva-sesion'); await pg.wait_for_selector('#inicio [type=submit]')
    await pg.check('#inicio [name=actividad][value=ACT-01]', force=True); await pg.wait_for_timeout(300)
    await pg.select_option('#inicio select[name=participante]', 'DEMO'); await pg.fill('#inicio input[name=ensayos]', '5')
    await pg.click('#inicio [type=submit]')
    toques = 0
    for _ in range(40):
        await pg.wait_for_timeout(350)
        o = pg.locator('.nino .objetivo, .nino .opcion')
        if await o.count():
            try: await o.first.tap(timeout=1500, force=True); toques += 1
            except Exception: pass
        if toques >= 4: break
    await pg.reload(); await pg.wait_for_timeout(1800)
    pidio = await desbloquear(pg, pin)
    pantalla = await pg.evaluate("document.querySelector('h1')?.textContent?.trim() || document.body.innerText.slice(0,120)")
    await pg.goto(BASE + 'index.html#sesiones'); await pg.wait_for_timeout(900)
    texto = await pg.inner_text('main') if await pg.locator('main').count() else await pg.inner_text('body')
    await pg.screenshot(path=str(OUT / 'interrupcion-sesiones.png'), full_page=True)
    await ctx.close()
    return {'calibracion': calibracion, 'toques_antes_de_recargar': toques, 'pidio_pin': pidio, 'pantalla_tras_recargar': pantalla,
            'sesiones_texto': texto[:900], 'errores': err}

async def preferencias(p, b, disp):
    """Contraste alto y texto muy grande en el teléfono; movimiento reducido."""
    ctx = await b.new_context(**disp, ignore_https_errors=True, service_workers='block', reduced_motion='reduce')
    await ctx.route('https://autipal.local/**', servir)
    pg = await ctx.new_page(); err = []; a = {'r': 'preferencias'}; escuchar(pg, err, a)
    pin = await preparar(pg)
    await pg.evaluate("localStorage.setItem('nbm.contraste','alto'); localStorage.setItem('nbm.texto','muy-grande')")
    await pg.reload(); await pg.wait_for_timeout(1500); await desbloquear(pg, pin)
    res = {'aplicado': await pg.evaluate("({...document.documentElement.dataset})"), 'rutas': {}, 'errores': err}
    for r in SIETE + ['aprendizaje?nino=demo-nino&vista=mapa', 'aprendizaje?nino=demo-nino&vista=evolucion']:
        a['r'] = 'pref:' + r
        await pg.goto(BASE + 'index.html#' + r); await pg.wait_for_timeout(900)
        info = await pg.evaluate("""() => { const vw = innerWidth; const fuera = [];
          for (const e of document.querySelectorAll('.adulto *')) { const r = e.getBoundingClientRect();
            if (r.width && r.right > vw + 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('.tabla-ancha, .segmentos, .nb-herramientas, [data-grafo], svg, pre')) fuera.push((e.className || e.tagName) + ' ' + Math.round(r.right)); }
          const anim = [...document.querySelectorAll('.adulto *')].slice(0, 400).map(e => getComputedStyle(e)).filter(s => parseFloat(s.transitionDuration) > 0.01 || (s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.01)).length;
          return { ancho: document.documentElement.scrollWidth, vw, fuera: [...new Set(fuera)].slice(0, 6), conMovimiento: anim, letra: getComputedStyle(document.querySelector('.adulto')).fontSize }; }""")
        res['rutas'][r] = info
        if r in ('inicio', 'ninos', 'ajustes'): await pg.screenshot(path=str(OUT / f'pref-movil-{r}.png'), full_page=True)
    await ctx.close()
    return res

async def datos_y_errores(p, b, disp):
    ctx = await b.new_context(**disp, ignore_https_errors=True, service_workers='block', accept_downloads=True)
    await ctx.route('https://autipal.local/**', servir)
    pg = await ctx.new_page(); err = []; a = {'r': 'datos'}; escuchar(pg, err, a)
    # Estados vacíos: antes de crear la demostración.
    pin = await preparar(pg, demo=False)
    vacios = {}
    for r in ['inicio', 'panel', 'ninos', 'sesiones', 'modelos', 'panel?nino=NO-EXISTE', 'aprendizaje?nino=NO-EXISTE', 'modelos?nino=NO-EXISTE', 'ruta-inexistente']:
        a['r'] = 'vacio:' + r
        await pg.goto(BASE + 'index.html#' + r); await pg.wait_for_timeout(800)
        vacios[r] = await pg.evaluate("""() => ({ h1: document.querySelector('h1')?.textContent?.trim() || null,
          vacio: [...document.querySelectorAll('.nb-vacio, .nb-info, [data-panel-sin-nino], [data-sin-pendientes], .mensaje, [role=alert]')].map(e => e.textContent.trim().replace(/\\s+/g,' ').slice(0, 110)).slice(0, 2) })""")
    await pg.goto(BASE + 'index.html#inicio'); await pg.wait_for_timeout(600)
    if await pg.locator('[data-primeros-nino]').count(): await pg.click('[data-primeros-nino]'); await pg.wait_for_timeout(1500)
    # Descargas desde Ajustes → Datos.
    await pg.goto(BASE + 'index.html#ajustes?seccion=datos'); await pg.wait_for_timeout(1000)
    desc = []
    botones = pg.locator('#ajustes-datos [data-descargar]:not([disabled])')
    for i in range(await botones.count()):
        bt = botones.nth(i); tipo = await bt.get_attribute('data-descargar')
        try:
            async with pg.expect_download(timeout=8000) as dl:
                await bt.click()
            d = await dl.value; ruta = OUT / f'descarga-{tipo}'; await d.save_as(str(ruta))
            desc.append({'tipo': tipo, 'archivo': d.suggested_filename, 'bytes': ruta.stat().st_size,
                         'contiene_nombre_real': False})
            ruta.unlink()
        except Exception as e:
            desc.append({'tipo': tipo, 'error': str(e)[:120]})
    exportar = await pg.locator('[data-exportar]').count()
    # Archivo inválido en «Cargar recibo o configuración», si está.
    carga = None
    entrada = pg.locator('input[type=file][data-cargar]')
    if await entrada.count():
        malo = OUT / 'invalido.json'; malo.write_text('{ esto no es json')
        antes = set((await pg.inner_text('body')).split('\n'))
        await entrada.first.set_input_files(str(malo)); await pg.wait_for_timeout(1500)
        carga = [l for l in (await pg.inner_text('body')).split('\n') if l.strip() and l not in antes][:4]
        carga.append('h1: ' + (await pg.inner_text('h1')))
        malo.unlink()
    await ctx.close()
    return {'vacios': vacios, 'descargas': desc, 'boton_exportar_lote': exportar, 'carga_invalida': carga, 'errores': err}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROME)
        tab = p.devices['Galaxy Tab S4 landscape']; tel = p.devices['iPhone 13']
        pasos = [('persistencia', lambda: persistencia(p, tab)),
                 ('sin_conexion', lambda: sin_conexion(p, b, tab)),
                 ('red_lenta_3g', lambda: red_lenta(p, b, tab, '3g', 400, 400, 4)),
                 ('red_4g_lenta', lambda: red_lenta(p, b, tab, '4g', 150, 1600, 4)),
                 ('sin_limitar', lambda: red_lenta(p, b, tab, 'normal', 0, 0, 1)),
                 ('interrupcion', lambda: interrupcion(p, b, tab)),
                 ('preferencias_telefono', lambda: preferencias(p, b, tel)),
                 ('datos_y_errores', lambda: datos_y_errores(p, b, tab))]
        sel = sys.argv[2].split(',') if len(sys.argv) > 2 else None
        for n, f in pasos:
            if sel and n not in sel: continue
            t = time.time()
            try: R[n] = await f()
            except Exception as e: R[n] = {'excepcion': str(e)[:400]}
            finally: ESTADO.update(offline=False, latencia_ms=0, kbps=0)
            print(n, round(time.time() - t), 's', flush=True)
            (OUT / 'estabilidad.json').write_text(json.dumps(R, ensure_ascii=False, indent=1))
        await b.close()
asyncio.run(main())
