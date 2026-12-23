/* Shared behaviour: language, theme, header/nav, links, share, contact save, hours, QR, animations. */
(function () {
  'use strict';
  var C = window.CLIENT;
  var I = window.I18N;
  var root = document.documentElement;
  var listeners = [];
  var lang = root.lang === 'bn' ? 'bn' : 'en';
  var BN = '০১২৩৪৫৬৭৮৯';

  var App = (window.App = {});

  /* ---------- storage (private mode me fail ho sakta hai) ---------- */
  App.store = {
    get: function (k, s) { try { return (s || localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, s) { try { (s || localStorage).setItem(k, v); } catch (e) {} }
  };

  /* ---------- text helpers ---------- */
  App.lang = function () { return lang; };
  App.t = function (key, vars) {
    var s = (I[lang] && I[lang][key]) || I.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  };
  App.L = function (obj, l) { return obj ? obj[l || lang] || obj.en || '' : ''; };
  App.num = function (n) {
    var s = String(n);
    return lang === 'bn' ? s.replace(/\d/g, function (d) { return BN[d]; }) : s;
  };
  App.latinDigits = function (s) {
    return String(s).replace(/[০-৯]/g, function (d) { return BN.indexOf(d); });
  };
  App.money = function (n) {
    return '₹' + App.num(Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }));
  };
  App.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- links ---------- */
  App.waLink = function (msg) {
    return 'https://wa.me/' + C.whatsapp + (msg ? '?text=' + encodeURIComponent(msg) : '');
  };
  App.reviewLink = function () {
    return 'https://search.google.com/local/writereview?placeid=' + encodeURIComponent(C.maps.placeId);
  };
  App.homeUrl = function () {
    return new URL('./', location.href).href.split('#')[0];
  };
  function sameAsHere(url) {
    try { return new URL(url).host === location.host; } catch (e) { return false; }
  }
  function applyLinks() {
    var links = {
      call: 'tel:' + C.phone,
      whatsapp: App.waLink(App.t('wa.hello', { name: App.L(C.name) })),
      whatsappGroup: C.whatsappGroup || '',
      printing: C.printing || '',
      instagram: C.instagram,
      youtube: C.youtube || '',
      facebook: C.facebook || '',
      discord: C.discord || '',
      telegram: C.telegram || '',
      maps: C.maps.link,
      website: C.website,
      review: App.reviewLink()
    };
    document.querySelectorAll('[data-link]').forEach(function (a) {
      var type = a.getAttribute('data-link');
      var href = links[type];
      if (!href || (type === 'website' && sameAsHere(href))) { a.hidden = true; return; }
      a.href = href;
      if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    });
  }

  /* ---------- i18n apply ---------- */
  function get(path) {
    return path.split('.').reduce(function (o, k) { return o && o[k]; }, C);
  }
  App.applyI18n = function (scope) {
    var s = scope || document;
    s.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = App.t(el.getAttribute('data-i18n')); });
    s.querySelectorAll('[data-i18n-ph]').forEach(function (el) { el.placeholder = App.t(el.getAttribute('data-i18n-ph')); });
    s.querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', App.t(el.getAttribute('data-i18n-aria'))); });
    s.querySelectorAll('[data-l]').forEach(function (el) {
      var v = get(el.getAttribute('data-l'));
      el.textContent = typeof v === 'string' ? v : App.L(v);
    });
    s.querySelectorAll('[data-alt]').forEach(function (el) {
      el.textContent = App.L(get(el.getAttribute('data-alt')), lang === 'bn' ? 'en' : 'bn');
    });
    s.querySelectorAll('[data-icon]').forEach(function (el) {
      el.outerHTML = window.icon(el.getAttribute('data-icon'), el.className);
    });
  };
  App.onLang = function (fn) { listeners.push(fn); };

  function setLang(l) {
    lang = l;
    root.lang = l;
    App.store.set('nfc-lang', l);
    App.applyI18n();
    applyLinks();
    updateLangButton();
    listeners.forEach(function (fn) { fn(l); });
  }

  /* ---------- theme ---------- */
  function themeColor() {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = root.getAttribute('data-theme') === 'light' ? '#f2f4ff' : '#080b1a';
  }
  function updateThemeButton() {
    var b = document.getElementById('btnTheme');
    if (b) b.innerHTML = window.icon(root.getAttribute('data-theme') === 'light' ? 'moon' : 'sun');
  }
  function updateLangButton() {
    var b = document.getElementById('btnLang');
    if (b) { b.textContent = lang === 'bn' ? 'EN' : 'বাং'; b.setAttribute('aria-label', App.t('c.lang')); }
  }

  /* ---------- header + bottom nav ---------- */
  function buildChrome() {
    var page = document.body.getAttribute('data-page');
    var top = document.getElementById('topbar');
    if (top) {
      var left = page === 'home'
        ? '<span class="nfc-pill"><span class="nfc-dot"></span>' + window.icon('nfc') + '<span data-i18n="home.tap"></span></span>'
        : '<a class="brand" href="index.html"><span class="logo-mini"><img src="' + App.esc(C.logoImg || 'assets/img/logo.png') + '" alt="" width="320" height="320"></span><span class="brand-name" data-l="name"></span></a>';
      top.innerHTML = left +
        '<div class="top-actions">' +
        '<button type="button" class="icon-btn lang-btn" id="btnLang"></button>' +
        '<button type="button" class="icon-btn" id="btnTheme" data-i18n-aria="c.theme"></button>' +
        '<button type="button" class="icon-btn" id="btnShare" data-i18n-aria="c.share">' + window.icon('share-2') + '</button>' +
        '</div>';
      document.getElementById('btnLang').addEventListener('click', function () { setLang(lang === 'bn' ? 'en' : 'bn'); });
      document.getElementById('btnTheme').addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        App.store.set('nfc-theme', next);
        themeColor();
        updateThemeButton();
        listeners.forEach(function (fn) { fn(lang); });
      });
      document.getElementById('btnShare').addEventListener('click', App.share);
    }

    var items = [
      ['home', 'index.html', 'house', 'nav.home'],
      ['rates', 'services.html', 'receipt-indian-rupee', 'nav.rates'],
      ['review', 'review.html', 'star', 'nav.review'],
      ['pay', 'pay.html', 'wallet', 'nav.pay'],
      ['contact', 'contact.html', 'phone', 'nav.contact']
    ];
    var nav = document.createElement('nav');
    nav.className = 'nav';
    nav.innerHTML = items.map(function (it) {
      var active = it[0] === page;
      return '<a href="' + it[1] + '" class="nav-item nav-' + it[0] + (active ? ' active' : '') + '"' +
        (active ? ' aria-current="page"' : '') + '><span class="nav-ic">' + window.icon(it[2]) +
        '</span><span class="nav-label" data-i18n="' + it[3] + '"></span></a>';
    }).join('');
    document.body.appendChild(nav);

    var foot = document.getElementById('footer');
    if (foot && C.poweredBy && C.poweredBy.name) {
      foot.innerHTML = '<span data-i18n="c.powered"></span> · ' +
        (C.poweredBy.url ? '<a href="' + App.esc(C.poweredBy.url) + '" target="_blank" rel="noopener">' + App.esc(C.poweredBy.name) + '</a>' : App.esc(C.poweredBy.name));
    }
  }

  /* ---------- toast ---------- */
  var toastTimer;
  App.toast = function (msg, iconName) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.innerHTML = window.icon(iconName || 'circle-check') + '<span>' + App.esc(msg) + '</span>';
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3200);
  };

  /* ---------- bottom sheet ---------- */
  App.sheet = function (html) {
    var prevFocus = document.activeElement;
    var wrap = document.createElement('div');
    wrap.className = 'sheet-wrap';
    wrap.innerHTML = '<div class="sheet-bg"></div><div class="sheet" role="dialog" aria-modal="true" tabindex="-1">' +
      '<div class="sheet-grip"></div><button type="button" class="icon-btn sheet-x" aria-label="' + App.esc(App.t('c.close')) + '">' +
      window.icon('x') + '</button><div class="sheet-body">' + html + '</div></div>';
    document.body.appendChild(wrap);
    document.body.classList.add('locked');
    var panel = wrap.querySelector('.sheet');
    requestAnimationFrame(function () { wrap.classList.add('open'); panel.focus(); });
    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      wrap.classList.remove('open');
      document.body.classList.remove('locked');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { wrap.remove(); }, 350);
      if (prevFocus && prevFocus.focus) prevFocus.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = panel.querySelectorAll('button, a[href], textarea, input, select');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKey);
    wrap.querySelector('.sheet-bg').addEventListener('click', close);
    wrap.querySelector('.sheet-x').addEventListener('click', close);
    return { el: panel, close: close };
  };

  /* ---------- clipboard ---------- */
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove();
    return ok;
  }
  App.copy = function (text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  };

  /* ---------- QR ---------- */
  var brandLogoImg = null, brandLogoQ = [];
  function whenBrandLogo(fn) {
    if (!brandLogoImg) {
      brandLogoImg = new Image();
      brandLogoImg.onload = function () {
        var q = brandLogoQ.slice(); brandLogoQ.length = 0;
        q.forEach(function (f) { f(); });
      };
      brandLogoImg.src = C.logoImg || 'assets/img/logo.png';
    }
    if (brandLogoImg.complete && brandLogoImg.naturalWidth) fn(); else brandLogoQ.push(fn);
  }
  App.drawQR = function (canvas, text, label) {
    var qrcode = window.qrcode;
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    var qr = qrcode(0, 'H');
    qr.addData(text);
    qr.make();
    var n = qr.getModuleCount();
    var quiet = 3;
    var cell = Math.floor(720 / (n + quiet * 2));
    var size = cell * (n + quiet * 2);
    canvas.width = canvas.height = size;
    var g = canvas.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, size, size);
    var dark = '#0e1233';
    function inFinder(r, c) {
      return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    }
    function round(x, y, w, h, rad, color) {
      g.fillStyle = color;
      g.beginPath();
      if (g.roundRect) g.roundRect(x, y, w, h, rad); else g.rect(x, y, w, h);
      g.fill();
    }
    g.fillStyle = dark;
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (!qr.isDark(r, c) || inFinder(r, c)) continue;
        round((c + quiet) * cell, (r + quiet) * cell, cell, cell, cell * 0.32, dark);
      }
    }
    [[0, 0], [0, n - 7], [n - 7, 0]].forEach(function (p) {
      var x = (p[1] + quiet) * cell, y = (p[0] + quiet) * cell;
      round(x, y, cell * 7, cell * 7, cell * 2, dark);
      round(x + cell, y + cell, cell * 5, cell * 5, cell * 1.4, '#ffffff');
      round(x + cell * 2, y + cell * 2, cell * 3, cell * 3, cell * 0.9, '#4b2fd6');
    });
    if (label) {
      var box = Math.round(size * 0.17);
      var o = (size - box) / 2;
      round(o - cell * 0.6, o - cell * 0.6, box + cell * 1.2, box + cell * 1.2, box * 0.28, '#ffffff');
      var grad = g.createLinearGradient(o, o, o + box, o + box);
      grad.addColorStop(0, '#6d4dff');
      grad.addColorStop(1, '#0ea5c6');
      round(o, o, box, box, box * 0.26, grad);
      if (brandLogoImg && brandLogoImg.complete && brandLogoImg.naturalWidth) {
        var m = Math.round(box * 0.76);
        g.drawImage(brandLogoImg, (size - m) / 2, (size - m) / 2, m, m);
      } else {
        g.fillStyle = '#ffffff';
        g.font = '800 ' + Math.round(box * (label.length > 2 ? 0.34 : 0.44)) + 'px "Jakarta", system-ui, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(label, size / 2, size / 2 + box * 0.03);
        whenBrandLogo(function () { App.drawQR(canvas, text, label); });
      }
    }
  };

  /* ---------- share ---------- */
  App.share = function () {
    var url = App.homeUrl();
    var s = App.sheet(
      '<h2 class="sheet-title">' + App.esc(App.t('share.title')) + '</h2>' +
      '<div class="qr-frame small"><canvas class="qr-canvas" aria-label="QR"></canvas></div>' +
      '<p class="muted center">' + App.esc(App.t('share.scan')) + '</p>' +
      '<div class="row gap">' +
      '<button type="button" class="btn btn-ghost" data-act="copy">' + window.icon('copy') + '<span>' + App.esc(App.t('share.copy')) + '</span></button>' +
      (navigator.share ? '<button type="button" class="btn btn-primary" data-act="native">' + window.icon('send') + '<span>' + App.esc(App.t('share.native')) + '</span></button>' : '') +
      '</div>'
    );
    App.drawQR(s.el.querySelector('canvas'), url, C.logoText);
    s.el.querySelector('[data-act="copy"]').addEventListener('click', function () {
      App.copy(url).then(function (ok) { if (ok) App.toast(App.t('c.copied')); });
    });
    var nat = s.el.querySelector('[data-act="native"]');
    if (nat) nat.addEventListener('click', function () {
      navigator.share({ title: C.name.en, text: App.L(C.name), url: url }).catch(function () {});
    });
  };

  /* ---------- save contact (vCard) ---------- */
  var photoB64 = '';
  function preloadPhoto() {
    fetch('assets/img/icon-192.png').then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
      if (!b) return;
      var fr = new FileReader();
      fr.onload = function () { photoB64 = String(fr.result).split(',')[1] || ''; };
      fr.readAsDataURL(b);
    }).catch(function () {});
  }
  function vEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'); }
  function fold(line) {
    var out = line.slice(0, 75);
    for (var i = 75; i < line.length; i += 74) out += '\r\n ' + line.slice(i, i + 74);
    return out;
  }
  App.vcard = function () {
    var name = C.name.en;
    var lines = [
      'BEGIN:VCARD', 'VERSION:3.0',
      'N:;' + vEsc(name) + ';;;',
      'FN:' + vEsc(name),
      'ORG:' + vEsc(name),
      'TITLE:' + vEsc(C.category.en),
      'TEL;TYPE=CELL,VOICE:' + C.phone,
      'ADR;TYPE=WORK:;;' + vEsc(C.address.en) + ';;;;',
      'item1.URL:' + App.homeUrl(),
      'item1.X-ABLabel:NFC page'
    ];
    if (C.website) lines.push('item2.URL:' + C.website, 'item2.X-ABLabel:Website');
    if (C.instagram) lines.push('item3.URL:' + C.instagram, 'item3.X-ABLabel:Instagram', 'X-SOCIALPROFILE;TYPE=instagram:' + C.instagram);
    lines.push('item4.URL:' + C.maps.link, 'item4.X-ABLabel:Google Maps');
    lines.push('NOTE:' + vEsc('UPI: ' + C.upi.id));
    if (photoB64) lines.push('PHOTO;ENCODING=b;TYPE=PNG:' + photoB64);
    lines.push('END:VCARD');
    return lines.map(fold).join('\r\n') + '\r\n';
  };
  App.saveContact = function () {
    var blob = new Blob([App.vcard()], { type: 'text/vcard;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = C.name.en.replace(/[^A-Za-z0-9]+/g, '-') + '.vcf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    App.toast(App.t('a.saved'), 'user-round-plus');
  };

  /* ---------- opening hours ---------- */
  function mins(hm) { var p = hm.split(':'); return +p[0] * 60 + +p[1]; }
  App.fmtTime = function (hm) {
    var m = mins(hm), h = Math.floor(m / 60), mm = m % 60;
    var h12 = h % 12 || 12;
    var clock = h12 + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '');
    if (lang === 'bn') {
      var part = h < 4 ? 'রাত' : h < 12 ? 'সকাল' : h < 16 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত';
      return part + ' ' + App.num(clock) + (mm ? '' : 'টা');
    }
    return clock + ' ' + (h < 12 ? 'AM' : 'PM');
  };
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  App.nowInShop = function (date) {
    // Din nikalne ke 3 tareeke (kuch browsers Intl me options tod dete hain):
    //   1) numeric Y-M-D (locale-proof)  2) weekday naam  3) phone ka local time
    // Kabhi throw nahi karta — hamesha koi na koi sahi jawab deta hai.
    var d = date || new Date();
    var day = -1, mins = -1;
    function fromParts(o) {
      if (day < 0) {
        var y = parseInt(o.year, 10), mo = parseInt(o.month, 10), da = parseInt(o.day, 10);
        if (y > 1970 && mo >= 1 && mo <= 12 && da >= 1 && da <= 31) {
          day = new Date(Date.UTC(y, mo - 1, da)).getUTCDay();
        }
      }
      if (day < 0 && o.weekday) {
        var w = String(o.weekday).replace(/\./g, '').slice(0, 3).toLowerCase();
        for (var i = 0; i < 7; i++) if (DAYS[i].toLowerCase() === w) { day = i; break; }
      }
      if (mins < 0) {
        var h = parseInt(o.hour, 10);
        if (!isNaN(h)) {
          if (o.dayPeriod) { h = h % 12; if (String(o.dayPeriod).toUpperCase() === 'PM') h += 12; }
          mins = (h % 24) * 60 + (parseInt(o.minute, 10) || 0);
        }
      }
    }
    function parts(opts) {
      var o = {};
      new Intl.DateTimeFormat('en-US', opts).formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
      fromParts(o);
    }
    try {
      parts({
        timeZone: C.hours.timeZone, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      });
    } catch (e) {}
    if (day < 0 || mins < 0) {
      try {
        parts({ timeZone: C.hours.timeZone, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
      } catch (e) {}
    }
    if (day < 0) day = d.getDay();
    if (mins < 0) mins = d.getHours() * 60 + d.getMinutes();
    return { day: day, mins: mins };
  };
  App.openStatus = function (date) {
    var now = App.nowInShop(date);
    var week = C.hours.week;
    var today = week[now.day];
    if (today && now.mins >= mins(today[0]) && now.mins < mins(today[1])) {
      return { open: true, label: App.t('st.open'), detail: App.t('st.closes', { time: App.fmtTime(today[1]) }) };
    }
    if (today && now.mins < mins(today[0])) {
      return { open: false, label: App.t('st.closed'), detail: App.t('st.opens', { time: App.fmtTime(today[0]) }) };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (now.day + i) % 7;
      if (week[d]) {
        var time = App.fmtTime(week[d][0]);
        return {
          open: false, label: App.t('st.closed'),
          detail: i === 1 ? App.t('st.opensTomorrow', { day: App.t('day.' + d), time: time }) : App.t('st.opensDay', { day: App.t('day.' + d), time: time })
        };
      }
    }
    return { open: false, label: App.t('st.closed'), detail: '' };
  };
  function renderStatus() {
    var s = App.openStatus();
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.className = 'status ' + (s.open ? 'is-open' : 'is-closed');
      el.innerHTML = '<span class="status-dot"></span><b>' + App.esc(s.label) + '</b>' + (s.detail ? '<span>· ' + App.esc(s.detail) + '</span>' : '');
    });
  }
  App.renderHours = function (el) {
    var today = App.nowInShop().day;
    var order = [1, 2, 3, 4, 5, 6, 0];
    el.innerHTML = order.map(function (d) {
      var h = C.hours.week[d];
      return '<li class="' + (d === today ? 'today' : '') + '"><span>' + App.t('day.' + d) +
        (d === today ? ' <em>' + App.t('ct.today') + '</em>' : '') + '</span><span>' +
        (h ? App.fmtTime(h[0]) + ' – ' + App.fmtTime(h[1]) : App.t('ct.closedDay')) + '</span></li>';
    }).join('');
  };

  /* ---------- ripple + reveal ---------- */
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest && e.target.closest('.btn, .tile, .chip, .upi-app');
    if (!el || el.disabled) return;
    var rect = el.getBoundingClientRect();
    var r = document.createElement('span');
    var d = Math.max(rect.width, rect.height) * 2;
    r.className = 'ripple';
    r.style.width = r.style.height = d + 'px';
    r.style.left = e.clientX - rect.left - d / 2 + 'px';
    r.style.top = e.clientY - rect.top - d / 2 + 'px';
    el.appendChild(r);
    setTimeout(function () { r.remove(); }, 700);
  });

  var observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(function (entries) {
      var i = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.setProperty('--d', i++ * 60 + 'ms');
        en.target.classList.add('in');
        observer.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -30px 0px' })
    : null;
  App.reveal = function (scope) {
    (scope || document).querySelectorAll('.reveal:not(.in)').forEach(function (el) {
      if (observer) observer.observe(el); else el.classList.add('in');
    });
  };

  App.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- scan/tap logging (Google Sheet) ---------- */
  App.track = function () {
    var ep = C.sheetEndpoint;
    if (!ep || App.track.sent) return;
    App.track.sent = true;
    var body = JSON.stringify({
      ts: new Date().toISOString(),
      page: (location.pathname.split('/').pop() || 'index.html'),
      lang: lang,
      ref: document.referrer || '',
      ua: navigator.userAgent,
      screen: (window.screen ? screen.width + 'x' + screen.height : ''),
      viewport: window.innerWidth + 'x' + window.innerHeight,
      url: location.href
    });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ep, new Blob([body], { type: 'text/plain' }))) return;
      fetch(ep, { method: 'POST', mode: 'no-cors', keepalive: true, body: body }).catch(function () {});
    } catch (e) {}
  };

  /* ---------- remote config (admin panel se saved details) ---------- */
  function mergeInto(target, src) {
    Object.keys(src).forEach(function (k) {
      if (k === 'remote') return;
      if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k]) &&
        target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) {
        mergeInto(target[k], src[k]);
      } else {
        target[k] = src[k];
      }
    });
  }
  function refreshAll() {
    App.applyI18n();
    applyLinks();
    updateLangButton();
    renderStatus();
    listeners.forEach(function (fn) { fn(lang); });
  }
  App.loadRemote = function () {
    var R = C.remote;
    if (!R || !R.url || !R.key || window.__noRemote) return;
    fetch(R.url + '/rest/v1/site_config?select=data&id=eq.1', {
      headers: { apikey: R.key, Authorization: 'Bearer ' + R.key }
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
      var data = rows && rows[0] && rows[0].data;
      if (!data || typeof data !== 'object') return;
      mergeInto(C, data);
      refreshAll();
    }).catch(function () {});
  };

  /* ---------- init ---------- */
  buildChrome();
  App.applyI18n();
  applyLinks();
  updateLangButton();
  updateThemeButton();
  themeColor();
  renderStatus();
  App.track();
  setInterval(renderStatus, 60000);
  App.onLang(renderStatus);
  App.reveal();
  document.querySelectorAll('[data-act="save-contact"]').forEach(function (b) { b.addEventListener('click', App.saveContact); });
  if (window.requestIdleCallback) requestIdleCallback(preloadPhoto); else setTimeout(preloadPhoto, 800);
  App.loadRemote();
})();
