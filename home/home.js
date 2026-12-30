const board = document.getElementById('board');
const pieces = [...board.querySelectorAll('.piece')];
const shapes = pieces.map(piece => piece.dataset.shape);
const repackButton = document.getElementById('repack');
const solutionLabel = document.getElementById('solution');

const isNarrow = matchMedia('(max-width: 699px)');
const wantsCalm = matchMedia('(prefers-reduced-motion: reduce)');

const MS_PER_CELL = 48;
const MS_BETWEEN_PIECES = 170;
const MS_LIFT = 260;

const packings = {
  wide: { size: [6, 4], names: ['--x', '--y'] },
  narrow: { size: [4, 6], names: ['--mx', '--my'] },
};
Object.values(packings).forEach(packing => {
  const all = solutions(shapes, ...packing.size);
  // Le HTML contient déjà une solution : elle devient la première.
  const start = Math.max(0, all.findIndex(solution =>
    solution.every(({ x, y }, i) =>
      Number(pieces[i].style.getPropertyValue(packing.names[0])) === x &&
      Number(pieces[i].style.getPropertyValue(packing.names[1])) === y)));
  packing.solutions = [...all.slice(start), ...all.slice(0, start)];
  packing.index = 0;
});

const current = () => (isNarrow.matches ? packings.narrow : packings.wide);

const offBoard = ({ x, y }, rows) =>
  `translate(calc(var(--c) * ${x}), calc(var(--c) * ${y - rows}))`;
const inPlace = ({ x, y }) => offBoard({ x, y }, 0);

function showCount() {
  const { index, solutions: all } = current();
  solutionLabel.textContent = `Solution ${index + 1} sur ${all.length}`;
}

function place({ names, solutions: all, index }) {
  pieces.forEach((piece, i) => {
    piece.style.setProperty(names[0], all[index][i].x);
    piece.style.setProperty(names[1], all[index][i].y);
  });
}

// Les pièces descendent case par case, comme dans le jeu.
function drop({ solutions: all, index }) {
  const solution = all[index];
  return Promise.allSettled(dropOrder(shapes, solution).map((i, rank) => {
    const rows = solution[i].y + shapes[i].split('/').length;
    return pieces[i].animate(
      [{ transform: offBoard(solution[i], rows) }, { transform: inPlace(solution[i]) }],
      { duration: rows * MS_PER_CELL, delay: rank * MS_BETWEEN_PIECES, easing: `steps(${rows})`, fill: 'backwards' }
    ).finished;
  }));
}

function lift({ solutions: all, index, size }) {
  return Promise.allSettled(pieces.map((piece, i) =>
    piece.animate(
      [{ transform: inPlace(all[index][i]) }, { transform: offBoard(all[index][i], size[1]) }],
      { duration: MS_LIFT, easing: 'cubic-bezier(.6, 0, .9, .4)', fill: 'forwards' }
    ).finished));
}

async function repack() {
  if (repackButton.getAttribute('aria-disabled') === 'true') return;
  const packing = current();
  repackButton.setAttribute('aria-disabled', 'true');

  if (!wantsCalm.matches) await lift(packing);
  packing.index = (packing.index + 1) % packing.solutions.length;
  place(packing);
  showCount();
  if (!wantsCalm.matches) {
    const fall = drop(packing);
    pieces.forEach(piece => piece.getAnimations()
      .filter(animation => animation.playState === 'finished')
      .forEach(animation => animation.cancel()));
    await fall;
  }
  repackButton.removeAttribute('aria-disabled');
}

repackButton.hidden = false;
repackButton.addEventListener('click', repack);
isNarrow.addEventListener('change', showCount);
showCount();
if (!wantsCalm.matches) drop(current());

// Copier la commande d'installation.
document.querySelectorAll('.copy').forEach(button => {
  if (!navigator.clipboard) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    const copied = await navigator.clipboard
      .writeText(button.previousElementSibling.textContent)
      .then(() => true, () => false);
    button.textContent = copied ? 'Copié' : 'Copie impossible';
    setTimeout(() => { button.textContent = 'Copier'; }, 1800);
  });
});

// Étoiles GitHub, à jour ; sans réponse de l'API, le lien reste tel quel.
document.querySelectorAll('[data-repo]').forEach(async link => {
  try {
    const response = await fetch(`https://api.github.com/repos/Lcharvol/${link.dataset.repo}`);
    if (!response.ok) return;
    const { stargazers_count: stars } = await response.json();
    if (stars > 1) link.textContent = `Code sur GitHub, ${stars} étoiles`;
  } catch (error) {
    console.info('Étoiles GitHub indisponibles', error);
  }
});
