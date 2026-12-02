"use strict";

// Original pixel scenery is painted once. The courier, mailboxes and route trail
// are drawn over it, so even a phone only repaints a few small sprites per frame.
const CampusArt = (() => {
  const bg = document.createElement("canvas");
  bg.width = Campus.width;
  bg.height = Campus.height;
  const g = bg.getContext("2d");
  let seed = 714;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function fill(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function rect(x, y, w, h, color) { fill(g, x, y, w, h, color); }
  function polygon(c, points, color) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) c.lineTo(x, y);
    c.closePath();
    c.fill();
  }
  function oval(c, x, y, rx, ry, color) {
    c.fillStyle = color;
    for (let dy = -ry; dy <= ry; dy++) {
      const dx = Math.round(rx * Math.sqrt(1 - dy * dy / (ry * ry)));
      c.fillRect(x - dx, y + dy, dx * 2 + 1, 1);
    }
  }
  function ground() {
    rect(0, 0, bg.width, bg.height, "#b0c484");
    for (let i = 0; i < 3000; i++) {
      const x = Math.floor(random() * bg.width), y = Math.floor(random() * bg.height);
      rect(x, y, 1 + Math.floor(random() * 3), 1, random() < .5 ? "#a0b77b" : "#c1ce91");
      if (i % 13 === 0) { rect(x + 1, y - 2, 1, 2, "#869e63"); rect(x + 3, y - 1, 1, 1, "#869e63"); }
    }
    const { columns, rows, tile, walkable } = Campus;
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
      const i = y * columns + x;
      if (!walkable[i]) continue;
      const px = x * tile, py = y * tile, brick = py >= 112 && py < 136;
      rect(px, py, tile, tile, brick ? "#c68e73" : "#deca9d");
      if (brick) {
        rect(px, py, 8, 1, "#b28068");
        rect(px, py + 4, 8, 1, "#b9886e");
        rect(px + 1, py + 1, 1, 3, "#b07e67");
        rect(px + 5, py + 5, 1, 3, "#b07e67");
        if (random() < .6) rect(px + 2, py + 1, 4, 1, "#d59f80");
      } else {
        rect(px + Math.floor(random() * 7), py + Math.floor(random() * 7), 2, 1, "#c6b58e");
        if (random() < .5) rect(px + 1, py + 2, 2, 1, "#edddb5");
      }
      if (!walkable[i - columns]) { rect(px, py, 8, 1, "#847956"); rect(px, py + 1, 8, 1, "#e7d0a5"); }
      if (!walkable[i + columns]) { rect(px, py + 6, 8, 1, "#e7d0a5"); rect(px, py + 7, 8, 1, "#928661"); }
      if (x > 0 && !walkable[i - 1]) rect(px, py, 1, 8, "#aa9975");
      if (x < columns - 1 && !walkable[i + 1]) rect(px + 7, py, 1, 8, "#aa9975");
    }
    for (const p of Campus.puddles) {
      oval(g, p.x, p.y + 1, p.rx, p.ry, "#998b6d");
      oval(g, p.x, p.y, p.rx, p.ry, "#85acaa");
      rect(p.x - p.rx + 2, p.y - 1, p.rx - 1, 1, "#cde2cd");
      rect(p.x + 2, p.y + 1, Math.max(2, p.rx - 4), 1, "#a9ccc0");
    }
  }

  const crowns = [
    ["#4a694e","#608551","#7c9e5b","#a0b56c","#bec77c"],
    ["#596f4c","#789055","#94aa61","#b3bf71","#cbd082"],
    ["#805e45","#a27649","#c18b4e","#d9aa5c","#e7bd70"]
  ];
  function tree(x, y, scale = 1, type = 0) {
    const p = crowns[type];
    g.save(); g.translate(x, y); g.scale(scale, scale);
    oval(g, 4, 0, 13, 4, "#91a575");
    rect(-2, -15, 5, 15, "#655740"); rect(-1, -12, 2, 11, "#987953");
    polygon(g, [[0,-7],[-7,-14],[-7,-18],[0,-12],[6,-18],[7,-15]], "#655740");
    oval(g, 0, -22, 14, 13, p[0]); oval(g, -8, -21, 9, 9, p[0]); oval(g, 8, -21, 9, 9, p[0]);
    oval(g, -2, -26, 12, 12, p[1]); oval(g, -8, -22, 8, 8, p[2]);
    oval(g, 6, -23, 9, 8, p[1]); oval(g, -4, -29, 9, 8, p[2]);
    oval(g, -8, -30, 5, 4, p[3]); oval(g, 0, -33, 4, 3, p[3]);
    for (let i = 0; i < 22; i++) {
      const xx = Math.floor(random() * 20) - 11, yy = Math.floor(random() * 16) - 32;
      rect(xx, yy, i % 3 + 1, 1, i % 4 === 0 ? p[4] : p[2]);
    }
    g.restore();
  }
  function bed(x, y, w, h) {
    rect(x + 2, y + 2, w, h, "#869761");
    rect(x, y, w, h, "#8b805e"); rect(x + 1, y + 1, w - 2, h - 2, "#697e50");
    for (let n = 0; n < w * h / 2; n++) {
      const dx = x + 2 + Math.floor(random() * (w - 4)), dy = y + 2 + Math.floor(random() * (h - 4));
      rect(dx, dy, 2, 1, ["#90a968","#b9bf73","#dbb564","#cf8666","#e5cca0"][n % 5]);
    }
  }
  function bench(x, y) {
    rect(x + 2, y + 5, 15, 2, "#89986b");
    rect(x + 2, y + 1, 2, 6, "#4a5748"); rect(x + 12, y + 1, 2, 6, "#4a5748");
    rect(x, y, 16, 2, "#6b513d"); rect(x, y, 16, 1, "#bf9565");
    rect(x - 1, y + 3, 18, 2, "#92674c"); rect(x, y + 3, 16, 1, "#d4a677");
  }
  function lamp(x, y) {
    rect(x + 1, y - 1, 5, 1, "#8e9067"); rect(x - 2, y - 2, 5, 2, "#435447");
    rect(x, y - 17, 2, 16, "#405448"); rect(x - 2, y - 22, 6, 6, "#405448");
    rect(x - 1, y - 21, 4, 3, "#fae5a9"); rect(x - 3, y - 23, 8, 2, "#405448");
    rect(x, y - 25, 2, 2, "#405448");
  }
  function steps(x, y, w) {
    for (let i = 0; i < 3; i++) {
      rect(x - i, y + i * 2, w + i * 2, 1, "#ded2b7");
      rect(x - i, y + i * 2 + 1, w + i * 2, 1, "#9c9582");
    }
  }
  function narrowWindow(x, y, w, h, trim, frame) {
    rect(x, y + 2, w, h - 2, trim); rect(x + 1, y + 1, w - 2, h - 1, trim);
    rect(x + 2, y + 3, w - 4, h - 4, "#4c6265");
    rect(x + 2, y + 4, 1, Math.max(1, h - 6), "#93aca3");
    rect(x + Math.floor(w / 2), y + 3, 1, h - 4, frame); rect(x - 1, y + h, w + 2, 1, trim);
  }
  function library() {
    g.save(); g.translate(29, 22);
    rect(5, 51, 153, 4, "#93a37a");
    polygon(g, [[141,5],[157,0],[157,45],[141,53]], "#a49d85");
    rect(0, 4, 144, 48, "#d9cfb0");
    polygon(g, [[-3,4],[8,-4],[157,-4],[144,4]], "#eae3c9");
    rect(-3, 4, 147, 3, "#f0e6c9"); rect(-2, 7, 146, 2, "#9b9c88");
    for (let row = 0; row < 2; row++) {
      const y = 11 + row * 18;
      rect(3, y, 137, 14, "#536e70");
      for (let x = 4; x < 139; x += 10) {
        rect(x, y + 1, 6, 4, "#829d98"); rect(x, y + 7, 5, 6, "#688487");
        rect(x + 7, y, 1, 14, "#c2baa0");
      }
      rect(1, y + 14, 142, 3, "#f1e4c1"); rect(2, y + 17, 140, 1, "#b7af92");
    }
    for (let x = 1; x < 144; x += 20) { rect(x, 9, 2, 41, "#e7ddbf"); rect(x + 2, 9, 1, 41, "#b1a98d"); }
    rect(74, 36, 22, 16, "#b9b299"); rect(77, 37, 17, 15, "#526a69");
    rect(85, 38, 1, 14, "#dacfaf"); rect(73, 35, 25, 3, "#f2e7c8");
    steps(75, 52, 22);
    for (const x of [25, 43, 106]) { rect(x, -4, 8, 3, "#aaa992"); rect(x + 1, -5, 7, 1, "#f0e6ce"); }
    g.restore();
  }
  function college() {
    g.save(); g.translate(77, 171);
    rect(4, 61, 156, 5, "#8e9d70");
    polygon(g, [[148,12],[156,7],[156,57],[148,63]], "#637b6b");
    rect(0, 10, 149, 53, "#8b9e85");
    polygon(g, [[-3,12],[6,-1],[139,-1],[151,12]], "#53636a");
    rect(5, -1, 136, 2, "#74828a"); rect(-3, 12, 155, 3, "#c5bba0"); rect(-1, 16, 151, 1, "#637d6c");
    for (let i = 0; i < 155; i++) rect(Math.floor(random() * 145), 18 + Math.floor(random() * 41), 2 + i % 4, 1, i % 2 ? "#98a68b" : "#7e937e");
    for (const x of [5, 25, 45, 94, 114, 134]) {
      narrowWindow(x, 20, 8, 12, "#c0b496", "#897e67");
      narrowWindow(x, 40, 8, 13, "#c0b496", "#897e67");
    }
    for (const x of [4, 38, 105, 135]) {
      polygon(g, [[x,-1],[x+4,-7],[x+9,-1]], "#444f54");
      rect(x + 1, -1, 7, 6, "#b6b59c"); rect(x + 3, 0, 3, 4, "#5a7170");
    }
    rect(0, 35, 149, 2, "#b3aa90"); rect(0, 59, 149, 3, "#b5ac91");
    for (const x of [0, 51, 90, 145]) { rect(x, 15, 4, 45, "#aaa890"); rect(x, 15, 1, 46, "#c3b89b"); }
    rect(58, 6, 30, 58, "#829782");
    polygon(g, [[54,9],[72,-20],[92,9]], "#4a5b62"); polygon(g, [[58,8],[72,-15],[88,8]], "#aaad96");
    polygon(g, [[61,8],[72,-10],[84,8]], "#8a9c83");
    narrowWindow(68, -2, 8, 9, "#c9bfa1", "#887e6b");
    for (const x of [61, 72, 82]) narrowWindow(x, 18, 6, 14, "#c3b39a", "#867d68");
    rect(58, 36, 30, 2, "#c4b49b");
    polygon(g, [[62,61],[62,48],[65,43],[72,39],[80,43],[83,48],[83,61]], "#c8bc9e");
    polygon(g, [[66,62],[66,49],[72,44],[79,49],[79,62]], "#46574c");
    rect(72, 47, 1, 14, "#a99a76"); rect(70, 54, 1, 2, "#e1bf77");
    steps(61, 63, 24);
    g.restore();
  }
  function fisher() {
    g.save(); g.translate(319, 25);
    rect(5, 56, 128, 5, "#94a071");
    polygon(g, [[112,5],[126,1],[126,51],[112,58]], "#965e4d");
    rect(25, 6, 89, 52, "#ba735b");
    polygon(g, [[22,7],[36,-5],[109,-5],[120,7]], "#675f65"); rect(34,-5,75,2,"#8a7a74");
    for (let y = 12; y < 57; y += 5) for (let x = 26 + (y % 2) * 3; x < 113; x += 9) rect(x,y,6,1,"#cb8466");
    rect(23, 7, 93, 3, "#e3af83"); rect(24, 10, 90, 2, "#8f5b4f");
    for (const x of [38, 52, 67, 82, 97]) narrowWindow(x, 14, 10, 16, "#deb48b", "#9a745d");
    rect(25, 32, 88, 3, "#ddaa80"); rect(25, 36, 88, 1, "#a4604d");
    for (const x of [36, 76, 92]) narrowWindow(x, 39, 10, 12, "#d49d78", "#8c6b59");
    rect(5, -6, 24, 64, "#b96f55"); rect(26,-6,4,63,"#995d4f");
    for (let y = -2; y < 55; y += 6) rect(6,y,21,1,"#ca8364");
    rect(3,-8,29,3,"#e8bd91"); rect(5,-13,24,6,"#bb775d");
    for (let x = 4; x < 30; x += 7) rect(x,-16,4,5,"#ad6a54");
    for (const x of [8,17]) {
      narrowWindow(x,-2,8,12,"#e0b08a","#96715c");
      narrowWindow(x,17,8,10,"#d79b76","#8f6959");
    }
    rect(4,11,27,2,"#ddab7f"); rect(4,32,26,2,"#e6b687"); narrowWindow(11,39,10,14,"#d29a75","#89644f");
    polygon(g, [[50,58],[50,45],[53,39],[60,35],[68,39],[71,45],[71,58]], "#dfad7e");
    polygon(g, [[54,58],[54,46],[57,42],[61,40],[66,43],[67,46],[67,58]], "#624e47");
    rect(60,42,1,16,"#a57d5c"); rect(57,50,1,2,"#e2c78e"); steps(51,58,21);
    g.restore();
  }
  function buttonSculpture() {
    oval(g, 90, 91, 17, 4, "#8c9a78");
    polygon(g, [[73,86],[78,82],[85,81],[91,83],[86,89],[88,94],[80,92],[75,90]], "#b5b7a6");
    polygon(g, [[72,84],[78,80],[85,79],[91,81],[85,88],[86,92],[78,90],[73,87]], "#faf5dc");
    polygon(g, [[94,83],[102,82],[108,84],[110,87],[107,91],[99,93],[90,93],[89,90]], "#b3b5a4");
    polygon(g, [[95,81],[103,80],[108,83],[109,86],[106,89],[99,91],[90,91],[89,88]], "#eeeeda");
    for (const [x,y] of [[79,84],[84,87],[97,84],[101,87]]) oval(g,x,y,2,1,"#778576");
  }
  function sign(x,y,text) {
    g.font="bold 7px monospace";
    const w=Math.ceil(g.measureText(text).width)+8;
    rect(x+3,y+7,2,5,"#73644b"); rect(x+w-5,y+7,2,5,"#73644b");
    rect(x,y,w,9,"#4a604d"); rect(x+1,y+1,w-2,1,"#99a377");
    g.fillStyle="#f5e7b7"; g.fillText(text,x+4,y+7);
  }
  ground();
  for (const data of [[4,30,1,0],[24,29,.8,1],[177,24,.9,0],[203,36,1.05,0],[225,20,.83,1],
    [291,25,.96,0],[309,39,.9,1],[464,32,1.2,0],[478,42,.9,1],[15,72,.85,1],
    [187,74,.8,2],[215,71,1.0,1],[279,75,.87,0],[301,67,.92,1],[460,88,1,2]]) tree(...data);
  library(); fisher(); college(); buttonSculpture();
  for (const p of [[20,89,35,8],[199,82,31,5],[284,78,20,7],[329,102,22,5],[77,147,35,7],
    [188,147,34,6],[293,143,34,7],[296,177,31,5],[328,231,50,11],[20,278,30,6],[174,278,58,7]]) bed(...p);
  for (const p of [[55,84],[223,80],[276,107],[281,151],[318,176],[368,211],[66,239],[196,240]]) bench(...p);
  for (const p of [[63,108],[156,106],[302,109],[429,106],[71,159],[234,244],[395,181]]) lamp(...p);
  for (const data of [[3,110,.94,0],[21,106,.77,1],[8,159,1.12,0],[30,185,.93,2],[13,219,1.15,1],
    [32,247,.8,0],[11,278,1,0],[72,205,.7,1],[234,188,.75,1],[283,176,.72,0],
    [325,173,.83,1],[356,164,.83,2],[382,170,.84,0],[450,167,1.15,1],[469,188,.95,0],
    [449,224,1.05,0],[474,248,1.15,1],[302,245,1.05,0],[325,261,.76,1],
    [383,255,.86,0],[415,246,1.1,2],[439,282,1.1,0],[465,280,1.0,1],
    [283,283,.85,1],[91,286,.66,1]]) tree(...data);
  sign(180,139,"LOCUST WALK");

  function mailbox(c, stop, delivered, t, still) {
    const x = stop.x + 8, y = stop.y - 2;
    oval(c,x+1,y+2,5,2,"#9e9975");
    fill(c,x-1,y-7,3,9,"#715f48"); fill(c,x-4,y-12,9,7,delivered ? "#727d67" : "#913f39");
    fill(c,x-3,y-14,7,2,delivered ? "#849378" : "#cf6954");
    fill(c,x-3,y-12,7,2,delivered ? "#93a088" : "#e39369");
    fill(c,x-2,y-9,4,1,"#3d4c42");
    if (!delivered) {
      fill(c,x+4,y-18,1,9,"#5d5948"); fill(c,x+5,y-18,4,3,"#e8c168");
      const lift = still ? 0 : Math.round(Math.sin(t*3 + x)*1.3);
      fill(c,x-2,y-19+lift,3,1,"#fff2c4"); fill(c,x-1,y-20+lift,1,3,"#fff2c4");
    }
  }
  function courier(c, player, t, still) {
    const x=Math.round(player.x), y=Math.round(player.y);
    oval(c,x+1,y,7,2,"#50624769");
    const stride = player.moving && !still ? Math.sin(t*15) : 0;
    c.save(); c.translate(x,y); if(player.facing==="left") c.scale(-1,1);
    const r=(a,b,w,h,color)=>fill(c,a,b,w,h,color);
    r(-4,-4,3,4,"#343d46"); r(1,-4,3,4,"#343d46");
    r(-5,-1+(stride>.35?-1:0),4,2,"#443c36"); r(1,-1+(stride<-.35?-1:0),4,2,"#443c36");
    c.translate(0,Math.abs(stride)>.8?-1:0);
    r(-5,-11,10,8,"#323d49"); r(-4,-11,8,7,"#a9483c"); r(-3,-10,4,5,"#c9614d");
    r(-6,-10,2,5,"#a94c40"); r(-6,-6,2,2,"#cc926b"); r(4,-10,2,5,"#754437");
    r(-4,-17,9,7,"#644b3e");
    if(player.facing==="up") { r(-3,-15,7,4,"#5e483d"); r(-3,-10,7,2,"#863d37"); }
    else {
      r(-3,-16,7,5,"#dba378"); r(3,-15,2,3,"#cb9469"); r(1,-15,1,1,"#3d403b");
      r(-3,-11,5,2,"#e2be84"); r(-3,-14,1,2,"#bb805c");
    }
    r(-4,-19,7,2,"#394b5d"); r(-5,-18,10,3,"#3d6179"); r(-3,-19,5,1,"#6d8991");
    r(-5,-16,11,2,"#334854"); r(-3,-16,7,1,"#688392");
    r(2,-10,2,3,"#e4bc76"); r(0,-8,2,2,"#ddb370"); r(-2,-6,2,2,"#ddb370");
    r(-5,-6,6,5,"#76543b"); r(-5,-6,6,2,"#dfaf63"); r(-4,-4,4,2,"#c48b4b"); r(-2,-5,1,1,"#fff0bb");
    c.restore();
  }
  function squirrel(c,x,y,t) {
    const hop=Math.round(Math.max(0,Math.sin(t*2.2))*2); y-=hop;
    fill(c,x-5,y-5,3,4,"#846043"); fill(c,x-6,y-8,3,4,"#af8152"); fill(c,x-5,y-8,2,1,"#dbc18a");
    fill(c,x-3,y-3,5,3,"#a77a4d"); fill(c,x+1,y-5,3,3,"#ae7c4e"); fill(c,x+1,y-6,1,2,"#785d43");
    fill(c,x+3,y-4,1,1,"#45483c"); fill(c,x-2,y,4,1,"#715b40");
  }
  function render(c, s, t, still) {
    c.imageSmoothingEnabled = false;
    c.drawImage(bg,0,0);
    if (s.path.length) {
      for (let i=1;i<s.path.length;i+=3) fill(c,s.path[i].x-1,s.path[i].y-1,2,2,"#f6e6ac");
      const end=s.path[s.path.length-1]; oval(c,end.x,end.y,3,2,"#f7e6b6"); fill(c,end.x-1,end.y,3,1,"#b07b51");
    }
    for (const stop of Campus.stops) mailbox(c,stop,s.delivered.has(stop.id),t,still);
    squirrel(c,289,213,still ? 0 : t);
    courier(c,s.player,t,still);
    if (s.phase === "ready") {
      const x=Math.round(s.player.x), y=Math.round(s.player.y);
      fill(c,x-10,y-33,21,10,"#283f3b"); fill(c,x-1,y-23,3,2,"#283f3b");
      c.font="bold 7px monospace"; c.fillStyle="#fcf1c7"; c.fillText("YOU",x-6,y-26);
    }
    for (const p of s.sparkles) {
      const age=p.age;
      fill(c,Math.round(p.x+p.vx*age),Math.round(p.y+p.vy*age+22*age*age),2,2,p.color);
    }
  }
  return { render };
})();
