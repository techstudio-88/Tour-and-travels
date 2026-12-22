/* Site admin — client khud details/links/pricing badal sakta hai.
   Save = Supabase RPC (password server par check hota hai). */
(function () {
  'use strict';
  var C = window.CLIENT;
  var ADMIN_PW = 'codvex.dev';
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var ICON_OPTS = ['file-text', 'printer', 'copy', 'camera', 'id-card', 'credit-card', 'landmark', 'graduation-cap', 'tractor', 'house', 'map', 'scroll-text', 'file-badge', 'file-check', 'heart-handshake', 'wheat', 'vote', 'wallet', 'book-open', 'smartphone', 'users', 'hand-coins', 'lightbulb', 'star', 'zap', 'badge-check', 'shopping-bag', 'fingerprint', 'qr-code', 'scan-line', 'keyboard', 'languages', 'globe', 'store'];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function renderIcons(scope) {
    $$('[data-icon]', scope || document).forEach(function (e) {
      e.outerHTML = window.icon(e.getAttribute('data-icon'), e.className);
    });
  }

  /* ---------- toast ---------- */
  var toastT;
  function toast(msg, ok) {
    var el = $('#toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.innerHTML = window.icon(ok === false ? 'circle-alert' : 'circle-check') + '<span>' + esc(msg) + '</span>';
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.remove('show'); }, 3200);
  }

  /* ---------- path helpers ---------- */
  function getPath(p) {
    return p.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, C);
  }
  function setPath(p, v) {
    var ks = p.split('.');
    var last = ks.pop();
    var o = C;
    ks.forEach(function (k) { if (typeof o[k] !== 'object' || o[k] == null) o[k] = {}; o = o[k]; });
    o[last] = v;
  }

  /* ---------- dirty ---------- */
  var dirty = false;
  function markDirty() {
    dirty = true;
    $('#saveNote').classList.add('dirty');
    $('#saveNoteText').textContent = 'Unsaved changes';
  }
  function markSaved() {
    dirty = false;
    $('#saveNote').classList.remove('dirty');
    $('#saveNoteText').textContent = 'All changes saved';
  }

  /* ---------- login ---------- */
  function showAdmin() {
    $('#loginWrap').hidden = true;
    $('#adminWrap').hidden = false;
    $('#adminTabs').hidden = false;
    fillAll();
    loadRemote();
  }
  function tryLogin() {
    if ($('#pw').value === ADMIN_PW) {
      sessionStorage.setItem('ng-admin', '1');
      showAdmin();
    } else {
      $('#loginErr').textContent = 'Galat password — phir se try karein';
      $('#loginCard').classList.remove('shake');
      void $('#loginCard').offsetWidth;
      $('#loginCard').classList.add('shake');
    }
  }

  /* ---------- fill fields ---------- */
  function fillAll() {
    $$('[data-path]').forEach(function (el) {
      var p = el.getAttribute('data-path');
      if (p === '__quick') return;
      var v = getPath(p);
      if (el.type === 'checkbox') el.checked = !!v;
      else el.value = v == null ? '' : v;
    });
    $('#quickAmts').value = (getPath('upi.quickAmounts') || []).join(', ');
    $('#hlEn').value = (getPath('highlights.en') || []).join('\n');
    $('#hlBn').value = (getPath('highlights.bn') || []).join('\n');
    renderHours();
    renderCats();
  }

  /* ---------- generic fields ---------- */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'quickAmts') {
      setPath('upi.quickAmounts', el.value.split(',').map(function (x) { return parseFloat(x.trim()); }).filter(function (x) { return !isNaN(x); }));
      markDirty();
      return;
    }
    if (el.id === 'hlEn' || el.id === 'hlBn') {
      setPath(el.id === 'hlEn' ? 'highlights.en' : 'highlights.bn', el.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean));
      markDirty();
      return;
    }
    var p = el.getAttribute && el.getAttribute('data-path');
    if (!p || p === '__quick') return;
    setPath(p, el.value);
    markDirty();
  });

  /* ---------- hours ---------- */
  function renderHours() {
    var week = getPath('hours.week') || [];
    $('#hoursList').innerHTML = DAYS.map(function (dn, i) {
      var h = week[i];
      var closed = !h;
      return '<div class="hours-row"><b>' + dn.slice(0, 3) + '</b>' +
        '<input class="input" type="time" data-h="' + i + '-o" value="' + esc(h ? h[0] : '07:00') + '"' + (closed ? ' disabled' : '') + '>' +
        '<input class="input" type="time" data-h="' + i + '-c" value="' + esc(h ? h[1] : '18:00') + '"' + (closed ? ' disabled' : '') + '>' +
        '<label><input type="checkbox" data-h="' + i + '-x"' + (closed ? ' checked' : '') + '> Closed</label></div>';
    }).join('');
  }
  $('#hoursList').addEventListener('change', function (e) {
    var h = e.target.getAttribute('data-h');
    if (!h) return;
    var i = +h.split('-')[0];
    var kind = h.split('-')[1];
    var row = e.target.closest('.hours-row');
    var open = $('[data-h="' + i + '-o"]', row).value || '07:00';
    var close = $('[data-h="' + i + '-c"]', row).value || '18:00';
    var xBox = $('[data-h="' + i + '-x"]', row);
    if (kind === 'x') {
      $('[data-h="' + i + '-o"]', row).disabled = xBox.checked;
      $('[data-h="' + i + '-c"]', row).disabled = xBox.checked;
    }
    C.hours.week[i] = xBox.checked ? null : [open, close];
    markDirty();
  });

  /* ---------- services editor ---------- */
  var cat = 0;
  function renderCats() {
    var list = getPath('services') || [];
    if (cat >= list.length) cat = Math.max(0, list.length - 1);
    $('#svcCats').innerHTML = list.map(function (c, i) {
      return '<button type="button" class="chip" data-cat="' + i + '" aria-pressed="' + (i === cat) + '">' +
        esc((c.name && c.name.en) || c.id) + ' (' + (c.items || []).length + ')</button>';
    }).join('');
    var c = list[cat];
    $('#catEdit').innerHTML = c
      ? '<div class="f-grid"><label class="f"><span>Category name (English)</span><input class="input" data-catk="name.en" value="' + esc(c.name && c.name.en) + '"></label>' +
        '<label class="f"><span>Category name (Bangla)</span><input class="input" data-catk="name.bn" value="' + esc(c.name && c.name.bn) + '"></label></div>' +
        '<button class="btn btn-ghost btn-sm" id="delCat" type="button" style="color:var(--bad);margin-bottom:6px"><span data-icon="trash-2"></span><span>Delete category</span></button>'
      : '';
    renderItems();
  }
  function renderItems() {
    var c = (getPath('services') || [])[cat];
    if (!c) { $('#svcList').innerHTML = ''; return; }
    $('#svcList').innerHTML = (c.items || []).map(function (it, j) {
      return '<div class="svc-item" data-j="' + j + '">' +
        '<div class="svc-head"><span data-icon="' + esc(it.icon || 'file-text') + '"></span>' +
        '<span class="nm">' + esc(it.en) + '</span>' +
        '<span class="pr">₹' + esc(it.price) + (it.priceMax ? '–' + esc(it.priceMax) : '') + '</span>' +
        '<button class="icon-btn del" data-del="' + j + '" type="button" aria-label="Delete">' + window.icon('trash-2') + '</button></div>' +
        '<div class="svc-body">' +
        '<div class="f-grid">' +
        '<label class="f"><span>Name (English)</span><input class="input" data-k="en" value="' + esc(it.en) + '"></label>' +
        '<label class="f"><span>Name (Bangla)</span><input class="input" data-k="bn" value="' + esc(it.bn || '') + '"></label>' +
        '<label class="f"><span>Price ₹</span><input class="input" data-k="price" inputmode="decimal" value="' + esc(it.price) + '"></label>' +
        '<label class="f"><span>Max price (optional)</span><input class="input" data-k="priceMax" inputmode="decimal" value="' + esc(it.priceMax || '') + '"></label>' +
        '</div>' +
        '<div class="f-grid">' +
        '<label class="f"><span>Icon</span><select class="input" data-k="icon">' +
        ICON_OPTS.map(function (n) { return '<option' + (n === it.icon ? ' selected' : '') + '>' + n + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="f"><span>Note (jaise govt)</span><input class="input" data-k="note" value="' + esc(it.note || '') + '"></label>' +
        '</div>' +
        '<label class="mini-check"><input type="checkbox" data-k="perPage"' + (it.perPage ? ' checked' : '') + '> Per page rate</label>' +
        '</div></div>';
    }).join('');
    renderIcons($('#svcList'));
    renderIcons($('#catEdit'));
  }
  $('#svcCats').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]');
    if (!b) return;
    cat = +b.getAttribute('data-cat');
    renderCats();
  });
  $('#catEdit').addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-catk');
    if (!k) return;
    var c = getPath('services')[cat];
    if (k === 'name.en') c.name.en = e.target.value;
    if (k === 'name.bn') c.name.bn = e.target.value;
    markDirty();
  });
  $('#catEdit').addEventListener('click', function (e) {
    if (!e.target.closest('#delCat')) return;
    if (!confirm('Is category ko delete karein? Saari services bhi hat jaayengi.')) return;
    getPath('services').splice(cat, 1);
    renderCats();
    markDirty();
  });
  $('#svcList').addEventListener('click', function (e) {
    var del = e.target.closest('[data-del]');
    if (del) {
      if (!confirm('Ye service delete karein?')) return;
      getPath('services')[cat].items.splice(+del.getAttribute('data-del'), 1);
      renderCats();
      markDirty();
      return;
    }
    var head = e.target.closest('.svc-head');
    if (head) head.closest('.svc-item').classList.toggle('open');
  });
  $('#svcList').addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-k');
    if (!k) return;
    var j = +e.target.closest('.svc-item').getAttribute('data-j');
    var it = getPath('services')[cat].items[j];
    if (e.target.type === 'checkbox') {
      if (e.target.checked) it[k] = true; else delete it[k];
    } else if (k === 'price' || k === 'priceMax') {
      var n = parseFloat(e.target.value);
      if (isNaN(n) || e.target.value.trim() === '') delete it[k]; else it[k] = n;
    } else if (e.target.value.trim() === '' && (k === 'note' || k === 'bn')) {
      delete it[k];
    } else {
      it[k] = e.target.value;
    }
    var nm = e.target.closest('.svc-item').querySelector('.nm');
    if (nm && k === 'en') nm.textContent = e.target.value;
    markDirty();
  });
  $('#addSvc').addEventListener('click', function () {
    var c = getPath('services')[cat];
    if (!c) return;
    (c.items = c.items || []).push({
      id: 'item' + Date.now().toString(36).slice(-5),
      icon: 'file-text', price: 0, en: 'New service', bn: ''
    });
    renderItems();
    markDirty();
    var rows = $$('#svcList .svc-item');
    if (rows.length) rows[rows.length - 1].classList.add('open');
  });
  $('#addCat').addEventListener('click', function () {
    getPath('services').push({
      id: 'cat' + Date.now().toString(36).slice(-5),
      name: { en: 'New category', bn: '' }, items: []
    });
    cat = getPath('services').length - 1;
    renderCats();
    markDirty();
  });

  /* ---------- tabs ---------- */
  function switchTab(name) {
    $$('.tab').forEach(function (s) { s.hidden = s.getAttribute('data-tab') !== name; });
    $$('#adminTabs button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === name); });
    window.scrollTo(0, 0);
  }
  $('#adminTabs').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-tab]');
    if (b) switchTab(b.getAttribute('data-tab'));
  });

  /* ---------- save ---------- */
  function save() {
    if (!C.remote || !C.remote.url) { toast('Remote config missing', false); return; }
    var payload = JSON.parse(JSON.stringify(C));
    delete payload.remote;
    $('#saveBtn').disabled = $('#saveBtn2').disabled = true;
    fetch(C.remote.url + '/rest/v1/rpc/save_site_config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: C.remote.key,
        Authorization: 'Bearer ' + C.remote.key
      },
      body: JSON.stringify({ p_password: ADMIN_PW, p_data: payload })
    }).then(function (r) { return r.json(); }).then(function (ok) {
      $('#saveBtn').disabled = $('#saveBtn2').disabled = false;
      if (ok === true) { markSaved(); toast('Saved! Site update ho gaya'); }
      else toast('Save fail — password check karein', false);
    }).catch(function () {
      $('#saveBtn').disabled = $('#saveBtn2').disabled = false;
      toast('Network error — internet check karein', false);
    });
  }
  $('#saveBtn').addEventListener('click', save);
  $('#saveBtn2').addEventListener('click', save);
  $('#logout').addEventListener('click', function () {
    sessionStorage.removeItem('ng-admin');
    location.reload();
  });

  /* ---------- remote config load ---------- */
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
  function loadRemote() {
    if (!C.remote || !C.remote.url) return;
    fetch(C.remote.url + '/rest/v1/site_config?select=data&id=eq.1', {
      headers: { apikey: C.remote.key, Authorization: 'Bearer ' + C.remote.key }
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
      var data = rows && rows[0] && rows[0].data;
      if (!data || typeof data !== 'object') return;
      mergeInto(C, data);
      if (!dirty) fillAll();
    }).catch(function () {});
  }

  /* ---------- init ---------- */
  renderIcons(document);
  $('#lockIcon').innerHTML = window.icon('shield-check');
  $('#openSite').innerHTML = window.icon('external-link');
  $('#loginBtn').addEventListener('click', tryLogin);
  $('#pw').addEventListener('keydown', function (e) { if (e.key === 'Enter') tryLogin(); });
  if (sessionStorage.getItem('ng-admin') === '1') showAdmin();
})();
