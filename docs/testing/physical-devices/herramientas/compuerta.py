"""DISP-07 y DISP-08 de extremo a extremo (emulado): la pantalla del niño solo se abre en una tableta
calibrada, en todos los modos, y no hay atajo por la dirección ni por el formulario.
Uso: python3 compuerta.py /carpeta/de/salida"""
import asyncio, json, sys, pathlib, shutil, tempfile
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import base
from base import BASE, servir, preparar, escuchar

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'compuerta'); OUT.mkdir(parents=True, exist_ok=True)
CHROME = dict(args=['--no-sandbox'])
if len(sys.argv) > 2: CHROME['executable_path'] = sys.argv[2]
ESTUDIO = {'activo': False}
R = {}

async def servir_modo(route):
    # Sin llaves del investigador la aplicación queda en modo de estudio (salida.js, SEG-02).
    if ESTUDIO['activo'] and route.request.url.endswith('config/investigador.json'):
        return await route.fulfill(status=404, body='no')
    return await servir(route)

def px_cm(ppp, escala): return ppp / escala / 2.54

# Señal «móvil» que da cada navegador real (navigator.userAgentData.mobile). Los perfiles de Playwright
# marcan is_mobile también en tabletas, y Chromium entonces dice «móvil»; en una tableta Android real
# Chrome no lleva «Mobile» en el agente de usuario y responde false; Safari (iPad y iPhone) no tiene
# userAgentData. Se fija el valor real de cada modelo (hay que confirmarlo en físico, paso P-02).
MOVIL_REAL = {'tableta-android': False, 'telefono-android': True, 'safari': None}

async def contexto(p, b, disp, persistente=None, movil='sin-cambio'):
    d = {k: v for k, v in disp.items() if k != 'default_browser_type'}
    if persistente:
        ctx = await p.chromium.launch_persistent_context(persistente, **CHROME, **d, ignore_https_errors=True, service_workers='block')
    else:
        ctx = await b.new_context(**d, ignore_https_errors=True, service_workers='block')
    await ctx.route('https://autipal.local/**', servir_modo)
    if movil != 'sin-cambio':
        js = ('Object.defineProperty(Navigator.prototype, "userAgentData", { get: () => undefined });' if movil is None
              else f'if (globalThis.NavigatorUAData) Object.defineProperty(NavigatorUAData.prototype, "mobile", {{ get: () => {str(movil).lower()} }});')
        await ctx.add_init_script(js)
    pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
    err = []; escuchar(pg, err, {'r': ''})
    return ctx, pg, err

async def desbloquear(pg, pin):
    try:
        await pg.wait_for_selector('input[name=pin]', timeout=4000)
    except Exception:
        return
    await pg.fill('input[name=pin]', pin); await pg.click('button[type=submit]')
    await pg.wait_for_selector('input[name=pin]', state='detached', timeout=20000); await pg.wait_for_timeout(500)

async def recargar(pg, pin):
    await pg.goto(BASE + 'index.html#inicio'); await pg.reload(); await pg.wait_for_timeout(1500); await desbloquear(pg, pin)

async def estado_inicio(pg):
    # Pasar por otra ruta obliga a dibujar el inicio de nuevo (misma dirección = sin cambio de ruta).
    await pg.goto(BASE + 'index.html#creditos'); await pg.wait_for_timeout(300)
    await pg.goto(BASE + 'index.html#inicio?ir=nueva-sesion'); await pg.wait_for_timeout(900)
    await pg.evaluate("document.querySelectorAll('#inicio details').forEach(d => { d.open = true; })")
    return await pg.evaluate("""() => { const b = document.querySelector('#inicio [type=submit]');
      return { boton_desactivado: b ? b.disabled : null, aviso: document.querySelector('[data-pantalla-nino-bloqueada]')?.textContent.trim().replace(/\\s+/g,' ') || null,
               nav_adulto: Boolean(document.querySelector('.adulto .nav')) }; }""")

async def forzar_inicio(pg, actividad='ACT-01'):
    """Intento de saltarse la compuerta: quitar el «disabled» y enviar el formulario a mano."""
    await pg.goto(BASE + 'index.html#inicio?ir=nueva-sesion'); await pg.wait_for_timeout(900)
    # Desde F1-02 «Nueva sesión» va paso a paso: aquí se usa el formulario completo.
    await pg.evaluate("document.querySelector('[data-guia-todo]')?.click()"); await pg.wait_for_timeout(200)
    await pg.evaluate("document.querySelectorAll('#inicio details').forEach(d => { d.open = true; })")
    await pg.check(f'#inicio [name=actividad][value={actividad}]', force=True); await pg.wait_for_timeout(300)
    await pg.select_option('#inicio select[name=participante]', 'DEMO'); await pg.fill('#inicio input[name=ensayos]', '3')
    await pg.evaluate("(() => { const b = document.querySelector('#inicio [type=submit]'); b.disabled = false; document.querySelector('#inicio').requestSubmit(b); })()")
    # Si la compuerta deja pasar, primero corre la autoprueba de la tableta (unos segundos).
    try:
        await pg.wait_for_selector('.nino', timeout=15000)
    except Exception:
        pass
    return {
        'pantalla_nino': await pg.locator('.nino').count() > 0,
        'mensaje': await pg.evaluate("[...document.querySelectorAll('[role=alert], .mensaje, [data-pantalla-nino-bloqueada]')].map(e => e.textContent.trim().replace(/\\s+/g,' ')).filter(Boolean)[0] || null"),
    }

async def calibrar_ui(pg, px, confirmar=True):
    await pg.goto(BASE + 'index.html#calibracion'); await pg.wait_for_timeout(800)
    await pg.evaluate(f"(() => {{ const r = document.querySelector('#cm-ajuste'); r.value = '{px:.1f}'; r.dispatchEvent(new Event('input')); }})()")
    if confirmar: await pg.check('#cm-confirmo')
    await pg.click('#cm-guardar'); await pg.wait_for_timeout(500)
    return {
        'resultado': await pg.inner_text('#cm-estado'),
        'estado_dispositivo': await pg.inner_text('[data-cal-estado]'),
    }

async def rotar(pg, ancho, alto, escala, movil=True):
    c = await pg.context.new_cdp_session(pg)
    await c.send('Emulation.setDeviceMetricsOverride', {'width': ancho, 'height': alto, 'deviceScaleFactor': escala, 'mobile': movil,
        'screenWidth': ancho, 'screenHeight': alto, 'screenOrientation': {'type': 'portraitPrimary' if alto > ancho else 'landscapePrimary', 'angle': 0 if alto > ancho else 90}})
    await pg.wait_for_timeout(500)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROME)
        tab = p.devices['Galaxy Tab S4 landscape']; ipad = p.devices['iPad (gen 7)']
        iphone = p.devices['iPhone 13']; pixel = p.devices['Pixel 7']; iphone_h = p.devices['iPhone 13 landscape']
        px_tab = px_cm(287, 2.25); px_ipad = px_cm(264, 2); px_iphone = px_cm(460, 3); px_pixel = px_cm(416, 2.625)

        # 1. Tableta sin calibrar (demostración).
        ctx, pg, err = await contexto(p, b, tab, movil=MOVIL_REAL['tableta-android']); pin = await preparar(pg)
        R['tableta_sin_calibrar'] = {'inicio': await estado_inicio(pg), 'forzado': await forzar_inicio(pg), 'errores': err}
        await pg.screenshot(path=str(OUT / 'tableta-sin-calibrar-inicio.png'))
        # 2. Confirmación obligatoria y luego calibración correcta.
        sin_conf = await calibrar_ui(pg, px_tab, confirmar=False)
        con = await calibrar_ui(pg, px_tab)
        await pg.screenshot(path=str(OUT / 'tableta-calibrada.png'), full_page=True)
        ini = await estado_inicio(pg); arranca = await forzar_inicio(pg)
        await pg.screenshot(path=str(OUT / 'tableta-calibrada-sesion.png'))
        R['tableta_calibrada'] = {'sin_confirmar': sin_conf, 'guardada': con, 'inicio': ini, 'empieza': arranca, 'errores': list(err)}
        await recargar(pg, pin)  # cierra la sesión de prueba
        # 3. Cambio de orientación: la misma tableta en vertical.
        await rotar(pg, 712, 1138, 2.25); await recargar(pg, pin)
        R['orientacion'] = {'pantalla': await pg.evaluate("[screen.width, screen.height, devicePixelRatio]"), 'inicio': await estado_inicio(pg), 'empieza': await forzar_inicio(pg), 'errores': list(err)}
        await recargar(pg, pin)
        # 4. Calibración inválida: zoom del navegador (cambia la escala) y registro roto.
        await rotar(pg, round(1138 / 1.25), round(712 / 1.25), 2.25 * 1.25, movil=True)
        await pg.wait_for_timeout(500)
        sin_navegar = await pg.evaluate("(() => { const b = document.querySelector('#inicio [type=submit]'); return b ? b.disabled : null; })()")
        R['invalida_zoom'] = {'pantalla': await pg.evaluate("[screen.width, screen.height, devicePixelRatio]"), 'boton_al_cambiar_sin_navegar': sin_navegar, 'inicio': await estado_inicio(pg), 'forzado': await forzar_inicio(pg)}
        await rotar(pg, 1138, 712, 2.25)
        R['tras_quitar_zoom'] = {'inicio': await estado_inicio(pg)}
        await pg.evaluate("localStorage.setItem('nbm.calibracion', '{roto')")
        R['invalida_rota'] = {'inicio': await estado_inicio(pg)}
        await pg.evaluate("localStorage.setItem('nbm.calibracion', ''); localStorage.setItem('nbm.cm', '50.2')")
        R['invalida_legado'] = {'inicio': await estado_inicio(pg)}
        await ctx.close()

        # La señal «móvil» sola también bloquea (perfil de Playwright sin ajustar).
        ctx, pg, err = await contexto(p, b, tab); await preparar(pg)
        await calibrar_ui(pg, px_tab)
        R['tableta_que_se_declara_movil'] = {'inicio': await estado_inicio(pg)}
        await ctx.close()

        # 5 y 6. Teléfonos: vertical y horizontal, bien calibrados; y con calibración falseada.
        for nombre, disp, px, movil in (('telefono_vertical_iphone', iphone, px_iphone, MOVIL_REAL['safari']), ('telefono_vertical_pixel', pixel, px_pixel, MOVIL_REAL['telefono-android']), ('telefono_horizontal_iphone', iphone_h, px_iphone, MOVIL_REAL['safari'])):
            ctx, pg, err = await contexto(p, b, disp, movil=movil); pin = await preparar(pg)
            cal = await calibrar_ui(pg, px)
            R[nombre] = {'calibracion': cal, 'inicio': await estado_inicio(pg), 'forzado': await forzar_inicio(pg), 'errores': err}
            if nombre == 'telefono_vertical_iphone':
                await pg.screenshot(path=str(OUT / 'telefono-bloqueado-inicio.png'), full_page=True)
                falsa = await pg.evaluate("(() => { const r = JSON.parse(localStorage.getItem('nbm.calibracion')); r.pxPorCm = 25; localStorage.setItem('nbm.calibracion', JSON.stringify(r)); localStorage.setItem('nbm.cm', '25'); return r; })()")
                R['telefono_calibracion_falseada'] = {'inicio': await estado_inicio(pg), 'forzado': await forzar_inicio(pg)}
                # 7. Navegación directa: la pausa guiada y rutas inventadas.
                directa = {}
                for h in ('#pausa', '#nino', '#sesion', '#referencia', '#bloque'):
                    await pg.goto(BASE + 'index.html' + h); await pg.wait_for_timeout(700)
                    directa[h] = await pg.locator('.nino').count() > 0
                R['navegacion_directa'] = directa
            await ctx.close()

        # 8. Persistencia: calibrar, cerrar el navegador, reabrir.
        carpeta = tempfile.mkdtemp(prefix='autipal-cal-', dir=str(OUT))
        try:
            ctx, pg, err = await contexto(p, b, ipad, persistente=carpeta, movil=MOVIL_REAL['safari']); pin = await preparar(pg)
            await calibrar_ui(pg, px_ipad); await ctx.close()
            ctx, pg, err = await contexto(p, b, ipad, persistente=carpeta, movil=MOVIL_REAL['safari'])
            await pg.goto(BASE + 'index.html'); await pg.wait_for_timeout(1500)
            await desbloquear(pg, pin)
            R['persistencia'] = {'registro': await pg.evaluate("localStorage.getItem('nbm.calibracion')"), 'inicio': await estado_inicio(pg), 'empieza': await forzar_inicio(pg), 'errores': err}
            await ctx.close()
        finally:
            shutil.rmtree(carpeta, ignore_errors=True)

        # 9. Modo de estudio: misma decisión.
        ESTUDIO['activo'] = True
        for nombre, disp, px, movil in (('estudio_tableta_sin_calibrar', tab, None, False), ('estudio_tableta_calibrada', tab, px_tab, False), ('estudio_telefono', iphone, px_iphone, None)):
            ctx, pg, err = await contexto(p, b, disp, movil=movil); await preparar(pg)
            modo = await pg.evaluate("document.querySelector('.modo, [data-modo], .marca .etiqueta')?.textContent?.trim() || document.body.innerText.slice(0, 80)")
            if px: await calibrar_ui(pg, px)
            R[nombre] = {'modo': modo, 'inicio': await estado_inicio(pg), 'forzado': await forzar_inicio(pg), 'errores': err}
            await ctx.close()
        ESTUDIO['activo'] = False
        await b.close()
    (OUT / 'compuerta.json').write_text(json.dumps(R, ensure_ascii=False, indent=1))
    print(json.dumps(R, ensure_ascii=False, indent=1))

if __name__ == '__main__':
    asyncio.run(main())
