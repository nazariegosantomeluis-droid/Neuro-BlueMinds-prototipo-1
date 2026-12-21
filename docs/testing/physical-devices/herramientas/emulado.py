"""Pase emulado por perfiles de dispositivo (Chromium + Playwright).
No es una prueba física: emula viewport, escala, toque y agente de usuario."""
import asyncio, json, sys, time, pathlib
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from base import *

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'salida')
OUT.mkdir(parents=True, exist_ok=True)
SOLO = sys.argv[2].split(',') if len(sys.argv) > 2 else None

# Píxeles CSS por centímetro físico, de la densidad de fábrica de cada modelo (ppp / escala / 2,54).
PERFILES = [
    ('ipad-vertical', 'iPad (gen 7)', 264),
    ('ipad-horizontal', 'iPad (gen 7) landscape', 264),
    ('tab-s4-vertical', 'Galaxy Tab S4', 287),
    ('tab-s4-horizontal', 'Galaxy Tab S4 landscape', 287),
    ('iphone-vertical', 'iPhone 13', 460),
    ('iphone-horizontal', 'iPhone 13 landscape', 460),
    ('pixel-vertical', 'Pixel 7', 416),
    ('pixel-horizontal', 'Pixel 7 landscape', 416),
    ('portatil', {'viewport': {'width': 1280, 'height': 800}, 'device_scale_factor': 1, 'is_mobile': False, 'has_touch': False}, 96),
    ('escritorio', {'viewport': {'width': 1920, 'height': 1080}, 'device_scale_factor': 1, 'is_mobile': False, 'has_touch': False}, 96),
]
RUTAS = ['inicio', 'panel?nino=demo-nino', 'ninos', 'sesiones', 'galeria', 'modelos', 'ajustes',
         'aprendizaje?nino=demo-nino&vista=resumen', 'aprendizaje?nino=demo-nino&vista=mapa',
         'aprendizaje?nino=demo-nino&vista=evolucion', 'aprendizaje?nino=demo-nino&vista=generalizacion',
         'biblioteca', 'prototipo?actividad=ACT-18', 'prototipo?actividad=ACT-19', 'calibracion']
SIETE = RUTAS[:7]

AUDITAR_PAGINA = r"""() => {
  const vw = innerWidth, vh = innerHeight;
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[hidden], details:not([open]) > :not(summary)'); };
  const enTexto = (e) => e.tagName === 'A' && e.closest('p, li, dd, td') && !e.classList.contains('boton') && (e.closest('p, li, dd, td').textContent.trim().length > e.textContent.trim().length + 3);
  const ctrl = [...document.querySelectorAll('.adulto a[href], .adulto button, .adulto input:not([type=hidden]), .adulto select, .adulto textarea, .adulto summary, .adulto [role=button]')].filter(vis);
  const chicos = [], muyChicos = [];
  for (const e of ctrl) {
    if (enTexto(e)) continue;
    let r = e.getBoundingClientRect();
    // Casillas y radios: cuenta su etiqueta, que es la zona de toque.
    if (e.matches('input[type=checkbox], input[type=radio]')) { const l = e.closest('label'); if (l) r = l.getBoundingClientRect(); }
    const m = Math.min(r.width, r.height);
    const d = (e.getAttribute('aria-label') || e.textContent || e.name || e.type || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (m < 24) muyChicos.push(`${e.tagName.toLowerCase()} «${d}» ${Math.round(r.width)}×${Math.round(r.height)}`);
    else if (m < 44) chicos.push(`${e.tagName.toLowerCase()} «${d}» ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  const campos = [...document.querySelectorAll('.adulto input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]), .adulto select, .adulto textarea')].filter(vis);
  const letraChica = campos.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => `${e.name || e.id || e.tagName} ${getComputedStyle(e).fontSize}`);
  return { ancho: document.documentElement.scrollWidth, vw, vh, controles: ctrl.length, chicos, muyChicos, letraChica };
}"""

# ¿El foco queda tapado por un elemento fijo (barra inferior)? WCAG 2.4.11.
FOCO_TAPADO = r"""() => {
  const e = document.activeElement; if (!e || e === document.body) return null;
  const r = e.getBoundingClientRect(); if (!r.width) return null;
  const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
  const arriba = document.elementFromPoint(x, y);
  const tapado = arriba && !e.contains(arriba) && !arriba.contains(e) && arriba.closest('.nav, header');
  const s = getComputedStyle(e);
  const visible = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 || s.boxShadow !== 'none';
  return { d: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30), tapado: Boolean(tapado), visible };
}"""

async def medir_estimulos(pg, cm_fisico):
    return await pg.evaluate("""(cmF) => {
      const cm = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cm'));
      const out = [];
      for (const sel of ['.objetivo', '.opcion', '.consigna', '.celda', '.cofre', '.carta']) {
        for (const e of document.querySelectorAll('.nino ' + sel)) {
          const r = e.getBoundingClientRect(); if (!r.width) continue;
          out.push({ sel, cmCalib: +(Math.min(r.width, r.height) / cm).toFixed(2), cmFisico: +(Math.min(r.width, r.height) / cmF).toFixed(2),
            dentro: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 });
        }
      }
      const p = document.querySelector('#pausa')?.getBoundingClientRect();
      return { cm, estimulos: out, pausa: p ? [Math.round(p.width), Math.round(p.height)] : null, animaciones: document.getAnimations().length };
    }""", cm_fisico)

async def sesion_nino(pg, actividad, banda, cm_fisico, nombre, tactil):
    """Sesión de demostración con pocos ensayos; mide los estímulos sin tocar sus tamaños."""
    res = {'actividad': actividad, 'banda': banda, 'mediciones': [], 'aviso': None, 'inicio': False, 'pausa_menu': None}
    await pg.goto(BASE + 'index.html#inicio?ir=nueva-sesion'); await pg.wait_for_selector('#inicio [type=submit]')
    await pg.evaluate("document.querySelectorAll('#inicio details').forEach(d => { d.open = true; })")
    await pg.check(f'#inicio [name=actividad][value={actividad}]', force=True); await pg.wait_for_timeout(400)
    await pg.select_option('#inicio select[name=participante]', 'DEMO'); await pg.wait_for_timeout(300)
    if await pg.locator(f'#inicio [name=banda][value={banda}]').count():
        await pg.check(f'#inicio [name=banda][value={banda}]', force=True)
    await pg.fill('#inicio input[name=ensayos]', '3'); await pg.wait_for_timeout(300)
    # El aviso de pantalla chica aparece antes de empezar (ajuste-pantalla.js).
    aviso = await pg.evaluate("[...document.querySelectorAll('#inicio [role=status], #inicio .aviso, #inicio [data-aviso-pantalla], [data-aviso-inicio]')].map(e=>e.textContent.trim()).filter(Boolean).join(' | ')")
    res['aviso_previo'] = aviso or None
    await pg.click('#inicio [type=submit]')
    t0 = time.time(); toques = 0; pausa_probada = False
    while time.time() - t0 < 45 and toques < 14:
        await pg.wait_for_timeout(350)
        if not await pg.locator('.nino').count():
            alerta = await pg.evaluate("document.querySelector('[data-aviso-inicio], [role=alert]')?.textContent?.trim() || null")
            if alerta and not res['inicio']:
                res['aviso'] = alerta; break
            continue
        res['inicio'] = True
        if await pg.locator('.nino.fin, .nino #adulto').count(): res['fin'] = True; break
        objetivo = pg.locator('.nino .objetivo, .nino .opcion')
        if await objetivo.count():
            m = await medir_estimulos(pg, cm_fisico); res['mediciones'].append(m)
            if not pausa_probada:
                res['pausa_menu'] = await pulsar_pausa(pg, tactil)
                await pg.screenshot(path=str(OUT / f'{nombre}-{actividad}-menu.png'))
                pausa_probada = True
                await pg.locator('.capa button', has_text='Reanudar').first.click(); await pg.wait_for_timeout(700)
                continue
            if toques == 0: await pg.screenshot(path=str(OUT / f'{nombre}-{actividad}-{banda}.png'))
            try:
                el = objetivo.first
                if tactil: await el.tap(timeout=2000, force=True)
                else: await el.click(timeout=2000, force=True)
                toques += 1
            except Exception as e:
                res.setdefault('fallos_toque', []).append(str(e)[:120])
    # Terminar la sesión desde el menú, como lo haría el terapeuta.
    if await pg.locator('.nino #pausa').count():
        if await pulsar_pausa(pg, tactil):
            await pg.locator('.capa label', has_text='Fallo técnico').first.click()
            await pg.locator('.capa button', has_text='Terminar la sesión').first.click(); await pg.wait_for_timeout(1500)
    for _ in range(10):
        if await pg.locator('.nino #adulto').count():
            b = pg.locator('.nino #adulto')
            if tactil: await b.tap(); await pg.wait_for_timeout(120); await b.tap()
            else: await b.dblclick()
            await pg.wait_for_timeout(1000); break
        await pg.wait_for_timeout(500)
    res['terminada'] = not await pg.locator('.nino').count()
    # Cierra el resumen del bloque para dejar la tableta lista para la siguiente sesión.
    t = pg.locator('button', has_text='Terminar sesión')
    if await t.count():
        await t.first.click(); await pg.wait_for_timeout(1200)
        for _ in range(3):
            g = pg.locator('dialog[open] button, .capa button', has_text='Guardar')
            if await g.count(): await g.first.click(); await pg.wait_for_timeout(800)
    return res

async def pulsar_pausa(pg, tactil):
    b = await pg.locator('#pausa').bounding_box()
    if not b: return False
    x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    if tactil:
        c = await pg.context.new_cdp_session(pg)
        await c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
        await pg.wait_for_timeout(1100)
        await c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    else:
        await pg.mouse.move(x, y); await pg.mouse.down(); await pg.wait_for_timeout(1100); await pg.mouse.up()
    await pg.wait_for_timeout(500)
    return await pg.locator('.capa .adulto').count() > 0

async def perfil(p, b, nombre, disp, ppp):
    d = p.devices[disp] if isinstance(disp, str) else disp
    css_cm = ppp / d.get('device_scale_factor', 1) / 2.54 if ppp != 96 else 96 / 2.54
    ctx = await b.new_context(**d, ignore_https_errors=True, service_workers='block', locale='es-MX')
    await ctx.route('https://autipal.local/**', servir)
    # Señal «móvil» real de cada navegador (ver compuerta.py): tabletas Android false, Safari sin ella.
    if isinstance(disp, str) and 'Galaxy Tab' in disp:
        await ctx.add_init_script('if (globalThis.NavigatorUAData) Object.defineProperty(NavigatorUAData.prototype, "mobile", { get: () => false });')
    elif isinstance(disp, str) and ('iPad' in disp or 'iPhone' in disp):
        await ctx.add_init_script('Object.defineProperty(Navigator.prototype, "userAgentData", { get: () => undefined });')
    pg = await ctx.new_page(); errores = []; actual = {'r': nombre}
    escuchar(pg, errores, actual)
    t0 = time.perf_counter(); pin = await preparar(pg); prep = round((time.perf_counter() - t0) * 1000)
    tactil = d.get('has_touch', False)
    r = {'perfil': nombre, 'dispositivo': disp if isinstance(disp, str) else 'personalizado', 'viewport': d['viewport'],
         'escala': d.get('device_scale_factor', 1), 'tactil': tactil, 'cm_css_fisico': round(css_cm, 2),
         'cm_estimado_sin_calibrar': None, 'preparacion_ms': prep, 'rutas': {}, 'foco': {}, 'nino': [], 'errores': errores}
    r['cm_estimado_sin_calibrar'] = await pg.evaluate("parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cm'))")
    for ruta in RUTAS:
        actual['r'] = f'{nombre}:{ruta}'
        await pg.goto(BASE + 'index.html#creditos'); await pg.wait_for_timeout(120)
        t = time.perf_counter(); await pg.evaluate(f"location.hash = '#{ruta}'")
        await pg.wait_for_function("document.querySelector('h1') !== null", timeout=8000)
        ms = round((time.perf_counter() - t) * 1000)
        await pg.wait_for_timeout(700)
        a = await pg.evaluate(AUDITAR_PAGINA); a['ms'] = ms
        r['rutas'][ruta] = a
        if ruta in ('inicio', 'panel?nino=demo-nino', 'galeria', 'ajustes'):
            await pg.screenshot(path=str(OUT / f'{nombre}-{ruta.split("?")[0]}.png'))
    # Recorrido con teclado (Tab) por las siete pantallas: foco visible y no tapado.
    if not tactil or 'vertical' in nombre:
        for ruta in SIETE:
            await pg.goto(BASE + 'index.html#' + ruta); await pg.wait_for_timeout(600)
            tapados, invisibles, n = [], [], 0
            for _ in range(45):
                await pg.keyboard.press('Tab'); f = await pg.evaluate(FOCO_TAPADO)
                if not f: continue
                n += 1
                if f['tapado']: tapados.append(f['d'])
                if not f['visible']: invisibles.append(f['d'])
            r['foco'][ruta] = {'recorridos': n, 'tapados': tapados[:8], 'sin_indicador': invisibles[:8]}
    # Pantalla del niño: primero sin calibrar (estimación), después con la calibración de fábrica.
    for calib in ('estimado', 'fabrica'):
        if calib == 'fabrica':
            # Calibración como la haría el adulto (DISP-07): valor de fábrica, confirmado, desde la página.
            await pg.goto(BASE + 'index.html#calibracion'); await pg.wait_for_timeout(800)
            await pg.evaluate(f"(() => {{ const r = document.querySelector('#cm-ajuste'); r.value = '{css_cm:.1f}'; r.dispatchEvent(new Event('input')); }})()")
            await pg.check('#cm-confirmo'); await pg.click('#cm-guardar'); await pg.wait_for_timeout(400)
            r['calibracion'] = await pg.inner_text('[data-cal-estado]')
            await pg.goto(BASE + 'index.html#inicio'); await pg.reload(); await pg.wait_for_timeout(1200)
            r['tras_recarga'] = (await pg.inner_text('body'))[:160]
            if await pg.locator('input[name=pin], input[name=confirmar]').count():
                await pg.fill('input[name=pin], input[name=confirmar]', pin); await pg.click('button[type=submit]'); await pg.wait_for_timeout(1200)
        for act, banda in (('ACT-01', 'B3'), ('ACT-08', 'B4')):
            actual['r'] = f'{nombre}:nino:{act}:{calib}'
            try:
                s = await sesion_nino(pg, act, banda, css_cm, f'{nombre}-{calib}', tactil)
            except Exception as e:
                s = {'actividad': act, 'banda': banda, 'excepcion': str(e)[:300]}
            s['calibracion'] = calib
            r['nino'].append(s)
    await ctx.close()
    return r

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        todo = []
        for nombre, disp, ppp in PERFILES:
            if SOLO and nombre not in SOLO: continue
            t = time.time()
            todo.append(await perfil(p, b, nombre, disp, ppp))
            print(nombre, round(time.time() - t), 's', flush=True)
        await b.close()
    (OUT / 'emulado.json').write_text(json.dumps(todo, ensure_ascii=False, indent=1))
if __name__ == "__main__":
    asyncio.run(main())
