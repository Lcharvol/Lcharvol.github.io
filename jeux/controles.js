// Clavier et tactile, communs aux deux jeux.
// Les jeux écoutent keyCode : on leur envoie les mêmes touches depuis l'écran.
const ARROWS = { left: 37, up: 38, right: 39, down: 40 };
const SWIPE_MIN = 24;

const press = keyCode => {
  const event = new KeyboardEvent('keydown', { bubbles: true });
  Object.defineProperty(event, 'keyCode', { value: keyCode });
  document.body.dispatchEvent(event);
};

// Les flèches jouent, elles ne font pas défiler la page.
addEventListener('keydown', event => {
  if (Object.values(ARROWS).includes(event.keyCode)) event.preventDefault();
});

document.querySelectorAll('[data-key]').forEach(button =>
  button.addEventListener('click', () => press(Number(button.dataset.key))));

document.querySelectorAll('[data-swipe]').forEach(area => {
  let start = null;
  area.addEventListener('pointerdown', event => { start = [event.clientX, event.clientY]; });
  addEventListener('pointerup', event => {
    if (!start) return;
    const [dx, dy] = [event.clientX - start[0], event.clientY - start[1]];
    start = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return;
    press(Math.abs(dx) > Math.abs(dy)
      ? (dx > 0 ? ARROWS.right : ARROWS.left)
      : (dy > 0 ? ARROWS.down : ARROWS.up));
  });
});
