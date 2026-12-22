(function () {
  'use strict';
  var C = window.CLIENT;
  var App = window.App;
  var $ = function (id) { return document.getElementById(id); };
  var select = $('svcSelect');

  function renderMap() {
    var src = 'https://maps.google.com/maps?cid=' + C.maps.cid + '&hl=' + App.lang() + '&output=embed';
    if ($('map').getAttribute('src') !== src) $('map').setAttribute('src', src);
  }
  function renderSelect() {
    var value = select.value;
    select.innerHTML = C.services.map(function (c) {
      return '<optgroup label="' + App.esc(App.L(c.name)) + '">' + c.items.map(function (it) {
        return '<option value="' + it.id + '">' + App.esc(App.L(it)) + '</option>';
      }).join('') + '</optgroup>';
    }).join('') + '<option value="other">' + App.esc(App.t('ct.other')) + '</option>';
    select.value = value || 'pan';
  }

  $('copyAddr').addEventListener('click', function () {
    App.copy(App.L(C.address)).then(function (ok) { if (ok) App.toast(App.t('c.copied')); });
  });

  $('enquiry').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var name = f.elements.name.value.trim();
    if (!name) {
      App.toast(App.t('ct.nameReq'), 'circle-alert');
      f.elements.name.focus();
      return;
    }
    var msg = f.elements.msg.value.trim();
    var lines = [
      '*' + App.t('ct.waHead') + '*',
      App.t('ct.waName') + ': ' + name,
      App.t('ct.waService') + ': ' + select.options[select.selectedIndex].text
    ];
    if (msg) lines.push(App.t('ct.waMsg') + ': ' + msg);
    var url = App.waLink(lines.join('\n'));
    var w = window.open(url, '_blank');
    if (w) w.opener = null; else location.href = url;
  });

  function renderAll() {
    renderMap();
    renderSelect();
    App.renderHours($('hours'));
  }
  renderAll();
  App.onLang(renderAll);
})();
