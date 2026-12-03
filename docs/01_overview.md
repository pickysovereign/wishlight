# 01 Overview: A Thousand Lights

A Thousand Lights is an interactive night sky. Visitors make a paper lantern, charge it by covering a light sensor with their hands, release their wish into the sky, and keep other people's wishes alive by warming a temperature sensor. Almost everything is done on an ESP32-S3 board with sensors, an LED strip and a buzzer. The result is shown on a laptop screen.

| Document | What it covers |
|---|---|
| 01 Overview | The ten questions, the numbers, the original brief and every decision from the Q&A |
| 02 Frontend | Every part the visitor sees and hears, with exact words |
| 03 Backend | What runs out of sight, every message, everything remembered |
| 04 Flow chart | Every action and question from start to finish |
| 05 Error states | What can go wrong, the exact messages, and the edge cases |
| 06 Tech spec | Files, libraries, wiring, storage, Do and Do not |
| 07 Acceptance checks | True-or-false sentences that prove it works |

---

## The ten questions

### 1. What is it, in one sentence?

A website on one exhibition laptop, driven by a Freenove ESP32-S3 board, where you make a lantern, charge it by covering a light sensor with your hands for 5 seconds, release your wish into a night sky three screens tall, and lift other people's lanterns higher by warming a temperature sensor with your hands.

### 2. Who is it for, and where will it be used?

- **Who:** exhibition visitors of any age, one at a time, sometimes two side by side.
- **Where:** a table with one laptop running Chrome in full screen, landscape, at least 960 × 600 pixels. The board sits beside the laptop, plugged in by one USB-C cable.
- **Light:** a normal room or classroom with the ceiling lights on.
- **Main way to play:** the board's sensors.
- **Fallback:** press and hold with the mouse. It works, but it is not the preferred way.
- **Internet:** needed, because p5.js and two fonts load from the web.
- **Also works on phones and tablets,** upright or on their side, with touch instead of the board: tap to read, drag to scroll the sky, press and hold to charge and to warm. Phones cannot reach the board, because Web Serial is only on computers. Firefox and Safari also have no Web Serial, so there too the site runs with the mouse or touch.

### 3. What does the visitor do first?

1. They see the Welcome screen: a starry sky with a soft moon at today's real phase, and lanterns at three depths.
2. A shooting star crosses every 10 to 15 seconds, sometimes two or three together. Clicking one within its 2.6 to 3.4 seconds on screen shows a lucky phrase.
3. After 1 second a "Make a wish" button appears at 78% of the screen height.
4. They click "Make a wish" (or the lantern icon in the left sidebar) to start, or the star icon to just look at the sky.

### 4. What inputs does it read?

| Input | What it reads | How often | What counts |
|---|---|---|---|
| Light sensor (photoresistor) | Brightness from 0 to 4095 | 20 times a second | **Covered** when brightness stays below 40% of the room level for 0.2 s. **Uncovered** when it rises above 60% of the room level for 0.2 s. |
| Temperature sensor (AHT20 on an AHT20 + BMP280 module) | Temperature in °C, to 0.01 °C | 4 times a second | **Warming starts** at 0.3 °C above the start point. **Warming ends** at 0.3 °C below the peak, or after 30 s. |
| Mouse | Click, press and hold, hover, scroll wheel | Every frame | Holding on a lantern stands in for either sensor. |
| Keyboard | Typing the wish and name, Enter, Escape, two hidden host keys | On key press | Enter presses Release. Escape closes a pop-up. |

### 5. What outputs does it give?

| Output | What it does |
|---|---|
| Laptop screen | The whole experience, drawn with p5.js, with HTML menus and pop-ups on top. |
| LED strip (WS2812B, 10 LEDs) | Twinkles like a night sky when idle. Fills like a charge meter while charging. Glows amber while warming. Brightness never above 40%. |
| Passive buzzer | Rhythmic ticks that speed up while charging, a ding when full, two falling notes on an early let-go, the lantern's chime on release, a soft heartbeat while warming. |
| Laptop speakers | Gentle ambient night music at all times, starting after the first click, with a mute icon. When no board is connected, they also play the buzzer's sounds as soft bells. |

### 6. What are the states, in order?

1. **Welcome**, with the lucky phrase as a short overlay.
2. **Customize**: the lantern floats up and the menu opens.
3. **Charging**: hands cover the light sensor, the meter fills.
4. **Release**: the lantern glows and rises into the sky.
5. **Sky**: idle and browsing, with fish, clouds and swaying lanterns.
6. **Pop-up**: someone's lantern is open, showing their name and wish.
7. **Warming**: hands warm the temperature sensor, the chosen lantern glows and then rises.

From Sky, "Make a wish" leads back to Customize. The Home icon leads back to Welcome, which starts a new visit.

### 7. What does it remember, and for how long?

- **Kept forever in this laptop's browser:** every lantern (the 4 fixed defaults, up to 6 generated defaults, and every visitor lantern), the total time spent on the site, and whether sound is muted.
- **Kept only while the page is open:** the current screen, the current visit, the unfinished lantern, the charge level, sensor readings and the board connection.
- **A visit** starts every time the Welcome screen appears. Lanterns made during this visit are "yours" and you cannot warm them. After Home is pressed or the page reloads, they belong to someone else, and the next visitor can warm them.
- Nobody logs in.

### 8. What are the numbers?

See the full table below, "The numbers at a glance".

### 9. What can go wrong?

The board is missing, unplugged, busy or the wrong device. A sensor stops answering, or the room is too dark. Something rests on the light sensor. The browser cannot save, or its storage is full or broken. p5.js fails to load. The window is too small. The site is open in two tabs. Each one has an exact message and a way back, listed in 05 Error states.

### 10. How will we know it works?

When all eight sentences in 07 Acceptance checks are true. They test charging, release height, an early let-go, warming, memory across restarts, an unplugged board, two people at once, and an hour with no input.

---

## The numbers at a glance

### Welcome

| Thing | Number |
|---|---|
| Stars on one screen | 300 |
| Lanterns in three depths | Far: 26 tiny decorative lanterns at 28% to 50% opacity, drifting upwards over 2 to 5 minutes. Middle: every saved lantern at 45% opacity and 60% size. Near: 3 large decorative lanterns, 1.3 to 2.3 times sky size, softly blurred. None are clickable |
| Parallax | Layers slide against the cursor on a soft spring that settles with a little overshoot, up to 5 px for the painted sky, 8 px for the stars, 14 px for the moon and its star trails, 16 px for the title, 24 px far, 40 px middle, 80 px near; a slow sway keeps them moving when the cursor is still. Off when the system asks for reduced motion |
| Moon | Upper right, at 86% across and 19% down, radius 5.2% of the screen height (28 to 54 px), at the real phase for today's date |
| "Make a wish" button appears | 1 s after Welcome shows, fades in over 1 s, at 78% of screen height |
| Shooting star | One every 10 to 15 s (35% chance of 2 or 3 together), crosses in 2.6 to 3.4 s, tail 340 px, click area 40 px around its head |
| Lucky phrase | Screen dims to 50% over 1 s, phrase ripples in over 1.5 s, stays 5 s, dissipates over 1.5 s |

### Customize

| Thing | Number |
|---|---|
| Lantern floats up | 1.5 s, to 40% of screen height |
| Wish | Required, 1 to 80 characters, spaces alone do not count |
| Signature name | 0 to 24 characters; empty gives a random "Adjective Creature" name |
| Shapes | 6: Round, Oval, Tall, Palace, Star, Lotus, chosen with silhouette buttons; the preview bends into a new shape over 0.4 s |
| Colours | 5: Lantern red, Amber gold, Rice paper, Peach blossom, Jade |
| Paper | Every lantern has a faint paper texture with barely visible ginkgo leaves, under any pattern |
| Patterns | 8: Plain (the ginkgo alone), Moon and clouds, Plum blossoms, Waves, Bamboo, Orchid, Butterflies, Ink mountains |
| Charms | 5, each standing for a kind of wish: Red knot tassel (luck and love), Jade bead (health), Golden coin (prosperity), Little fish (abundance), Paper crane (healing and peace) |
| Light | 4 colours: Candle gold, Moon white, Rose, Jade. 2 flickers: Steady (a small candle flicker) or Breathing (a slow swell and fade every 4.2 s). The light colours the flame, the glow through the paper, the halo and the LED meter |
| Chimes | 10, each 3 to 5 notes; one is picked at random for each lantern |

### Charging and release

| Thing | Number |
|---|---|
| LEDs in the meter | 10 |
| Time to full charge | 5 s (20% per second, one LED every 0.5 s) |
| Ticks while charging | 0.6 s apart at empty, speeding up to 0.15 s apart near full |
| Early let-go drain | 10% per second (one LED per second), so a full meter takes 10 s to empty |
| Extra holding after the ding | Up to 10 s |
| Release height | 30% of the sky at 0 extra seconds, plus 6.5% per extra second, up to 95% at 10 extra seconds |
| Release glow | 0.5 s |
| Rise time | 3 s plus up to 5 s more for the highest lanterns (3 to 8 s) |
| LED drain after release | 2 s, then back to twinkling |
| "Your wish is in the sky." | Shows for 4 s |

### Sky

| Thing | Number |
|---|---|
| Sky height | 3 screens; 0% is the bottom, 100% is the top |
| Lantern heights | 0% to 95%; stars sit in the top band, 95% to 100% |
| Golden fish | A school of 9 cartoon fish of different sizes (0.6 to 1.5 times), after 7 s with no input, then every 7 s, up to 3 schools at once; each fish crosses in 12 s along a gently swaying path, strung out in a loose school; a large, flowing, barely visible blue wake behind each that widens, ripples and fades over 2.2 s; when the cursor comes within 120 px, the school slows, glows for 1 s, then dissolves into golden specks over 1 s |
| Clouds | Always in the sky: 3 per screen of height, soft and blurred, 50% opacity, in moonlit blue tones; each drifts to the right, taking 150 to 260 s to cross the window, and comes back on the left with a new shape |
| Lantern dangle | Cursor within 60 px makes it swing 3 times wider, settling in 2 s |
| Lantern click area | 20 px around its body |
| Pop-up | Smoke rises from the lantern and gathers in about 1 s, then the words appear out of it; it evaporates on its own 5 s after the visitor last used it (waiting while the lantern is being warmed or the cursor rests on it), over 1.4 s |
| Charm filter | 4 charm buttons at the bottom left; other wishes fade to 18% in about 0.5 s; if none of the chosen kind is in view, the view glides to the nearest in 1 s |

### Warming

| Thing | Number |
|---|---|
| Warming starts | 0.3 °C above the start point, or the mouse held for 0.9 s |
| Warming ends | 0.3 °C below the peak, or 30 s after it started, or the mouse released |
| Lift | 5% of the sky per 1 °C gained, at most 20% per warming (reached at 4 °C) |
| Mouse warming | 1 °C for every 3 s held, so 12 s reaches the 20% cap |
| LEDs while warming | One amber LED per 0.4 °C, all 10 at 4 °C |
| Heartbeat | A soft double beat every 2 s |
| Rise after warming | 2 to 4 s |
| Star | A lantern at 95% after a warming fades into a star over 2 s |

### Default lanterns and memory

| Thing | Number |
|---|---|
| Fixed default lanterns | 4, always there |
| Generated default lanterns | 1 every 3 minutes of total time on the site, up to 6 more, so 10 defaults at most |
| Pool of written wishes for generated lanterns | 12 |
| Generated lantern heights | Random, 10% to 80% |
| Time on site saved | Every 10 s, counted only while the tab is visible |
| Visitor lanterns | No limit |

### Board, sound and errors

| Thing | Number |
|---|---|
| Serial speed | 115200 baud |
| Sensor message from the board | Every 50 ms |
| Board counts as gone | No message for 2 s |
| Reconnect tries | Every 2 s |
| Charge held while reconnecting | 10 s |
| Board returns to idle on its own | 6 s without hearing from the site |
| Board must say hello | Within 3 s of the port opening |
| LED brightness cap | 40% |
| Room light re-measured | Every 10 s, from the average of the last 2 s, while nobody is charging or warming |
| Room too dark | Room level below 300 out of 4095 |
| Light sensor broken | Reads exactly 0 or exactly 4095 for 5 s in a row |
| Something resting on the light sensor | Covered for 60 s in a row |
| Ambient music volume | 30% |
| Nudge messages | Show for 3 s, at most once every 10 s |
| Notices | Show for 6 s unless stated otherwise |
| Smallest window | 300 × 340 px; below 760 px wide the phone layout is used, and below 520 px tall a compact one |

---

## Original brief

This is the author's brief, kept close to the original wording. Where a later decision changed it, the change is noted in square brackets.

I want to build a site that allows visitors to create a lantern, release a wish into the shared night sky and keep others' wishes alive. Almost all interactions are done on an ESP32-S3 board, using a light sensor, a temperature sensor, an LED strip and a buzzer. The result is on the screen.

**Light sensor.** It reads the brightness. By covering it with your hands, you charge and light up your lantern. Uncovering it (removing your hands) makes the brightness jump again, which releases the lantern.

**LED strip.** It shows the charge, filling like a charge meter while you hold the light sensor in your hands. When you release, the lantern on the screen floats up and the meter drains, returning to the idle state. If you let go early, the strip drains and picks up from where it stopped if you cover the light sensor again. The idle state is slow twinkling in random LEDs, like a night sky.

**Temperature sensor.** It reads the warmth of your hands. By warming it, you warm up other people's lanterns that you choose. The longer you hold the sensor, making it warmer, the higher the chosen lantern rises.

**Buzzer.** While charging, it plays a rhythmic tick that speeds up, then a ding when full. On release, it plays your lantern's chime, picked at random. If you let go early, it plays two falling notes.

**Welcome.** A beautiful night sky with twinkling stars and colourful streamers floating calmly in the wind at the bottom. [The streamers were later removed. See decision 55.] A shooting star crosses every 10 to 15 seconds. If the visitor manages to click it, the screen dims for a second and the phrase "... Good luck awaits you in the following year, little star." appears slowly, rippling like water, then dissipates after 5 seconds. After 3 seconds on the Welcome screen, a "Make a wish" button appears near the bottom. [Changed to 1 second, and the sky gained a moon and lanterns at three depths. See decisions 52 to 54.]

**Customization.** After clicking the button, the default lantern floats up and a menu appears at the bottom: a field for the wish, and choices for its look (form, colour and more). The "Release" button is under the menu.

**Charging.** After clicking "Release", the menu disappears and the finished lantern holds the focus. A hint at the top says something like "Cover the light sensor with your hands, think about your wish and release". The same can be done without the board by pressing and holding the lantern.

**Release.** The lantern glows and rises as you open your hands. It floats up and takes its place among the lanterns already there.

**Browse.** The visitor can click other lanterns. A small pop-up appears like smoke, showing the name (some anonymous, some pun-like such as "Hopeful Seagull") and the wish in cursive. Four default lanterns are always there: one sincere and hopeful, one comedic and desperate, one content and caring from an elderly person, and one of the designer's choice [a child's whimsical wish].

**Warming.** After clicking someone else's lantern, a hint says something like "Hold the temperature sensor in your hands to help this wish come true". The chosen lantern glows brighter the longer the sensor is held. After letting go, it floats up depending on how warm it got. The same can be done with the mouse by pressing and holding the lantern.

**Idle.** The visitor can do nothing after releasing, or make a new lantern with "Make a wish" at the bottom. With no input, a school of golden fish swims by every 7 seconds in a different direction each time, glowing and then dissolving when the cursor comes near. Lanterns dangle more when the cursor is near. Stars twinkle dimly, six constellations are traced in fine lines across the sky, and soft clouds drift slowly past in front of the lanterns. [There is no automatic return to Welcome. The visitor uses the Home icon in the sidebar.]

**Memory.** The site stores every lantern made and shows it among the default lanterns whenever the site is opened. A new default lantern appears for every 3 minutes spent on the site, up to 10 defaults, and these are stored too. Hold time on the light sensor sets how high your lantern rises. Warmth on the temperature sensor sets how high other lanterns rise.

**Customization options.** Wish (text field), form (slider), colour (5 choices) and more, inspired by traditional Chinese lanterns and Mid-Autumn lanterns. [The slider became five silhouette buttons, and each charm now stands for a kind of wish. See decisions 45 to 47.]

---

## Decisions from the Q&A

| # | Question | Answer |
|---|---|---|
| 1 | Which ten questions should the overview answer? | The ten listed above. |
| 2 | How does the board talk to the site? | USB cable and Web Serial. Chrome or Edge only. |
| 3 | Is the sky shared across computers? | No. One laptop, saved in that browser. Nobody logs in. |
| 4 | Where is it used? | A laptop with the board and its sensors. The mouse can stand in for the board, but it is not preferred. |
| 5 | Which light sensor? | A photoresistor (LDR) module, read as an analog value. |
| 6 | Which temperature sensor? | The AHT20 + BMP280 module from photo 2. Only the AHT20 is used. |
| 7 | Which buzzer? | Passive, so it can play melodies. |
| 8 | Which LED strip? | WS2812B. |
| 9 | How many LEDs? | 10, in a straight strip. |
| 10 | How long to full charge? | 5 seconds. |
| 11 | What counts as early, and what sets the height? | Letting go before full is early. After the ding, each extra second held adds height for up to 10 s: 30% of the sky at the ding, 95% at 10 extra seconds. |
| 12 | How fast does an early let-go drain? | Half the fill speed: one LED per second. |
| 13 | How does a warming end? | When the reading falls 0.3 °C below its peak, or after 30 s. |
| 14 | How does warmth become height? | 5% of the sky per 1 °C gained, capped at 20% per warming. Never above 95%. |
| 15 | Which lanterns can be warmed? | Other people's only, any number of times. |
| 16 | What happens at the top? | The lantern fades into a bright star that stays. Clicking the star still opens the pop-up, which adds the title "This wish is coming true." |
| 17 | Which lanterns are "yours"? | Only those made since the Welcome screen last appeared. Earlier visitors' lanterns can be warmed by the next visitor. |
| 18 | When does the site go back to Welcome on its own? | Never. A left sidebar has a Home icon (Welcome), a lantern icon (Make a wish) and a star icon (the Sky). |
| 19 | When is the sidebar visible? | Always, at 40% opacity, full on hover with a label. Locked while charging or warming. |
| 20 | Does Welcome show lanterns? | Yes, faint and far away, not clickable. |
| 21 | Which shapes on the form slider? | Five shapes, including tall, round and star-shaped: Round, Oval, Tall, Palace, Star. |
| 22 | Which five colours? | Lantern red, Amber gold, Rice paper, Peach blossom, Jade. |
| 23 | Which extra customizations? | Tassel and charm, painted pattern, signature name. |
| 24 | Rules for the wish field? | Required, 1 to 80 characters. |
| 25 | How are chimes given out? | Each lantern gets one of 10 melodic chimes of 3 to 5 notes. It is saved with the lantern, and clicking the lantern replays it. |
| 26 | Should the laptop play sound? | Yes, ambient music at all times, plus the buzzer for actions. |
| 27 | Where does the music come from? | Generated live in the browser. No audio file. |
| 28 | Action sounds without the board? | Yes, as soft bells from the laptop. |
| 29 | What do the LEDs and buzzer do while warming? | Ember glow on the LEDs and a soft heartbeat on the buzzer, then the lantern's chime when it rises. |
| 30 | How does the mouse stand in for the sensors? | Same clock: 5 s to fill, up to 10 s extra; for warming, 1 °C per 3 s held. Works even with the board connected. |
| 31 | How does the sky handle crowding? | It is a tall sky that scrolls. |
| 32 | How tall, and does the view move? | 3 screens tall. The view glides along with a rising lantern. A thin height bar on the right shows where you are. |
| 33 | Where do generated wishes come from? | A pool of 12 written name-and-wish pairs. |
| 34 | How is the 3-minute timer counted? | Total time on the site, saved across visits, paused when the tab is hidden. |
| 35 | What does the pop-up show and how does it close? | Name, wish, and a warmth count. It closes when the visitor clicks somewhere else. |
| 36 | Where is the board connection? | A plug icon in the sidebar with a status dot. The site reconnects by itself after the first pairing. |
| 37 | Framework? | p5.js only. |
| 38 | How is the board programmed? | The author was unsure. Decision: an Arduino IDE sketch. The board animates its own LEDs and sounds, and the site sends short commands. Libraries are named in 06 Tech spec. |
| 39 | Internet at the exhibition? | Yes. p5.js and fonts load from the web. |
| 40 | Can lanterns be removed? | Only by the host, with hidden keys. Visitors cannot delete. |
| 41 | What if a sensor is used at the wrong time? | A gentle nudge message. Nothing else changes. |
| 42 | How bright is the room? | A normal room or classroom. |
| 43 | Project name? | A Thousand Lights. |
| 44 | Remaining small details | Accepted as proposed: subtitle, shooting star timing, phrase timing, 9 fish, cloud timing, 24-character signature, random names, 6-second rise of new defaults, tick speeds, LED behaviour after the ding and after release, when the sidebar locks, the "Change my lantern" link, a child's wish as the fourth default, and a 40% LED brightness cap. |
| 45 | How are shape, pattern and charm chosen? (added after the first build) | Small picture buttons instead of a slider and text pills: 5 shape silhouettes, 4 pattern tiles painted in the chosen colour, 4 charm pictures. Only the chosen option's name shows, beside its label. The preview bends from one shape into the next. |
| 46 | Do the charms mean anything? | Yes, so people choose them on purpose: Red knot tassel for luck and love, Jade bead for health, Golden coin for prosperity, Little fish for abundance. The menu and the pop-up show the meaning. |
| 47 | How can visitors choose which kinds of wishes to warm? | A charm filter on the Sky screen. Choosing a charm leaves only those wishes lit and marks them on the height bar; choosing it again shows every wish. |
| 48 | Can the light be chosen? (added after the first build) | Yes: Candle gold, Moon white, Rose or Jade, with a Steady or Breathing flicker. At sky distance the glow is the most visible thing about a lantern, so the halo takes the light colour. |
| 49 | Should lanterns look like real paper? | Yes. Every lantern has a faint paper texture with barely visible ginkgo leaves under whatever pattern is chosen. "Plain" stays, and shows only the ginkgo. |
| 50 | More choices? | A sixth shape, Lotus. Four more patterns: Bamboo, Orchid, Butterflies, Ink mountains. A fifth charm, Paper crane, for healing and peace. |
| 51 | What colour is the LED meter? | The lantern's light colour (COLOR 1 to 4), not its paper colour. |
| 52 | How does Welcome get depth? (added after the first build) | Three layers: tiny faint decorative lanterns far away, the saved lanterns in the middle, and three large, bright, softly blurred decorative lanterns up front. Each layer slides with the cursor, the near ones most. |
| 53 | What anchors the Welcome sky? | A soft moon in the upper right at the real phase for the day. It gives the page a light source and offsets the centred title. |
| 54 | When does "Make a wish" appear? | 1 second after Welcome shows, instead of 3. |
| 55 | Are there streamers at the bottom? (added after the first build) | No. They were tried upright, then as tangled sideways ribbons, then as a few calm ones, and then removed, so the bottom of every screen stays clear. |
