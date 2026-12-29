"""Utilidades del arnés emulado (fase 4). Sirve el repositorio a Chromium desde la memoria del
proceso (sin abrir puertos ni publicar nada) y prepara una persona y la demostración ficticia."""
import mimetypes, pathlib, asyncio, json, time
# Raíz del repositorio: cuatro carpetas arriba de este archivo.
RAIZ = pathlib.Path(__file__).resolve().parents[4]
# axe-core es opcional: ruta en AUTIPAL_AXE (no es dependencia del proyecto).
import os
_axe = os.environ.get('AUTIPAL_AXE')
AXE = pathlib.Path(_axe).read_text() if _axe else '/* sin axe */'
BASE = 'https://autipal.local/'
ESTADO = {'offline': False, 'latencia_ms': 0, 'kbps': 0, 'bytes': 0, 'peticiones': 0}
async def servir(route):
    if ESTADO['offline']:
        return await route.abort('internetdisconnected')
    ruta = route.request.url.split('autipal.local/',1)[1].split('?')[0].split('#')[0] or 'index.html'
    if ruta == '__axe.js':
        return await route.fulfill(status=200, body=AXE, headers={'content-type': 'text/javascript'})
    f = RAIZ / ruta
    if not f.is_file(): return await route.fulfill(status=404, body='no')
    t = 'text/javascript' if f.suffix in ('.js','.mjs') else (mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
    if f.suffix == '.webmanifest': t = 'application/manifest+json'
    cuerpo = f.read_bytes()
    ESTADO['bytes'] += len(cuerpo); ESTADO['peticiones'] += 1
    if ESTADO['latencia_ms'] or ESTADO['kbps']:
        espera = ESTADO['latencia_ms']/1000 + (len(cuerpo)*8/1000/ESTADO['kbps'] if ESTADO['kbps'] else 0)
        await asyncio.sleep(espera)
    await route.fulfill(status=200, body=cuerpo, headers={'content-type': t})

async def preparar(pg, demo=True):
    await pg.goto(BASE+'index.html'); await pg.wait_for_selector('input[name=nombre]', timeout=20000)
    await pg.fill('input[name=nombre]', 'LN'); await pg.click('button[type=submit]')
    await pg.wait_for_selector('[data-pin-generado]')
    pin = (await pg.inner_text('[data-pin-generado]')).replace(' ','')
    await pg.fill('input[name=confirmar]', pin); await pg.click('button[type=submit]'); await pg.wait_for_timeout(1200)
    if demo:
        await pg.goto(BASE+'index.html#inicio'); await pg.wait_for_timeout(800)
        if await pg.locator('[data-primeros-nino]').count():
            await pg.click('[data-primeros-nino]'); await pg.wait_for_timeout(1500)
    return pin

def escuchar(pg, errores, actual):
    pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    pg.on('pageerror', lambda e: errores.append(f"{actual['r']}: {e}"))
    pg.on('console', lambda m: errores.append(f"{actual['r']}: {m.text}") if m.type=='error' else None)
