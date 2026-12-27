// Четыре пачки. hero и peek - какой слой и насколько низко выглядывает на обороте.
// layers - сколько картинок-слоёв в лицевой стороне: герой лежит отдельно, поэтому может двигаться.
const PACKS = [
  {id:'dog', layers:2, hero:1, peek:400, c:'#2a3b66', paper:'#f4efe2', name:'Пёс ест траву', to:'К дождю и долгим разговорам', taste:'Чёрный чай, чабрец', sign:'«Собака траву ест – к дождю». Из сборника Владимира Даля', brew:'95 °C, 4 минуты'},
  {id:'cat', layers:3, hero:1, peek:434, c:'#a3431a', paper:'#f7ead9', name:'Кот клубком', to:'К морозу и тёплому пледу', taste:'Чёрный чай, апельсин, корица', sign:'Кот свернулся клубком и спрятал нос – жди мороза', brew:'95 °C, 5 минут'},
  {id:'hare', layers:5, hero:2, peek:350, c:'#a3202f', paper:'#fbeee0', name:'Красный закат', to:'К ветру и большим планам', taste:'Ройбуш, вишня', sign:'Солнце садится красным – завтра будет ветер', brew:'95 °C, 6 минут'},
  {id:'frog', layers:4, hero:1, peek:380, c:'#2f5f45', paper:'#eef1df', name:'Лягушки поют', to:'К тёплой ночи и посиделкам', taste:'Зелёный чай, мята', sign:'Лягушки громко поют вечером – к тёплой погоде', brew:'80 °C, 3 минуты'}
];
const $ = s => document.querySelector(s), stage = $('#stage'), info = $('#info');
let chosen = null, turn = 0;

for (const p of PACKS) {
  const el = document.createElement('div');
  el.className = 'pack'; el.style.setProperty('--c', p.c); el.style.setProperty('--paper', p.paper);
  el.innerHTML = `<div class="box">
    <div class="face side l"><span>${p.name}</span></div><div class="face side r"><span>Примета</span></div>
    <div class="face back"><h2>${p.name}</h2><p>${p.sign}</p><dl><div><dt>Внутри</dt><dd>${p.taste}, 75 г</dd></div><div><dt>Как заварить</dt><dd>1 чайная ложка на чашку,<br>${p.brew}</dd></div></dl><img src="img/${p.id}-${p.hero}.webp" alt="" draggable="false" style="--peek:${p.peek}px"></div>
    <div class="face front">${Array.from({length:p.layers}, (_, i) => `<img class="${p.id}-${i}" src="img/${p.id}-${i}.webp" alt="" draggable="false">`).join('')}</div></div>`;
  el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `${p.name}. ${p.taste}`);
  p.el = el; stage.append(el); drag(p);
}

function setTurn(v) { turn = v; if (chosen) chosen.el.style.setProperty('--r', v + 'deg'); }
function choose(p) {
  chosen = p; document.body.dataset.w = p ? p.id : 'none';
  document.querySelectorAll('.pick button').forEach(b => b.setAttribute('aria-pressed', String(!!p && b.dataset.to === p.id)));
  PACKS.forEach(q => { q.el.classList.toggle('big', q === p); q.el.classList.toggle('off', !!p && q !== p); q.el.style.setProperty('--r', '0deg'); });
  if (p) {
    info.innerHTML = `<h2>${p.name}</h2><p class="to">${p.to}</p><p class="taste">${p.taste}</p><button class="turn">Повернуть пачку</button>`;
    info.querySelector('.turn').onclick = () => setTurn((Math.round(turn / 180) + 1) * 180);
    setTurn(innerWidth > 760 ? -18 : -10);
  }
  info.classList.toggle('on', !!p); layout(); sky.reset();
}
// Раскладка: без выбора - все четыре, после выбора - одна крупно.
function layout() {
  const w = stage.clientWidth, h = stage.clientHeight, phone = innerWidth <= 760;
  const cols = phone ? 2 : 4, rows = 4 / cols, gap = phone ? 14 : 28, pad = phone ? 14 : 34;
  const s = Math.min((w - gap * (cols + 1)) / cols / 560, (h - pad * 2 - gap * (rows - 1)) / rows / 820, .62);
  const W = cols * 560 * s + (cols - 1) * gap, H = rows * 820 * s + (rows - 1) * gap;
  const foot = phone ? 112 : 0, bs = Math.min((h - foot - 56) / 820, (w - 90) / 560, .95);
  PACKS.forEach((p, i) => {
    let x = (w - W) / 2 + (i % cols) * (560 * s + gap), y = (h - H) / 2 + Math.floor(i / cols) * (820 * s + gap), k = s;
    if (chosen === p) { k = bs; x = phone ? (w - 560 * k) / 2 : w * .5 - 560 * k - 10; y = (h - foot - 820 * k) / 2; }
    p.el.style.setProperty('--x', x + 'px'); p.el.style.setProperty('--y', y + 'px'); p.el.style.setProperty('--s', k);
  });
  const top = stage.offsetTop;
  info.style.cssText = phone ? `left:16px;right:16px;top:${top + h - foot}px` : `left:calc(50% + 90px);width:min(400px,40vw);top:${top + h / 2 - 130}px`;
}
function drag(p) {
  let x0 = null, r0 = 0, moved = 0; const el = p.el;
  el.addEventListener('pointerdown', e => { x0 = e.clientX; r0 = turn; moved = 0; if (chosen === p) { el.setPointerCapture(e.pointerId); el.classList.add('drag'); } });
  el.addEventListener('pointermove', e => { if (x0 === null || chosen !== p) return; moved = e.clientX - x0; setTurn(r0 + moved * .6); });
  const end = () => { x0 = null; el.classList.remove('drag'); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('click', () => { if (chosen !== p) choose(p); });
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chosen === p ? setTurn((Math.round(turn / 180) + 1) * 180) : choose(p); }
    if (chosen === p && e.key.startsWith('Arrow')) { const d = {ArrowLeft:-30, ArrowRight:30}[e.key]; if (d) { e.preventDefault(); setTurn(turn + d); } }
  });
}
// Погода на всю страницу: дождь, снег, ветер, светлячки.
const sky = (() => {
  const c = $('#sky'), g = c.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  let W, H, d = [], last = 0; const R = (a, b) => a + Math.random() * (b - a);
  const N = {dog:90, cat:80, hare:16, frog:30};
  function size() { const k = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * k; c.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); }
  function reset() { const w = document.body.dataset.w, n = Math.round((N[w] || 0) * Math.min(1, W / 1100 + .25)); d = Array.from({length:n}, () => ({x:R(0, W), y:R(0, H), s:R(.6, 1.4), p:R(0, 6.3)})); draw(0); }
  function draw(dt) {
    g.clearRect(0, 0, W, H); const w = document.body.dataset.w; g.lineCap = 'round'; g.strokeStyle = g.fillStyle = '#fffaf0';
    for (const o of d) {
      o.p += dt * 2;
      if (w === 'dog') { o.y += 620 * o.s * dt; o.x -= 200 * o.s * dt; g.globalAlpha = .55; g.lineWidth = 3.5 * o.s; line(o.x, o.y, o.x - 9 * o.s, o.y + 28 * o.s); }
      if (w === 'cat') { o.y += 55 * o.s * dt; o.x += Math.sin(o.p * .6) * 22 * dt; g.globalAlpha = .85; dot(o.x, o.y, 4 * o.s); }
      if (w === 'hare') { o.x += 420 * o.s * dt; g.globalAlpha = .6; g.lineWidth = 6 * o.s; g.beginPath(); g.moveTo(o.x - 130 * o.s, o.y); g.quadraticCurveTo(o.x - 60 * o.s, o.y + Math.sin(o.p) * 16, o.x, o.y); g.stroke(); }
      if (w === 'frog') { o.x += Math.cos(o.p * .5) * 26 * dt; o.y += Math.sin(o.p * .7) * 22 * dt; g.fillStyle = '#ffe9a0'; g.globalAlpha = .35 + .5 * Math.abs(Math.sin(o.p)); dot(o.x, o.y, 4.5 * o.s); }
      if (o.y > H + 40) { o.y = -40; o.x = R(0, W + 200); } if (o.x < -40) o.x = W + 30; if (o.x > W + 190) { o.x = -30; o.y = R(0, H); }
    }
  }
  const line = (a, b, x, y) => { g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); }, dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  function loop(t) { const dt = Math.min((t - last) / 1000, .05); last = t; if (d.length && !calm.matches) draw(dt); requestAnimationFrame(loop); }
  size(); requestAnimationFrame(loop); return {reset, size};
})();
document.querySelectorAll('.pick button').forEach(b => b.onclick = () => choose(PACKS.find(p => p.id === b.dataset.to)));
$('#home').onclick = () => choose(null);
addEventListener('resize', () => { sky.size(); sky.reset(); layout(); });
document.fonts.ready.then(layout); layout();
