/* ===== Benefits of Good Handwriting - JavaScript ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Feature 1: chalkboard (dark) mode + mobile menu */
(function theme() {
  const btn = $('#themeBtn');
  let saved = null;
  try { saved = localStorage.getItem('hw-theme'); } catch (e) {}
  if (saved) document.documentElement.setAttribute('data-theme', saved);
  const label = () => { if (btn) btn.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? 'Paper mode' : 'Chalkboard mode'; };
  label();
  if (btn) btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('hw-theme', next); } catch (e) {}
    label();
  });
  const toggle = $('.nav-toggle'), nav = $('#nav');
  if (toggle && nav) toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', nav.classList.toggle('open')));
})();

/* Feature 2: drawing pad (home page) */
(function writingPad() {
  const canvas = $('#pad'); if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let drawing = false, last = null, strokes = 0;
  const colour = $('#penColour'), size = $('#penSize'), count = $('#strokeCount');
  const pos = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  canvas.addEventListener('pointerdown', e => { drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.fillStyle = colour.value; ctx.arc(last.x, last.y, size.value / 2, 0, Math.PI * 2); ctx.fill(); });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    const p = pos(e);
    ctx.strokeStyle = colour.value; ctx.lineWidth = size.value;
    ctx.beginPath(); ctx.moveTo(last.x, last.y);
    ctx.quadraticCurveTo(last.x, last.y, (last.x + p.x) / 2, (last.y + p.y) / 2); ctx.stroke();
    last = p;
  });
  const stop = () => { if (drawing) { drawing = false; strokes++; count.textContent = strokes; } };
  canvas.addEventListener('pointerup', stop); canvas.addEventListener('pointercancel', stop);
  $('#padClear').addEventListener('click', () => { ctx.clearRect(0, 0, rect.width, rect.height); strokes = 0; count.textContent = 0; });
  $('#padSave').addEventListener('click', () => {
    const tmp = document.createElement('canvas'); tmp.width = canvas.width; tmp.height = canvas.height;
    const t = tmp.getContext('2d'); t.fillStyle = '#ffffff'; t.fillRect(0, 0, tmp.width, tmp.height); t.drawImage(canvas, 0, 0);
    const a = document.createElement('a'); a.download = 'my-handwriting.png'; a.href = tmp.toDataURL('image/png'); a.click();
  });
})();

/* Feature 3: benefit filter and search (benefits page) */
(function filter() {
  const cards = $$('.benefit'); if (!cards.length) return;
  let cat = 'all';
  const search = $('#benefitSearch'), out = $('#benefitCount');
  const apply = () => {
    const q = search.value.trim().toLowerCase(); let shown = 0;
    cards.forEach(c => {
      const ok = (cat === 'all' || c.dataset.cat === cat) && c.textContent.toLowerCase().includes(q);
      c.hidden = !ok; if (ok) shown++;
    });
    out.textContent = `Showing ${shown} of ${cards.length} benefits`;
  };
  $$('.chip[data-cat]').forEach(ch => ch.addEventListener('click', () => {
    $$('.chip[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === ch));
    cat = ch.dataset.cat; apply();
  }));
  search.addEventListener('input', apply); apply();
})();

/* Feature 4: practice planner + habit checklist (improve page) */
(function planner() {
  const form = $('#planForm'); if (!form) return;
  const hours = (m, d, w) => (m * d * w) / 60;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const m = Number($('#planMin').value), d = Number($('#planDays').value), w = Number($('#planWeeks').value);
    const out = $('#planOut');
    if (!(m >= 5 && m <= 120) || !(d >= 1 && d <= 7) || !(w >= 1 && w <= 52)) {
      out.className = 'msg bad'; out.textContent = 'Use 5-120 minutes, 1-7 days and 1-52 weeks.'; return;
    }
    const h = hours(m, d, w);
    let level = 'a light start';
    if (h >= 30) level = 'a dedicated plan'; else if (h >= 10) level = 'a steady plan';
    out.className = 'msg ok';
    out.textContent = `${m} min x ${d} days x ${w} weeks = ${h.toFixed(1)} hours in total. That is ${level}. Short daily sessions work better than one long one.`;
  });
  const boxes = $$('#habits input'), bar = $('#habitBar'), txt = $('#habitText');
  const update = () => {
    const done = boxes.filter(b => b.checked).length;
    bar.style.width = (done / boxes.length * 100) + '%'; txt.textContent = `${done} of ${boxes.length} habits ticked`;
  };
  boxes.forEach(b => b.addEventListener('change', update)); update();
})();

/* Quiz builder (challenge page) */
function buildQuiz(questions) {
  const box = $('#quizBox'), bar = $('#quizBar'); if (!box) return;
  let idx = 0, score = 0;
  function show() {
    box.innerHTML = '';
    if (idx >= questions.length) {
      const h = document.createElement('h3'); h.textContent = `Score: ${score} / ${questions.length}`;
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Try again';
      b.addEventListener('click', () => { idx = 0; score = 0; bar.style.width = '0'; show(); });
      box.append(h, b); return;
    }
    const q = questions[idx];
    const h = document.createElement('h3'); h.textContent = `Q${idx + 1}. ${q.q}`; box.appendChild(h);
    q.o.forEach((opt, i) => {
      const b = document.createElement('button'); b.className = 'quiz-opt'; b.textContent = opt;
      b.addEventListener('click', () => {
        $$('.quiz-opt', box).forEach(x => x.disabled = true);
        b.classList.add(i === q.a ? 'right' : 'wrong');
        if (i === q.a) score++; else $$('.quiz-opt', box)[q.a].classList.add('right');
        idx++; bar.style.width = (idx / questions.length * 100) + '%'; setTimeout(show, 1000);
      });
      box.appendChild(b);
    });
  }
  show();
}

/* Feature 5: writing stopwatch + quiz (challenge page) */
(function challenge() {
  const startBtn = $('#swStart'); if (!startBtn) return;
  const target = $('#swTarget'), select = $('#swSentence'), time = $('#swTime'), body = $('#swTable tbody');
  let t0 = null, timer = null, attempt = 0, best = 0;
  const words = s => s.trim().split(/\s+/).length;
  const showTarget = () => { target.textContent = select.value; };
  select.addEventListener('change', showTarget); showTarget();
  startBtn.addEventListener('click', () => {
    t0 = Date.now(); startBtn.disabled = true; $('#swStop').disabled = false; select.disabled = true;
    timer = setInterval(() => { time.textContent = ((Date.now() - t0) / 1000).toFixed(1) + ' s'; }, 100);
  });
  $('#swStop').addEventListener('click', () => {
    clearInterval(timer);
    const secs = (Date.now() - t0) / 1000, n = words(select.value), wpm = n / (secs / 60);
    attempt++;
    const row = body.insertRow();
    [attempt, n, secs.toFixed(1), wpm.toFixed(1), $('#swLegible').value].forEach(v => row.insertCell().textContent = v);
    if (wpm > best) { best = wpm; $$('tr.best', body).forEach(r => r.classList.remove('best')); row.classList.add('best'); }
    $('#swOut').textContent = `You wrote ${n} words in ${secs.toFixed(1)} seconds: ${wpm.toFixed(1)} words per minute. Speed is not the goal. Check that every letter is still readable.`;
    startBtn.disabled = false; $('#swStop').disabled = true; select.disabled = false; time.textContent = '0.0 s';
  });
  buildQuiz([
    { q: 'Which grip is usually taught for comfortable, controlled writing?', o: ['Dynamic tripod grip', 'Fist grip', 'Pen held between two fingers'], a: 0 },
    { q: 'Which note-taking habit helps memory most?', o: ['Copying every word', 'Rewriting ideas in your own words', 'Only underlining'], a: 1 },
    { q: 'Writing by hand mainly trains which skill?', o: ['Fine motor control', 'Typing speed', 'Screen brightness'], a: 0 },
    { q: 'What makes handwriting legible?', o: ['Fancy loops', 'Consistent size, spacing and slant', 'Writing as fast as possible'], a: 1 },
    { q: 'Which routine improves handwriting best?', o: ['Short regular practice', 'One long session a month', 'Never writing by hand'], a: 0 }
  ]);
})();

/* Feature 6: XML checker (data page) */
(function xmlLab() {
  const ta = $('#xmlInput'); if (!ta) return;
  const out = $('#xmlResult'), body = $('#xmlTable tbody');
  $('#xmlCheck').addEventListener('click', () => {
    const doc = new DOMParser().parseFromString(ta.value, 'application/xml');
    const err = doc.querySelector('parsererror');
    out.className = 'msg ' + (err ? 'bad' : 'ok');
    out.textContent = err ? 'Not well-formed: ' + err.textContent.split('\n')[0] : 'Well-formed XML. Root element: <' + doc.documentElement.nodeName + '>';
    body.innerHTML = '';
    if (err) return;
    $$('benefit', doc).forEach(b => {
      const tr = document.createElement('tr');
      [b.getAttribute('id'), b.getAttribute('category'), b.querySelector('title').textContent, b.querySelector('summary').textContent]
        .forEach(v => { const td = document.createElement('td'); td.textContent = v; tr.appendChild(td); });
      body.appendChild(tr);
    });
  });
  $('#xmlBreak').addEventListener('click', () => { ta.value = ta.value.replace('</title>', '</titel>'); $('#xmlCheck').click(); });
  $('#xmlCheck').click();
})();

/* Feature 7: feedback form validation (contact page) */
(function formValidation() {
  const form = $('#contactForm'); if (!form) return;
  const rules = {
    fullName: v => /^[A-Za-z][A-Za-z .'-]{2,}$/.test(v.trim()) || 'Enter your full name (letters only, at least 3 characters).',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Enter a valid email such as name@example.com.',
    phone: v => /^[6-9]\d{9}$/.test(v) || 'Enter a 10-digit mobile number starting with 6-9.',
    year: v => v !== '' || 'Choose your year of study.',
    message: v => v.trim().length >= 15 || 'Message must be at least 15 characters.'
  };
  const check = el => {
    const res = rules[el.name](el.value), err = $('#err-' + el.name);
    if (res === true) { err.textContent = ''; el.classList.remove('invalid'); el.classList.add('valid'); return true; }
    err.textContent = res; el.classList.add('invalid'); el.classList.remove('valid'); return false;
  };
  Object.keys(rules).forEach(n => form.elements[n].addEventListener('blur', e => check(e.target)));
  form.elements.message.addEventListener('input', e => { $('#msgCount').textContent = e.target.value.length + ' characters'; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fieldsOk = Object.keys(rules).map(n => check(form.elements[n])).every(Boolean);
    const rated = !!form.querySelector('input[name="rating"]:checked');
    $('#err-rating').textContent = rated ? '' : 'Please pick a rating.';
    const agree = form.elements.agree.checked;
    $('#err-agree').textContent = agree ? '' : 'Please tick the box to continue.';
    const ok = fieldsOk && rated && agree, msg = $('#formMsg');
    msg.className = 'msg ' + (ok ? 'ok' : 'bad');
    msg.textContent = ok ? 'Thank you. Your feedback passed validation and was submitted.' : 'Fix the highlighted fields and try again.';
    if (ok) { form.reset(); $$('input,textarea,select', form).forEach(x => x.classList.remove('valid')); $('#msgCount').textContent = '0 characters'; }
  });
})();
