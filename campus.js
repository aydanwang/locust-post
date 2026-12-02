"use strict";

const Campus = (() => {
  const width = 480, height = 288, tile = 8;
  const columns = width / tile, rows = height / tile;
  const start = { x: 28, y: 124 };
  const stops = [
    { id: "button", name: "The Button", detail: "Outside Van Pelt Library", x: 116, y: 92, labelX: 100, labelY: 72 },
    { id: "college", name: "College Hall", detail: "College Green", x: 156, y: 252, labelX: 151, labelY: 225 },
    { id: "fisher", name: "Fisher Fine Arts", detail: "Frank Furness’s library", x: 380, y: 100, labelX: 380, labelY: 78 }
  ];
  // The main brick walk, two library approaches, and garden paths around the Green.
  const paths = [
    [0,112,480,24], [104,72,24,48], [368,80,24,40], [104,88,288,16],
    [40,128,24,144], [248,128,24,144], [40,248,232,24], [144,232,24,24],
    [264,184,160,24], [400,128,24,72]
  ];
  const puddles = [
    { x: 83, y: 123, rx: 12, ry: 4 }, { x: 226, y: 97, rx: 11, ry: 4 },
    { x: 259, y: 163, rx: 7, ry: 8 }, { x: 335, y: 127, rx: 14, ry: 4 }
  ];
  const walkable = new Uint8Array(columns * rows);
  for (const [x, y, w, h] of paths) {
    for (let row = y / tile; row < (y + h) / tile; row++) {
      for (let col = x / tile; col < (x + w) / tile; col++) walkable[row * columns + col] = 1;
    }
  }

  function canWalk(x, y) {
    if (x < 3 || y < 3 || x >= width - 3 || y >= height - 3) return false;
    return walkable[Math.floor(y / tile) * columns + Math.floor(x / tile)] === 1;
  }

  function center(index) {
    return { x: (index % columns + 0.5) * tile, y: (Math.floor(index / columns) + 0.5) * tile };
  }

  function nearestCell(x, y) {
    let closest = -1, best = Infinity;
    for (let i = 0; i < walkable.length; i++) {
      if (!walkable[i]) continue;
      const p = center(i);
      const distance = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (distance < best) { best = distance; closest = i; }
    }
    return closest;
  }

  // Follow actual path tiles on tap. Include the starting tile center so a turn
  // from an off-center keyboard position never cuts through a corner.
  function route(from, to) {
    const source = nearestCell(from.x, from.y), goal = nearestCell(to.x, to.y);
    const parent = new Int16Array(walkable.length).fill(-1);
    const queue = [source];
    parent[source] = source;
    for (let head = 0; head < queue.length && parent[goal] < 0; head++) {
      const n = queue[head], col = n % columns;
      const neighbors = [n - columns, n + columns];
      if (col > 0) neighbors.push(n - 1);
      if (col < columns - 1) neighbors.push(n + 1);
      for (const next of neighbors) {
        if (!walkable[next] || parent[next] !== -1) continue;
        parent[next] = n;
        queue.push(next);
      }
    }
    if (parent[goal] < 0) return [];
    const points = [];
    for (let node = goal; node !== source; node = parent[node]) points.push(center(node));
    points.push(center(source));
    return points.reverse();
  }

  function inPuddle(x, y) {
    return puddles.some(p => ((x - p.x) / p.rx) ** 2 + ((y - p.y) / p.ry) ** 2 <= 1);
  }
  return { width, height, tile, columns, rows, walkable, start, stops, puddles, canWalk, route, inPuddle };
})();
