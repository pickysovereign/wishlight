// A Thousand Lights: the board program
// Freenove ESP32-S3 WROOM, Arduino "esp32" package 3.x
//
// The board reads the light and temperature sensors, sends the readings to the
// website, animates the LED strip and plays the buzzer. The website decides
// everything else and sends short commands. The messages are listed in
// docs/03_backend.md and the wiring is in docs/06_tech_spec.md.
//
// Libraries: Adafruit NeoPixel, Adafruit AHTX0.
// Board settings: "ESP32S3 Dev Module", USB CDC On Boot: Enabled
// (the board is plugged into the chip's own USB port).

#include <Wire.h>
#include <Adafruit_NeoPixel.h>
#include <Adafruit_AHTX0.h>
#include "driver/gpio.h"

// The chip's own USB port (see rescueUsbInput below)
#if ARDUINO_USB_MODE && ARDUINO_USB_CDC_ON_BOOT
#include "hal/usb_serial_jtag_ll.h"
#define HAS_USB_JTAG 1
#endif

/* ===================== Settings ===================== */

// Pins (docs/06, Wiring)
const int PIN_LIGHT  = 1;    // photoresistor, read as an analog value
const int PIN_SDA    = 41;   // temperature sensor data
const int PIN_SCL    = 42;   // temperature sensor clock
const int PIN_LEDS   = 21;   // LED strip data in
const int PIN_BUZZER = 14;   // passive buzzer, through a 22 ohm resistor

const int NUM_LEDS = 10;
const uint8_t BRIGHTNESS_CAP = 102;   // 40% of 255, so USB can power the strip

// This wiring already gives a higher number for brighter light.
// Set to true if the sensor is ever wired the other way round.
const bool LIGHT_INVERT = false;
const int LIGHT_SAMPLES = 8;

// Timing, in milliseconds
const uint32_t READING_EVERY   = 50;     // send "S,light,temp"
const uint32_t TEMP_EVERY      = 250;    // read the AHT20
const uint32_t TEMP_STALE      = 1000;   // no fresh temperature for this long = "NA"
const uint32_t FRAME_EVERY     = 20;     // next LED frame
const uint32_t SITE_TIMEOUT    = 6000;   // nothing from the site: back to twinkling, silent
const uint32_t DRAIN_TIME      = 2000;   // LEDs drain after a release or a rise
const uint32_t FULL_RAMP       = 10000;  // full meter keeps getting brighter for this long
const uint32_t SPARKLE_TIME    = 1000;   // "NUDGE"
const uint32_t SWEEP_TIME      = 500;    // hello sweep after "HI"
const uint32_t HEARTBEAT_EVERY = 2000;   // while warming
const uint32_t TICK_SLOW       = 600;    // tick spacing at 0% charge
const uint32_t TICK_FAST       = 150;    // tick spacing at 99% charge

// Chimes: slow like a lullaby, each note fading as it rings (the same pace as the site's bells)
const uint16_t CHIME_STEP = 850;   // ms from the first note to the second
const float CHIME_DRAG = 0.12f;    // each later gap drags this much longer than the first
const uint16_t CHIME_LAST = 2200;  // ms the last note rings

// Buzzer loudness, as PWM duty out of 1023 (512 is the loudest)
const uint16_t VOL_LOUD = 512;
const uint16_t VOL_CHIME = 380;
const uint16_t VOL_TICK = 260;
const uint16_t VOL_SOFT = 110;

/* ===================== Types ===================== */

struct Rgb { float r, g, b; };
struct Note { uint16_t freq; uint16_t ms; uint16_t vol; };   // freq 0 = silence
struct Twinkle { bool on; uint32_t start; uint32_t dur; float peak; bool cool; };

/* ===================== Colours ===================== */

Rgb rgb255(int r, int g, int b) { return { r / 255.0f, g / 255.0f, b / 255.0f }; }

// The four light colours, the same as LIGHTS in site/sketch.js
const Rgb LIGHT_COLOURS[4] = {
  rgb255(255, 186, 96),    // 1 Candle gold
  rgb255(196, 216, 255),   // 2 Moon white
  rgb255(255, 128, 164),   // 3 Rose
  rgb255(96, 222, 172),    // 4 Jade
};
const Rgb GOLD      = rgb255(255, 200, 90);    // full meter, same as the site's dots
const Rgb AMBER     = rgb255(255, 138, 31);    // warming, same as the site's dots
const Rgb STAR_WARM = rgb255(255, 214, 160);   // idle twinkle
const Rgb STAR_COOL = rgb255(200, 215, 255);   // idle twinkle, now and then
const Rgb SPARK     = rgb255(255, 236, 205);   // nudge sparkle and hello sweep

/* ===================== Sounds ===================== */

// Note frequencies in Hz
const uint16_t NOTE_C4 = 262, NOTE_A4 = 440, NOTE_C5 = 523, NOTE_D5 = 587,
               NOTE_E5 = 659, NOTE_G5 = 784, NOTE_A5 = 880, NOTE_C6 = 1047,
               NOTE_D6 = 1175, NOTE_E6 = 1319, NOTE_G6 = 1568;

// The 10 chimes (docs/03, "The 10 chimes"). 0 marks the end of a shorter chime.
const uint16_t CHIMES[10][5] = {
  { NOTE_C5, NOTE_E5, NOTE_G5, NOTE_C6, 0 },         // 1 Moonrise
  { NOTE_G5, NOTE_E5, NOTE_D5, NOTE_E5, NOTE_C5 },   // 2 Paper Boat
  { NOTE_E6, NOTE_G6, NOTE_E6, 0, 0 },               // 3 Firefly
  { NOTE_A5, NOTE_G5, NOTE_E5, NOTE_G5, NOTE_A5 },   // 4 Plum Rain
  { NOTE_C6, NOTE_G5, NOTE_C6, 0, 0 },               // 5 Bell Tower
  { NOTE_D5, NOTE_E5, NOTE_G5, NOTE_A5, NOTE_G5 },   // 6 River Lights
  { NOTE_G5, NOTE_A5, NOTE_C6, NOTE_D6, 0 },         // 7 Kite String
  { NOTE_E5, NOTE_D5, NOTE_E5, NOTE_G5, 0 },         // 8 Jade Step
  { NOTE_C5, NOTE_D5, NOTE_E5, NOTE_G5, NOTE_E5 },   // 9 Night Market
  { NOTE_A5, NOTE_G5, NOTE_E5, NOTE_G5, NOTE_C6 },   // 10 Homeward
};

const Note SOUND_DING[]  = { { NOTE_G6, 400, VOL_LOUD } };
const Note SOUND_EARLY[] = { { NOTE_E5, 180, VOL_LOUD }, { NOTE_A4, 260, VOL_LOUD } };
const Note SOUND_HEART[] = { { NOTE_C4, 60, VOL_SOFT }, { 0, 120, 0 }, { NOTE_C4, 60, VOL_SOFT } };
const Note SOUND_TICK[]  = { { 2000, 15, VOL_TICK } };

/* ===================== State ===================== */

Adafruit_NeoPixel strip(NUM_LEDS, PIN_LEDS, NEO_GRB + NEO_KHZ800);
Adafruit_AHTX0 aht;

enum Mode { MODE_IDLE, MODE_METER, MODE_FULL, MODE_WARM, MODE_DRAIN };
Mode mode = MODE_IDLE;

int meterLevel = 0;        // 0 to 100
bool meterFilling = false; // true for FILL (ticks), false for DRAIN (silent)
int meterColour = 1;       // 1 to 4
int warmHundredths = 0;    // 0 to 400
uint32_t fullSince = 0;
uint32_t drainStart = 0;
uint32_t nextTickAt = 0;
uint32_t nextBeatAt = 0;

Rgb base[NUM_LEDS];        // the current animation, before overlays
Rgb drainFrom[NUM_LEDS];   // what the strip showed when the drain began

Twinkle twinkles[NUM_LEDS];
uint32_t nextTwinkleAt = 0;

uint32_t sparkleStart = 0;
bool sparkleOn = false;
uint16_t sparkleOffset[NUM_LEDS];
uint32_t sweepStart = 0;
bool sweepOn = false;

const uint8_t SOUND_MAX = 40;
Note soundBuf[SOUND_MAX];
uint8_t soundLen = 0;
uint8_t soundPos = 0;
uint32_t noteStart = 0;

uint32_t lastMsgAt = 0;
bool siteQuiet = false;
bool siteHeard = false;      // has the site sent anything since power-on?
uint32_t nextHelloAt = 0;
uint32_t rxStuckSince = 0;
uint32_t lastReadingAt = 0;
uint32_t lastFrameAt = 0;

char lineBuf[40];
uint8_t lineLen = 0;

// Written by the temperature task, read by the main loop
volatile bool tempFound = false;
volatile float tempC = 0;
volatile uint32_t tempAt = 0;

/* ===================== Small helpers ===================== */

bool due(uint32_t now, uint32_t t) { return (int32_t)(now - t) >= 0; }
float clamp01(float v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
Rgb scale(Rgb c, float k) { return { c.r * k, c.g * k, c.b * k }; }
Rgb lighter(Rgb a, Rgb b) { return { max(a.r, b.r), max(a.g, b.g), max(a.b, b.b) }; }
uint8_t toByte(float v) { return (uint8_t)(clamp01(v) * 255.0f + 0.5f); }

/* ===================== Buzzer ===================== */

void buzzerNote(const Note &n) {
  if (n.freq == 0 || n.vol == 0) {
    ledcWrite(PIN_BUZZER, 0);
    return;
  }
  ledcChangeFrequency(PIN_BUZZER, n.freq, 10);
  ledcWrite(PIN_BUZZER, n.vol);
}

void stopSound() {
  soundLen = 0;
  ledcWrite(PIN_BUZZER, 0);
}

bool soundPlaying() { return soundLen > 0; }

void playSound(const Note *notes, uint8_t count, uint32_t now) {
  if (count > SOUND_MAX) count = SOUND_MAX;
  for (uint8_t i = 0; i < count; i++) soundBuf[i] = notes[i];
  soundLen = count;
  soundPos = 0;
  noteStart = now;
  buzzerNote(soundBuf[0]);
}

// A chime, slow like a lullaby: 0.85 s from the first note to the second, each later gap
// dragging 12% longer, each note fading as it rings like a struck bell, with a short breath
// of silence before the next. The last note rings for 2.2 s. The buzzer cannot really fade,
// so each note steps down through softer and softer volumes.
void playChime(int number, uint32_t now) {
  if (number < 1 || number > 10) return;
  const uint16_t *notes = CHIMES[number - 1];
  int count = 0;
  while (count < 5 && notes[count] != 0) count++;
  // Share of the note's time, and share of the full chime volume, for each step of the fade
  const float shape[4][2] = { { 0.18f, 1.0f }, { 0.22f, 0.6f }, { 0.28f, 0.34f }, { 0.32f, 0.16f } };
  Note seq[SOUND_MAX];
  uint8_t len = 0;
  for (int i = 0; i < count; i++) {
    bool last = (i == count - 1);
    uint16_t step = (uint16_t)(CHIME_STEP * (1 + CHIME_DRAG * i));        // dragging as it goes
    uint16_t ring = last ? CHIME_LAST : step - 60;                        // 60 ms breath between notes
    for (int k = 0; k < 4; k++) {
      seq[len++] = { notes[i], (uint16_t)(ring * shape[k][0]), (uint16_t)(VOL_CHIME * shape[k][1]) };
    }
    if (!last) seq[len++] = { 0, 60, 0 };
  }
  playSound(seq, len, now);
}

void updateSound(uint32_t now) {
  if (!soundLen) return;
  while (soundLen && (now - noteStart) >= soundBuf[soundPos].ms) {
    noteStart += soundBuf[soundPos].ms;
    soundPos++;
    if (soundPos >= soundLen) {
      stopSound();
      return;
    }
    buzzerNote(soundBuf[soundPos]);
  }
}

// Ticks while the meter fills, and the heartbeat while warming. Both only play
// in the gaps between other sounds.
void updateLoops(uint32_t now) {
  if (mode == MODE_METER && meterFilling && due(now, nextTickAt)) {
    if (!soundPlaying()) playSound(SOUND_TICK, 1, now);
    float k = min(meterLevel, 99) / 99.0f;
    nextTickAt = now + (uint32_t)(TICK_SLOW + (float)((int)TICK_FAST - (int)TICK_SLOW) * k);
  }
  if (mode == MODE_WARM && due(now, nextBeatAt)) {
    if (!soundPlaying()) playSound(SOUND_HEART, 3, now);
    nextBeatAt = now + HEARTBEAT_EVERY;
  }
}

/* ===================== LED animations ===================== */

void renderIdle(uint32_t now) {
  if (due(now, nextTwinkleAt)) {
    int i = random(NUM_LEDS);
    if (!twinkles[i].on) {
      twinkles[i] = { true, now, (uint32_t)random(2500, 4500), random(35, 90) / 100.0f, random(4) == 0 };
    }
    nextTwinkleAt = now + random(450, 1300);
  }
  for (int i = 0; i < NUM_LEDS; i++) {
    Twinkle &t = twinkles[i];
    base[i] = { 0, 0, 0 };
    if (!t.on) continue;
    float p = (now - t.start) / (float)t.dur;
    if (p >= 1) { t.on = false; continue; }
    float s = sinf(PI * p);
    base[i] = scale(t.cool ? STAR_COOL : STAR_WARM, t.peak * s * s);
  }
}

// A meter from the LED nearest the board, with the last LED partly lit
void renderMeter(float lit, Rgb colour) {
  for (int i = 0; i < NUM_LEDS; i++) base[i] = scale(colour, clamp01(lit - i));
}

void renderFull(uint32_t now) {
  float ramp = clamp01((now - fullSince) / (float)FULL_RAMP);
  float breath = 0.65f + 0.35f * sinf(now / 1000.0f * 3.0f);
  float level = (0.45f + 0.55f * ramp) * breath;
  for (int i = 0; i < NUM_LEDS; i++) base[i] = scale(GOLD, level);
}

void renderWarm(uint32_t now) {
  float lit = warmHundredths / 40.0f;   // one amber LED per 0.4 degrees
  for (int i = 0; i < NUM_LEDS; i++) {
    float ember = 0.86f + 0.14f * sinf(now * 0.004f + i * 1.7f) * sinf(now * 0.0023f + i);
    base[i] = scale(AMBER, clamp01(lit - i) * ember);
  }
}

// Empties from the far end towards the board, then twinkles
void renderDrain(uint32_t now) {
  float p = (now - drainStart) / (float)DRAIN_TIME;
  if (p >= 1) {
    mode = MODE_IDLE;
    renderIdle(now);
    return;
  }
  float remaining = NUM_LEDS * (1 - p);
  for (int i = 0; i < NUM_LEDS; i++) base[i] = scale(drainFrom[i], clamp01(remaining - i));
}

void startDrain(uint32_t now) {
  for (int i = 0; i < NUM_LEDS; i++) drainFrom[i] = base[i];
  drainStart = now;
  mode = MODE_DRAIN;
}

void drawFrame(uint32_t now) {
  switch (mode) {
    case MODE_IDLE:  renderIdle(now); break;
    case MODE_METER: renderMeter(meterLevel / 10.0f, LIGHT_COLOURS[meterColour - 1]); break;
    case MODE_FULL:  renderFull(now); break;
    case MODE_WARM:  renderWarm(now); break;
    case MODE_DRAIN: renderDrain(now); break;
  }

  Rgb out[NUM_LEDS];
  for (int i = 0; i < NUM_LEDS; i++) out[i] = base[i];

  // Hello sweep: one soft light runs along the strip
  if (sweepOn) {
    float p = (now - sweepStart) / (float)SWEEP_TIME;
    if (p >= 1) sweepOn = false;
    else {
      float head = p * (NUM_LEDS + 2);
      for (int i = 0; i < NUM_LEDS; i++) {
        float d = head - i;
        if (d >= 0 && d < 3) out[i] = lighter(out[i], scale(SPARK, 0.8f * (1 - d / 3)));
      }
    }
  }

  // Nudge sparkle: each LED flashes once at its own moment
  if (sparkleOn) {
    uint32_t e = now - sparkleStart;
    if (e >= SPARKLE_TIME) sparkleOn = false;
    else {
      for (int i = 0; i < NUM_LEDS; i++) {
        float q = ((int32_t)e - sparkleOffset[i]) / 350.0f;
        if (q > 0 && q < 1) out[i] = lighter(out[i], scale(SPARK, 0.9f * sinf(PI * q)));
      }
    }
  }

  for (int i = 0; i < NUM_LEDS; i++) {
    strip.setPixelColor(i,
      Adafruit_NeoPixel::gamma8(toByte(out[i].r)),
      Adafruit_NeoPixel::gamma8(toByte(out[i].g)),
      Adafruit_NeoPixel::gamma8(toByte(out[i].b)));
  }
  strip.show();
}

/* ===================== Sensors ===================== */

int readLight() {
  uint32_t sum = 0;
  for (int i = 0; i < LIGHT_SAMPLES; i++) sum += analogRead(PIN_LIGHT);
  int v = sum / LIGHT_SAMPLES;
  return LIGHT_INVERT ? 4095 - v : v;
}

// The AHT20 takes about 80 ms per reading, so it is read on the chip's other
// core. That way the LEDs and sounds never wait for it.
void tempTask(void *) {
  TickType_t last = xTaskGetTickCount();
  for (;;) {
    if (!tempFound) {
      if (aht.begin(&Wire)) tempFound = true;
      else { vTaskDelay(pdMS_TO_TICKS(2000)); last = xTaskGetTickCount(); continue; }
    }
    sensors_event_t humidity, temp;
    if (aht.getEvent(&humidity, &temp)) {
      tempC = temp.temperature;
      tempAt = millis();
    }
    vTaskDelayUntil(&last, pdMS_TO_TICKS(TEMP_EVERY));
  }
}

bool tempFresh(uint32_t now) {
  return tempFound && tempAt != 0 && (now - tempAt) < TEMP_STALE;
}

void sendReading(uint32_t now) {
  int light = readLight();
  if (tempFresh(now)) Serial.printf("S,%d,%.2f\n", light, (float)tempC);
  else Serial.printf("S,%d,NA\n", light);
}

/* ===================== Commands from the site ===================== */

void goIdle() {
  if (mode != MODE_DRAIN) mode = MODE_IDLE;
}

void handleLine(char *line, uint32_t now) {
  lastMsgAt = now;
  siteQuiet = false;
  siteHeard = true;

  int arg = -1;
  char *comma = strchr(line, ',');
  if (comma) {
    *comma = 0;
    arg = atoi(comma + 1);
  }

  if (!strcmp(line, "HI")) {
    Serial.println("HELLO,ATL,1");
    if (!tempFound) Serial.println("E,TEMP");
    sweepOn = true;
    sweepStart = now;
  } else if (!strcmp(line, "PING")) {
    // Keep-alive only
  } else if (!strcmp(line, "IDLE")) {
    goIdle();   // a drain already under way finishes first, then twinkles
  } else if (!strcmp(line, "FILL") && arg >= 0) {
    if (!(mode == MODE_METER && meterFilling)) nextTickAt = now;
    mode = MODE_METER;
    meterFilling = true;
    meterLevel = constrain(arg, 0, 100);
  } else if (!strcmp(line, "DRAIN") && arg >= 0) {
    mode = MODE_METER;
    meterFilling = false;
    meterLevel = constrain(arg, 0, 100);
  } else if (!strcmp(line, "EARLY")) {
    playSound(SOUND_EARLY, 2, now);
  } else if (!strcmp(line, "FULL")) {
    if (mode != MODE_FULL) {   // a repeat after reconnecting does not ding again
      playSound(SOUND_DING, 1, now);
      mode = MODE_FULL;
      fullSince = now;
    }
  } else if (!strcmp(line, "COLOR") && arg >= 1 && arg <= 4) {
    meterColour = arg;
  } else if (!strcmp(line, "RELEASE")) {
    playChime(arg, now);
    startDrain(now);
  } else if (!strcmp(line, "WARM") && arg >= 0) {
    if (mode != MODE_WARM) nextBeatAt = now;
    mode = MODE_WARM;
    warmHundredths = constrain(arg, 0, 400);
  } else if (!strcmp(line, "RISE")) {
    playChime(arg, now);   // replaces any heartbeat still sounding
    startDrain(now);
  } else if (!strcmp(line, "CHIME")) {
    playChime(arg, now);
  } else if (!strcmp(line, "NUDGE")) {
    for (int i = 0; i < NUM_LEDS; i++) sparkleOffset[i] = random(0, 600);
    sparkleOn = true;
    sparkleStart = now;
  }
}

void feedChar(char c, uint32_t now) {
  if (c == '\r') return;
  if (c == '\n') {
    lineBuf[lineLen] = 0;
    if (lineLen) handleLine(lineBuf, now);
    lineLen = 0;
  } else if (lineLen < sizeof(lineBuf) - 1) {
    lineBuf[lineLen++] = c;
  } else {
    lineLen = 0;   // too long to be a real command
  }
}

void readSerial(uint32_t now) {
  while (Serial.available()) feedChar(Serial.read(), now);
}

// When a page opens the port, the board may restart, and the page's first
// message can land in the USB inbox while the board is still starting up.
// The USB driver then never reads it, and the inbox stays full, so nothing
// else the page sends can get in. If data sits unread for 30 ms, read it here.
void rescueUsbInput(uint32_t now) {
#ifdef HAS_USB_JTAG
  if (!usb_serial_jtag_ll_rxfifo_data_available()) {
    rxStuckSince = 0;
    return;
  }
  if (rxStuckSince == 0) {
    rxStuckSince = now | 1;   // never 0, so it reads as "started"
    return;
  }
  if (now - rxStuckSince < 30) return;
  uint8_t buf[64];
  usb_serial_jtag_ll_disable_intr_mask(USB_SERIAL_JTAG_INTR_SERIAL_OUT_RECV_PKT);
  uint32_t n = usb_serial_jtag_ll_read_rxfifo(buf, sizeof(buf));
  usb_serial_jtag_ll_ena_intr_mask(USB_SERIAL_JTAG_INTR_SERIAL_OUT_RECV_PKT);
  for (uint32_t i = 0; i < n; i++) feedChar((char)buf[i], now);
  rxStuckSince = 0;
#endif
}

/* ===================== Setup and loop ===================== */

void setup() {
  Serial.begin(115200);
#if ARDUINO_USB_MODE && ARDUINO_USB_CDC_ON_BOOT
  Serial.setTxTimeoutMs(0);   // never wait if no page is listening
#endif
  randomSeed(esp_random());

  // LED strip: all off, brightness capped
  strip.begin();
  strip.setBrightness(BRIGHTNESS_CAP);
  strip.clear();
  strip.show();

  // Buzzer: silent, and with a low drive strength so the pin stays within
  // its current limit with only 22 ohms in line
  ledcAttach(PIN_BUZZER, 2000, 10);
  ledcWrite(PIN_BUZZER, 0);
  gpio_set_drive_capability((gpio_num_t)PIN_BUZZER, GPIO_DRIVE_CAP_1);

  analogReadResolution(12);

  // Temperature sensor on GPIO 41 and 42
  Wire.begin(PIN_SDA, PIN_SCL);
  tempFound = aht.begin(&Wire);
  xTaskCreatePinnedToCore(tempTask, "temp", 4096, nullptr, 1, nullptr, 0);

  Serial.println("HELLO,ATL,1");
  if (!tempFound) Serial.println("E,TEMP");

  uint32_t now = millis();
  lastMsgAt = now;
  lastReadingAt = now;
  lastFrameAt = now;
  nextTwinkleAt = now;
  nextHelloAt = now + 1000;
}

void loop() {
  uint32_t now = millis();

  readSerial(now);
  rescueUsbInput(now);

  // Until the site says something, keep saying hello once a second, in case
  // its greeting arrived while the board was still starting up.
  if (!siteHeard && due(now, nextHelloAt)) {
    Serial.println("HELLO,ATL,1");
    nextHelloAt = now + 1000;
  }

  if (!siteQuiet && now - lastMsgAt > SITE_TIMEOUT) {
    siteQuiet = true;
    mode = MODE_IDLE;
    stopSound();
  }

  updateLoops(now);
  updateSound(now);

  if (now - lastReadingAt >= READING_EVERY) {
    lastReadingAt += READING_EVERY;
    if (now - lastReadingAt >= READING_EVERY) lastReadingAt = now;   // catch up after a stall
    sendReading(now);
  }

  if (now - lastFrameAt >= FRAME_EVERY) {
    lastFrameAt = now;
    drawFrame(now);
  }
}
