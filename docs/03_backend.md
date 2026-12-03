# 03 Backend: A Thousand Lights

This document describes everything that runs out of sight: in the browser behind the screen, on the ESP32-S3 board, and in the browser's storage. There is no server.

Nobody logs in.

---

## What runs out of sight, in order

### A. When the page opens

1. The browser loads the three site files, then p5.js and two fonts from the web. If p5.js has not loaded after 10 s, the failure screen shows and nothing else runs.
2. The site checks that the browser's storage can be used. If it cannot, it carries on with memory only and shows a notice.
3. The site reads the saved sky.
   - If there is none, it writes the 4 fixed lanterns as the starting sky.
   - If the saved text cannot be read, it keeps a copy under a backup name, resets the sky to the 4 fixed lanterns, and shows a notice.
4. The site reads the total time on the site (0 if missing) and the mute setting (off if missing).
5. The site announces itself to other open tabs of the same site. If another tab answers within 0.5 s, it shows a notice.
6. The site starts a new visit with a new random visit code.
7. The site checks whether the browser has Web Serial.
   - If not, the plug icon shows the crossed-out state, a notice appears, and the site runs in mouse mode.
   - If yes, it asks Chrome for a port that was allowed before. If one exists, it opens it at 115200 baud, sends a greeting, and waits up to 3 s for the board's hello.
8. The Welcome screen starts: stars, the moon at today's phase, lanterns at three depths, title. The "Make a wish" timer (1 s) and the first shooting star timer (10 to 15 s) start.
9. On the first click anywhere, the site starts the browser's audio and fades in the ambient music, unless sound is muted.

### B. Every frame, about 60 times a second

1. Read every complete line that arrived from the board and update the latest light and temperature readings.
2. Work out whether the light sensor is covered and whether a warming is under way (rules below), and combine this with the mouse.
3. Apply the current screen's rules: charge level, extra seconds, warmth gained.
4. Send the board a command if something changed, at most 20 commands a second.
5. Draw the sky, lanterns, fish, clouds and effects. Only lanterns within one screen of the view are drawn in full.

### C. On timers

| Every | What happens |
|---|---|
| 1 s | If the tab is visible, add 1 to the total time on the site. |
| 10 s | Save the total time on the site. |
| 180 s of total time | If there are fewer than 10 default lanterns, make a new generated lantern, save it, and let it rise from the bottom over 6 s. |
| 2 s | Send the board a keep-alive. Check that a reading arrived in the last 2 s. If not, start reconnecting. |
| 2 s, while reconnecting | Try to reopen the board's port. |
| 10 s | Re-measure the room light level, if nobody is charging or warming and the sensor is not covered. |
| 10 to 15 s, on Welcome | Send a shooting star across, unless the lucky phrase is showing. |
| 7 s with no input, on Sky | Send a school of 9 golden fish across, in a direction different from last time. Repeat every 7 s while there is still no input, with at most 3 schools in the sky at once. |
| Always, on Sky | Drift the clouds slowly to the right. A cloud that leaves on the right comes back on the left with a new shape. |

### D. When the visitor finishes something

**On release:**
1. Build the lantern record from the menu choices.
2. If the name is empty, make a random "Adjective Creature" name.
3. Pick a chime from 1 to 10, different from the chime of the most recently made lantern.
4. Pick a spot across the sky (rule below).
5. Work out the height from the extra seconds held after full.
6. Save the whole sky.
7. Tell the board to play the chime and drain the LEDs.
8. Animate the rise. The view follows. Then switch to the Sky screen.

**When a warming ends:**
1. Work out the warmth gained and the lift.
2. Raise the lantern's height, never above 95%.
3. Add 1 to its warmth count.
4. If its height is now 95%, mark it as a star.
5. Save the whole sky.
6. Tell the board to play the lantern's chime and drain the LEDs.
7. Animate the rise, or the change into a star.

**When the host removes a lantern or resets the sky:**
1. Ask for confirmation in the browser's confirm box.
2. Remove the lantern, or replace the sky with the 4 fixed lanterns and set the total time on the site to 0.
3. Save. After a reset, go to Welcome.

### E. On the board

1. **Power on:** set up the 10-LED strip with a 40% brightness cap and all LEDs off. Start the two-wire (I2C) connection on GPIO 41 and 42. Look for the AHT20 temperature sensor. If it is missing, send the temperature error message. Set up the buzzer. Send the hello message.
2. **Every 50 ms:** read the light sensor 8 times and average it. Flip it if needed, so that brighter always means a higher number. Send the reading together with the latest temperature.
3. **Every 250 ms:** read the AHT20. If the read fails, the temperature becomes "NA" until a read succeeds.
4. **Whenever a line arrives:** carry out the command (table below).
5. **Every 20 ms:** draw the next frame of the current LED animation.
6. **All the time:** play the current sound pattern note by note, without pausing anything else.
7. **If nothing arrives from the site for 6 s:** return to the night-sky twinkle and stop all sounds.

---

## The rules behind the numbers

### Light sensor

- The board sends brightness from 0 to 4095, where a higher number means brighter.
- **Room level** is the average of the last 2 s of readings. It is first measured during the 2 s after the board connects. It is re-measured every 10 s, but only while the sensor is uncovered, nobody is charging or warming, and at least 2 s have passed since the last uncover.
- **Covered** means the reading stays below 40% of the room level for 0.2 s (4 readings in a row).
- **Uncovered** means the reading stays above 60% of the room level for 0.2 s.
- Between 40% and 60%, the sensor keeps its last state, so a hand hovering at the edge does not flicker.

### Charging

- While the sensor is covered or the mouse is held on the lantern, the charge rises by 20% per second, up to 100%. Both together still give 20% per second.
- While neither is active and the charge is under 100%, it falls by 10% per second, down to 0%. The moment of letting go sends one early let-go message to the board.
- When the charge reaches 100%, the board plays the ding, and a counter of extra seconds starts. It runs only while the sensor stays covered or the mouse stays held, up to 10 s.
- Letting go at 100% releases the lantern.
- **Height** = 30% + 6.5% for each extra second, so 30% at 0 s and 95% at 10 s.
- **Hold time** = all the seconds the sensor was covered or the mouse held during this charge, including refills after an early let-go. It is saved with the lantern.

### Warming

- Only lanterns that are not from this visit and are not stars can be warmed.
- When a warmable pop-up opens, the **start point** is the average temperature of the last 1 s. Until warming begins, the start point follows the reading downwards, so leftover warmth from the last person does not count.
- **Warming begins** when the reading reaches the start point + 0.3 °C, or when the mouse has been held on the lantern for 0.9 s.
- The **peak** is the highest reading since warming began.
- **Sensor warmth gained** = peak − start point. **Mouse warmth gained** = seconds held ÷ 3, in °C. When both are used, the larger one counts.
- **Warming ends** when every input in use has stopped. The sensor stops when its reading falls 0.3 °C below the peak. The mouse stops when it is released. Either way, warming always ends 30 s after it began.
- **Lift** = 5% of the sky for each 1 °C gained, at most 20%.
- **New height** = old height + lift, at most 95%. A lantern that ends a warming at 95% becomes a star.
- **LEDs during warming:** one amber LED for each 0.4 °C gained, all 10 at 4 °C.

### Default lanterns

- The 4 fixed lanterns are always there and can never be removed, except by resetting.
- Every time the total time on the site passes another 180 s, and there are fewer than 10 default lanterns, one generated lantern is made.
- It takes a random unused name and wish from the pool of 12, a random shape, colour, pattern, charm, light, flicker and chime, a random height from 10% to 80%, a random warmth count from 0 to 6, and a spot chosen by the rule below.
- At most 6 are made, so 10 defaults in total, reached after 18 minutes on the site.

### Where a new lantern goes across the sky

The site tries 10 random spots between 6% and 94% of the sky's width (between the sidebar and the height bar). It picks the spot farthest from any lantern within 5% of the same height.

### Visits

- A visit starts each time the Welcome screen appears, including after a reload.
- Each lantern made by a visitor stores the visit code it was made in.
- A lantern is "yours" when its visit code matches the current one.

### Two tabs

- Each tab announces itself on opening. A tab that hears another one shows a notice.
- When one tab saves the sky, the other tab hears about it and reloads the sky from storage, so neither overwrites the other's lanterns.

---

## Messages

All board messages are short lines of text ending in a new line, sent over the USB cable at 115200 baud.

### From the board to the site

| Message | Sent when | What the site does |
|---|---|---|
| "HELLO,ATL,1" | On power-on, and in reply to "HI" | Marks the board as connected. Turns the plug dot gold. Sends the command for the current screen. Starts measuring the room light. |
| "S,2310,22.47" (light from 0 to 4095, then temperature in °C) | Every 50 ms | Updates the readings. |
| "S,2310,NA" | Every 50 ms while the temperature sensor fails to read | Shows the warmth sensor notice if this lasts 1 s, and switches warming to mouse mode. |
| "E,TEMP" | On power-on, if the AHT20 is not found | Shows the warmth sensor notice and switches warming to mouse mode. |

### From the site to the board

| Message | Sent when | What the board does |
|---|---|---|
| "HI" | Right after the port opens | Replies "HELLO,ATL,1". |
| "PING" | Every 2 s | Resets its 6 s countdown back to idle. No reply. |
| "IDLE" | On Welcome, Customize, Sky, after the Home icon, and after reconnecting on those screens | Slow night-sky twinkle. No sound. |
| "FILL,45" (charge from 0 to 100) | While the charge is rising, whenever it changes by 1 or more | Lights the meter in the lantern's light colour, from the LED nearest the board, with the last LED at partial brightness. Ticks at a pace from 0.6 s apart at 0 to 0.15 s apart at 99. |
| "EARLY" | Once, at the moment of an early let-go | Plays two falling notes. |
| "DRAIN,38" (charge from 0 to 100) | While the charge is falling | Shows the lower meter. No sound. |
| "FULL" | Once, when the charge reaches 100% | Plays the ding. All 10 LEDs breathe gold, slowly getting brighter over the next 10 s. |
| "COLOR,1" (light colour 1 to 4) | When Charging starts | Uses this light colour for the meter: 1 Candle gold, 2 Moon white, 3 Rose, 4 Jade. |
| "RELEASE,7" (chime 1 to 10) | When the lantern is released | Plays that chime. Drains the LEDs in 2 s, then twinkles. |
| "WARM,160" (warmth gained in hundredths of a degree, 0 to 400) | During warming, up to 4 times a second | Lights one amber LED per 40 hundredths. Plays a soft double heartbeat every 2 s. |
| "RISE,7" (chime 1 to 10) | When a warming ends with a lift | Stops the heartbeat. Plays that chime. Drains the amber LEDs in 2 s, then twinkles. |
| "CHIME,7" (chime 1 to 10) | When a lantern or star is clicked | Plays that chime. The LEDs stay as they are. |
| "NUDGE" | When a nudge message shows | All LEDs sparkle once over 1 s, then return to what they were doing. |

### Between the site and the browser

| Sender | Receiver | Message | When |
|---|---|---|---|
| Site | Chrome | Ask for the board's port, which opens the port picker | When the plug icon is clicked and no board is connected |
| Chrome | Site | The chosen port, or nothing if cancelled | After the picker closes |
| Site | Chrome | List of ports allowed before | On page open, and every 2 s while reconnecting |
| Site | Browser storage | Save the sky, total time or mute setting | After every release, warming, new generated lantern, host removal or reset; total time every 10 s; mute on each toggle |
| Browser storage | Site | The saved sky, total time and mute setting | On page open |
| Browser storage | Other tab | "The sky changed" | Whenever one tab saves the sky |
| Site tab | Other site tabs | "Hello" and "I'm here" on a shared channel | When a tab opens |
| Site | Web (jsDelivr, Google Fonts) | Requests for p5.js and two fonts | On page open only |

No message ever leaves the laptop with a wish, a name or a reading in it.

---

## What it remembers

### Kept after the page closes (browser storage on this laptop)

| Name | What kind of value | Starts as | Kept after closing? |
|---|---|---|---|
| The sky ("atl.sky") | A list of lantern records, stored as text | The 4 fixed lanterns | Yes |
| Total time on the site ("atl.timeOnSite") | Whole number of seconds | 0 | Yes |
| Sound muted ("atl.muted") | True or false | False | Yes |
| Storage version ("atl.version") | Whole number | 1 | Yes |
| Broken sky backup ("atl.sky.broken") | Text | Does not exist; made only if the saved sky could not be read | Yes |

### Each lantern record

| Field | What kind of value | Starts as |
|---|---|---|
| Lantern code | Text, unique | Made when the lantern is created |
| Kind | Text: fixed, generated or visitor | Set when created |
| Name | Text, up to 24 characters | The typed name, a random name, or the default's name |
| Name was random | True or false | True if the signature was empty |
| Wish | Text, 1 to 80 characters | The typed wish |
| Shape | Whole number 1 to 6: Round, Oval, Tall, Palace, Star, Lotus | 1 (Round) |
| Colour | Whole number 1 to 5 | 1 (Lantern red) |
| Pattern | Whole number 1 to 8: Plain, Moon and clouds, Plum blossoms, Waves, Bamboo, Orchid, Butterflies, Ink mountains. All sit over the paper's faint ginkgo | 1 (Plain) |
| Charm | Whole number 1 to 5: 1 Red knot tassel (luck and love), 2 Jade bead (health), 3 Golden coin (prosperity), 4 Little fish (abundance), 5 Paper crane (healing and peace) | 1 (Red knot tassel) |
| Light | Whole number 1 to 4: 1 Candle gold, 2 Moon white, 3 Rose, 4 Jade | 1 (Candle gold); also given to lanterns saved before this field existed |
| Flicker | Whole number 1 to 2: 1 Steady, 2 Breathing | 1 (Steady); also given to lanterns saved before this field existed |
| Chime | Whole number 1 to 10 | Picked at random |
| Across | Decimal, 6 to 94 (% of the sky's width) | Picked by the spot rule |
| Height | Decimal, 0 to 95 (% of the sky's height) | From the release or generation rule |
| Is a star | True or false | False |
| Warmth count | Whole number | 0 for visitors, set for defaults |
| Hold time | Decimal seconds, visitors only | Measured during charging |
| Visit code | Text, visitors only | The visit it was made in |
| Pool number | Whole number 1 to 12, generated only | Picked from the unused pool |
| Made at | Date and time | The moment it was created |

### Kept only while the page is open

| Name | What kind of value | Starts as |
|---|---|---|
| Current screen | Text: welcome, customize, charging, release, sky | Welcome |
| Visit code | Text | A new random code each time Welcome shows |
| Unfinished lantern | A lantern record without a code | The default lantern |
| Charge level | Decimal 0 to 100 | 0 |
| Extra seconds after full | Decimal 0 to 10 | 0 |
| Hold time so far | Decimal seconds | 0 |
| Sensor covered | True or false | False |
| Mouse held on a lantern | True or false | False |
| Room light level | Whole number 0 to 4095 | Empty until measured |
| Latest light reading | Whole number 0 to 4095 | Empty |
| Latest temperature | Decimal °C, or empty | Empty |
| Warming start point and peak | Decimal °C | Empty |
| Warming under way | True or false | False |
| Open lantern | A lantern code, or empty | Empty |
| Board status | Text: none, connecting, connected, reconnecting, unsupported | None |
| Time of last input | Time | Page open |
| Last fish direction | Whole number 1 to 8 | Empty |
| View position | Decimal, 0 (bottom) to 2 screens scrolled | 0 |
| Welcome scenery | The 26 far and 3 near decorative lanterns, and the moon's phase (0 new, 0.5 full) | Made when the page opens; far looks are random each time |
| Parallax offset and its speed | Two decimals each, about -1 to 1, springing towards the cursor plus a slow sway | 0, 0 |
| Charm filter | Whole number 0 to 4: 0 shows every wish, 1 to 4 only that charm's | 0, and back to 0 whenever the Sky screen is left |
| Audio started | True or false | False |
| Host reset armed | Time of the first Shift+R, or empty | Empty |

### Kept on the board (lost when it is unplugged)

| Name | What kind of value | Starts as |
|---|---|---|
| LED mode | Text: idle, fill, drain, full, warm, release | Idle |
| Meter level | Whole number 0 to 100 | 0 |
| Meter colour | Whole number 1 to 4 (the light colour) | 1 |
| Sound playing | A note list and position | Nothing |
| Time of last message from the site | Time | Power-on |
| Latest temperature | Decimal °C, or NA | NA until the first read |

The board saves nothing permanently.

### Kept by Chrome

| Name | What kind of value | Starts as | Kept after closing? |
|---|---|---|---|
| Permission to use the board's USB port | Chrome's own record | Not allowed | Yes, until it is removed in Chrome's site settings |

---

## Starting data

### The 4 fixed lanterns

| Name | Wish | Tone | Shape | Colour | Pattern | Charm | Light | Chime | Height | Across | Warmed |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Anonymous | "I hope Mom's treatment works, so we can watch the lanterns together next year." | Sincere and hopeful | Round | Rice paper | Moon and clouds | Red knot tassel | Moon white, breathing | 1 | 45% | 30% | 7 |
| Hopeful Seagull | "I wish I will pass my exams this year!! Please!! I'll even read the textbook!!" | Comedic and desperate | Star | Amber gold | Plain | Golden coin | Candle gold, steady | 7 | 18% | 68% | 3 |
| Grandma Wen, 81 | "I have all I need. I only wish my grandchildren meet kind people everywhere." | Content and caring | Palace | Lantern red | Plum blossoms | Jade bead | Candle gold, breathing | 5 | 70% | 50% | 12 |
| Bean, age 7 | "I wish our cat Dumpling could talk. Just once. To say sorry about the vase." | A child's whimsical wish | Oval | Peach blossom | Waves | Little fish | Rose, steady | 3 | 26% | 82% | 5 |

### The pool of 12 for generated lanterns

| # | Name | Wish |
|---|---|---|
| 1 | Sleepy Otter | "I wish for one whole weekend with no alarms. Just one. I'm begging." |
| 2 | Mei, 34 | "May my little bakery finally open in spring. The oven is ready, and so am I." |
| 3 | Lost Mitten | "I wish whoever finds my blue mitten gives it a warm home." |
| 4 | Brave Tadpole | "I wish I could tell her how I feel before graduation." |
| 5 | Grandpa Arman | "Let the apricot tree bloom again. My wife planted it in 1979." |
| 6 | Caffeinated Moth | "Please let my code work on the first try. Once. In my whole life." |
| 7 | Small Comet | "I wish my dad's flight home is on time this year." |
| 8 | Anonymous | "I want to forgive myself for last year. Slowly is okay." |
| 9 | Polite Goose | "I wish my neighbour's rooster would sleep in. Just on Sundays." |
| 10 | Nana Rose | "Healthy babies, full bellies, and a phone call from my son." |
| 11 | Wandering Dumpling | "I wish to see the northern lights before I turn 30." |
| 12 | Hopeful Lantern-Maker | "May everyone who reads this feel a little less alone tonight." |

### Random names

A random name is one word from each list, for example "Clumsy Koi". That gives 144 combinations.

| Adjectives | Creatures |
|---|---|
| Hopeful, Sleepy, Brave, Tiny, Wandering, Gentle, Curious, Lucky, Quiet, Dreamy, Clumsy, Starry | Seagull, Otter, Tadpole, Moth, Sparrow, Koi, Hedgehog, Firefly, Crane, Rabbit, Owl, Turtle |

### The 10 chimes

All chimes use the pentatonic scale C, D, E, G, A, so any of them sounds calm. They are played slowly, like a lullaby: the second note starts 0.85 s after the first, and each later gap drags 12% longer than the first (0.95 s, 1.06 s, 1.16 s), so the melody keeps slowing as it goes. Each note fades as it rings. On the laptop the notes start softly with a tiny slide up into their pitch, like a sung note, waver very slightly, and ring for 3 s so they overlap; the last rings for about 5 s. A warm low note (the last note two octaves down) swells underneath, and a slow, soft echo follows. A new chime gently fades out one that is still playing. On the buzzer each note steps down through softer volumes over its time, with a 60 ms breath before the next, and the last note rings for 2.2 s.

| # | Name | Notes |
|---|---|---|
| 1 | Moonrise | C5, E5, G5, C6 |
| 2 | Paper Boat | G5, E5, D5, E5, C5 |
| 3 | Firefly | E6, G6, E6 |
| 4 | Plum Rain | A5, G5, E5, G5, A5 |
| 5 | Bell Tower | C6, G5, C6 |
| 6 | River Lights | D5, E5, G5, A5, G5 |
| 7 | Kite String | G5, A5, C6, D6 |
| 8 | Jade Step | E5, D5, E5, G5 |
| 9 | Night Market | C5, D5, E5, G5, E5 |
| 10 | Homeward | A5, G5, E5, G5, C6 |

### Other sounds

| Sound | Notes |
|---|---|
| Tick | A 15 ms click at 2000 Hz |
| Ding | G6 for 0.4 s |
| Two falling notes | E5 for 0.18 s, then A4 for 0.26 s |
| Heartbeat | C4 for 60 ms, a 120 ms gap, C4 for 60 ms, every 2 s |

In mouse mode, the laptop plays the same notes as soft bells: a pure tone that fades out gently.

### Ambient music

Made live in the browser, with no audio file. Soft wind made of slowly shifting filtered noise, plus a slow pad that plays one random note from C, D, E, G, A in a low octave every 4 to 8 s. Each pad note swells in over 3 s and fades over 6 s. Overall volume is 30%.
