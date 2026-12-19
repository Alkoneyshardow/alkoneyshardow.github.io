(function () {
  var D = window.SITE_DATA; if (!D) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var H = function (k) { return $('[data-h="' + k + '"]'); };
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var NODE = {}; D.NODES.forEach(function (n) { NODE[n.id] = n; });

  /* clock: Kumasi is UTC+0 all year */
  function isDay() { var h = new Date().getUTCHours(); return h >= 6 && h < 18; }
  function clock() {
    var d = new Date(), h = d.getUTCHours(), m = d.getUTCMinutes();
    var c = H('clock'); if (c) c.textContent = 'Kumasi, ' + pad(h) + ':' + pad(m) + ' GMT, probably at the ' + (isDay() ? 'bench' : 'keyboard');
    var hh = H('h-hour'), mm = H('h-min');
    if (hh) hh.setAttribute('transform', 'rotate(' + ((h % 12 + m / 60) * 30).toFixed(1) + ' 1110 48)');
    if (mm) mm.setAttribute('transform', 'rotate(' + (m * 6) + ' 1110 48)');
  }
  clock(); setInterval(clock, 30000);

  /* hero wipe */
  var hero = $('.hero'), wipe = $('#wipe'), grip = $('.grip'), touched = false;
  function setCut(v) { if (hero) hero.style.setProperty('--cut', v + '%'); if (wipe) wipe.value = Math.round(v); }
  if (hero) {
    var rest = isDay() ? 60 : 40;
    if (still) setCut(rest); else {
      var t0 = Date.now(), from = 86;
      setCut(from);
      var iv = setInterval(function () {
        if (touched) { clearInterval(iv); return; }
        var t = Math.min(1, (Date.now() - t0) / 1000), e = 1 - Math.pow(1 - t, 4);
        setCut(from + (rest - from) * e); if (t >= 1) clearInterval(iv);
      }, 16);
    }
    if (wipe) wipe.addEventListener('input', function () { touched = true; setCut(Number(wipe.value)); });
    if (grip) {
      var drag = false;
      grip.addEventListener('pointerdown', function (e) { touched = true; drag = true; try { grip.setPointerCapture(e.pointerId); } catch (x) {} });
      grip.addEventListener('pointermove', function (e) { if (!drag) return; var r = hero.getBoundingClientRect(); setCut(Math.max(14, Math.min(86, (e.clientX - r.left) / r.width * 100))); });
      ['pointerup', 'pointercancel'].forEach(function (n) { grip.addEventListener(n, function () { drag = false; }); });
    }
  }

  /* six projects */
  var projBtns = $$('.proj'), typer = null;
  function setText(k, t) { var el = H(k); if (el) el.textContent = t; }
  function show(k, on) { var el = H(k); if (el) el.style.display = on ? '' : 'none'; }
  function project(i, animate) {
    var p = D.PROJECTS[i]; if (!p) return;
    projBtns.forEach(function (b, j) { b.className = j === i ? 'proj on' : 'proj'; b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    setText('p-when', p.when); setText('p-title', p.title); setText('p-status', p.status); setText('p-role', p.role);
    setText('p-q', p.question); setText('p-dir', p.dir);
    var ap = H('p-approach'); if (ap) ap.innerHTML = p.approach.map(function (a) { return '<li>' + esc(a.t) + '</li>'; }).join('');
    show('p-whyk', !!p.why); show('p-why', !!p.why); setText('p-why', p.why || '');
    var rs = H('p-results');
    if (rs) rs.innerHTML = p.results.length ? p.results.map(function (r) { return '<li><span style="color:var(--mist-2)">' + esc(r.src) + '</span> ' + esc(r.t) + '</li>'; }).join('') : '<li style="list-style:none;margin-left:-18px">None yet. This entry shows the question and the design only.</li>';
    show('p-caveat', !!p.caveat); setText('p-caveat', p.caveat || '');
    var out = H('p-out');
    if (out) out.innerHTML = p.notes.map(function (o) { return '<li>' + esc(o.t) + '</li>'; }).join('') + p.links.map(function (o) { return '<li><a href="' + esc(o.href) + '" style="color:var(--mist);text-underline-offset:3px">' + esc(o.t) + '</a></li>'; }).join('');
    var ty = H('p-typed'); clearInterval(typer);
    if (ty) {
      if (!animate || still) ty.textContent = p.term; else {
        var n = 0; ty.textContent = '';
        typer = setInterval(function () { n += 3; ty.textContent = p.term.slice(0, n); if (n >= p.term.length) clearInterval(typer); }, 18);
      }
    }
  }
  projBtns.forEach(function (b, i) { b.addEventListener('click', function () { project(i, true); }); });

  /* the bench */
  var bays = $$('.bays .bay'), drawers = $$('.drawers .drawer'), jars = $$('.shelf .jar');
  function laneOf(id) { for (var i = 0; i < D.LANES.length; i++) if (D.LANES[i].indexOf(id) >= 0) return D.LANES[i]; return null; }
  function choose(id) {
    D.LANES.forEach(function (L, i) {
      var on = L[0] === id;
      if (bays[i]) bays[i].className = on ? 'bay on' : 'bay';
      if (drawers[i]) { drawers[i].className = on ? 'drawer on' : 'drawer'; drawers[i].setAttribute('aria-pressed', on ? 'true' : 'false'); }
    });
    var sh = null;
    D.SHELF.forEach(function (x, i) { var on = x.id === id; if (on) sh = x; if (jars[i]) { jars[i].className = on ? 'jar on' : 'jar'; jars[i].setAttribute('aria-pressed', on ? 'true' : 'false'); } });
    if (sh) {
      setText('a-obj', 'On the shelf, for later'); setText('a-label', sh.label); setText('a-note', sh.note);
      show('a-feedsk', false); show('a-feeds', false); show('a-col', false); return;
    }
    var cur = laneOf(id) || D.LANES[0], hub = NODE[cur[0]], feeds = {};
    D.CROSS.forEach(function (c) { var lx = laneOf(c[0]), ly = laneOf(c[1]); if (lx === cur && ly !== cur) feeds[ly[0]] = 1; if (ly === cur && lx !== cur) feeds[lx[0]] = 1; });
    setText('a-obj', D.OBJECT[hub.id]); setText('a-label', hub.label); setText('a-note', hub.note);
    var ids = Object.keys(feeds), fd = H('a-feeds');
    show('a-feedsk', ids.length > 0); show('a-feeds', ids.length > 0);
    if (fd) {
      fd.innerHTML = ids.map(function (x) { return '<button type="button" class="b b-line" data-go="' + x + '" style="background:transparent;cursor:pointer">' + esc(NODE[x].label) + '</button>'; }).join('');
      $$('button', fd).forEach(function (b) { b.addEventListener('click', function () { choose(b.getAttribute('data-go')); }); });
    }
    show('a-col', true);
    var it = H('a-items');
    if (it) it.innerHTML = cur.slice(1).map(function (x) { return '<li style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:4px 28px;padding:14px 0;border-top:1px solid var(--rule-b)"><span style="font-family:var(--serif);font-size:20px;line-height:27px">' + esc(NODE[x].label) + '</span><span style="font-size:15px;line-height:24px;color:var(--ink-2)">' + esc(NODE[x].note) + '</span></li>'; }).join('');
  }
  D.LANES.forEach(function (L, i) {
    if (bays[i]) bays[i].addEventListener('click', function () { choose(L[0]); });
    if (drawers[i]) drawers[i].addEventListener('click', function () { choose(L[0]); });
  });
  D.SHELF.forEach(function (x, i) { if (jars[i]) jars[i].addEventListener('click', function () { choose(x.id); }); });

  /* dot glow in the Now section */
  var now = $('#now'), dots = $('.dots');
  if (now && dots) now.addEventListener('mousemove', function (e) { var r = dots.getBoundingClientRect(); dots.style.setProperty('--mx', (e.clientX - r.left) + 'px'); dots.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
})();
