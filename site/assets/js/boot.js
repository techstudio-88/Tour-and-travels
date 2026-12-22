/* Runs before first paint: theme, language, splash. */
(function () {
  var r = document.documentElement;
  r.classList.add('js');
  function get(store, key) {
    try { return window[store].getItem(key); } catch (e) { return null; }
  }
  var theme = get('localStorage', 'nfc-theme');
  if (theme === 'light' || theme === 'dark') r.setAttribute('data-theme', theme);
  var lang = get('localStorage', 'nfc-lang');
  if (lang !== 'en' && lang !== 'bn') {
    var d = (window.CLIENT && window.CLIENT.defaultLang) || 'auto';
    lang = d === 'auto' ? (/^bn\b/i.test(navigator.language || '') ? 'bn' : 'en') : d;
  }
  r.lang = lang;
  if (get('sessionStorage', 'nfc-seen')) r.classList.add('no-splash');
})();
