# 07 Acceptance checks: A Thousand Lights

Each sentence is either true or false when tested on the finished project. The project is done when all eight are true.

| # | Check | What it covers |
|---|---|---|
| 1 | Covering the light sensor for 5 seconds fills all 10 LEDs, and the buzzer plays one ding as the last LED lights. | Charging |
| 2 | Opening the hands 10 seconds after the ding releases the lantern, and it settles at 95% of the sky's height while its chime plays. | Release height |
| 3 | Letting go at 6 of 10 LEDs plays two falling notes and drains one LED per second, and covering the sensor again 2 seconds later resumes filling from 4 LEDs. | Early let-go |
| 4 | Warming the temperature sensor 2 °C above its start point while someone else's lantern is open lifts that lantern by 10% of the sky's height, and its pop-up then shows one more pair of hands. | Warming |
| 5 | After the browser is closed and reopened, every released lantern is back at the same height, and once 18 minutes have been spent on the site in total, the sky holds exactly 10 default lanterns. | Memory |
| 6 | When the board's cable is pulled during Charging, "The lantern board went quiet. Reconnecting…" appears within 2 seconds, the charge stays where it was for 10 seconds, and pressing and holding the lantern with the mouse still finishes the charge. | Something going wrong |
| 7 | When one person covers the light sensor and another holds the lantern with the mouse at the same time, the meter still takes 5 seconds to fill, not less. | Edge case: two people at once |
| 8 | After an hour with no input on the Sky screen, the site is still on the Sky screen, the golden fish have swum by every 15 seconds, and there are no more than 10 default lanterns. | Edge case: nothing for an hour |
