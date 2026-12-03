# 06 Tech spec: A Thousand Lights

This document covers the files, the framework and libraries with their reasons, the wiring, what is saved and where, and a Do list and a Do not list.

---

## Files

### The website: HTML, CSS and JavaScript in three files

| File | What it holds |
|---|---|
| index.html | The page skeleton: the space for the p5.js canvas, the sidebar, the customization menu, the Release button, the pop-up, the hint line and the notices. It links the fonts, style.css, p5.js and sketch.js. |
| style.css | The look of every HTML part: colours, fonts, the sidebar, the menu, buttons, the smoke pop-up, notices, and the fade and slide transitions. |
| sketch.js | Everything that moves and thinks: the p5.js drawing, the screens and their rules, the board connection, sound, and saving. Every number from 01 Overview sits in one settings block at the top, so it can be tuned in one place. |

### The board program: a separate Arduino sketch

| File | What it holds |
|---|---|
| a_thousand_lights_board.ino | Reads the light and temperature sensors, sends readings, animates the LED strip, plays buzzer sounds, and carries out the site's commands. |

### Folder layout

| Folder | Contents |
|---|---|
| docs | 01_overview.md to 07_acceptance_checks.md |
| site | index.html, style.css, sketch.js |
| board/a_thousand_lights_board | a_thousand_lights_board.ino |

---

## Framework and libraries

### Website

| Name | Used for | Reason |
|---|---|---|
| Framework: none | | The site is one canvas with a few HTML panels. A framework such as React or Vue would add a build step and nothing the canvas needs. |
| p5.js, an exact 1.11 version such as 1.11.1, loaded from jsDelivr | Drawing the sky, the moon, lanterns, stars, fish, clouds and smoke. The animation loop. Mouse input. Smooth natural motion from its noise function. | It is the Creative Coding course's tool, it draws fast on a canvas, and it makes organic motion simple. Version 1.11 is pinned because p5.js 2.0 changed how several features work. |
| Google Fonts: Cormorant Garamond | The title and the interface | An elegant serif that fits a lantern festival. |
| Google Fonts: Dancing Script | Wishes and the lucky phrase | The brief asks for wishes in cursive. |
| Sound library: none | | The browser's own Web Audio is enough for the music and bells, so p5.sound is not needed. |
| Animation library: none | | CSS transitions and p5.js cover every animation, so GSAP is not needed. |

These browser features are built into Chrome and Edge. They are not libraries and need no download.

| Browser feature | Used for |
|---|---|
| Web Serial | Talking to the board over the USB cable |
| Web Audio | Ambient music and the laptop bells |
| localStorage | Saving the sky, the total time on the site and the mute setting |
| Page Visibility | Pausing the time counter when the tab is hidden |
| BroadcastChannel | Noticing when the site is open in two tabs |

### Board

The author asked which libraries the ESP32-S3 needs. These are all of them.

| Name | Used for | Reason |
|---|---|---|
| Arduino IDE 2 | Writing and uploading the board program | Free, beginner friendly, and the most common tool for ESP32 boards. |
| "esp32" board package by Espressif Systems, version 3 or newer | Support for the ESP32-S3 chip. It already includes the two-wire (I2C) connection, analog reading for the light sensor, and the tone generator for the buzzer. | The official package from the chip's maker. |
| Adafruit NeoPixel | Driving the WS2812B LED strip | The standard, well-documented library for these LEDs, and it supports the ESP32-S3. |
| Adafruit AHTX0 | Reading the AHT20 temperature sensor | The official driver for AHT10 and AHT20 sensors. When installing, choose "Install all" so it also adds Adafruit BusIO and Adafruit Unified Sensor, which it needs. |
| Light sensor library: none | | The photoresistor is read with the board's built-in analog reading. |
| Buzzer library: none | | The board package's built-in tone generator plays the notes. |
| BMP280 library: none | | The module's pressure sensor is not used. |
| Wi-Fi, Bluetooth and camera libraries: none | | The board talks over USB only, and the camera is not used. |

### Setting up the Arduino IDE

1. Install Arduino IDE 2.
2. Open the Boards Manager, search for "esp32", and install "esp32 by Espressif Systems". If it does not appear, add Espressif's package link in Preferences, as described in Espressif's Arduino-ESP32 installation guide.
3. Open the Library Manager and install "Adafruit NeoPixel" and "Adafruit AHTX0", choosing "Install all".
4. Choose the board "ESP32S3 Dev Module" and the board's port.
5. The Freenove board has two USB-C ports. Use the same one for uploading and for the exhibition. If it is the chip's own USB port, set "USB CDC On Boot" to "Enabled". If it is the USB-to-serial port, leave it "Disabled".
6. Close the Serial Monitor before opening the site, because only one program can use the port at a time.

---

## Wiring

All parts share the board's ground.

| Part | Part pin | Board pin | Notes |
|---|---|---|---|
| Photoresistor on a two-wire cable, with a 10 kΩ resistor built into one wire | Either cable end | 3V3 | Use 3.3 V, never 5 V. The board's analog input cannot take more than 3.3 V. |
| | Other cable end | GPIO 1 | |
| 10 kΩ resistor (brown-black-orange) | | Between GPIO 1 and GND | Completes the light sensor: the cable is the top half, this resistor the bottom half. Brighter light gives a higher reading. Because of the cable's built-in resistor, readings top out near 2000 rather than 4095, which is fine because covering is judged against the room level. |
| AHT20 + BMP280 module | VCC or VIN | 3V3 | Follow the labels printed on the module, not the wire colours. The jumper colours change at the white adapter plug. |
| | GND | GND | |
| | SDA | GPIO 41 | |
| | SCL | GPIO 42 | |
| WS2812B strip, 10 LEDs | +5V | 5V | Brightness is capped at 40% in the program, so 10 LEDs draw at most about 240 mA, which USB can supply. Follow the pad labels: on this strip a black wire may be on +5V. |
| | GND | GND | |
| | DIN (data in) | GPIO 21, direct | The arrows on the strip point away from the board. No series resistor: the strip and board share USB power, so they switch on and off together. A 470 µF capacitor across 5V and GND is optional at 40% brightness. |
| Passive buzzer, bare, two legs | + | GPIO 14, through a 22 Ω resistor (red-red-black) | The program sets GPIO 14 to a low drive strength, so the pin stays within its current limit. |
| | − | GND | |

### Breadboard layout

Two breadboards sit side by side. The board's left pins are in column j of the left breadboard and its right pins in column a of the right breadboard, rows 1 to 20 (GND and 5V in row 1, TX and 3V3 in row 20). "Blue column" means the far-left power column next to the blue line (−), which is ground. The red (+) columns and the two middle power columns stay empty.

| Part | Holes |
|---|---|
| Ground line | Jumper from left f1 to the blue column |
| AHT20 | VDD (black cable wire) to right c20, GND (blue jumper) to the blue column, SDA (red jumper) to left i15, SCL (white jumper) to left i16. The adapter plug came with no pin for VDD, so a male jumper end is pushed into its empty socket. |
| LED strip | +5V (black) to right b1, GND (green) to the blue column, DIN (white) to left f4 |
| Light sensor | Brown cable end to right b20, black cable end to left i18. 10 kΩ from left f18 to left e18. Jumper from left a18 to the blue column. |
| Buzzer | 22 Ω from right e2 to right f2. Buzzer + in right j2, − in right j5, so the body clears column f. Jumper from right f5 to the blue column. |

### Pins to leave alone on this Freenove board

| Pins | Why |
|---|---|
| GPIO 4 to 13 and 15 to 18 | Used by the camera connector |
| GPIO 19 and 20 | The chip's own USB port |
| GPIO 35, 36, 37 | Used by the module's extra memory (marked with a star on the board) |
| GPIO 0, 3, 45, 46 | Start-up pins that decide how the chip boots |
| GPIO 2 | Wired to the on-board "IO2" LED |
| GPIO 48 | Wired to the on-board RGB LED |
| GPIO 38, 39, 40 | Used by the board's memory card slot |
| GPIO 43, 44 | TX and RX of the serial port |

---

## How the site and the board talk

| Setting | Value |
|---|---|
| Connection | USB cable, Web Serial |
| Speed | 115200 baud |
| Format | Short lines of plain text, one message per line |
| Board to site | A sensor reading every 50 ms, a hello on start-up, an error if the temperature sensor is missing |
| Site to board | A command whenever the screen or the charge changes, at most 20 a second, and a keep-alive every 2 s |

Every message is listed with its sender, receiver and meaning in 03 Backend.

---

## What is saved and where

| What | Where | Kept until |
|---|---|---|
| The sky: every lantern | localStorage in Chrome on this laptop, under "atl.sky" | Deleted by the host's reset, or by clearing the browser's site data |
| Total time on the site | localStorage, "atl.timeOnSite" | The host's reset, or clearing site data |
| Sound muted | localStorage, "atl.muted" | Changed by the visitor |
| Storage version | localStorage, "atl.version" | Never changes in version 1 |
| Backup of an unreadable sky | localStorage, "atl.sky.broken" | Removed by hand |
| Permission to use the board's port | Chrome's own site settings | Removed in Chrome's site settings |
| Everything else | Memory of the open page | The page closes |
| Anything on the board | Nothing is saved on the board | |

- localStorage holds about 5 MB per site. One lantern takes about 0.5 KB, so roughly 10,000 lanterns fit.
- Saved lanterns belong to the address the site was opened from. Always open it from the same address, or the sky will look empty.
- There is no server, no database, no cookie and no account. Nobody logs in.

---

## Running it at the exhibition

| Item | Setting |
|---|---|
| Browser | Chrome or Edge, version 89 or newer, on a desktop or laptop (the site also runs on phones, with touch and no board) |
| Address | A local web server (for example VS Code's Live Server extension on localhost) or an https address such as GitHub Pages. Web Serial only works on secure addresses. |
| Window | Full screen with F11 |
| Laptop | Sleep and screen saver turned off |
| First pairing | Click the plug icon once and choose the board. After that, the site reconnects by itself. |
| Performance target | 60 frames per second with 100 lanterns, and at least 30 with 500 |

---

## Do

1. Keep the website to exactly three files: index.html, style.css and sketch.js.
2. Load an exact p5.js 1.11 version from jsDelivr, never "latest".
3. Keep every tunable number in one settings block at the top of sketch.js, matching 01 Overview.
4. Do all sensor logic in the site, such as the covering rule and warmth gained. The board only reports readings and carries out commands, so tuning happens in one place.
5. Let the board animate its own LEDs and play its own sounds, so nothing stutters if the USB link is briefly busy.
6. Cap LED brightness at 40%.
7. Show wishes and names as plain text only.
8. Save after every release, warming, new generated lantern, host removal and reset, and save the total time every 10 s.
9. Draw in full only the lanterns within one screen of the view.
10. Keep the mouse working at every step, with or without the board.
11. Test with the board unplugged before every demo.
12. Turn off the laptop's sleep and screen saver, and run Chrome in full screen.
13. Use the same USB-C port for uploading and for the exhibition.

## Do not

1. Do not add a login, accounts, a server, a database, cookies or analytics.
2. Do not send wishes, names or readings anywhere off the laptop.
3. Do not use a framework such as React or Vue, or extra libraries such as jQuery, p5.sound or GSAP.
4. Do not use the board's camera, Wi-Fi or Bluetooth.
5. Do not power the sensors from 5 V.
6. Do not use the camera, USB, memory, start-up, on-board LED, memory card or serial pins listed above.
7. Do not run the LED strip at full brightness from USB.
8. Do not let one odd reading release a lantern. Covering and uncovering must each last 0.2 s.
9. Do not pause the drawing loop while waiting for the board.
10. Do not try to play sound before the visitor's first click.
11. Do not keep the Arduino Serial Monitor open while the site is running.
12. Do not change the site's address between exhibition days, or the saved sky will not appear.
