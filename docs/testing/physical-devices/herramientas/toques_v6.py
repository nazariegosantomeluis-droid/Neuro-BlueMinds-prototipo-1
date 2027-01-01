"""v6: ¿cuántos toques hay de abrir AutiPal a la pantalla del niño? Emulado, con una tableta calibrada y el
niño ficticio. También mide las pantallas del recorrido con contraste alto y con el texto más grande.
NO es una prueba con terapeutas ni una prueba física.

  AUTIPAL_AXE=ruta/axe.min.js python toques_v6.py CARPETA [ruta-de-chrome]"""
import asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from base import *
from emulado import AUDITAR_PAGINA

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'salida'); OUT.mkdir(parents=True, exist_ok=True)
CHROME = {'executable_path': sys.argv[2]} if len(sys.argv) > 2 else {}
# Galaxy Tab A9+ en horizontal: 1340 × 838 px de CSS, 206 ppp y escala 1,433 → unos 56,6 px por cm.
PX = 56.6
VOZ_SIMULADA = """(() => {
  class Dicho extends EventTarget { constructor(t) { super(); this.text = t; } }
  const avisar = (u, t) => { const e = new Event(t); u['on' + t]?.(e); u.dispatchEvent(e); };
  const voz = Object.assign(new EventTarget(), { getVoices: () => [{ lang: 'es-MX', name: 'simulada', localService: true }], cancel() {}, pause() {}, resume() {}, speaking: false, pending: false,
    speak(u) { setTimeout(() => avisar(u, 'start'), 20); setTimeout(() => avisar(u, 'end'), 60); } });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Dicho }); Object.defineProperty(window, 'speechSynthesis', { value: voz });
})();"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'], **CHROME)
        c = await b.new_context(viewport={'width': 1340, 'height': 838}, has_touch=True, device_scale_factor=1.433, locale='es-MX', service_workers='block')
        await c.route('https://autipal.local/**', servir)
        # El Chrome sin pantalla no trae voces y la sesión completa exige audio: aquí la voz es SIMULADA.
        await c.add_init_script(VOZ_SIMULADA)
        pg = await c.new_page(); errores = []; escuchar(pg, errores, {'r': 'toques'})
        faltan = []; pg.on('response', lambda x: faltan.append(x.url.split('autipal.local/')[-1]) if x.status == 404 else None)
        await preparar(pg)
        await pg.evaluate("localStorage.setItem('nbm.recorrido', 'visto'); localStorage.setItem('nbm.cambio-v9', 'visto')")
        await pg.goto(BASE + 'index.html#calibracion'); await pg.wait_for_timeout(800)
        await pg.evaluate("(v) => { const e = document.querySelector('#cm-ajuste'); e.value = v; e.dispatchEvent(new Event('input')); }", PX)
        await pg.check('#cm-confirmo'); await pg.click('#cm-guardar'); await pg.wait_for_timeout(500)

        r = {}
        for nombre, ajuste in (('contraste-alto', {'contraste': 'alto'}), ('texto-muy-grande', {'texto': 'muy-grande'}), ('normal', {})):
            await pg.goto(BASE + 'index.html#ajustes?seccion=preferencias'); await pg.wait_for_timeout(900)
            for campo, valor in {'contraste': '', 'texto': '', **ajuste}.items():
                await pg.evaluate("([n, v]) => { const e = document.querySelector(`[data-preferencia=${n}][value='${v}']`); if (!e.checked) e.click(); }", [campo, valor])
            await pg.wait_for_timeout(300)
            toques = []
            async def tocar(que, sel):
                await pg.tap(sel); toques.append(que); await pg.wait_for_timeout(900)
            async def medir(donde):
                await pg.evaluate(AXE)
                a = await pg.evaluate(AUDITAR_PAGINA)
                ax = await pg.evaluate("axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }).then((r) => r.violations.map((v) => `${v.id} ${v.nodes.map((n) => n.target[0]).slice(0, 3)}`))")
                await pg.screenshot(path=str(OUT / f'{donde}-{nombre}.png'))
                return {'desborde': a['ancho'] - a['vw'], 'chicos': a['chicos'] + a['muyChicos'], 'axe': ax}
            await pg.goto(BASE + 'index.html#creditos'); await pg.wait_for_timeout(200)
            await pg.goto(BASE + 'index.html#inicio'); await pg.wait_for_timeout(900)
            m = {'ninos': await medir('1-ninos')}
            await tocar('el niño', '[data-fila-nino]'); m['nino'] = await medir('2-nino')
            await tocar('Preparar la sesión', '[data-empezar-nino]'); m['sesion'] = await medir('3-sesion')
            alto = await pg.evaluate("(() => { const b = document.querySelector('#inicio [type=submit]').getBoundingClientRect(); return { abajo: Math.round(b.bottom), ventana: innerHeight }; })()")
            if nombre == 'normal':
                await tocar('Empezar', '#inicio [type=submit]')
                # R6: la confirmación de que es ese niño es una medida de seguridad de los datos y se queda.
                await pg.screenshot(path=str(OUT / '3b-confirmar.png'))
                await tocar('Sí, es este niño', '[data-r=si]')
                try:
                    await pg.wait_for_selector('.nino', timeout=25000)
                except Exception:
                    await pg.screenshot(path=str(OUT / 'no-llego.png')); raise
                await pg.screenshot(path=str(OUT / '4-pantalla-del-nino.png'))
                r['toques'] = toques
                r['llego_a_la_pantalla_del_nino'] = True
            r[nombre] = {'pantallas': m, 'boton_empezar': alto}
        # Las consignas sin grabar (assets/audio/*.mp3) dan 404 y la app usa la voz del sistema: ya era así.
        r['sin_grabar'] = len([f for f in faltan if f.startswith('assets/audio/')])
        r['errores'] = [e for e in errores if '404' not in e] + [f'404 {f}' for f in faltan if not f.startswith('assets/audio/')]
        (OUT / 'toques.json').write_text(json.dumps(r, ensure_ascii=False, indent=1))
        print(json.dumps(r, ensure_ascii=False, indent=1)); await b.close()

asyncio.run(main())
