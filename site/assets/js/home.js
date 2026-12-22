(function () {
  'use strict';
  var C = window.CLIENT;
  var App = window.App;
  var root = document.documentElement;

  /* ---------- NFC tap splash (session me ek baar) ---------- */
  var splash = document.getElementById('splash');
  var showSplash = splash && !root.classList.contains('no-splash') && !App.reducedMotion;
  if (showSplash) {
    document.getElementById('splashSub').textContent = App.t('splash.sub', { name: App.L(C.name) });
    root.style.setProperty('--enter-offset', '1.05s');
    var done = function () { splash.classList.add('hide'); setTimeout(function () { splash.remove(); }, 600); };
    var timer = setTimeout(done, 1250);
    splash.addEventListener('click', function () { clearTimeout(timer); root.style.setProperty('--enter-offset', '0ms'); done(); });
  } else if (splash) {
    splash.remove();
  }
  App.store.set('nfc-seen', '1', window.sessionStorage);

  /* ---------- typing line ---------- */
  var typer = document.getElementById('typer');
  var typerTimer;
  function startTyper(delay) {
    clearTimeout(typerTimer);
    var words = C.highlights[App.lang()] || C.highlights.en;
    if (App.reducedMotion) { typer.textContent = words.slice(0, 3).join(', '); return; }
    var w = 0, i = 0, deleting = false;
    function tick() {
      var chars = Array.from(words[w]);
      i += deleting ? -1 : 1;
      typer.textContent = chars.slice(0, i).join('');
      var wait = deleting ? 35 : 75;
      if (!deleting && i >= chars.length) { deleting = true; wait = 1400; }
      else if (deleting && i <= 0) { deleting = false; w = (w + 1) % words.length; wait = 300; }
      typerTimer = setTimeout(tick, wait);
    }
    typer.textContent = '';
    typerTimer = setTimeout(tick, delay || 0);
  }

  /* ---------- star shortcuts ---------- */
  var mini = document.getElementById('miniStars');
  mini.innerHTML = [1, 2, 3, 4, 5].map(function (n) {
    return '<a href="review.html?r=' + n + '" aria-label="' + n + ' ★" style="--i:' + (n - 1) + '">' + window.icon('star') + '</a>';
  }).join('');

  /* ---------- popular services marquee ---------- */
  var allItems = C.services.reduce(function (a, c) { return a.concat(c.items); }, []);
  function pill(it, hidden) {
    return '<a class="svc-pill" href="services.html#item-' + it.id + '"' + (hidden ? ' tabindex="-1" aria-hidden="true"' : '') + '>' +
      window.icon(it.icon) + '<span>' + App.esc(App.L(it)) + '</span><em>' + App.money(it.price) + '</em></a>';
  }
  function renderMarquee() {
    var ids1 = ['pan', 'voter', 'ration', 'caste', 'income', 'health', 'udyam', 'krishak'];
    var ids2 = ['aadhaar', 'color', 'photo', 'pvc', 'typing', 'land', 'eshram', 'visiting'];
    [['mq1', ids1], ['mq2', ids2]].forEach(function (m) {
      var items = m[1].map(function (id) { return allItems.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
      if (!items.length) items = allItems;
      document.getElementById(m[0]).innerHTML =
        items.map(function (it) { return pill(it); }).join('') + items.map(function (it) { return pill(it, true); }).join('');
    });
  }

  /* ---------- flip visiting card ---------- */
  var flip = document.getElementById('flip');
  var flipBtn = flip.querySelector('.flip-btn');
  flipBtn.addEventListener('click', function () {
    var f = flip.classList.toggle('flipped');
    flip.classList.remove('peek');
    flipBtn.setAttribute('aria-pressed', String(f));
  });
  var home = App.homeUrl();
  document.getElementById('cardUrl').textContent = home.replace(/^https?:\/\//, '').replace(/\/$/, '');
  App.drawQR(document.getElementById('cardQR'), home, C.logoText);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { App.drawQR(document.getElementById('cardQR'), home, C.logoText); });
  if ('IntersectionObserver' in window && !App.reducedMotion) {
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { setTimeout(function () { flip.classList.add('peek'); }, 500); io.disconnect(); }
    }, { threshold: 0.8 });
    io.observe(flip);
  }

  /* ---------- render ---------- */
  function ratesSub() {
    document.getElementById('ratesSub').textContent = App.t('tile.ratesSub', { n: App.num(allItems.length) });
  }
  renderMarquee();
  ratesSub();
  App.renderHours(document.getElementById('hours'));
  startTyper(showSplash ? 1500 : 500);
  App.onLang(function () {
    renderMarquee();
    ratesSub();
    App.renderHours(document.getElementById('hours'));
    startTyper(0);
  });
})();
