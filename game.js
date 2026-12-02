"use strict";

(() => {
  const byId = id => document.getElementById(id);
  const canvas = byId("campus"), ctx = canvas.getContext("2d");
  const keys = new Set();
  const movement = new Map([
    ["arrowleft",[-1,0]], ["a",[-1,0]], ["arrowright",[1,0]], ["d",[1,0]],
    ["arrowup",[0,-1]], ["w",[0,-1]], ["arrowdown",[0,1]], ["s",[0,1]]
  ]);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const recordKey = "locust-post.best-tenths.v1";
  let record = 0;
  try {
    const saved = Number(localStorage.getItem(recordKey));
    if (Number.isSafeInteger(saved) && saved > 0) record = saved;
  } catch { /* The game also runs with offline storage disabled. */ }

  function clock(tenths) {
    const seconds = Math.floor(tenths / 10);
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") + "." + (tenths % 10);
  }

  const state = {
    phase: "ready", player: { ...Campus.start, facing: "right", moving: false },
    delivered: new Set(), path: [], sparkles: [], elapsed: 0
  };
  const labels = new Map(), rows = new Map();
  let lastFrame = performance.now(), lastTick = -1;
  function focusMap() { canvas.focus({ preventScroll: true }); }
  function draw() { CampusArt.render(ctx, state, state.elapsed, reducedMotion.matches); }

  function showRoute() {
    byId("count").textContent = state.delivered.size + " / " + Campus.stops.length;
    byId("best").textContent = record ? clock(record) : "—";
    for (const stop of Campus.stops) {
      const delivered = state.delivered.has(stop.id);
      const label = labels.get(stop.id), row = rows.get(stop.id);
      label.classList.toggle("delivered", delivered);
      label.disabled = state.phase === "finished" || state.phase === "paused";
      label.setAttribute("aria-label", "Walk to " + stop.name + (delivered ? " (delivered)" : ""));
      row.classList.toggle("stamped", delivered);
      row.querySelector(".stamp").textContent = delivered ? "✓" : "✉";
      row.querySelector(".stop-detail").textContent = delivered ? "Postcard delivered" : stop.detail;
    }
  }
  function start() {
    if (state.phase !== "ready" && state.phase !== "paused") return;
    state.phase = "playing";
    lastFrame = performance.now();
    byId("cover").hidden = true;
    byId("action").hidden = false;
    byId("action").textContent = "Pause";
    byId("status").textContent = "Walk up to a mailbox to deliver. Puddles slow you down.";
    showRoute();
  }
  function showCover(title, copy, action) {
    byId("cover-title").textContent = title; byId("cover-copy").textContent = copy;
    byId("cover-action").textContent = action;
    byId("cover").hidden = false; byId("action").hidden = true;
    showRoute();
    if (!document.hidden) byId("cover-action").focus({ preventScroll: true });
  }
  function pause() {
    keys.clear();
    if (state.phase !== "playing") return;
    state.phase = "paused"; state.player.moving = false;
    showCover("Run paused", "Your postcards and time are saved for this run.", "Resume run");
  }
  function finish() {
    state.phase = "finished"; state.path = []; state.player.moving = false; keys.clear();
    const time = Math.max(1, Math.round(state.elapsed * 10));
    const newBest = !record || time < record;
    if (newBest) {
      record = time;
      try { localStorage.setItem(recordKey, String(record)); } catch { /* In-memory best still works. */ }
    }
    byId("clock").textContent = clock(time);
    byId("status").textContent = "All three postcards have arrived.";
    showCover("Signed, sealed, delivered!", "You finished in " + clock(time) + (newBest ? ". A new personal best!" : "."), "Play again");
  }
  function replay() {
    state.delivered.clear(); keys.clear();
    Object.assign(state.player, Campus.start, { facing: "right", moving: false });
    state.path = []; state.sparkles = []; state.elapsed = 0; lastTick = -1;
    byId("clock").textContent = clock(0);
    state.phase = "ready";
    start(); focusMap(); draw();
  }
  function walkTo(point) {
    if (state.phase === "paused" || state.phase === "finished") return;
    start();
    keys.clear();
    state.path = Campus.route(state.player, point);
    focusMap();
  }
  for (const stop of Campus.stops) {
    const label = document.createElement("button");
    label.type = "button"; label.className = "map-label"; label.textContent = stop.name;
    label.style.left = (stop.labelX / Campus.width * 100) + "%";
    label.style.top = (stop.labelY / Campus.height * 100) + "%";
    label.addEventListener("click", () => walkTo(stop));
    byId("landmarks").append(label); labels.set(stop.id, label);
    const row = document.createElement("li"), stamp = document.createElement("span");
    const copy = document.createElement("div"), name = document.createElement("strong"), detail = document.createElement("small");
    stamp.className = "stamp"; stamp.setAttribute("aria-hidden","true");
    name.textContent = stop.name; detail.className = "stop-detail";
    copy.append(name,detail); row.append(stamp,copy); byId("stops").append(row); rows.set(stop.id,row);
  }

  function deliver(stop) {
    state.delivered.add(stop.id);
    const left = Campus.stops.length - state.delivered.size;
    if (!reducedMotion.matches) {
      for (let i = 0; i < 10; i++) {
        const angle = Math.PI * 2 * i / 10;
        state.sparkles.push({ x: stop.x + 7, y: stop.y - 12, vx: Math.cos(angle)*14,
          vy: Math.sin(angle)*12-13, age: 0, color: i % 2 ? "#fff0b0" : "#bd5948" });
      }
    }
    if (left === 0) { finish(); return; }
    showRoute();
    byId("status").textContent = "Delivered at " + stop.name + ". " + (left === 1 ? "One postcard left." : "Two postcards left.");
  }

  function move(dt) {
    const p = state.player, oldX = p.x, oldY = p.y;
    let dx = 0, dy = 0;
    for (const key of keys) { const dir = movement.get(key); dx += dir[0]; dy += dir[1]; }
    dx = Math.sign(dx); dy = Math.sign(dy);
    let budget = (Campus.inPuddle(p.x,p.y) ? 27 : 53) * dt;
    if (dx || dy) {
      budget /= Math.hypot(dx,dy);
      if (Campus.canWalk(p.x + dx * budget, p.y)) p.x += dx * budget;
      if (Campus.canWalk(p.x, p.y + dy * budget)) p.y += dy * budget;
    } else {
      while (budget > 0 && state.path.length) {
        const next = state.path[0], ax = next.x - p.x, ay = next.y - p.y, distance = Math.hypot(ax, ay);
        if (distance <= budget) { p.x = next.x; p.y = next.y; budget -= distance; state.path.shift(); }
        else { p.x += ax / distance * budget; p.y += ay / distance * budget; break; }
      }
    }
    const mx = p.x - oldX, my = p.y - oldY;
    p.moving = Math.abs(mx) + Math.abs(my) > .01;
    if (p.moving) p.facing = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? "right" : "left") : (my > 0 ? "down" : "up");
    for (const stop of Campus.stops) {
      if (!state.delivered.has(stop.id) && Math.hypot(p.x - stop.x,p.y - stop.y) < 9) deliver(stop);
    }
  }
  function frame(now) {
    const delta = Math.max(0, (now - lastFrame) / 1000);
    lastFrame = now;
    if (state.phase === "playing") {
      // Short steps preserve walking speed and collision checks on slower displays.
      let remaining = Math.min(delta, 1);
      while (remaining > 0 && state.phase === "playing") {
        const step = Math.min(remaining, 1 / 60);
        state.elapsed += step;
        move(step);
        remaining -= step;
      }
      const tick = Math.floor(state.elapsed * 10);
      if (state.phase === "playing" && tick !== lastTick) { byId("clock").textContent = clock(tick); lastTick = tick; }
      for (const p of state.sparkles) p.age += delta;
      state.sparkles = state.sparkles.filter(p => p.age < .65);
      draw();
    }
    requestAnimationFrame(frame);
  }

  canvas.addEventListener("click", event => {
    const box = canvas.getBoundingClientRect();
    const point = { x: (event.clientX - box.left) / box.width * Campus.width, y: (event.clientY - box.top) / box.height * Campus.height };
    const boxHit = Campus.stops.find(stop => Math.hypot(point.x - stop.x - 8, point.y - stop.y + 10) <= 13);
    walkTo(boxHit || point);
  });
  document.addEventListener("keydown", event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === "escape" && !event.repeat) {
      if (state.phase === "playing") { event.preventDefault(); pause(); }
      else if (state.phase === "paused") { event.preventDefault(); start(); focusMap(); }
      return;
    }
    if (!movement.has(key) || state.phase === "paused" || state.phase === "finished") return;
    event.preventDefault(); start(); state.path = []; keys.add(key);
  });
  document.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", pause);
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  byId("action").addEventListener("click", () => {
    if (state.phase === "playing") pause();
    else { start(); focusMap(); }
  });
  byId("cover-action").addEventListener("click", () => {
    if (state.phase === "finished") replay();
    else { start(); focusMap(); }
  });
  byId("clock").textContent = clock(0);
  showRoute(); draw(); requestAnimationFrame(frame);
})();
