# 04 Flow chart: A Thousand Lights

There are two charts. Chart A is the visitor's journey. Chart B is the board connection, which runs alongside chart A the whole time.

- Rounded boxes are start states.
- Rectangles are actions.
- Diamonds are questions. Every diamond has a Yes and a No, and every question contains a number.
- Chart A has a way back to the start: the Home icon returns to the Welcome screen, which begins a new visit.

The charts are written in Mermaid diagram notation. They draw as boxes and diamonds on GitHub, in Obsidian, and in VS Code with a Mermaid preview extension. The tables after each chart list every box and diamond in plain words, for readers without a viewer.

---

## Chart A: the visitor's journey

```mermaid
flowchart TD
    S(["START: a visitor opens the page"])
    A1["Load the 3 site files, p5.js and 2 fonts"]
    Q1{"Q1. Saved sky read with 0 errors?"}
    A2["Reset the sky to the 4 fixed lanterns and show a notice for 6 s"]
    A3["WELCOME: 300 stars, moon, lanterns at 3 depths, title. A new visit begins"]
    Q2{"Q2. Shooting star clicked within 40 px during its 2.6 to 3.4 s?"}
    A4["Dim the screen over 1 s. The lucky phrase ripples in, stays 5 s, then dissipates"]
    Q3{"Q3. 1 s passed on Welcome?"}
    A5["Show the Make a wish button at 78% of the screen height"]
    Q4{"Q4. Make a wish chosen: the button or the 2nd sidebar icon?"}
    Q5{"Q5. Sky chosen: the 3rd sidebar icon?"}

    A6["CUSTOMIZE: the default lantern floats up in 1.5 s. The menu slides up in 0.6 s"]
    A7["Visitor edits the wish, the name, 6 shapes, 5 colours, 8 patterns, 5 charms, 4 lights, 2 flickers"]
    Q6{"Q6. Release clicked with a wish of 1 to 80 characters?"}
    A8["Release stays disabled. Show 'Write a wish to light your lantern.' for 3 s"]

    A9["CHARGING: the menu slides away, the lantern is centred, the meter is at 0 of 10 LEDs"]
    Q7{"Q7. Board reading received in the last 2 s?"}
    A10["Show the light sensor hint"]
    A11["Show the mouse hint"]
    Q8{"Q8. Covered: light below 40% of room level for 0.2 s, or mouse held on the lantern?"}
    A12["Fill 20% per second. Ticks speed up from 0.6 s to 0.15 s apart"]
    Q9{"Q9. Charge at 100%?"}
    A13["Ding. LEDs breathe gold. Count extra seconds held, up to 10"]
    Q10{"Q10. Uncovered: light above 60% of room level for 0.2 s, or mouse released?"}
    Q11{"Q11. Charge above 0%?"}
    A14["Two falling notes at the moment of letting go, then drain 10% per second"]
    Q12{"Q12. 'Change my lantern' clicked while the meter is at 0%?"}

    A15["RELEASE: glow 0.5 s. Height = 30% + 6.5% per extra second, max 95%. Its chime plays"]
    Q13{"Q13. Lantern saved with 0 storage errors?"}
    A16["Show the 'flies tonight but won't be kept' notice for 8 s"]
    A17["The lantern rises in 3 to 8 s and the view follows. LEDs drain in 2 s, then twinkle"]

    A18["SKY: 3 screens tall. Lanterns sway, soft clouds drift slowly past, Make a wish button, charm filter"]
    Q14{"Q14. No input for 7 s?"}
    A19["9 golden fish cross in 12 s in a loose school, from a new direction each time"]
    Q15{"Q15. Cursor within 120 px of a fish?"}
    A20["The fish glow for 1 s, then dissolve into golden specks over 1 s"]
    Q16{"Q16. Lantern or star clicked within 20 px of its body?"}
    A21["Smoke rises from the lantern and gathers in 1 s: name, charm meaning, wish, warmth count. Its chime replays"]
    Q17{"Q17. Made this visit, with 0 Home presses since it was released?"}
    A22["The pop-up adds 'This is your wish. The next visitor can warm it.'"]
    Q18{"Q18. Is it a star, at 95% height?"}
    A23["The pop-up adds the title 'This wish is coming true.'"]
    A24["Wait for a click elsewhere, or 5 s untouched. The pop-up evaporates in 1.4 s"]
    A25["Show the warming hint"]
    Q19{"Q19. Warmth up 0.3 °C from the start point, or mouse held 0.9 s?"}
    Q20{"Q20. Clicked elsewhere or 5 s untouched, so the pop-up evaporates in 1.4 s?"}
    A26["WARMING: the glow follows the warmth. 1 amber LED per 0.4 °C. Heartbeat every 2 s"]
    Q21{"Q21. All inputs stopped (sensor 0.3 °C below its peak, mouse released), or 30 s passed?"}
    A27["Lift 5% per °C gained, max 20%, never above 95%. Its chime plays. Warmth count + 1. Save"]
    Q22{"Q22. Height now at 95%?"}
    A28["The lantern fades into a bright star over 2 s"]
    Q23{"Q23. Home chosen: the 1st sidebar icon?"}
    Q24{"Q24. Make a wish chosen: the button or the 2nd sidebar icon?"}
    Q25{"Q25. Another 180 s on the site, with fewer than 10 default lanterns?"}
    A29["A new default lantern rises from the bottom in 6 s and is saved"]

    S --> A1 --> Q1
    Q1 -->|Yes| A3
    Q1 -->|No| A2 --> A3
    A3 --> Q2
    Q2 -->|Yes| A4 --> Q3
    Q2 -->|No| Q3
    Q3 -->|No| Q2
    Q3 -->|Yes| A5 --> Q4
    Q4 -->|Yes| A6
    Q4 -->|No| Q5
    Q5 -->|Yes| A18
    Q5 -->|No| Q2

    A6 --> A7 --> Q6
    Q6 -->|No| A8 --> A7
    Q6 -->|Yes| A9

    A9 --> Q7
    Q7 -->|Yes| A10 --> Q8
    Q7 -->|No| A11 --> Q8
    Q8 -->|Yes| A12 --> Q9
    Q9 -->|No| Q8
    Q9 -->|Yes| A13 --> Q10
    Q10 -->|No| A13
    Q10 -->|Yes| A15
    Q8 -->|No| Q11
    Q11 -->|Yes| A14 --> Q8
    Q11 -->|No| Q12
    Q12 -->|Yes| A7
    Q12 -->|No| Q7

    A15 --> Q13
    Q13 -->|Yes| A17
    Q13 -->|No| A16 --> A17
    A17 --> A18

    A18 --> Q14
    Q14 -->|Yes| A19 --> Q15
    Q15 -->|Yes| A20 --> A18
    Q15 -->|No| A18
    Q14 -->|No| Q16
    Q16 -->|Yes| A21 --> Q17
    Q17 -->|Yes| A22 --> A24
    Q17 -->|No| Q18
    Q18 -->|Yes| A23 --> A24
    Q18 -->|No| A25 --> Q19
    A24 --> A18
    Q19 -->|Yes| A26 --> Q21
    Q21 -->|No| A26
    Q21 -->|Yes| A27 --> Q22
    Q22 -->|Yes| A28 --> A18
    Q22 -->|No| A18
    Q19 -->|No| Q20
    Q20 -->|Yes| A18
    Q20 -->|No| Q19
    Q16 -->|No| Q23
    Q23 -->|Yes, back to the start| A3
    Q23 -->|No| Q24
    Q24 -->|Yes| A6
    Q24 -->|No| Q25
    Q25 -->|Yes| A29 --> A18
    Q25 -->|No| A18
```

### Chart A questions

| Question | Yes goes to | No goes to |
|---|---|---|
| Q1. Saved sky read with 0 errors? | A3 Welcome | A2 Reset the sky |
| Q2. Shooting star clicked within 40 px during its 2.6 to 3.4 s? | A4 Lucky phrase | Q3 |
| Q3. 1 s passed on Welcome? | A5 Show the button | Q2, keep watching |
| Q4. Make a wish chosen: the button or the 2nd sidebar icon? | A6 Customize | Q5 |
| Q5. Sky chosen: the 3rd sidebar icon? | A18 Sky | Q2, stay on Welcome |
| Q6. Release clicked with a wish of 1 to 80 characters? | A9 Charging | A8 Release stays disabled |
| Q7. Board reading received in the last 2 s? | A10 Sensor hint | A11 Mouse hint |
| Q8. Covered: light below 40% of room level for 0.2 s, or mouse held on the lantern? | A12 Fill | Q11 |
| Q9. Charge at 100%? | A13 Ding and extra seconds | Q8, keep filling |
| Q10. Uncovered: light above 60% of room level for 0.2 s, or mouse released? | A15 Release | A13, keep counting |
| Q11. Charge above 0%? | A14 Falling notes and drain | Q12 |
| Q12. "Change my lantern" clicked while the meter is at 0%? | A7 Back to the menu | Q7, keep waiting |
| Q13. Lantern saved with 0 storage errors? | A17 Rise | A16 Notice, then rise |
| Q14. No input for 7 s? | A19 Fish | Q16 |
| Q15. Cursor within 120 px of a fish? | A20 Fish glow and dissolve | A18 Sky |
| Q16. Lantern or star clicked within 20 px of its body? | A21 Pop-up | Q23 |
| Q17. Made this visit, with 0 Home presses since it was released? | A22 "This is your wish…" | Q18 |
| Q18. Is it a star, at 95% height? | A23 "This wish is coming true." | A25 Warming hint |
| Q19. Warmth up 0.3 °C from the start point, or mouse held 0.9 s? | A26 Warming | Q20 |
| Q20. Clicked elsewhere or 5 s untouched, so the pop-up evaporates in 1.4 s? | A18 Sky | Q19, keep waiting |
| Q21. All inputs stopped (sensor 0.3 °C below its peak, mouse released), or 30 s passed? | A27 Lift | A26, keep warming |
| Q22. Height now at 95%? | A28 Becomes a star | A18 Sky |
| Q23. Home chosen: the 1st sidebar icon? | A3 Welcome, the way back to the start | Q24 |
| Q24. Make a wish chosen: the button or the 2nd sidebar icon? | A6 Customize | Q25 |
| Q25. Another 180 s on the site, with fewer than 10 default lanterns? | A29 New default lantern | A18 Sky |

### Chart A actions

| Box | Action |
|---|---|
| START | A visitor opens the page. |
| A1 | Load the 3 site files, p5.js and 2 fonts. |
| A2 | Reset the sky to the 4 fixed lanterns and show a notice for 6 s. |
| A3 | WELCOME: 300 stars, the moon at today's phase, lanterns at 3 depths with cursor parallax, title. A new visit begins. |
| A4 | Dim the screen over 1 s. The lucky phrase ripples in, stays 5 s, then dissipates. |
| A5 | Show the "Make a wish" button at 78% of the screen height. |
| A6 | CUSTOMIZE: the default lantern floats up in 1.5 s. The menu slides up in 0.6 s. |
| A7 | The visitor edits the wish, the name, 6 shapes, 5 colours, 8 patterns, 5 charms, 4 lights and 2 flickers. |
| A8 | Release stays disabled. Show "Write a wish to light your lantern." for 3 s. |
| A9 | CHARGING: the menu slides away, the lantern is centred, the meter is at 0 of 10 LEDs. |
| A10 | Show the light sensor hint. |
| A11 | Show the mouse hint. |
| A12 | Fill 20% per second. Ticks speed up from 0.6 s to 0.15 s apart. |
| A13 | Ding. LEDs breathe gold. Count extra seconds held, up to 10. |
| A14 | Two falling notes at the moment of letting go, then drain 10% per second. |
| A15 | RELEASE: glow 0.5 s. Height = 30% + 6.5% per extra second, max 95%. Its chime plays. |
| A16 | Show the "flies tonight but won't be kept" notice for 8 s. |
| A17 | The lantern rises in 3 to 8 s and the view follows. LEDs drain in 2 s, then twinkle. |
| A18 | SKY: 3 screens tall. Lanterns sway, soft clouds drift slowly past, "Make a wish" button, charm filter (02 Frontend, part 29). |
| A19 | 9 golden fish cross in 12 s in a loose school, from a new direction each time. |
| A20 | The fish glow for 1 s, then dissolve into golden specks over 1 s. |
| A21 | Smoke rises from the lantern and gathers in 1 s: name, charm meaning, wish, warmth count. Its chime replays. |
| A22 | The pop-up adds "This is your wish. The next visitor can warm it." |
| A23 | The pop-up adds the title "This wish is coming true." |
| A24 | Wait for a click elsewhere, or 5 s untouched (not counting while it is warmed or hovered). The pop-up evaporates in 1.4 s. |
| A25 | Show the warming hint. |
| A26 | WARMING: the glow follows the warmth. 1 amber LED per 0.4 °C. Heartbeat every 2 s. |
| A27 | Lift 5% per °C gained, max 20%, never above 95%. Its chime plays. Warmth count + 1. Save. |
| A28 | The lantern fades into a bright star over 2 s. |
| A29 | A new default lantern rises from the bottom in 6 s and is saved. |

---

## Chart B: the board connection

```mermaid
flowchart TD
    B0(["START: the page opens. This runs alongside chart A"])
    BQ1{"Q26. Browser has Web Serial: Chrome or Edge, version 89 or newer?"}
    B1["Plug icon crossed out. Notice for 6 s. Mouse mode until the page is opened in Chrome or Edge"]
    BQ2{"Q27. Chrome remembers at least 1 port allowed before?"}
    B2["Plug dot grey. Mouse mode. Wait for a click on the plug icon"]
    BQ3{"Q28. Exactly 1 port picked in Chrome's port picker?"}
    B3["Notice 'No board chosen' for 4 s"]
    B4["Open the port at 115200 baud and send HI"]
    BQ4{"Q29. Port opened with 0 errors?"}
    B5["Notice 'The lantern board is busy' for 8 s"]
    BQ5{"Q30. HELLO,ATL,1 received within 3 s?"}
    B6["Close the port. Notice 'That doesn't look like the lantern board' for 6 s"]
    B7["CONNECTED: plug dot gold. LEDs sweep in 0.5 s. Room light measured over 2 s"]
    B8["Read a sensor line every 50 ms. Send PING every 2 s"]
    BQ6{"Q31. A sensor line arrived in the last 2 s?"}
    B9["Notice 'The lantern board went quiet. Reconnecting…' Plug dot pulses amber. Charge held"]
    BQ7{"Q32. Board back within 10 s, trying every 2 s?"}
    B10["Notice 'The lantern board is back.' Resend the current screen's command"]
    B11["Mouse mode. The charge drains as an early let-go. Keep trying every 2 s"]
    BQ8{"Q33. Board found on the next 2 s try?"}

    B0 --> BQ1
    BQ1 -->|No| B1
    BQ1 -->|Yes| BQ2
    BQ2 -->|Yes| B4
    BQ2 -->|No| B2 --> BQ3
    BQ3 -->|Yes| B4
    BQ3 -->|No| B3 --> B2
    B4 --> BQ4
    BQ4 -->|No| B5 --> B2
    BQ4 -->|Yes| BQ5
    BQ5 -->|No| B6 --> B2
    BQ5 -->|Yes| B7 --> B8 --> BQ6
    BQ6 -->|Yes| B8
    BQ6 -->|No| B9 --> BQ7
    BQ7 -->|Yes| B10 --> B8
    BQ7 -->|No| B11 --> BQ8
    BQ8 -->|Yes| B4
    BQ8 -->|No| B11
```

### Chart B questions

| Question | Yes goes to | No goes to |
|---|---|---|
| Q26. Browser has Web Serial: Chrome or Edge, version 89 or newer? | Q27 | B1 Mouse mode only |
| Q27. Chrome remembers at least 1 port allowed before? | B4 Open the port | B2 Wait for the plug icon |
| Q28. Exactly 1 port picked in Chrome's port picker? | B4 Open the port | B3 "No board chosen" |
| Q29. Port opened with 0 errors? | Q30 | B5 "Board is busy" |
| Q30. HELLO,ATL,1 received within 3 s? | B7 Connected | B6 "Doesn't look like the lantern board" |
| Q31. A sensor line arrived in the last 2 s? | B8 Keep reading | B9 "Went quiet" |
| Q32. Board back within 10 s, trying every 2 s? | B10 "Board is back" | B11 Mouse mode, keep trying |
| Q33. Board found on the next 2 s try? | B4 Open the port | B11 Keep trying |

### Chart B actions

| Box | Action |
|---|---|
| START | The page opens. This runs alongside chart A. |
| B1 | Plug icon crossed out. Notice for 6 s. Mouse mode until the page is opened in Chrome or Edge. |
| B2 | Plug dot grey. Mouse mode. Wait for a click on the plug icon. |
| B3 | Notice "No board chosen" for 4 s. |
| B4 | Open the port at 115200 baud and send "HI". |
| B5 | Notice "The lantern board is busy" for 8 s. |
| B6 | Close the port. Notice "That doesn't look like the lantern board" for 6 s. |
| B7 | CONNECTED: plug dot gold. LEDs sweep in 0.5 s. Room light measured over 2 s. |
| B8 | Read a sensor line every 50 ms. Send "PING" every 2 s. |
| B9 | Notice "The lantern board went quiet. Reconnecting…" Plug dot pulses amber. Charge held. |
| B10 | Notice "The lantern board is back." Resend the current screen's command. |
| B11 | Mouse mode. The charge drains as an early let-go. Keep trying every 2 s. |
