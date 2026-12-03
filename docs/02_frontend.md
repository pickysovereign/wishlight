# 02 Frontend: A Thousand Lights

This document describes every part the visitor sees and hears. Text in quotation marks is the exact wording on screen. Positions are given as a share of the window, so they hold on any laptop screen. Phones and other small windows get their own layout, described in part 31.

---

## Look and feel

| Element | Choice |
|---|---|
| Sky | A hand-painted vertical gradient from deep indigo at the top (#0A1035), through midnight blue (#13215A) and cobalt (#1E3170), to blue-violet (#2C2F6A) and a warm violet haze near the bottom (#3E2C58), with soft brush marks, a fine paper grain and faint rippling light like moonlight on water |
| Text | Warm white (#F6EBD9) |
| Accent | Amber gold (#E8A33D) for buttons, the status dot and highlights |
| Title and interface font | Cormorant Garamond |
| Wish and lucky phrase font | Dancing Script, a flowing handwriting font |
| Motion | Everything eases in and out. Nothing snaps. |

---

## The screen before anyone does anything

This is the Welcome screen, exactly as it looks when the page opens.

| Time | What is on screen |
|---|---|
| 0 s | The painted night sky fills the window. See-through star trails circle the moon, some turning clockwise and some anticlockwise. 300 stars twinkle slowly at different speeds. A soft moon at today's real phase glows in the upper right (part 30). Lanterns hang at three depths: tiny faint ones far away, every saved lantern in the middle, and three large, softly blurred ones up front (part 6). The title "A Thousand Lights" sits in the upper third, with "Light a lantern. Keep a wish alive." under it. The left sidebar is visible at 40% opacity. Ambient music is ready but silent until the first click. |
| 1 s | The "Make a wish" button fades in over 1 s, centred at 78% of the screen height. |
| 10 to 15 s | The first shooting star crosses the sky. Another follows every 10 to 15 s, at a random moment. Sometimes two or three fall together. |

Nothing else happens until the visitor acts. There is no automatic timeout.

---

## The parts, one by one

Each part lists what it shows, its exact words, what the visitor can do with it, and what changes after each action.

### 1. Night sky

- **Shows:** the gradient, painted by hand: soft, long brush marks a little lighter or darker than the sky, and a fine grain like pigment on paper. Over it lies a faint web of rippling light, like moonlight on the sea at night: wavy lines that swell, thin and fade out in patches. Two copies of the web drift slowly in different directions, so the light shimmers like water. Then 300 stars per screen height. The painting and the ripples are fixed to the sky, so they scroll with it. On the Sky screen the stars twinkle more dimly than on Welcome, and the rippling light is fainter, about a third as strong.
- **Sky screen only:** six real constellations are set into the tall sky, two for each screen of its height, so new ones appear while scrolling: the Big Dipper and Cassiopeia near the top, Cygnus and Lyra in the middle, Orion and Scorpius near the bottom. Their stars are brighter than the others, with a soft halo and a gentle twinkle; the brightest have a small four-point sparkle, and Betelgeuse and Antares glow red. Fine, pale lines join the stars, stopping just short of each one like a star chart, and breathe very slowly. They sit behind the lanterns and scroll with the sky.
- **Welcome only:** about 140 see-through star trails circle the moon, like a long-exposure photo of the night sky. They are thin arcs in pale blue, cyan, blue, violet and pink, each faint at its tail and brightest at its head, some dotted and some ending in a small bright point. Half turn slowly clockwise and half anticlockwise, so the two sets drift past each other.
- **Words:** none.
- **Visitor can:** nothing directly. Clicking empty sky closes an open pop-up.
- **After each action:** clicking empty sky with a pop-up open makes the pop-up evaporate as smoke in 1.4 s.

### 2. Sidebar

- **Shows:** a dark, translucent strip 64 px wide on the left edge of every screen. From top to bottom: a house icon, a lantern icon, a star icon, then a gap, then a plug icon and a speaker icon at the bottom.
- **Words:** labels appear to the right of each icon only on hover.

| Icon | Hover label | What clicking does |
|---|---|---|
| House | "Home" | Goes to Welcome and starts a new visit. Any unfinished lantern is discarded. |
| Lantern | "Make a wish" | Goes to Customize. |
| Star | "Sky" | Goes to the Sky screen, with the view at the bottom. |
| Plug | See part 3 | Opens Chrome's port picker, or shows the status. |
| Speaker | "Sound on" or "Sound off" | Mutes or unmutes all laptop sound. The choice is remembered. |

- **Visitor can:** hover to see labels, click an icon.
- **Normal look:** 40% opacity. On hover, the icon goes to 100% and its label appears.
- **Locked look:** 20% opacity, not clickable. It locks while the charge meter is above 0%, while a lantern is being warmed, and while a lantern is rising. The hover label then reads "Finish your lantern first" during charging, "Finish warming first" during warming, and "One moment…" while a lantern rises.
- **After each action:** the screen cross-fades to the chosen screen in 0.6 s. The icon of the current screen stays at 100% opacity with a small gold dot beside it.

### 3. Board plug icon

- **Shows:** a plug icon with a small status dot.

| Dot | Hover label | Meaning |
|---|---|---|
| Grey | "Connect the lantern board" | No board connected. Mouse mode. |
| Gold | "Lantern board connected" | Board connected and sending readings. |
| Pulsing amber | "Reconnecting…" | The board went quiet and the site is trying again every 2 s. |
| Grey with a line through it | "This browser can't reach the board" | The browser has no Web Serial. Mouse mode only. |

- **Visitor can:** click it.
- **After each action:** if no board is connected, Chrome's port picker opens. After a port is chosen, the dot turns gold within 3 s and the LED strip sweeps once in 0.5 s as a hello. If the board is already connected, clicking does nothing.

### 4. Sound icon

- **Shows:** a speaker with sound waves, or a speaker with a small cross when muted.
- **Words:** "Sound on" or "Sound off" on hover.
- **Visitor can:** click to toggle.
- **After each action:** ambient music and laptop bells fade out or in over 0.5 s. The buzzer on the board is not affected.

### 5. Welcome title

- **Shows:** the project name and a subtitle, centred in the upper third.
- **Words:** "A Thousand Lights" and, under it, "Light a lantern. Keep a wish alive."
- **Visitor can:** nothing.
- **After each action:** dims with the rest of the screen during the lucky phrase.

### 6. Lanterns on Welcome, at three depths

- **Shows:** three layers that give the sky depth.
  - **Far:** 26 tiny decorative lanterns in random looks, at 28% to 50% opacity, drifting slowly upwards and fading in and out at the ends of their path. Each takes 2 to 5 minutes to cross.
  - **Middle:** every saved lantern, at 45% opacity and 60% size, squeezed so the whole three-screen sky fits in the top 75% of the Welcome screen. Wish stars from completed wishes show as small bright points at the top.
  - **Near:** three large decorative lanterns, brighter and softly blurred, placed away from the title, the button and the moon: a red round one on the left, a tall rice-paper one on the right, and a smaller rose-lit lotus in the upper left.
  The decorative lanterns are scenery only: they are not saved and cannot be opened.
- **Words:** none.
- **Visitor can:** move the cursor. No lantern can be clicked here, so clicks go to shooting stars.
- **After each action:** each layer slides against the cursor, the near lanterns most (80 px at the window's edge), then the saved lanterns (40 px), the far lanterns (24 px), the title (16 px), the moon with its star trails (14 px), the stars (8 px) and the painted sky least (5 px). The layers follow on a soft spring: they glide after the cursor and settle within about half a second with a little overshoot. When the cursor is still, a slow sway keeps the scene gently moving. Visitors whose system asks for reduced motion see no parallax.

### 7. Shooting star

- **Shows:** a comet drawn in an anime style: a white-hot head with a soft pink rim and a slowly turning four-point glint, and a ribbon tail about 340 px long that runs from ice white through cyan and blue to violet. The tail ripples and breathes as it flies, and small white, cyan, pink and peach sparks splash off behind the head and twinkle out. It crosses diagonally from the upper left or upper right in 2.6 to 3.4 s, fading in at the start and burning out at the end. About one time in three, two or three fall side by side, the companions smaller and a moment behind. Only on Welcome.
- **Words:** none.
- **Visitor can:** click within 40 px of any head while it is on screen.
- **After each action:** a hit bursts that star into sparks and starts the lucky phrase (part 8). Companions already in the sky finish their fall; ones that have not appeared yet are called off. A miss does nothing, and the next star comes 10 to 15 s after the last one has gone.

### 8. Lucky phrase

- **Shows:** the screen dims to 50% over 1 s. Then a line of handwriting appears in the centre, rippling outwards like a stone dropped in water, over 1.5 s. It stays for 5 s, then dissipates like ripples smoothing out over 1.5 s while the screen brightens again.
- **Words:** "... Good luck awaits you in the following year, little star."
- **Visitor can:** wait, or still click "Make a wish" or a sidebar icon.
- **After each action:** no new shooting stars appear while the phrase is showing. Afterwards, Welcome continues as before.

### 9. "Make a wish" button

- **Shows:** a soft, rounded button with an amber glow, 220 × 56 px. On Welcome it sits at 78% of the screen height. On the Sky screen it stays fixed at 88% of the window height, whatever the scroll position.
- **Words:** "Make a wish"
- **Visitor can:** click it.
- **After each action:** goes to Customize. It is locked, at 40% opacity, while a lantern is being warmed or is rising.

### 10. Lantern preview (Customize)

- **Shows:** the default lantern floats up from the bottom in 1.5 s to the middle of the space above the wish row, where its body sits level with the centres of the two side panels, and sways gently. It is the largest thing on the screen, 1.6 times the base lantern size where it fits; on short or narrow windows it is smaller, so it never touches the wish row or the side panels. The default is a Round shape in Lantern red, with the Plain pattern (faint ginkgo leaves on textured paper), a Red knot tassel, and a Candle gold light with a Steady flicker. The Sky's other lanterns fade to 22% behind it, and the edges of the screen darken softly, so the eye goes to the lantern.
- **Words:** none.
- **Visitor can:** watch it change as they use the menu.
- **After each action:** every menu change updates the preview within 0.1 s. Changing the shape bends its outline into the new one over 0.4 s, starting from wherever it is, so quick clicks flow from one shape to the next. Changing the colour or the light cross-fades over 0.3 s.

### 11. Customization menu

- **Shows:** the menu frames the lantern, in order of importance. The wish is the main thing: one row below the lantern holds the wish field, the largest control on the screen, with the Release button beside it. The lantern's look sits in a light frosted panel on the left: shape, colour and pattern. Its light and meaning sit in a matching panel on the right: light, charm and the signature. Both side panels are level with the lantern's body and lighter than the wish row, so they read as secondary. Once the lantern has arrived, everything slides in over 0.6 s: the side panels from the sides and the wish row from below. Each side panel is 310 to 380 px wide. Shape, pattern and charm are rows of picture buttons, up to 50 × 50 px (38 px on narrow windows); the 8 patterns sit in two rows of 4. Colour and light swatches are 36 px across. Each row's label is followed by the chosen option's name in gold italics; the other names show only on hover. The chosen button has a gold border and a soft glow.

**11a. Wish field**
- **Words:** label "Your wish", placeholder "I wish…" in large handwriting, and a counter "0 / 80" under the field's right corner.
- **Visitor can:** type up to 80 characters. Pressing Enter presses Release when the wish is valid.
- **After each action:** the counter updates with each character. At 80 it turns gold and reads "80 / 80", and more typing is ignored. A paste longer than 80 is cut to 80, and "Wishes fit in 80 characters." shows under the field for 3 s.

**11b. Signature field**
- **Words:** label "Signed", placeholder "Leave empty for a secret name".
- **Visitor can:** type up to 24 characters, or leave it empty.
- **After each action:** an empty field gives the lantern a random name such as "Clumsy Koi" when it is released.

**11c. Shape buttons**
- **Shows:** six lantern silhouettes with their caps, all drawn to the same scale so their proportions compare. The chosen silhouette turns warm gold.
- **Words:** label "Shape" followed by the chosen name. Hover names: "Round", "Oval", "Tall", "Palace", "Star", "Lotus". Lotus is a rounded bowl crowned with five pointed petals.
- **Visitor can:** click one of the 6 buttons.
- **After each action:** the preview bends into the new shape over 0.4 s.

**11d. Colour swatches**
- **Words:** label "Colour" followed by the chosen name. Each swatch shows its name on hover: "Lantern red", "Amber gold", "Rice paper", "Peach blossom", "Jade".
- **Visitor can:** click one of 5 round swatches. The chosen one has a gold ring.
- **After each action:** the preview's paper changes colour, and the pattern tiles repaint in the new colour.

**11e. Pattern tiles**
- **Shows:** eight small rounded tiles in two rows of four, each painted with its pattern on the chosen colour. Every lantern's paper has a faint texture and barely visible ginkgo leaves, like a real paper lantern; the pattern is painted over them, and "Plain" shows only the ginkgo.
- **Words:** label "Pattern" followed by the chosen name. Hover names: "Plain", "Moon and clouds", "Plum blossoms", "Waves", "Bamboo", "Orchid", "Butterflies", "Ink mountains".
- **Visitor can:** click one of the 8 tiles.
- **After each action:** the pattern is painted onto the preview.

**11f. Charm pictures**
- **Shows:** five small pictures of the charms, each centred in its button. Every charm stands for a kind of wish, so visitors choose one on purpose, and later visitors can choose which kinds of wishes to warm (part 29).

| Charm | Stands for | Words beside the label and on hover |
|---|---|---|
| Red knot tassel | Luck and love | "Red knot tassel · for luck and love" |
| Jade bead | Health | "Jade bead · for health" |
| Golden coin | Prosperity | "Golden coin · for prosperity" |
| Little fish | Abundance | "Little fish · for abundance" |
| Paper crane | Healing and peace | "Paper crane · for healing and peace" |

- **Words:** label "Charm" followed by the chosen charm and its meaning, as in the table.
- **Visitor can:** click one of the 5 pictures.
- **After each action:** the charm under the preview changes and swings briefly.

**11g. Light**
- **Shows:** four glowing swatches, one for each light colour, then two small flame buttons for the flicker. While Breathing is chosen, the swatches breathe too. At sky distance the glow is the most visible thing about a lantern, so this choice decides how it looks from afar.
- **Words:** label "Light" followed by the chosen light and flicker, for example "Candle gold · steady". Hover names: "Candle gold", "Moon white", "Rose", "Jade", then "Steady" and "Breathing".
- **Visitor can:** click a light colour, and click Steady or Breathing.
- **After each action:** the flame, the glow through the paper and the halo take the new colour over 0.3 s. Steady is a small candle flicker. Breathing swells and fades slowly, once every 4.2 s. While charging, the LED meter and the ten light dots use the light colour.

### 12. Release button

- **Shows:** a wide amber button, 200 × 56 px, beside the wish field in the row below the lantern.
- **Words:** "Release"
- **Visitor can:** click it once the wish has at least 1 character that is not a space.
- **Disabled look:** 40% opacity. Clicking it while disabled shows "Write a wish to light your lantern." under the wish field for 3 s.
- **After each action:** the menu slides away over 0.6 s, the side panels outwards and the wish row down. The lantern settles at the middle of the screen over 0.8 s, growing to 1.4 times the base lantern size, or keeping its size if the preview was already bigger. The screen becomes Charging. The visitor's choices are kept for this visit until the lantern is released, so going back restores them.

### 13. Charging lantern

- **Shows:** the finished lantern in the centre of the screen, everything else faded to 20%. Its light fills from the bottom up as the charge rises. At 100% the lantern glows fully, and over the next 10 s of holding it grows brighter and its halo grows wider.
- **Words:** see the hint line, part 15.
- **Visitor can:** cover the light sensor, or press and hold the lantern with the mouse. Holding anywhere counts once it started on the lantern.
- **After each action:** covering fills the charge at 20% per second. Letting go early drains it at 10% per second. Letting go after full releases it (part 17).

### 14. Ten light dots

- **Shows:** a row of 10 small round lights under the charging lantern, mirroring the LED strip. They fill in the lantern's light colour while charging, breathe gold when full, and glow amber while warming.
- **Words:** none.
- **Visitor can:** nothing. They exist so mouse users can see the meter too.
- **After each action:** they change at the same moment as the LED strip.

### 15. Hint line

- **Shows:** one or two centred lines at the top of the screen, at 8% of its height. The second line is smaller and at 70% opacity. Each new hint fades in over 0.5 s.
- **Words:**

| Moment | Board connected | Mouse mode, no board |
|---|---|---|
| Charging, meter empty or filling | "Cover the light sensor with your hands, think of your wish, then open them to let it go." Second line: "Or press and hold the lantern." | "Press and hold your lantern and think of your wish." |
| Charging, let go early | "Your light is fading. Cover the sensor again to keep it." | "Your light is fading. Hold the lantern again to keep it." |
| Charging, meter full | "Your lantern is ready. Open your hands when you are." Second line: "The longer you hold, the higher it flies." | "Your lantern is ready. Let go when you are." Second line: "The longer you hold, the higher it flies." |
| Pop-up open on someone else's lantern | "Hold the temperature sensor in your hands to help this wish come true." Second line: "Or press and hold the lantern." | "Press and hold this lantern to send it your warmth." |
| Warming | "Keep holding. It's getting warmer." | "Keep holding. It's getting warmer." |
| Warming ended, lantern rose | "Thank you. This wish rose a little higher." for 4 s | Same |
| Warming ended, lantern became a star | "Your warmth carried this wish to the stars." for 4 s | Same |
| Sky, until the visitor first clicks or scrolls there in this visit (not while a lantern is still rising, and only when no other hint is showing) | "Tap a lantern to read it. Scroll to see higher." | Same |

- **Visitor can:** nothing.
- **After each action:** the line changes as listed. It disappears when no hint applies.

### 16. "Change my lantern" link

- **Shows:** small underlined text under the hint line, only on Charging and only while the meter is at 0%.
- **Words:** "Change my lantern"
- **Visitor can:** click it.
- **After each action:** returns to Customize with every choice kept.

### 17. Release and rise

- **Shows:** when hands open after the ding, the lantern flashes brighter for 0.5 s. Then it rises from the bottom of the sky to its height, taking 3 s for the lowest and up to 8 s for the highest. The view glides up with it. It sways into place among the other lanterns. A short line appears beside it.
- **Words:** "Your wish is in the sky." shown for 4 s.
- **Sound:** the lantern's chime plays once.
- **Visitor can:** watch. The sidebar and "Make a wish" are locked until the lantern arrives.
- **After each action:** the screen becomes the Sky, with the view centred on the new lantern.

### 18. Sky lanterns

- **Shows:** every saved lantern at its own height in a sky three screens tall. Each sways gently with its own rhythm. Its halo and the glow through its paper take its light colour, and flicker steadily or breathe as its maker chose. Lanterns from this visit have a slightly warmer halo.
- **Words:** none until clicked.
- **Visitor can:** hover, click, and scroll the sky with the mouse wheel. One wheel step moves 10% of the window height.
- **After each action:** a cursor within 60 px makes the lantern swing 3 times wider, settling over 2 s after the cursor leaves. Clicking within 20 px of its body opens the pop-up (part 23) and replays its chime.

### 19. Wish stars

- **Shows:** a lantern that a warming lifted to 95% fades into a bright four-pointed star over 2 s. It stays in the top band of the sky, between 95% and 100%, and pulses slowly.
- **Words:** none until clicked.
- **Visitor can:** click it.
- **After each action:** its pop-up opens with the extra title "This wish is coming true." Stars cannot be warmed.

### 20. Clouds

- **Shows:** soft, blurred clouds that are always in the Sky, about 3 for each screen of its height, so some are in view wherever the visitor looks. They are painted in moonlit night-blue tones, each puff with a paler cap and a darker lower side, then blurred all over and drawn at 50% opacity, so stars and lanterns show through them. They drift very slowly to the right, nearer (bigger) clouds a little faster, each taking 150 to 260 s to cross the window. A cloud that drifts off the right comes back in on the left with a new random shape. They pass in front of the lanterns, softly veiling them.
- **Words:** none.
- **Visitor can:** nothing. Clicks go through clouds to the lanterns behind them.
- **After each action:** none.

### 21. Golden fish

- **Shows:** a loose school of 9 golden fish in a cartoon style: dark outlines, big round eyes, scales and fins drawn with fine lines, and a painterly grain. They come in different sizes, mostly small with a few large ones, and each has a swishing tail and a soft glow. They swim along a gently swaying path in irregular lines, drifting forward and back so they overtake each other. Each leaves a large, flowing wake of blue light, barely visible, that widens, ripples and fades over 2.2 s, with a faint blue-white streak just behind the tail and the odd tiny glint. Where wakes overlap they merge into one soft stream. A school's wake keeps fading after its fish have gone. A school appears on the Sky screen after 7 s with no input, then another every 7 s while there is still no input, so two or three can share the sky. Each time they enter from a different one of 8 directions, and each fish crosses the window in 12 s.
- **Words:** none.
- **Visitor can:** move the cursor towards them.
- **After each action:** when the cursor comes within 120 px of any fish, that school notices it: the fish slow to a gentle drift and glow warmly for 1 s, then dissolve into drifting golden specks over 1 s. Any input resets the 7 s count.

### 22. Height bar

- **Shows:** a thin vertical line on the right edge of the Sky screen, from 10% to 90% of the window height. A gold dot shows which part of the sky is in view. Small white ticks mark this visit's lanterns. While the charm filter (part 29) is on, a small glowing dot in the charm's colour marks each wish of that kind.
- **Words:** none.
- **Visitor can:** click anywhere on the bar.
- **After each action:** the view glides to that height in 1 s.

### 23. Smoke pop-up

- **Shows:** a soft cloud of smoke, about 320 px wide, beside the clicked lantern. About 40 soft wisps rise from the lantern, curling as they go, and gather into the cloud in about 1 s; darker wisps sit behind the words so they stay readable. The words then appear out of the smoke. While it hangs there, the smoke drifts gently. It opens on the right of the lantern if there is room, otherwise on the left. After 5 s it evaporates on its own: the words thin away first, then the wisps rise, spread and fade over 1.4 s. The 5 s count waits while the visitor is warming the lantern or holding it, while the temperature sensor is starting to warm, and while the cursor rests on the pop-up, then starts again from the last of these.
- **Words, from top to bottom:**
  1. Only for a star: "This wish is coming true." in small gold capitals.
  2. The name, for example "Hopeful Seagull".
  3. The charm and what it stands for, in gold italics, for example "Golden coin · for prosperity".
  4. The wish in handwriting, inside curly quotes.
  5. The warmth count: "Not warmed yet." or "Warmed by 1 pair of hands" or "Warmed by 12 pairs of hands".
  6. Only for a lantern from this visit: "This is your wish. The next visitor can warm it."
  7. Only during warming: "Warmth: +1.6 °C", updating live.
- **The four lanterns that are always there:**

| Name | Wish |
|---|---|
| Anonymous | "I hope Mom's treatment works, so we can watch the lanterns together next year." |
| Hopeful Seagull | "I wish I will pass my exams this year!! Please!! I'll even read the textbook!!" |
| Grandma Wen, 81 | "I have all I need. I only wish my grandchildren meet kind people everywhere." |
| Bean, age 7 | "I wish our cat Dumpling could talk. Just once. To say sorry about the vase." |

The 12 names and wishes for generated lanterns are listed in 03 Backend.

- **Visitor can:** start warming (part 24) if it is someone else's lantern, press Escape, or click empty sky or another lantern.
- **After each action:** clicking away makes the smoke evaporate in 1.4 s, as it does on its own after 5 s. Clicking another lantern lets this smoke evaporate while new smoke gathers from that one. During warming, clicks on other lanterns are ignored until the warming ends.

### 24. Warming glow and rise

- **Shows:** while the visitor warms the sensor, the chosen lantern's glow grows with the warmth gained, reaching twice its normal brightness at +4 °C. A ring of warm light pulses around it with the heartbeat. The 10 light dots appear under it and fill amber.
- **Words:** the hint line (part 15) and the live "Warmth: +1.6 °C" line in the pop-up.
- **Visitor can:** keep holding, or let go.
- **After each action:** when the warming ends, the lantern rises by its lift over 2 to 4 s and the view follows. Its chime plays and the warmth count goes up by 1. If it reached 95%, it fades into a star over 2 s.

### 25. Nudge line

- **Shows:** a small line of text just above the "Make a wish" button, for 3 s. At the same moment, all stars brighten for 1 s and the LED strip sparkles once. It shows at most once every 10 s.
- **Words:**

| Situation | Words |
|---|---|
| Light sensor covered on Welcome or Sky | "Make a wish first, then cover the light." |
| Light sensor covered on Customize | "Press Release first, then cover the light." |
| Temperature sensor warmed on Sky with no lantern chosen | "Tap a lantern to send it your warmth." |
| Temperature sensor warmed on Welcome | "Open the sky and tap a lantern to send it your warmth." |
| Temperature sensor warmed with your own lantern open | "This is your wish. Tap another lantern to send your warmth." |

- **Visitor can:** nothing.
- **After each action:** it fades away after 3 s. Nothing else changes.

### 26. Notices

- **Shows:** a small rounded card in the top-right corner for system messages, usually for 6 s. Several notices stack downwards. The exact words of every notice are in 05 Error states.
- **Visitor can:** click a notice to close it early.
- **After each action:** it slides away over 0.3 s.

### 27. Loading screen and failure screen

- **Shows:** while p5.js and the fonts load, the sky colour with one small centred line. If p5.js has not loaded after 10 s, the line is replaced.
- **Words:** "Lighting the sky…" while loading. "The night sky couldn't load. Check the internet connection, then refresh the page." on failure.
- **Visitor can:** refresh the page.
- **After each action:** the Welcome screen appears once loading finishes.

### 28. Host dialogs

These are for the person running the exhibit, not for visitors. They use the browser's own confirm box.

| Host action | Words in the confirm box |
|---|---|
| Hold Shift and click a visitor lantern | "Remove this lantern from the sky? This can't be undone." |
| Press Shift+R twice within 3 s | "Reset the sky? Every visitor lantern and every generated lantern will be deleted, leaving the first 4." |

After the host confirms, the lantern fades out over 1 s, or the sky resets and returns to Welcome.

### 29. Charm filter (Sky)

- **Shows:** a small frosted panel at the bottom left of the Sky screen, level with "Make a wish". It holds a label and the same five charm pictures as the menu: Red knot tassel, Jade bead, Golden coin, Little fish, Paper crane. It shows only on the Sky screen.
- **Words:** "Show" followed by "every wish", or by the chosen kind, for example "wishes for health". If the sky has no wish of that kind: "no wishes for health yet". Each picture's hover label reads, for example, "Wishes for health (Jade bead)".
- **Visitor can:** click a charm, or click the chosen charm again.
- **After each action:** lanterns and stars with other charms fade to 18% over about half a second, and the chosen kind glows a little brighter. Dimmed lanterns can still be clicked. Glowing dots in the charm's colour mark the chosen kind on the height bar (part 22). If none of them is on screen, the view glides to the nearest one in 1 s, unless a pop-up is open or a lantern is being warmed or is rising. Clicking the chosen charm again shows every wish. Leaving the Sky screen turns the filter off, so the Sky always opens showing every wish.

### 30. Moon (Welcome)

- **Shows:** a soft, pale moon in the upper right, at 86% across and 19% down, offsetting the centred title. It shows the real phase for the visitor's date, with the lit side on the right while waxing and on the left while waning. The dark part stays faintly visible, its seas are soft grey patches, and a halo and a wide wash of moonlight spread around it. Near new moon the disc and halo still show faintly, so the sky keeps its anchor. Far lanterns can drift in front of it.
- **Words:** none.
- **Visitor can:** nothing.
- **After each action:** none. It slides a little with the parallax (part 6).

### 31. Phones and small windows

The site works down to 300 × 340 px, with touch as well as the mouse. Below that it shows "Make the window larger to see the whole sky."

- **Phones held upright (windows up to 760 px wide):**
  - The sidebar becomes a tab bar along the bottom with the same five icons; the gold dot marks the current screen under its icon. Everything that sat at the bottom moves up above it.
  - Welcome: the title fits the width; the moon sits in the top right corner above the title, smaller, with the star trails circling it; the three large lanterns are smaller and pushed to the edges.
  - Customize: the lantern is centred in the upper part of the screen. The options share one sheet above the wish row, with a row of tabs above it: Shape, Colour, Pattern, Light, Charm, Name. One option shows at a time, Shape first. The wish row keeps the wish field and a smaller Release button side by side. The keyboard does not open on its own, so the lantern stays in view until the visitor taps the wish field.
  - Charging: the lantern is centred in the space above the tab bar, never wider than the screen.
  - Sky: a finger dragged up or down scrolls the sky, and a quick flick keeps it gliding a little. A drag that starts on a lantern opens it but does not count as holding it. The charm filter sits above "Make a wish", and the nudge line above the filter. The pop-up is centred across the screen, above its lantern if there is room, otherwise below it. Constellations are scaled to the screen's width.
  - Notices stretch across the top.
- **Phones on their side (windows up to 520 px tall):** the desktop layout, made compact: a narrower sidebar, smaller title, buttons and option panels, and the Sky's charm filter and "Make a wish" along the bottom edge.
- **Touch everywhere:** tapping works like clicking; pressing and holding the lantern charges it and warms other lanterns, as with the mouse. A long press never opens the phone's own menu, and the page never scrolls or zooms under the finger. Once a finger lifts, nothing keeps reacting to where it was.
- **The board on a phone:** phones cannot use Web Serial, so the plug icon shows its crossed-out state and the notice reads "The lantern board connects to a computer. Here, press and hold the lanterns with your finger."

---

## Sound the visitor hears

| Sound | Where it plays | When |
|---|---|---|
| Ambient night music: soft wind and slow pentatonic pad notes, one every 4 to 8 s, at 30% volume | Laptop | Always, starting with the first click anywhere, unless muted |
| Tick, speeding up from 0.6 s to 0.15 s apart | Buzzer, or laptop bells in mouse mode | While the charge is filling |
| Ding | Buzzer, or laptop bells | Once, when the charge reaches 100% |
| Two falling notes | Buzzer, or laptop bells | Once, at each early let-go |
| The lantern's chime, 3 to 5 notes | Buzzer, or laptop bells | On release, after a warming rise, and when a lantern is clicked |
| Soft double heartbeat every 2 s | Buzzer, or laptop bells | While warming |

When the board is connected, every action sound comes from the buzzer only. The laptop then plays only the ambient music.

---

## What changes after each action

| Action | Screen | LED strip | Sound | Saved |
|---|---|---|---|---|
| Page opens | Welcome | Twinkles once connected | Silent until first click | Nothing new |
| Click a shooting star | Lucky phrase for about 9 s in all | No change | No change | Nothing |
| Click "Make a wish" or the lantern icon | Customize | Twinkles | No change | Nothing |
| Change a menu choice | Preview updates | Twinkles | No change | Nothing, kept in memory for this visit |
| Click "Release" | Charging | Meter at 0 | No change | Nothing yet |
| Cover the sensor or hold the lantern | Lantern fills with light | Meter fills, 1 LED per 0.5 s | Ticks speed up | Nothing |
| Let go before full | "Your light is fading…" | Meter drains, 1 LED per second | Two falling notes | Nothing |
| Reach full | "Your lantern is ready…" | All 10 breathe gold | Ding | Nothing |
| Let go after full | Lantern rises, view follows, then Sky | Drains in 2 s, then twinkles | The lantern's chime | The new lantern |
| Click a lantern | Smoke pop-up | No change | Its chime | Nothing |
| Click a charm in the filter | Only that kind of wish stays lit; the view may glide to one | No change | No change | Nothing |
| Warm the sensor or hold someone else's lantern | Lantern glows brighter | Amber fill, 1 LED per 0.4 °C | Heartbeat every 2 s | Nothing yet |
| Warming ends | Lantern rises, maybe becomes a star | Drains in 2 s, then twinkles | Its chime | New height, warmth count, star |
| No input for 7 s on Sky | Golden fish swim by | No change | No change | Nothing |
| Click Home | Welcome, new visit | Twinkles | No change | Nothing |
| 3 minutes more on the site, under 10 defaults | A new lantern rises from the bottom in 6 s | No change | No change | The new default lantern |
