const filters = document.querySelector('.filters');
const buttons = [...filters.querySelectorAll('button[data-filter]')];
const cards = [...document.querySelectorAll('.game')];
const count = document.querySelector('#game-count');

for (const button of buttons) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;

    for (const option of buttons) {
      option.setAttribute('aria-pressed', String(option === button));
    }

    const category = button.dataset.filter;
    let visible = 0;
    for (const card of cards) {
      card.hidden = category !== 'all' && card.dataset.category !== category;
      if (!card.hidden) visible += 1;
    }
    count.textContent = visible;
  });
}

filters.hidden = false;
