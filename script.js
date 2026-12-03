(() => {
  const $ = (id) => document.getElementById(id);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const scenes = [...document.querySelectorAll('.sc')], LAST = scenes.length - 1;
  let cur = 0, busy = false, letterDone = false;

  /* ---------- Navigation: tap anywhere to turn the page ---------- */
  const dots = $('dots'); scenes.forEach(() => dots.appendChild(document.createElement('i')));
  function ui() {
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === cur));
    const t = $('tap');
    t.classList.toggle('show', cur > 0);
    t.classList.toggle('lock', cur === 3 && !letterDone);
    t.textContent = cur === 3 && !letterDone ? 'unroll the letter to continue' : cur === LAST ? 'tap to replay' : cur === 7 ? 'tap here to continue' : 'tap to continue';
    $('back').classList.toggle('show', cur > 1);
    $('app').classList.toggle('on-cream', cur === 5);
  }
  function show(n, mode) {
    if (busy || n === cur || n < 0 || n > LAST) return;
    busy = true;
    if (cur === 3) $('roses').innerHTML = '';
    const a = scenes[cur], b = scenes[n], fwd = n > cur;
    b.classList.add('on');
    if (fwd) { b.style.zIndex = 1; a.style.zIndex = 2; a.classList.add(mode === 'fade' ? 'fade-out' : 'turn-out'); }
    else { b.style.zIndex = 2; a.style.zIndex = 1; b.classList.add('turn-out', 'instant'); void b.offsetWidth; b.classList.remove('instant', 'turn-out'); }
    setTimeout(() => { a.classList.remove('on', 'turn-out', 'fade-out'); a.style.zIndex = b.style.zIndex = ''; cur = n; busy = false; ui(); if (n === 4) place(); }, RM ? 50 : 950);
  }
  function advance() {
    if (cur === 0) return;
    if (cur === 3 && !letterDone) { const t = $('tap'); t.classList.add('shake'); setTimeout(() => t.classList.remove('shake'), 450); return; }
    show(cur === LAST ? 1 : cur + 1);
  }
  $('tap').onclick = advance;
  $('back').onclick = () => show(cur - 1);
  $('app').addEventListener('click', e => { if (cur > 0 && cur !== 7 && !e.target.closest('button,a,input,select,textarea,label,.scr,.bw,.snd')) advance(); });
  addEventListener('keydown', e => { if (e.key === 'ArrowRight' && cur > 0 && cur !== 7) advance(); if (e.key === 'ArrowLeft' && cur > 1) show(cur - 1); });
  ui();

  /* ---------- Envelope: tap the seal -> flap flips open -> pull the card out ---------- */
  const env = $('env'), seal = $('seal'), card = $('card'), hint = $('hint');
  let pull = 0, dragging = false, y0 = 0, out = false;
  seal.addEventListener('click', () => {
    if (env.classList.contains('lift')) return;
    hint.style.visibility = 'hidden'; env.classList.add('lift');
    setTimeout(() => env.classList.add('open'), RM ? 0 : 350);
    setTimeout(() => { env.classList.add('ready'); hint.textContent = 'pull the card out, or tap it'; hint.style.visibility = 'visible'; }, RM ? 0 : 1600);
  });
  function setPull(v) { pull = v; card.style.setProperty('--pull', v); }
  function pullOut() {
    if (out) return; out = true; hint.style.visibility = 'hidden';
    setPull(-env.offsetHeight * (innerWidth > innerHeight ? .42 : .36));
    setTimeout(() => {
      const r = card.getBoundingClientRect();
      const s = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.03;
      env.classList.add('free'); card.classList.add('fly');
      card.style.setProperty('--dx', innerWidth / 2 - (r.left + r.width / 2));
      setPull(pull + innerHeight / 2 - (r.top + r.height / 2));
      card.style.setProperty('--sc', s);
      show(1, 'fade');
    }, RM ? 0 : 650);
  }
  card.addEventListener('pointerdown', e => { if (out) return; dragging = true; y0 = e.clientY; card.classList.add('drag'); card.setPointerCapture(e.pointerId); });
  card.addEventListener('pointermove', e => { if (dragging) setPull(Math.min(0, e.clientY - y0)); });
  const release = () => { if (!dragging) return; dragging = false; card.classList.remove('drag'); if (pull < -env.offsetHeight * .14 || Math.abs(pull) < 6) pullOut(); else setPull(0); };
  card.addEventListener('pointerup', release); card.addEventListener('pointercancel', release);
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') pullOut(); });

  /* ---------- Royal letter: tap to unroll, roses fall when it is fully open ---------- */
  const paper = $('paper'), stext = $('stext'), scr = $('scr');
  let roll = 0, armed = true;
  function roses() {
    if (RM) return;
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('i'), s = 14 + Math.random() * 16;
      p.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s * 1.15}px;animation-duration:${4 + Math.random() * 4}s;animation-delay:${Math.random() * 2.5}s;--x:${Math.random() * 160 - 80}px;--r:${Math.random() * 720 - 360}deg`;
      $('roses').appendChild(p); setTimeout(() => p.remove(), 11000);
    }
  }
  function setRoll(v) {
    roll = clamp(v, 0, 100);
    paper.style.height = (stext.offsetHeight * roll / 100) + 'px';
    if (roll >= 98 && armed) { armed = false; letterDone = true; roses(); $('lhint').textContent = ''; ui(); }
    if (roll < 60) armed = true;
  }
  function animateTo(t) { const s = roll, t0 = performance.now(); (function f(n) { const k = Math.min(1, (n - t0) / 1400); setRoll(s + (t - s) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }
  scr.addEventListener('click', () => animateTo(roll < 50 ? 100 : 0));
  scr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); animateTo(roll < 50 ? 100 : 0); } });
  addEventListener('resize', () => setRoll(roll));

  /* ---------- 3D photo barrel ---------- */
  // Put your photos at assets/photos/1.jpg ... 8.jpg (or tap an empty frame to preview one).
  const br = $('br'), bw = $('bw'), N = 8, S = 360 / N;
  let R = 0, A = 0, V = 0, drag = false, moveFlag = false, tw = null, lt = 0, lx = 0, lT = 0;
  const AUTO = RM ? 0 : 10;
  function place() { const w = br.clientWidth; if (!w) return; R = Math.round(w / 2 / Math.tan(Math.PI / N) * 1.1); [...br.children].forEach((f, i) => f.style.transform = `rotateY(${i * S}deg) translateZ(${R}px)`); }
  for (let i = 0; i < N; i++) {
    const f = document.createElement('label'); f.className = 'f';
    f.innerHTML = `<span>Photo ${i + 1}<br>tap to add</span><input type="file" accept="image/*" aria-label="Add photo ${i + 1}">`;
    f.onclick = e => { if (moveFlag) e.preventDefault(); };
    const showImg = url => { f.style.backgroundImage = `url("${url}")`; f.classList.add('on'); };
    f.querySelector('input').onchange = e => { const file = e.target.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => showImg(r.result); r.readAsDataURL(file); };
    const im = new Image(); im.onload = () => showImg(im.src); im.src = `assets/photos/${i + 1}.jpg`;
    br.appendChild(f);
  }
  const go = d => { tw = {a0: A, a1: Math.round(A / S) * S + d * S, t: performance.now()}; };
  $('nx').onclick = () => go(1); $('pv').onclick = () => go(-1);
  bw.onkeydown = e => { if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else return; e.preventDefault(); e.stopPropagation(); };
  bw.onpointerdown = e => { drag = true; moveFlag = false; tw = null; lx = e.clientX; lT = performance.now(); bw.setPointerCapture(e.pointerId); };
  bw.onpointermove = e => { if (!drag) return; const t = performance.now(), dx = e.clientX - lx; if (Math.abs(dx) > 2) moveFlag = true; A -= dx * .45; V = clamp(-dx * .45 / Math.max(.008, (t - lT) / 1e3), -500, 500); lx = e.clientX; lT = t; };
  bw.onpointerup = bw.onpointercancel = () => { drag = false; setTimeout(() => moveFlag = false, 50); };
  function loop(t) {
    const dt = Math.min(.05, (t - lt) / 1e3 || 0); lt = t;
    if (cur === 4 || (busy && scenes[4].classList.contains('on'))) {
      if (!R) place();
      if (tw) { const k = Math.min(1, (t - tw.t) / 800); A = tw.a0 + (tw.a1 - tw.a0) * (1 - Math.pow(1 - k, 3)); if (k >= 1) { tw = null; V = 0; } }
      else if (!drag) { V += (AUTO - V) * (1 - Math.pow(.03, dt)); A += V * dt; }
      br.style.transform = `translateZ(-${R}px) rotateY(${-A}deg)`;
      const q = br.children;
      for (let j = 0; j < q.length; j++) q[j].style.filter = `brightness(${(.5 + .5 * Math.max(0, Math.cos((j * S - A) * Math.PI / 180))).toFixed(2)})`;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  addEventListener('resize', () => { R = 0; place(); });

  /* ---------- Venue links ---------- */
  const E = encodeURIComponent, VENUE = '[Venue Name], [City]';
  $('mp').href = 'https://www.google.com/maps/search/?api=1&query=' + E(VENUE);
  $('cal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + E('Wedding of Arun & Sara') + '&dates=20261211/20261212&location=' + E(VENUE);

  /* ---------- Countdown ---------- */
  const target = new Date('2026-12-11T09:00:00+05:30').getTime(), cd = ['days', 'hours', 'minutes', 'seconds'].map($), last = [];
  function tick() {
    const d = target - Date.now();
    if (d <= 0) { $('countdown').innerHTML = '<p class="hint">Today is the day! With love, Arun &amp; Sara.</p>'; return; }
    [Math.floor(d / 864e5), Math.floor(d % 864e5 / 36e5), Math.floor(d % 36e5 / 6e4), Math.floor(d % 6e4 / 1e3)].forEach((n, i) => {
      if (last[i] === n) return; last[i] = n; cd[i].textContent = n;
      if (!RM) { cd[i].classList.remove('flip'); void cd[i].offsetWidth; cd[i].classList.add('flip'); }
    });
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Sound ---------- */
  const audio = $('ambience'), st = $('soundToggle');
  st.addEventListener('click', async () => {
    if (audio.paused) { try { await audio.play(); st.innerHTML = '♫ <span>Sound on</span>'; st.setAttribute('aria-pressed', 'true'); } catch { st.innerHTML = '♫ <span>Add music file</span>'; } }
    else { audio.pause(); st.innerHTML = '♫ <span>Sound off</span>'; st.setAttribute('aria-pressed', 'false'); }
  });

  /* ---------- RSVP ---------- */
  const form = document.querySelector('.rsvp');
  form.addEventListener('submit', async e => {
    e.preventDefault(); const s = $('formStatus'); s.textContent = 'Sending your response…';
    try {
      const r = await fetch('/', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams(new FormData(form)).toString()});
      if (!r.ok) throw 0; s.textContent = 'Thank you! Your response has been received.'; form.reset();
    } catch { s.textContent = 'This form saves responses once the site is hosted on Netlify.'; }
  });
})();
