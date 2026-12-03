# 05 Error states: A Thousand Lights

This document lists everything that can go wrong, what the visitor sees, what the system does in the meantime, and how it gets back to normal. The edge cases come after the errors.

## Where messages appear

| Place | Look | How long |
|---|---|---|
| Notice | A small rounded card in the top-right corner. Several stack downwards. Click to close early. | 6 s, unless the table says otherwise |
| Under the wish field | A small line of amber text | 3 s |
| Hint line | The line at the top of the screen switches to its mouse wording | Until the problem is fixed |
| Full screen | Centred text on the night-sky colour | Until the page is refreshed or the window resized |
| Plug icon | The status dot and its hover label | Until the connection changes |

The guiding rule: nothing ever stops the visitor. Whenever the board or a sensor fails, the mouse still works.

---

## Errors

### Board and connection

| What went wrong | Exact message | Where it shows | What the system does meanwhile | How it gets back to normal |
|---|---|---|---|---|
| The browser has no Web Serial (Firefox, Safari or an old Chrome) | "This browser can't reach the lantern board. Open the site in Chrome or Edge, or use your mouse." | Notice, on page open. The plug icon is crossed out, with the hover label "This browser can't reach the board". | Runs in mouse mode. Action sounds play from the laptop as soft bells. | Open the site in Chrome or Edge, version 89 or newer. |
| The port picker was closed with no port chosen | "No board chosen. You can still press and hold with your mouse." | Notice, 4 s | Mouse mode. Plug dot stays grey. | Click the plug icon again and choose the board's port. |
| The port is already in use | "The lantern board is busy. Close the Arduino Serial Monitor or other tabs, then click the plug." | Notice, 8 s | Mouse mode. Plug dot stays grey. | Close the Arduino Serial Monitor or the other tab, then click the plug icon. |
| The chosen device does not say hello within 3 s | "That doesn't look like the lantern board. Click the plug to choose another port." | Notice | Closes that port. Mouse mode. | Click the plug icon and choose the right port. If it still fails, upload the board program again. |
| No reading from the board for 2 s (cable pulled, loose wire, laptop woke from sleep) | "The lantern board went quiet. Reconnecting…" | Notice that stays until the board returns or 10 s pass. The plug dot pulses amber. | Tries to reconnect every 2 s. A charge in progress is held where it is for up to 10 s. After 10 s, the hint switches to the mouse wording, the charge drains as an early let-go, and the laptop plays action sounds. A warming in progress continues on the mouse only. | When the board answers: "The lantern board is back." for 4 s. The site resends the current screen's command, re-measures the room light over 2 s, and the charge carries on from where it was. |
| The board restarted by itself, for example after a power dip, and says hello mid-session | None | None | Resends the current screen's command and re-measures the room light over 2 s. | Automatic, within 0.5 s. |

### Sensors

| What went wrong | Exact message | Where it shows | What the system does meanwhile | How it gets back to normal |
|---|---|---|---|---|
| The temperature sensor is missing, or reads "NA" for 1 s | "The warmth sensor isn't answering. Press and hold the lantern to warm it instead." | Notice when it happens, and again each time someone else's lantern is opened. The warming hint uses the mouse wording. | Warming works by mouse only. Charging is not affected. | Four good readings in a row (1 s) bring back the sensor hint. Check the wiring: SDA on GPIO 41, SCL on GPIO 42, power on 3.3 V. |
| The light sensor reads exactly 0 or exactly 4095 for 5 s in a row | "The light sensor isn't reading. Press and hold your lantern instead." | Notice when it happens, and again on entering Charging. The charging hint uses the mouse wording. | Light readings are ignored. Charging works by mouse only. | When readings change again for 2 s, the room light is re-measured and the sensor hint returns. Check the wire to GPIO 1 and the module's power. |
| The room level is below 300 out of 4095 | "The room is too dark for the light sensor. Press and hold your lantern instead." | Notice when it happens, and again on entering Charging. The charging hint uses the mouse wording. | Light readings are ignored. Charging works by mouse only. | The next re-measure, every 10 s, finds a room level of 300 or more. Turn on more light or move the sensor under a lamp. |
| The light sensor has been covered for 60 s in a row, as if something is resting on it | "Something is resting on the light sensor. Lift it off to continue." | Notice that stays until the sensor is uncovered | Outside Charging: no nudges, and the room level is not re-measured. In Charging: nothing changes, and the next uncover still releases the lantern, at 95%. | Uncovered for 0.2 s. The notice closes and the room light is re-measured 2 s later. |
| The sensor is used at the wrong moment, for example covered on Welcome | One of the nudge lines in 02 Frontend, part 25, such as "Make a wish first, then cover the light." | Just above the "Make a wish" button, 3 s, at most once every 10 s | Nothing changes state. Stars brighten for 1 s and the LEDs sparkle once. | Automatic after 3 s. |

### Typing

| What went wrong | Exact message | Where it shows | What the system does meanwhile | How it gets back to normal |
|---|---|---|---|---|
| Release clicked with an empty wish, or spaces only | "Write a wish to light your lantern." | Under the wish field, 3 s | The Release button stays disabled. | Type at least 1 character that is not a space. |
| A paste longer than 80 characters | "Wishes fit in 80 characters." | Under the wish field, 3 s | Keeps the first 80 characters. The counter reads "80 / 80" in gold. | Automatic. |
| More than 24 characters in "Signed" | None | None | Extra typing is ignored. | Automatic. |

### Saving and loading

| What went wrong | Exact message | Where it shows | What the system does meanwhile | How it gets back to normal |
|---|---|---|---|---|
| The browser blocks storage, for example in a private window | "This browser can't keep lanterns after it closes. Tonight's wishes will still fly." | Notice, 8 s, on page open | Everything works from memory. Nothing is kept after the page closes. | Use a normal window with site data allowed, then reload. |
| Storage is full when a lantern is saved | "This computer's sky is full. Your lantern flies tonight but won't be kept." | Notice, 8 s, at the release | The new lantern stays in the sky until the page closes. | The host removes lanterns with Shift and click, or resets the sky with Shift+R twice. The next save succeeds. |
| The saved sky cannot be read | "The saved sky couldn't be read, so it was reset to the first four lanterns." | Notice, on page open | Keeps the unreadable text under a backup name ("atl.sky.broken"). The sky starts again from the 4 fixed lanterns. The total time on the site is kept. | Immediate. The host can recover the backup by hand. |

### Loading and display

| What went wrong | Exact message | Where it shows | What the system does meanwhile | How it gets back to normal |
|---|---|---|---|---|
| p5.js has not loaded after 10 s | "The night sky couldn't load. Check the internet connection, then refresh the page." | Full screen | Nothing else runs. | Fix the internet connection, then refresh the page. |
| The fonts do not load | None | None | Titles use Georgia. Wishes use the browser's own cursive font. | The next refresh with internet. |
| The window is smaller than 300 × 340 px | "Make the window larger to see the whole sky." | Full screen, over a dimmed sky | Clicks are blocked. Timers, sensors and the board keep running. | Enlarge the window, or press F11 for full screen. |
| Sound cannot start before the first click (a browser rule) | None | None | The speaker icon shows its normal state. Music waits. | The first click anywhere starts the music. |
| The site is open in two tabs | "A Thousand Lights is already open in another tab. Close one so no lantern is lost." | Notice, 10 s, in the newer tab | Both tabs work. Only one can hold the board. Each tab reloads the sky when the other one saves. | Close one tab. |
| The page is refreshed or closed during Charging | None | None | The unfinished lantern is lost, because nothing is saved until release. The board returns to twinkling 6 s after the last "PING". | The page opens on Welcome and a new visit begins. |

---

## Edge cases

### Two people at once

- **One at the board, one at the mouse, during Charging.** Either input fills the meter. Both together still fill at 20% per second, never faster. The lantern releases only when both have let go after the ding.
- **During Warming.** The larger of the two warmth values counts. Warming ends when both have stopped, or after 30 s.
- **One covers the light sensor while the other warms a lantern.** The light sensor is ignored outside Charging. No nudge is shown during warming, so it does not interrupt.
- **One clicks another lantern while the other is warming.** The click is ignored until the warming ends.
- **Two visitors take turns without pressing Home.** The site counts them as one visit, so the second cannot warm the first one's lanterns. Pressing Home fixes this. The pop-up line "This is your wish. The next visitor can warm it." hints at the rule.
- **Two tabs on the same laptop.** See the two-tabs error above.
- **Two laptops.** Each laptop has its own sky. Nothing is shared between them, by design.

### Someone who never leaves

- There is no timeout. The screen stays wherever they leave it.
- Their lanterns stay "theirs" until they press Home or the page reloads.
- They can make as many lanterns as they like. The sky grows, the spot rule spreads lanterns apart, and only lanterns near the view are drawn in full, so it stays smooth.
- After 18 minutes on the site, all 10 default lanterns exist. No more are made.
- Holding the sensor forever during Charging: extra seconds stop counting at 10 s. At 60 s, the "Something is resting on the light sensor" notice appears. Opening the hands still releases the lantern at 95%.
- Charging abandoned with the meter at 0%: the screen waits forever. The next visitor can use the sidebar or "Change my lantern".
- A pop-up left alone: it evaporates on its own after 5 s, and the golden fish still swim by every 7 s.

### Nothing for an hour

- The site stays on the same screen. Nothing resets, and nothing is lost.
- On the Sky screen, the fish swim by every 7 s (about 514 times in the hour) and the clouds keep drifting slowly past.
- On Welcome, shooting stars keep crossing every 10 to 15 s.
- While the tab is visible, the total time on the site grows by 3600 s. New default lanterns stop once there are 10.
- While the tab is hidden, the timer pauses. Coming back does not release a burst of new lanterns. At most one appears for each 3 minutes of visible time.
- The room light is re-measured every 10 s, so slow changes such as evening daylight do not break the covering rule.
- The temperature start point is re-read every time a pop-up opens, so a drifting room temperature does not matter.
- The board keeps twinkling. "PING" every 2 s keeps it in step. If a hidden tab slows the pings past 6 s, the board falls back to twinkling, which is the same as idle anyway.
- If the laptop sleeps despite the setup advice in 06 Tech spec, the reconnect flow brings the board back within 2 s of waking.

### Other edge cases

| Case | What happens |
|---|---|
| A wish with emoji | Each emoji counts as 1 character. |
| A wish that looks like web code | It is shown exactly as typed, as plain text, and never run. |
| The same wish twice | Allowed. Each gets its own lantern. |
| A very long word with no spaces | It wraps inside the pop-up. |
| Release double-clicked | Only one Charging starts. |
| A lantern hidden behind a cloud is clicked | Clicks pass through clouds, so the lantern opens. |
| Two lanterns overlap | The one drawn in front, the newer one, opens. |
| Home pressed during the lucky phrase | The phrase stops and Welcome restarts with a new visit. |
| The cursor leaves the window during a mouse hold | It counts as letting go. |
| Shift and click on a fixed or generated lantern | Nothing happens. Only visitor lanterns can be removed. |
| Shift+R pressed once | Nothing happens. A second press within 3 s opens the reset confirm box. |
| A lantern released at 95% by its maker | It stays a lantern. It becomes a star only after a later visitor warms it. |
