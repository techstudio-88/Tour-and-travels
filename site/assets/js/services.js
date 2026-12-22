/* Rate list: search, category filter, estimate cart -> WhatsApp / UPI. */
(function () {
  'use strict';
  var C = window.CLIENT;
  var App = window.App;
  var $ = function (id) { return document.getElementById(id); };
  var listEl = $('list'), tabsEl = $('tabs'), qEl = $('q'), empty = $('empty'), bar = $('cartBar');

  var byId = {};
  C.services.forEach(function (c) { c.items.forEach(function (it) { byId[it.id] = it; }); });

  var cart = {};
  try {
    var saved = JSON.parse(App.store.get('nfc-cart') || '{}');
    Object.keys(saved).forEach(function (id) { if (byId[id] && saved[id] > 0) cart[id] = Math.min(999, saved[id] | 0); });
  } catch (e) {}

  var activeCat = 'all';
  var firstRender = true;

  function norm(s) { return String(s).toLowerCase().normalize('NFC'); }
  function matches(it, q) {
    if (!q) return true;
    var hay = norm(it.en + ' ' + it.bn + ' ' + it.id);
    return norm(q).split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }
  function priceHtml(it) {
    var p = App.money(it.price) + (it.priceMax ? '–' + App.num(it.priceMax) : '');
    var extra = [];
    if (it.perPage) extra.push(App.t('sv.perPage'));
    if (it.note === 'govt') extra.push(App.t('sv.govt'));
    return '<div class="svc-price"><b>' + p + '</b>' + (extra.length ? '<small>' + App.esc(extra.join(' · ')) + '</small>' : '') + '</div>';
  }
  function controlHtml(it) {
    var name = App.esc(App.L(it));
    if (!cart[it.id]) {
      return '<button type="button" class="add-btn" data-act="add" aria-label="' + App.esc(App.t('sv.add')) + ': ' + name + '">' +
        window.icon('plus') + '<span>' + App.esc(App.t('sv.add')) + '</span></button>';
    }
    return '<div class="stepper" role="group" aria-label="' + name + '">' +
      '<button type="button" data-act="dec" aria-label="−">' + window.icon('minus') + '</button>' +
      '<input type="text" inputmode="numeric" value="' + cart[it.id] + '" aria-label="Qty" maxlength="3">' +
      '<button type="button" data-act="inc" aria-label="+">' + window.icon('plus') + '</button></div>';
  }
  function itemHtml(it) {
    return '<li class="svc' + (firstRender ? ' reveal' : '') + (cart[it.id] ? ' picked' : '') + '" id="item-' + it.id + '" data-id="' + it.id + '">' +
      '<span class="svc-ic">' + window.icon(it.icon) + '</span>' +
      '<div><div class="svc-name">' + App.esc(App.L(it)) + '</div>' + priceHtml(it) + '</div>' +
      '<div class="svc-ctl">' + controlHtml(it) + '</div></li>';
  }

  function renderTabs() {
    var tabs = [{ id: 'all', name: { en: App.t('sv.all'), bn: App.t('sv.all') } }].concat(C.services);
    tabsEl.innerHTML = tabs.map(function (c) {
      return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (c.id === activeCat) + '">' +
        '<span>' + App.esc(App.L(c.name)) + '</span></button>';
    }).join('');
  }

  function renderList() {
    var q = qEl.value.trim();
    var html = '';
    C.services.forEach(function (c) {
      if (activeCat !== 'all' && c.id !== activeCat) return;
      var items = c.items.filter(function (it) { return matches(it, q); });
      if (!items.length) return;
      html += '<h2 class="cat-title">' + App.esc(App.L(c.name)) + '</h2><ul class="svc-list">' + items.map(itemHtml).join('') + '</ul>';
    });
    listEl.innerHTML = html;
    empty.hidden = !!html;
    $('askWa').href = App.waLink(App.t('wa.hello', { name: App.L(C.name) }) + (q ? ' — ' + q : ''));
    App.reveal(listEl);
    firstRender = false;
  }

  function totals() {
    var ids = Object.keys(cart);
    var total = 0, count = 0;
    ids.forEach(function (id) { total += byId[id].price * cart[id]; count++; });
    return { ids: ids, total: Math.round(total * 100) / 100, count: count };
  }

  var lastTotal = null;
  function renderBar() {
    var t = totals();
    bar.classList.toggle('show', t.count > 0);
    bar.inert = !t.count;
    document.body.classList.toggle('has-cart', t.count > 0);
    $('cartCount').textContent = App.t('cart.items', { n: App.num(t.count) });
    var el = $('cartTotal');
    el.textContent = App.money(t.total);
    if (lastTotal !== null && lastTotal !== t.total) {
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    }
    lastTotal = t.total;
  }

  function save() { App.store.set('nfc-cart', JSON.stringify(cart)); }

  function setQty(id, qty, row) {
    qty = Math.max(0, Math.min(999, qty | 0));
    if (qty) cart[id] = qty; else delete cart[id];
    save();
    if (row) {
      var had = row.classList.contains('picked');
      row.classList.toggle('picked', !!qty);
      if (had !== !!qty) {
        row.querySelector('.svc-ctl').innerHTML = controlHtml(byId[id]);
        var focusSel = qty ? '[data-act="inc"]' : '[data-act="add"]';
        row.querySelector(focusSel).focus({ preventScroll: true });
      } else if (qty) {
        row.querySelector('input').value = qty;
      }
    }
    renderBar();
  }

  function waMessage() {
    var t = totals();
    var lines = [App.t('cart.waHead', { name: App.L(C.name) })];
    t.ids.forEach(function (id, i) {
      var it = byId[id];
      lines.push((i + 1) + '. ' + App.L(it) + ' × ' + App.num(cart[id]) + ' = ' + App.money(it.price * cart[id]) +
        (it.note === 'govt' ? ' ' + App.t('sv.govt') : ''));
    });
    lines.push(App.t('cart.waTotal', { t: App.num(t.total) }));
    return lines.join('\n');
  }

  /* UPI note chhota aur poore shabdon me (apps ~50 characters tak lete hain) */
  function shortNote(ids) {
    var names = ids.map(function (id) { return byId[id].en.replace(/\s*\(.*?\)/g, ''); });
    var out = '';
    for (var i = 0; i < names.length; i++) {
      var next = out ? out + ', ' + names[i] : names[i];
      if (next.length > 40) break;
      out = next;
    }
    if (!out) out = names[0].slice(0, 40);
    var rest = names.length - out.split(', ').length;
    return rest > 0 ? out + ' +' + rest + ' more' : out;
  }

  function openCart() {
    var t = totals();
    if (!t.count) return;
    var rows = t.ids.map(function (id) {
      var it = byId[id];
      return '<li><span>' + App.esc(App.L(it)) + '</span><span class="muted">× ' + App.num(cart[id]) + '</span><b>' + App.money(it.price * cart[id]) + '</b></li>';
    }).join('');
    var note = shortNote(t.ids);
    var s = App.sheet(
      '<h2 class="sheet-title">' + App.esc(App.t('cart.title')) + '</h2>' +
      '<ul class="cart-list">' + rows + '</ul>' +
      '<div class="cart-total"><span>' + App.esc(App.t('cart.total')) + '</span><strong class="grad-text">' + App.money(t.total) + '</strong></div>' +
      '<a class="btn btn-wa btn-block" target="_blank" rel="noopener" href="' + App.esc(App.waLink(waMessage())) + '">' + window.icon('whatsapp') + '<span>' + App.esc(App.t('cart.send')) + '</span></a>' +
      '<div class="row gap"><a class="btn btn-primary" href="pay.html?am=' + t.total + '&tn=' + encodeURIComponent(note) + '">' + window.icon('wallet') + '<span>' + App.esc(App.t('cart.pay')) + '</span></a>' +
      '<button type="button" class="btn btn-ghost" data-act="clear">' + window.icon('trash-2') + '<span>' + App.esc(App.t('cart.clear')) + '</span></button></div>' +
      '<p class="muted" style="font-size:12px;margin-top:12px">' + App.esc(App.t('sv.note')) + '</p>'
    );
    s.el.querySelector('[data-act="clear"]').addEventListener('click', function () {
      cart = {};
      save();
      s.close();
      renderList();
      renderBar();
    });
  }

  listEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var row = b.closest('.svc');
    var id = row.getAttribute('data-id');
    var act = b.getAttribute('data-act');
    var q = cart[id] || 0;
    setQty(id, act === 'dec' ? q - 1 : q + 1, row);
  });
  listEl.addEventListener('change', function (e) {
    if (e.target.tagName !== 'INPUT') return;
    var row = e.target.closest('.svc');
    setQty(row.getAttribute('data-id'), parseInt(App.latinDigits(e.target.value), 10) || 0, row);
  });
  listEl.addEventListener('focusin', function (e) { if (e.target.tagName === 'INPUT') e.target.select(); });

  tabsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]');
    if (!b) return;
    activeCat = b.getAttribute('data-cat');
    tabsEl.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
    b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    renderList();
  });
  qEl.addEventListener('input', renderList);
  $('cartView').addEventListener('click', openCart);

  App.onLang(function () { renderTabs(); renderList(); renderBar(); });

  renderTabs();
  renderList();
  renderBar();

  var hash = location.hash.replace('#item-', '');
  if (byId[hash]) {
    setTimeout(function () {
      var row = $('item-' + hash);
      row.classList.add('in', 'picked');
      row.classList.remove('reveal');
      row.scrollIntoView({ block: 'center', behavior: App.reducedMotion ? 'auto' : 'smooth' });
      setTimeout(function () { if (!cart[hash]) row.classList.remove('picked'); }, 1800);
    }, 250);
  }
})();
