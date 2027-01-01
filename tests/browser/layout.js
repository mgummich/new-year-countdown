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
      // The time of the fireworks or, for a city, the share button.
      const lastText = document.createRange(); // Without the padding of the button.
      lastText.selectNodeContents(document.querySelector('#fireworks-at:not([hidden]), #share:not([hidden])'));
      const lastLine = lastText.getBoundingClientRect();
      const tower = document.getElementById('tower-body').getBoundingClientRect();
      if (lastLine.bottom > tower.top) problems.push('tower covers the last line');
      if (lastLine.right > toolbar.left && lastLine.top < toolbar.bottom) {
        problems.push('last line under the buttons');
      }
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
