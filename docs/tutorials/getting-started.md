# Getting started

You will run a complete New Year's Eve in 15 seconds, then set up a real evening. This takes about five minutes.

## 1. Open the countdown

Open [the live site](https://mgummich.github.io/silvester-countdown/), or start your own copy with Docker:

```sh
git clone https://github.com/mgummich/silvester-countdown.git
cd silvester-countdown
docker compose up -d  # http://localhost:8080
```

The page uses your device's language if it knows it, and English otherwise. The picker at the top changes the language; the page remembers your choice. **What is this?** further down explains the idea in short.

## 2. Rehearse

Tap **Rehearsal (15 seconds)**. The last ten seconds appear as giant numbers, then the bells ring and the fireworks start. Tap anywhere to launch a rocket of your own.

If you hear nothing, check the volume and the silent switch of your phone.

## 3. Go back

Tap **Reset** twice. The second tap confirms, so children cannot cancel the countdown by accident.

## 4. Choose your midnight

- **In a few minutes:** tap a button from 1 to 60 minutes.
- **At a fixed time:** enter a time, for example 19:30, and tap **Go**. The clocks then reach twelve at half past seven.
- **At the real New Year:** choose one of 39 cities and tap **Go**. The page shows that city and speaks its language until you reset it.

Under **Style** you can swap the red print for a colourful doodle. The page remembers your choice.

## 5. Prepare the device

Open the page once while you are online. After that it also works without internet. The countdown survives a reload, and so does the celebration for its first 5 minutes. The screen stays on where the browser allows it.

Next: [host it yourself](../guides/hosting.md) or [add your own city](../guides/add-a-language-or-city.md).
