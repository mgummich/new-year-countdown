# Add a language or city

Start the site with `just dev` and run `just check` and `just test-browser` when you are done. The tests report anything missing, and texts that do not fit on the screen.

## A language

1. Copy a file in `public/js/interface/languages/`, name it after the language code and translate it. Keep the placeholders such as `{minutes}`. Do the same with a file in `public/js/interface/city-names/`.
2. Add the code to `languages` in `public/js/interface/i18n.js` and both files to `public/sw.js`. The language picker then lists it.
3. If the language is written from right to left, add its code to `RIGHT_TO_LEFT_LANGUAGES` in `i18n.js`.
4. If the display font Lilita One lacks letters of the language, add its code to the `h1:is(:lang(…))` rule in `public/css/style.css`.
5. Add `?lang=` and the language code to the address to try it, for example `http://localhost:8080/?lang=el`.

## A city

1. Add the city to `public/js/scenery/cities.js`: country, time zone, language, weather, ground, tower and two landmarks. Cities are listed in the order in which New Year reaches them.
2. Add its name to every file in `public/js/interface/city-names/`. The key is the time zone, for example `Europe/Berlin`.
3. Draw its two landmarks for the print in `public/js/scenery/landmarks.js`.
4. Add a scene for the doodle to `public/js/scenery/doodle/scenes.js`: the sights left and right of the tower, and in front two things people know the city for, such as an animal, a vehicle or food.
5. If the country is new, choose its animal for the game in `public/js/game/runners.js`. Draw new ones in `public/js/scenery/doodle/wildlife.js`, looking to the right; the game scales them to the same size.

### Drawing for the print

A landmark stands on the origin, grows upwards into negative `y`, and is at most 160 units wide. Draw it like a print with a single ink: outlines, solid areas, stippled shade and fine lines. The helpers at the top of the file do this for you.

### Drawing for the doodle

Sights are at most 200 units wide and things in the foreground about 120. Write exact shapes: `paint(color, path)` fills them and `pen(path)` draws lines, both with an unsteady hand. Use the colours in `doodle/pen.js`. Wrap an animal in `toy('sheep', …)` and it hops and bleats when children tap it. The voices are in `public/js/device/animal-voices.js`; `boing` fits everything else. Look at the city on a phone-sized window, where the edges are cut off.
