/* UPI: deep links + live QR. No backend: payment status app me hi dikhta hai. */
(function () {
  'use strict';
  var C = window.CLIENT;
  var App = window.App;
  var $ = function (id) { return document.getElementById(id); };
  var amountEl = $('amount'), noteEl = $('note'), wrap = $('amountWrap'), payAny = $('payAny'), apps = $('apps');
  var MAX = 100000;

  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var isPhone = isIOS || isAndroid;

  function amount() {
    var v = App.latinDigits(amountEl.value).trim();
    if (!v) return { value: 0, ok: true };
    var n = Number(v);
    return { value: n, ok: isFinite(n) && n > 0 && n <= MAX };
  }
  function query() {
    var a = amount();
    var q = 'pa=' + C.upi.id + '&pn=' + encodeURIComponent(C.upi.payeeName) + '&cu=INR';
    if (a.ok && a.value) q += '&am=' + a.value.toFixed(2);
    var note = noteEl.value.trim();
    if (note) q += '&tn=' + encodeURIComponent(note);
    return q;
  }
  function links() {
    var q = query();
    return {
      any: 'upi://pay?' + q,
      phonepe: 'phonepe://pay?' + q,
      gpay: (isIOS ? 'gpay://upi/pay?' : 'tez://upi/pay?') + q,
      paytm: 'paytmmp://pay?' + q
    };
  }

  var qrTimer;
  function update() {
    amountEl.style.width = Math.max(2, amountEl.value.length) * 0.66 + 0.4 + 'em';
    var a = amount();
    var l = links();
    payAny.href = l.any;
    apps.querySelectorAll('[data-app]').forEach(function (el) { el.href = l[el.getAttribute('data-app')]; });
    $('payLabel').textContent = a.ok && a.value ? App.t('pay.payAmt', { a: App.money(a.value) }) : App.t('pay.any');
    $('qrAmount').innerHTML = a.ok && a.value ? '<span class="grad-text">' + App.esc(App.money(a.value)) + '</span>' : '';
    payAny.classList.toggle('is-disabled', !a.ok);
    apps.classList.toggle('is-disabled', !a.ok);
    clearTimeout(qrTimer);
    qrTimer = setTimeout(function () { App.drawQR($('qr'), l.any, C.logoText); }, 120);
    $('quick').querySelectorAll('.chip').forEach(function (c) {
      c.setAttribute('aria-pressed', String(a.value === +c.getAttribute('data-v')));
    });
  }

  function sanitize() {
    var v = App.latinDigits(amountEl.value).replace(/[^0-9.]/g, '');
    var parts = v.split('.');
    if (parts.length > 1) v = parts[0] + '.' + parts.slice(1).join('').slice(0, 2);
    if (v !== amountEl.value) amountEl.value = v;
    if (!amount().ok && v && !/^0?\.?$/.test(v)) {
      wrap.classList.remove('shake');
      void wrap.offsetWidth;
      wrap.classList.add('shake');
      App.toast(App.t('pay.invalid'), 'circle-alert');
    }
  }

  function renderQuick() {
    $('quick').innerHTML = C.upi.quickAmounts.map(function (v) {
      return '<button type="button" class="chip" data-v="' + v + '" aria-pressed="false"><span>' + App.money(v) + '</span></button>';
    }).join('');
  }
  $('quick').addEventListener('click', function (e) {
    var c = e.target.closest('[data-v]');
    if (!c) return;
    amountEl.value = c.getAttribute('data-v');
    update();
  });
  amountEl.addEventListener('input', function () { sanitize(); update(); });
  noteEl.addEventListener('input', update);

  /* App nahi khula to hint dikhao */
  var left = false;
  ['blur', 'pagehide'].forEach(function (ev) { window.addEventListener(ev, function () { left = true; }); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') left = true; });
  function onPayClick(e) {
    if (!amount().ok) { e.preventDefault(); App.toast(App.t('pay.invalid'), 'circle-alert'); return; }
    if (!isPhone) { e.preventDefault(); App.toast(App.t('pay.desktop'), 'qr-code'); return; }
    left = false;
    setTimeout(function () {
      if (!left && document.visibilityState === 'visible') App.toast(App.t('pay.notOpened'), 'circle-alert');
    }, 2200);
  }
  payAny.addEventListener('click', onPayClick);
  apps.addEventListener('click', function (e) { if (e.target.closest('[data-app]')) onPayClick(e); });

  $('copyUpi').addEventListener('click', function () {
    App.copy(C.upi.id).then(function (ok) { if (ok) App.toast(App.t('c.copied')); });
  });
  $('download').addEventListener('click', function () {
    var a = document.createElement('a');
    var amt = amount();
    App.drawQR($('qr'), links().any, C.logoText);
    a.href = $('qr').toDataURL('image/png');
    a.download = C.logoText + '-UPI' + (amt.ok && amt.value ? '-Rs' + amt.value : '') + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  if (!isPhone) {
    apps.classList.add('is-desktop');
    $('desktopHint').hidden = false;
  }

  var params = new URLSearchParams(location.search);
  var am = params.get('am');
  if (am && Number(am) > 0 && Number(am) <= MAX) amountEl.value = String(Math.round(Number(am) * 100) / 100);
  if (params.get('tn')) noteEl.value = params.get('tn').slice(0, 50);

  renderQuick();
  update();
  App.onLang(function () { renderQuick(); update(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
})();
