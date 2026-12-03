# Bob's Island

A five-minute pixel-art castaway game. Bob is shipwrecked with a broken leg and has to build his way off the island.

## Play

Unzip `BobsIsland-Windows.zip` and run `BobsIsland.exe` (Windows 10/11). It opens the game in an Edge or Chrome app window, or in the default browser if neither is installed.

You can also open `src/BobsIsland.html` directly in any modern browser.

## Controls

| Action | Input |
| --- | --- |
| Travel | Click a numbered place, or press `1`-`5` |
| Choose | Click a choice, or `Up` / `Down` + `Enter` |
| Bag and crafting | `I` (crafting works at camp only) |
| Signal at the bluff | `J` short flash, `K` long flash, `Backspace` undo |

## How it works

- Five chapters, from 01 Shipwreck to 05 The Flash.
- The brace sets how far Bob can go: no brace is beach only, Brace 1 opens the palm, the padded brace opens the spring and the bluff.
- Food and water drain as Bob moves and works. If either runs out he blacks out, wakes at camp and loses a day.
- Crafting is ingredients in, tool out. Recipes appear once their ingredients have been found.
- To win, build the Flash, climb the bluff and signal SOS before the ship passes.

## Build

The game is a single HTML file. The exe is a small .NET Framework launcher with that file embedded:

```
cd src
mcs -target:winexe -platform:anycpu -optimize+ -resource:BobsIsland.html,BobsIsland.html -out:BobsIsland.exe Launcher.cs
```

`csc` on Windows accepts the same arguments.

## Mockups

`Bobs_Island_5_Minute_Crafting.png` and `Bobs_Island_5_Minute_Dialogue.png` are the design boards the game follows.
