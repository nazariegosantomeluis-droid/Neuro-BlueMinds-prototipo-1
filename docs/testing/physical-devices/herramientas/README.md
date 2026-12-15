# Arnés de pruebas emuladas (fase 4)

Reproduce las mediciones **emuladas** de `../results.md`. No es una prueba física: Chromium con el tamaño, la escala, el toque y el agente de usuario de cada perfil.

Requisitos: Python 3 con `playwright` y Chromium (`pip install playwright && playwright install chromium`). No es dependencia de AutiPal. axe-core es opcional (`AUTIPAL_AXE=/ruta/axe.min.js`).

```bash
python3 docs/testing/physical-devices/herramientas/emulado.py /tmp/salida           # 10 perfiles
python3 docs/testing/physical-devices/herramientas/emulado.py /tmp/salida ipad-vertical
python3 docs/testing/physical-devices/herramientas/estabilidad.py /tmp/estab        # persistencia, sin red, red lenta…
```

- La aplicación se sirve desde la memoria del proceso a `https://autipal.local/`: no se abre ningún puerto ni se publica nada.
- Solo crea la persona `LN` y el niño de demostración ficticio. Los perfiles de navegador son temporales y se borran al terminar.
- La salida va a la carpeta indicada (fuera del repositorio). El arnés no borra nada fuera de sus perfiles temporales.
