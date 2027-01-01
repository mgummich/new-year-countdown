import { BLUE, GOLD, PALE_BLUE, paint, pen, place, RED, TEAL, tint, WHITE, YELLOW } from '../scenery/doodle/pen.js';
import { box, disc } from '../scenery/shapes.js';

const gift = (color, ribbon) =>
  paint(color, box(-16, -24, 32, 24)) +
  paint(color, box(-20, -30, 40, 9)) +
  paint(ribbon, box(-4, -30, 8, 30)) +
  pen('M0 -30Q-16 -42 -10 -30M0 -30Q16 -42 10 -30', 3);

/** What the animals jump over. Each stands on the origin and is as large as `OBSTACLES` in run.js says. */
export const obstacles = {
  gift: gift(RED, YELLOW),
  partyHat: paint(TEAL, 'M-16 0L0 -42L16 0Z') + pen('M-11 -12L8 -20M-6 -26L4 -30', 3) + paint(GOLD, disc(0, -44, 5)),
  snowball:
    paint(WHITE, disc(0, -18, 18)) +
    tint(PALE_BLUE, 'M-12 -8Q2 4 14 -12Q12 0 0 -2Q-8 -2 -12 -8Z') +
    pen('M-8 -24q4 -6 10 -6'),
  rocket:
    pen('M0 -24V0', 4) +
    paint(BLUE, box(-9, -46, 18, 30)) +
    paint(RED, 'M-12 -45L0 -60L12 -45Z') +
    pen('M-8 -28L8 -36', 3),
  gifts: place(-17, 0, gift(BLUE, YELLOW), 0.9) + place(18, 0, gift(GOLD, RED), 0.95),
};
