# Troubleshooting

## There is no sound

Browsers allow sound only after a tap. Tap the page once, also after a reload. Then check that the sound button says **Sound on**, and check the volume and the silent switch of your phone.

The bells ring only at midnight. A device that wakes up 6 seconds late or more shows the celebration without them.

## The page does not work offline

Offline mode needs HTTPS or `localhost`, and one complete visit while online. Private windows may delete the copy when you close them.

## The screen turns off

Keeping the screen on needs HTTPS and a browser that supports it. Some devices refuse while saving power. Otherwise, set a longer screen timeout on the device. The countdown stays correct either way: it follows the clock, not the screen.

## The clock of a city is an hour off

The clock runs towards midnight at New Year and leaves out any change to or from summer time until then. New Year itself comes at the right moment.

## An old version appears

On a weak connection the page falls back to its offline copy after 3 seconds. Reload once the connection is better.

## The home screen still shows the old icon

Phones keep the icon from the day you added it. Remove the app from the home screen and add it again.

## Publishing to GitHub Pages fails

If the step `configure-pages` fails, set **Settings → Pages → Source** to **GitHub Actions** and run the workflow again. For private repositories, GitHub Pages needs a paid plan.
