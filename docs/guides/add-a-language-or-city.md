# Add a language or city

Start the site with `just dev` and run `just check` and `just test-browser` when you are done. The tests report anything missing, and texts that do not fit on the screen.

## A language

1. Copy a file in `public/js/interface/languages/`, name it after the language code and translate it. Keep the placeholders such as `{minutes}`.
2. Add the code to `languages` in `public/js/interface/i18n.js` and the file to `public/sw.js`. The language picker then lists it.
3. If the language is written from right to left, add its code to `RIGHT_TO_LEFT_LANGUAGES` in `i18n.js`.
4. If the display font Lilita One lacks letters of the language, add its code to the `h1:is(:lang(…))` rule in `public/css/style.css`.
5. Add `?lang=` and the language code to the address to try it, for example `http://localhost:8080/?lang=el`.

## A city

1. Add the city to `public/js/scenery/cities.js`: time zone, language, weather, ground, tower and two landmarks. Cities are listed in the order in which New Year reaches them.
2. Add its name to every file in `public/js/interface/languages/`. The key is the time zone, for example `Europe/Berlin`.
3. Draw new landmarks in `public/js/scenery/landmarks.js`.

A landmark stands on the origin, grows upwards into negative `y`, and is at most 160 units wide. Draw it like a print with a single ink: outlines, solid areas, stippled shade and fine lines. The helpers at the top of the file do this for you.
