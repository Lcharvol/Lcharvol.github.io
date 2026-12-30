// Fillit, version navigateur : toutes les façons de remplir un rectangle
// avec des pièces données, sans jamais les tourner.
const cellsOf = shape =>
  shape.split('/').flatMap((row, y) =>
    [...row].flatMap((char, x) => (char === '#' ? [[x, y]] : [])));

function solutions(shapes, width, height) {
  const pieces = shapes.map(cellsOf);

  // La première case vide doit être couverte par la première case d'une pièce restante.
  const search = placed => {
    const taken = new Set(placed.flatMap(p => p && p.cells.map(([x, y]) => y * width + x)));
    const hole = Array.from({ length: width * height }, (_, i) => i).find(i => !taken.has(i));
    if (hole === undefined) return [placed.map(({ x, y }) => ({ x, y }))];

    return pieces.flatMap((piece, index) => {
      if (placed[index]) return [];
      const x = (hole % width) - piece[0][0];
      const y = Math.floor(hole / width) - piece[0][1];
      const cells = piece.map(([cx, cy]) => [cx + x, cy + y]);
      const fits = cells.every(([cx, cy]) =>
        cx >= 0 && cx < width && cy < height && !taken.has(cy * width + cx));
      return fits ? search(placed.map((p, i) => (i === index ? { x, y, cells } : p))) : [];
    });
  };

  return search(pieces.map(() => null));
}

// Ordre de chute : une pièce tombe après toutes celles qui se trouvent sous elle.
function dropOrder(shapes, solution) {
  const cells = shapes.map((shape, i) =>
    cellsOf(shape).map(([x, y]) => [x + solution[i].x, y + solution[i].y]));
  const isAbove = (a, b) =>
    a !== b && cells[a].some(([x, y]) => cells[b].some(([bx, by]) => bx === x && by > y));

  const next = (order, left) => {
    if (!left.length) return order;
    const index = left.find(a => !left.some(b => isAbove(a, b))) ?? left[0];
    return next([...order, index], left.filter(i => i !== index));
  };
  return next([], shapes.map((_, i) => i));
}

if (typeof module !== 'undefined') module.exports = { cellsOf, solutions, dropOrder };
