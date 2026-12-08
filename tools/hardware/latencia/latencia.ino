// Montaje para medir la latencia de una tableta (H8.2; Arquitectura 13.2), con la prueba #latencia de
// la aplicación. Mide con micros() (resolución de 4 µs en el Arduino Uno), sin depender del software
// de la tableta. Paso a paso y lista de material: docs/pendientes-del-equipo.md, «Latencia de las tabletas».
//
// Conexiones:
//   Sensor de luz TEMT6000: VCC → 5V, GND → GND, SIG → A0. Con cinta negra sobre el cuadro de arriba a
//     la izquierda de la pantalla. (Para la prueba de audio, en su lugar un módulo de micrófono
//     MAX4466: VCC → 5V, GND → GND, OUT → A0, pegado a la bocina.)
//   Piezo de 27 mm: cable rojo → A1, cable negro → GND, y una resistencia de 1 MΩ entre A1 y GND.
//     Con cinta sobre el vidrio, en una esquina de abajo, fuera de donde se toca.
//   Servo SG90 (opcional, para no tocar con el dedo): naranja → D9, rojo → 5V, café → GND. En su brazo,
//     un lápiz capacitivo cuyo cuerpo metálico va con un cable a GND (si no, la pantalla no lo siente).
//
// Elige la prueba abajo (la misma que en la tableta) y abre el monitor serie a 115200 baudios.
// Imprime «ensayo,ms» en cada ensayo (ms vacío si se perdió). Copia todo a arduino.csv.

#include <Servo.h>

// 'T' = toque → pantalla o toque → sonido (prueba «toque» o «audio»); 'A' = aparición → toque («aparicion»).
const char PRUEBA = 'T';
const bool USAR_SERVO = false;  // true si el servo da los toques (solo con 'T')
const int SERVO_ARRIBA = 60;    // ángulos del servo: ajústalos para que el lápiz apenas toque el vidrio
const int SERVO_ABAJO = 80;
const int UMBRAL_PIEZO = 60;    // sube si cuenta golpes que no hubo; baja si no detecta los toques
const int MARGEN_SENSOR = 150;  // cuánto más que el reposo debe leer el sensor para contar

const int PIN_SENSOR = A0;
const int PIN_PIEZO = A1;
Servo servo;
int umbralSensor = 0;
int ensayo = 0;

void setup() {
  Serial.begin(115200);
  if (USAR_SERVO) { servo.attach(9); servo.write(SERVO_ARRIBA); }
  delay(1000);
  long suma = 0;
  for (int i = 0; i < 200; i++) { suma += analogRead(PIN_SENSOR); delay(2); }
  umbralSensor = suma / 200 + MARGEN_SENSOR;  // reposo (pantalla negra o silencio) + margen
  Serial.println("ensayo,ms");
}

bool esperar(int pin, int umbral, unsigned long desde, unsigned long maximoUs) {
  while (analogRead(pin) < umbral) {
    if (micros() - desde > maximoUs) return false;
  }
  return true;
}

void imprimir(float ms, bool ok) {
  Serial.print(ensayo);
  Serial.print(",");
  if (ok) Serial.println(ms, 2); else Serial.println();
}

void loop() {
  if (PRUEBA == 'T') {
    if (USAR_SERVO) { servo.write(SERVO_ABAJO); }
    // 1. El golpe en el vidrio.
    if (!esperar(PIN_PIEZO, UMBRAL_PIEZO, micros(), 3000000UL)) { if (USAR_SERVO) servo.write(SERVO_ARRIBA); delay(500); return; }
    unsigned long toque = micros();
    ensayo++;
    // 2. El cuadro blanco (o el sonido). Si no llega en 1 s, el ensayo queda vacío.
    bool ok = esperar(PIN_SENSOR, umbralSensor, toque, 1000000UL);
    imprimir((micros() - toque) / 1000.0, ok);
    if (USAR_SERVO) servo.write(SERVO_ARRIBA);
    delay(700);  // el cuadro se apaga a los 300 ms y el piezo deja de vibrar
  } else {
    // 1. Aparece el cuadro blanco: cada cuadro es un ensayo, como en la tableta.
    while (analogRead(PIN_SENSOR) < umbralSensor) {}
    unsigned long luz = micros();
    ensayo++;
    // 2. El dedo golpea el vidrio. Si no se detecta en 5 s, el ensayo queda vacío.
    bool ok = esperar(PIN_PIEZO, UMBRAL_PIEZO, luz, 5000000UL);
    imprimir((micros() - luz) / 1000.0, ok);
    while (analogRead(PIN_SENSOR) >= umbralSensor) {}
    delay(200);
  }
}
