/** Layout checks that run inside the page. Each returns the problems it finds, so that a failed test names them. */

export function toolbarProblems(page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const problems = [];
    const toolbar = document.querySelector('.toolbar').getBoundingClientRect();
    const moon = document.querySelector('.moon').getBoundingClientRect();
    if (toolbar.left < 0) problems.push('buttons cut off');
    if (moon.width > 0 && moon.right > toolbar.left) problems.push('buttons cover the moon');
    for (const button of document.querySelectorAll('button')) {
      const isVisible = button.offsetWidth > 0;
      const isCutOff = button.scrollWidth > button.clientWidth + 1 || button.scrollHeight > button.clientHeight + 1;
      if (isVisible && isCutOff) problems.push(`text cut off: ${button.textContent}`);
    }
    return problems;
  });
}

export function setupProblems(page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const problems = [];
    const setup = document.getElementById('setup');
    const form = document.getElementById('setup-form');
    const toolbar = document.querySelector('.toolbar').getBoundingClientRect();
    const { right } = form.getBoundingClientRect();
    // The transparent top border keeps scrolling content below the buttons.
    if (setup.clientTop < toolbar.bottom && right > toolbar.left) problems.push('card scrolls under the buttons');
    if (setup.scrollWidth > setup.clientWidth) problems.push('scrolls sideways');
    // Browsers do not report a cut-off choice, so measure it. The arrow takes up to 20 pixels.
    const select = document.getElementById('design');
    const style = getComputedStyle(select);
    const context = document.createElement('canvas').getContext('2d');
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const room = select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 20;
    for (const { text } of select.options) {
      if (context.measureText(text).width > room) problems.push(`choice cut off: ${text}`);
    }
    for (const element of form.querySelectorAll('*')) {
      if (element.getBoundingClientRect().right > right) problems.push(`sticks out: ${element.outerHTML.slice(0, 60)}`);
    }
    return problems;
  });
}

export function dialogProblems(page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const problems = [];
    const dialog = document.getElementById('qr-dialog');
    const { top, bottom } = dialog.getBoundingClientRect();
    if (top < 0 || bottom > innerHeight) problems.push('dialog cut off');
    if (dialog.scrollHeight > dialog.clientHeight) problems.push('dialog scrolls');
    const { width, height } = document.querySelector('.qr-code').getBoundingClientRect();
    if (Math.min(width, height) < 180) problems.push('QR code too small to scan');
    return problems;
  });
}

export function hintProblems(page) {
  return page.evaluate(() => {
    const problems = [];
    const box = (selector) => document.querySelector(selector).getBoundingClientRect();
    const hint = box('#game-hint');
    const overlaps = ({ left, right, top, bottom }) =>
      hint.left < right && left < hint.right && hint.top < bottom && top < hint.bottom;
    if (hint.width === 0) problems.push('no hint');
    if (hint.left < 0 || hint.right > innerWidth) problems.push('hint cut off');
    for (const selector of ['.toolbar', '#clock', '#time-left', '#fireworks-at', '.share']) {
      if (overlaps(box(selector))) problems.push(`hint covers ${selector}`);
    }
    return problems;
  });
}

/** Also checks the panel that follows a run, without waiting for it. */
export function gameProblems(page) {
  return page.evaluate(() => {
    const problems = [];
    const panel = document.getElementById('game-panel');
    const wasHidden = panel.hidden;
    panel.hidden = false;
    const box = (selector) => document.querySelector(selector).getBoundingClientRect();
    const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const [card, status, runner] = [box('#game-panel'), box('.game-status'), box('#game-runner')];
    if (card.left < 0 || card.right > innerWidth || card.bottom > innerHeight) problems.push('panel cut off');
    if (panel.scrollWidth > panel.clientWidth) problems.push('panel scrolls sideways');
    // Browsers do not report a cut-off choice, so measure it. The arrow takes up to 20 pixels.
    const level = document.getElementById('game-level');
    const style = getComputedStyle(level);
    const context = document.createElement('canvas').getContext('2d');
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const room = level.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 20;
    for (const { text } of level.options) {
      if (context.measureText(text).width > room) problems.push(`choice cut off: ${text}`);
    }
    const again = document.getElementById('game-again');
    if (again.scrollWidth > again.clientWidth || again.scrollHeight > again.clientHeight)
      problems.push('button cut off');
    if (overlap(card, status)) problems.push('panel covers the score');
    if (overlap(card, box('.toolbar'))) problems.push('panel covers the buttons');
    if (overlap(card, runner)) problems.push('panel covers the animal');
    if (runner.left < 0 || runner.bottom > innerHeight) problems.push('animal cut off');
    panel.hidden = wasHidden;
    return problems;
  });
}

/** For the countdown and the celebration, by the id of their section. */
export function stageProblems(page, sectionId) {
  return page.evaluate(async (id) => {
    await document.fonts.ready;
    const problems = [];
    const toolbar = document.querySelector('.toolbar').getBoundingClientRect();
    // The heading spans the whole width; its text does not.
    const text = document.createRange();
    text.selectNodeContents(document.querySelector(`#${id} h1`));
    const title = text.getBoundingClientRect();
    if (title.right > toolbar.left && title.top < toolbar.bottom) problems.push('title under the buttons');
    if (title.left < 0 || title.right > innerWidth) problems.push('title cut off');
    if (id === 'countdown') {
      const fireworksAt = document.getElementById('fireworks-at').getBoundingClientRect(); // Empty for a city.
      const tower = document.getElementById('tower-body').getBoundingClientRect();
      const towerClock = document.getElementById('tower-clock').getBoundingClientRect();
      const share = document.querySelector('.share').getBoundingClientRect();
      if (fireworksAt.bottom > tower.top) problems.push('tower covers the time of the fireworks');
      if (fireworksAt.right > toolbar.left && fireworksAt.top < toolbar.bottom) {
        problems.push('time of the fireworks under the buttons');
      }
      if (share.left < 0 || share.right > innerWidth || share.bottom > innerHeight)
        problems.push('share buttons cut off');
      if (share.top < towerClock.bottom && share.left < towerClock.right)
        problems.push('share buttons cover the tower clock');
      const isCovered = (figure) => {
        const { left, top, width, height } = figure.getBoundingClientRect();
        const [x, y] = [left + width / 2, top + height / 2];
        return x > share.left && x < share.right && y > share.top && y < share.bottom;
      };
      if ([...document.querySelectorAll('[data-toy]')].some(isCovered)) problems.push('share buttons cover an animal');
    }
    if (id === 'celebration') {
      const year = document.getElementById('year').getBoundingClientRect();
      const towerClock = document.getElementById('clock-marks').getBoundingClientRect();
      const digitMargin = 12; // The box of the year is a little taller than its digits.
      if (year.bottom > towerClock.top + digitMargin) problems.push('year covers the tower clock');
    }
    return problems;
  }, sectionId);
}
