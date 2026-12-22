/* Auto review writer: star chuno -> review likh jata hai -> copy karke Google par post. */
(function () {
  'use strict';
  var C = window.CLIENT;
  var App = window.App;

  /* Positive = 4-5 star, negative = 1-3 star. Saare ratings Google par ja sakte hain (no review gating). */
  var TAGS = {
    good: [
      { id: 'fast', en: 'Fast service', bn: 'দ্রুত কাজ' },
      { id: 'staff', en: 'Friendly staff', bn: 'ভালো ব্যবহার' },
      { id: 'price', en: 'Fair price', bn: 'ন্যায্য দাম' },
      { id: 'accurate', en: 'Accurate work', bn: 'নির্ভুল কাজ' },
      { id: 'helpful', en: 'Good guidance', bn: 'ভালো পরামর্শ' },
      { id: 'clean', en: 'Clean shop', bn: 'পরিষ্কার দোকান' }
    ],
    bad: [
      { id: 'wait', en: 'Long waiting', bn: 'বেশি অপেক্ষা' },
      { id: 'behaviour', en: 'Communication', bn: 'কথাবার্তা' },
      { id: 'priceHigh', en: 'High price', bn: 'বেশি দাম' },
      { id: 'mistake', en: 'Mistake in work', bn: 'কাজে ভুল' },
      { id: 'info', en: 'Unclear process', bn: 'প্রক্রিয়া বোঝা যায়নি' },
      { id: 'space', en: 'Waiting space', bn: 'বসার জায়গা' }
    ]
  };

  /* Main review 500-500 ki bank se aata hai (assets/js/reviews/*.js).
     Ye chhoti lines sirf tab judti hain jab customer service ya extra chips chunta hai. */
  var AND = { en: ' and ', bn: ' ও ', hi: ' और ' };

  var SERVICE = {
    en: {
      good: ['Got my {list} work done here without any hassle.', 'I came for {list} work and everything was done properly.', 'They handled my {list} work very smoothly.', 'Needed help with my {list} work and they took good care of it.', 'My {list} work was completed nicely.', 'Very happy with how my {list} work was done.', '{list} work done perfectly.', 'Visited for {list} and it went really well.', 'Great help with my {list} work.', 'The {list} work was quick and correct.', 'Had {list} work here, no trouble at all.', 'They did my {list} work with care.', 'Smooth experience with my {list} work.', 'Trusted them with my {list} work and it paid off.', 'My {list} work is sorted now. Thanks!', 'Came for {list}, left satisfied.', 'For {list} work, this is a good place.', 'All my {list} work got handled here.', 'Easy process for my {list} work.', 'Got help with {list} and it was worth it.'],
      bad: ['I visited for {list} work.', 'I had come for my {list} work.', 'Came here regarding {list}.', 'My visit was for {list} work.', 'I got {list} work done here.', 'This was about my {list} work.', 'Had come for help with {list}.', 'I needed {list} work done.']
    },
    bn: {
      good: ['{list}-এর কাজ এখানে করালাম, কোনো ঝামেলা হয়নি।', '{list}-এর কাজ খুব সুন্দরভাবে করে দিয়েছেন।', '{list}-এর কাজে এসেছিলাম, সব ঠিকমতো হয়ে গেছে।', '{list}-এর কাজে দারুণ সাহায্য পেলাম।', 'আমার {list}-এর কাজ চমৎকার হয়েছে।', '{list}-এর কাজটা নিশ্চিন্তে করাতে পারলাম।', '{list}-এর জন্য এসে খুব খুশি হয়ে ফিরলাম।', '{list}-এর কাজ একদম মসৃণভাবে হলো।', 'এখানে {list}-এর কাজ করিয়ে ভালো লাগল।', '{list}-এর ব্যাপারটা ওনারা যত্ন করে সামলালেন।', '{list}-এর কাজ নিয়ে আর চিন্তা নেই।', '{list}-এর জন্য এই দোকানটা ভালো।', 'আমার {list}-এর কাজ ঠিকঠাক মিটে গেছে।', '{list}-এর কাজে কোনো অসুবিধাই হয়নি।', '{list}-এর কাজ দেখে আমি সন্তুষ্ট।', '{list}-এর কাজ করাতে এসে ভালো অভিজ্ঞতা হলো।', '{list}-এর কাজ নিখুঁত হয়েছে।', '{list}-এর সব ঝক্কি ওনারাই সামলে নিলেন।', '{list}-এর কাজটা সহজেই হয়ে গেল।', '{list}-এর জন্য ভরসা করে এসেছিলাম, ভরসা রাখলেন।'],
      bad: ['{list}-এর কাজে গিয়েছিলাম।', '{list}-এর কাজ করাতে এসেছিলাম।', 'আমার কাজ ছিল {list} নিয়ে।', '{list}-এর ব্যাপারে এখানে আসা।', '{list}-এর কাজ এখানে করিয়েছি।', '{list}-এর জন্য দোকানে এসেছিলাম।', 'এসেছিলাম {list}-এর কাজ নিয়ে।', '{list}-এর কাজ ছিল আমার।']
    },
    hi: {
      good: ['{list} का काम यहाँ बिना किसी परेशानी के हो गया।', '{list} का काम बहुत अच्छे से कर दिया।', 'मैंने यहाँ {list} का काम करवाया, सब ठीक से हो गया।', '{list} के काम में बढ़िया मदद मिली।', 'मेरा {list} का काम शानदार ढंग से हुआ।', '{list} का काम बेफ़िक्र होकर करवाया।', '{list} के लिए आना सफल रहा।', '{list} का काम एकदम आराम से निपटा।', 'यहाँ {list} का काम करवाकर अच्छा लगा।', '{list} वाला काम इन्होंने ध्यान से संभाला।', '{list} के काम की टेंशन खत्म हो गई।', '{list} के लिए ये दुकान बढ़िया है।', 'मेरा {list} का काम ठीक-ठाक निपट गया।', '{list} के काम में कोई दिक्कत नहीं हुई।', '{list} के काम से संतुष्टि मिली।', '{list} का काम करवाने का अनुभव अच्छा रहा।', '{list} का काम बिलकुल सही हुआ।', '{list} की सारी झंझट इन्होंने संभाल ली।', '{list} का काम आसानी से हो गया।', '{list} के लिए भरोसा किया, भरोसा निभाया।'],
      bad: ['{list} के काम के लिए आना हुआ था।', 'मैंने यहाँ {list} का काम करवाया।', 'मेरा काम {list} से जुड़ा था।', '{list} के सिलसिले में यहाँ आना हुआ।', '{list} का काम यहीं करवाया।', '{list} के लिए दुकान पर आना हुआ।', 'काम था {list} का।', 'मुझे {list} का काम करवाना था।']
    }
  };

  var EXTRA = {
    en: {
      fast: ['The work was done quickly.', 'No long waiting, very fast service.', 'Everything was completed on time.'],
      staff: ['The staff are polite and friendly.', 'People here behave very nicely.', 'Very cooperative and respectful staff.'],
      price: ['The charges are reasonable.', 'Prices are fair and affordable.', 'Good value for money.'],
      accurate: ['The work was done accurately.', 'They checked every detail carefully.', 'Very neat and correct work.'],
      helpful: ['They explained the process clearly.', 'They guided me patiently about the documents.', 'I got very helpful advice.'],
      clean: ['The shop is clean and well organised.', 'It is a neat and tidy place.'],
      wait: ['I had to wait quite long.', 'It took more time than I expected.'],
      behaviour: ['Communication with customers could be better.', 'The staff could be a little more attentive.'],
      priceHigh: ['I felt the charges were a bit high.', 'The pricing could be explained more clearly.'],
      mistake: ['There was a mistake in my work that had to be corrected.', 'Details should be double-checked before submitting.'],
      info: ['The process could have been explained more clearly.', 'I had to ask several times to understand the process.'],
      space: ['The waiting space could be improved.', 'Better seating would help.']
    },
    bn: {
      fast: ['কাজ খুব তাড়াতাড়ি হয়ে গেল।', 'বেশিক্ষণ অপেক্ষা করতে হয়নি।', 'সময়মতো সব কাজ শেষ করে দিয়েছেন।'],
      staff: ['ব্যবহার খুবই ভালো আর আন্তরিক।', 'এখানকার সবাই খুব ভদ্র ও সহযোগিতাপূর্ণ।'],
      price: ['খরচও একদম ন্যায্য।', 'দাম বেশ সাশ্রয়ী।'],
      accurate: ['নির্ভুলভাবে কাজ করে দিয়েছেন।', 'প্রতিটি তথ্য ভালো করে যাচাই করে নিয়েছেন।'],
      helpful: ['পুরো প্রক্রিয়াটা ভালোভাবে বুঝিয়ে দিয়েছেন।', 'কী কী কাগজ লাগবে, ধৈর্য ধরে বুঝিয়ে দিয়েছেন।'],
      clean: ['দোকানটা পরিষ্কার ও গোছানো।', 'জায়গাটা বেশ পরিপাটি।'],
      wait: ['অনেকটা সময় অপেক্ষা করতে হয়েছে।', 'কাজ হতে আশার চেয়ে বেশি সময় লেগেছে।'],
      behaviour: ['গ্রাহকদের সাথে কথাবার্তা আরেকটু ভালো হতে পারে।', 'গ্রাহকের দিকে আরেকটু নজর দেওয়া দরকার।'],
      priceHigh: ['আমার মনে হলো খরচটা একটু বেশি।', 'দামটা আরেকটু পরিষ্কার করে জানালে ভালো হতো।'],
      mistake: ['কাজে একটা ভুল ছিল, পরে ঠিক করাতে হয়েছে।', 'জমা দেওয়ার আগে তথ্যগুলো আরেকবার মিলিয়ে নেওয়া দরকার।'],
      info: ['প্রক্রিয়াটা আরও পরিষ্কার করে বুঝিয়ে দিলে ভালো হতো।', 'প্রক্রিয়া বুঝতে কয়েকবার জিজ্ঞেস করতে হয়েছে।'],
      space: ['বসার জায়গা আরেকটু ভালো হলে সুবিধা হতো।', 'অপেক্ষার জায়গাটা বাড়ানো দরকার।']
    },
    hi: {
      fast: ['काम बहुत जल्दी हो गया।', 'ज़्यादा इंतज़ार नहीं करना पड़ा।', 'सारा काम समय पर पूरा हुआ।'],
      staff: ['स्टाफ का व्यवहार बहुत अच्छा है।', 'यहाँ के लोग विनम्र और मददगार हैं।'],
      price: ['चार्ज भी बिल्कुल वाजिब हैं।', 'रेट काफ़ी किफ़ायती हैं।'],
      accurate: ['काम बिना गलती के सही से हुआ।', 'हर जानकारी ध्यान से जाँची गई।'],
      helpful: ['पूरी प्रक्रिया अच्छे से समझाई।', 'किन कागज़ों की ज़रूरत है, धैर्य से बताया।'],
      clean: ['दुकान साफ़-सुथरी और व्यवस्थित है।', 'जगह काफ़ी करीने वाली है।'],
      wait: ['काफ़ी देर इंतज़ार करना पड़ा।', 'काम में उम्मीद से ज़्यादा समय लगा।'],
      behaviour: ['ग्राहकों से बातचीत थोड़ी और बेहतर हो सकती है।', 'ग्राहक पर थोड़ा और ध्यान देना चाहिए।'],
      priceHigh: ['मुझे चार्ज थोड़े ज़्यादा लगे।', 'दाम पहले से साफ़ बताए जाते तो अच्छा होता।'],
      mistake: ['काम में एक गलती थी जिसे बाद में ठीक करवाना पड़ा।', 'जमा करने से पहले जानकारी एक बार और जाँच लेनी चाहिए।'],
      info: ['प्रक्रिया और साफ़ तरीके से समझाई जा सकती थी।', 'प्रक्रिया समझने के लिए कई बार पूछना पड़ा।'],
      space: ['बैठने की जगह और अच्छी हो सकती है।', 'इंतज़ार की जगह बढ़ानी चाहिए।']
    }
  };

  var EMOJI = ['', '😞', '😕', '🙂', '😄', '🤩'];

  var state = { rating: 0, services: [], tags: [], rLang: App.lang(), edited: false };

  var $ = function (id) { return document.getElementById(id); };
  var starsEl = $('stars'), label = $('ratingLabel'), builder = $('builder'), textEl = $('reviewText');
  var svcChips = $('svcChips'), tagChips = $('tagChips'), seg = $('langSeg'), waBtn = $('waFeedback');

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function shuffle(a) {
    var x = a.slice();
    for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = x[i]; x[i] = x[j]; x[j] = t; }
    return x;
  }
  function joinList(items, and) {
    if (items.length < 2) return items.join('');
    return items.slice(0, -1).join(', ') + and + items[items.length - 1];
  }
  function polarity(r) { return r >= 4 ? 'good' : 'bad'; }

  /* ---------- review bank (language-wise, zarurat par load hota hai) ---------- */
  var banks = {};
  function parseBank(raw) {
    var r = '', tag = '', out = [];
    raw.split('\n').forEach(function (line) {
      line = line.trim();
      if (!line) return;
      if (line.charAt(0) === '#') {
        var h = line.slice(1).split(/\s+/);
        r = h[0];
        tag = h[1] || 'general';
        return;
      }
      out.push({ id: out.length, r: r, tag: tag, t: line });
    });
    return out;
  }
  function loadBank(l) {
    if (!banks[l]) {
      banks[l] = new Promise(function (resolve, reject) {
        var el = document.createElement('script');
        el.src = 'assets/js/reviews/' + l + '.js';
        el.onload = function () {
          var raw = window.REVIEW_BANK && window.REVIEW_BANK[l];
          if (raw) resolve(parseBank(raw)); else { delete banks[l]; reject(new Error('empty bank')); }
        };
        el.onerror = function () { delete banks[l]; el.remove(); reject(new Error('load failed')); };
        document.head.appendChild(el);
      });
    }
    return banks[l];
  }

  /* Is phone par jab tak sab options use na ho jayen, koi review dobara nahi aata. */
  var lastId = {};
  function pickBase(bank, l) {
    var r = String(state.rating >= 3 ? Math.min(state.rating, 5) : 2);
    var pool = bank.filter(function (x) { return x.r === r; });
    var general = pool.filter(function (x) { return x.tag === 'general'; });
    var cand = state.tags.length
      ? pool.filter(function (x) { return state.tags.indexOf(x.tag) !== -1; })
      : (state.rating >= 4 ? pool : general);
    if (!cand.length) cand = general;

    var key = 'nfc-used-' + l + '-' + r;
    var used = [];
    try { used = JSON.parse(App.store.get(key) || '[]'); } catch (e) {}
    if (!Array.isArray(used)) used = [];
    var usedSet = {};
    used.forEach(function (id) { usedSet[id] = true; });
    var unused = function (x) { return !usedSet[x.id]; };
    var fresh = cand.filter(unused);
    /* Chune hue topic ke sab review aa chuke: general wale lo, topic ki line compose() jod deta hai. */
    if (!fresh.length && state.tags.length) fresh = general.filter(unused);
    if (!fresh.length) {
      var done = {};
      (state.tags.length ? cand.concat(general) : cand).forEach(function (x) { done[x.id] = true; });
      used = used.filter(function (id) { return !done[id]; });
      fresh = cand.length > 1 ? cand.filter(function (x) { return x.id !== lastId[key]; }) : cand;
    }
    var choice = pick(fresh);
    used.push(choice.id);
    lastId[key] = choice.id;
    App.store.set(key, JSON.stringify(used));
    return choice;
  }

  function capitalise(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  function compose(bank, l) {
    var pol = polarity(state.rating);
    var base = pickBase(bank, l);
    var parts = [base.t.split('{name}').join(App.L(C.name, l === 'bn' ? 'bn' : 'en'))];
    shuffle(state.tags.filter(function (t) { return t !== base.tag; })).slice(0, 2)
      .forEach(function (t) { parts.push(pick(EXTRA[l][t])); });
    var names = state.services.slice(0, 3).map(function (id) {
      var sv = C.reviewServices.filter(function (x) { return x.id === id; })[0];
      return l === 'en' ? sv.enText || sv.en : sv[l];
    });
    if (names.length) {
      var line = capitalise(pick(SERVICE[l][pol]).replace('{list}', joinList(names, AND[l])));
      if (Math.random() < 0.5) parts.unshift(line); else parts.splice(1, 0, line);
    }
    return capitalise(parts.join(' '));
  }

  /* ---------- typing effect ---------- */
  var typing = null;
  function autosize() {
    textEl.style.height = 'auto';
    textEl.style.height = textEl.scrollHeight + 2 + 'px';
  }
  function finishTyping() {
    if (!typing) return;
    cancelAnimationFrame(typing.raf);
    textEl.value = typing.full;
    typing = null;
    autosize();
  }
  function typeOut(full) {
    if (typing) cancelAnimationFrame(typing.raf);
    if (App.reducedMotion) { typing = null; textEl.value = full; autosize(); return; }
    var chars = Array.from(full);
    var start = null;
    var duration = Math.min(1100, chars.length * 9);
    typing = { full: full, raf: 0 };
    textEl.value = full;
    autosize();
    textEl.value = '';
    function step(ts) {
      if (!typing) return;
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      textEl.value = chars.slice(0, Math.ceil(chars.length * p)).join('');
      if (p < 1) typing.raf = requestAnimationFrame(step); else typing = null;
    }
    typing.raf = requestAnimationFrame(step);
  }

  var genToken = 0;
  function generate(force) {
    if (!state.rating || (state.edited && !force)) return;
    var l = state.rLang;
    var token = ++genToken;
    loadBank(l).then(function (bank) {
      if (token !== genToken || (state.edited && !force)) return;
      state.edited = false;
      typeOut(compose(bank, l));
      updateWa();
    }, function () {
      if (token === genToken) App.toast(App.t('rv.loadFail'), 'circle-alert');
    });
  }

  function updateWa() {
    var low = state.rating > 0 && state.rating <= 3;
    waBtn.hidden = !low;
    if (low) {
      var text = typing ? typing.full : textEl.value;
      waBtn.href = App.waLink(App.t('rv.wa', { n: state.rating, text: text }));
    }
  }

  /* ---------- rendering ---------- */
  function renderChips() {
    svcChips.innerHTML = C.reviewServices.map(function (s) {
      return chipHtml('svc', s.id, App.L(s), state.services.indexOf(s.id) !== -1);
    }).join('');
    var pol = polarity(state.rating || 5);
    $('tagTitle').textContent = App.t(pol === 'good' ? 'rv.liked' : 'rv.improve');
    tagChips.innerHTML = TAGS[pol].map(function (s) {
      return chipHtml('tag', s.id, App.L(s), state.tags.indexOf(s.id) !== -1);
    }).join('');
  }
  function chipHtml(kind, id, text, on) {
    return '<button type="button" class="chip" data-kind="' + kind + '" data-id="' + id + '" aria-pressed="' + on + '">' +
      window.icon('check') + '<span>' + App.esc(text) + '</span></button>';
  }

  function renderStars() {
    starsEl.innerHTML = [1, 2, 3, 4, 5].map(function (n) {
      return '<button type="button" class="star-btn' + (n <= state.rating ? ' on' : '') + '" role="radio" data-n="' + n +
        '" aria-checked="' + (n === state.rating) + '" aria-label="' + n + ' ★" tabindex="' +
        ((state.rating ? n === state.rating : n === 1) ? 0 : -1) + '" style="--i:' + (n - 1) + '">' + window.icon('star') + '</button>';
    }).join('');
    starsEl.classList.toggle('invite', !state.rating);
    renderLabel();
  }
  function renderLabel() {
    if (!state.rating) {
      label.className = 'rating-label hint';
      label.textContent = App.t('rv.pickFirst');
      return;
    }
    label.className = 'rating-label';
    label.innerHTML = '<span class="face-emo">' + EMOJI[state.rating] + '</span><span>' + App.esc(App.t('rv.r' + state.rating)) + '</span>';
  }

  function renderSeg() {
    var order = ['en', 'bn', 'hi'];
    seg.querySelector('.seg-ind').style.transform = 'translateX(' + order.indexOf(state.rLang) * 100 + '%)';
    seg.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-checked', String(b.getAttribute('data-rl') === state.rLang));
    });
  }

  function setRating(n, fromEl) {
    var prevPol = state.rating ? polarity(state.rating) : null;
    var changed = n !== state.rating;
    state.rating = n;
    if (prevPol && prevPol !== polarity(n)) state.tags = [];
    renderStars();
    renderChips();
    builder.hidden = false;
    if (changed) { state.edited = false; generate(true); }
    updateWa();
    if (fromEl && changed) burst(starsEl.querySelector('[data-n="' + n + '"]'), n);
    if (n === 5 && changed) confetti();
  }

  /* ---------- effects ---------- */
  var COLORS = ['#ffc23c', '#7c5cff', '#22d3ee', '#ff6fb5', '#2ee59d'];
  function burst(el, n) {
    if (App.reducedMotion || !el || !el.animate) return;
    var rect = el.getBoundingClientRect();
    var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    for (var i = 0; i < 6 + n * 3; i++) {
      var s = document.createElement('span');
      s.className = 'spark';
      s.style.background = n <= 2 ? '#94a3b8' : COLORS[i % COLORS.length];
      s.style.left = cx + 'px';
      s.style.top = cy + 'px';
      document.body.appendChild(s);
      var ang = Math.random() * Math.PI * 2, dist = 40 + Math.random() * 60;
      var anim = s.animate(
        [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(ang) * dist + 'px,' + Math.sin(ang) * dist + 'px) scale(0) rotate(200deg)', opacity: 0 }],
        { duration: 500 + Math.random() * 350, easing: 'cubic-bezier(.2,.8,.3,1)' }
      );
      anim.onfinish = s.remove.bind(s);
    }
  }
  function confetti() {
    if (App.reducedMotion) return;
    var cv = document.createElement('canvas');
    cv.className = 'confetti';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var W = (cv.width = window.innerWidth), H = (cv.height = window.innerHeight);
    var g = cv.getContext('2d');
    var parts = [];
    for (var i = 0; i < 140; i++) {
      var left = i % 2;
      parts.push({
        x: left ? -10 : W + 10, y: H * 0.62,
        vx: (left ? 1 : -1) * (3 + Math.random() * 7), vy: -(7 + Math.random() * 10),
        w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
        a: Math.random() * 6.3, va: (Math.random() - 0.5) * 0.35,
        c: COLORS[i % COLORS.length]
      });
    }
    var t0 = performance.now(), last = t0;
    (function frame(now) {
      var dt = Math.min(2.5, (now - last) / 16.7);
      last = now;
      var age = (now - t0) / 2600;
      g.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        p.vy += 0.28 * dt; p.vx *= Math.pow(0.985, dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.a);
        g.globalAlpha = Math.max(0, 1 - Math.pow(age, 3));
        g.fillStyle = p.c;
        g.fillRect(-p.w / 2, -p.h / 4, p.w, p.h / 2);
        g.restore();
      });
      if (age < 1) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  }

  /* ---------- events ---------- */
  starsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.star-btn');
    if (b) setRating(+b.getAttribute('data-n'), b);
  });
  starsEl.addEventListener('keydown', function (e) {
    var dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    var n = Math.min(5, Math.max(1, (state.rating || (dir > 0 ? 0 : 2)) + dir));
    setRating(n, true);
    starsEl.querySelector('[data-n="' + n + '"]').focus();
  });

  builder.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip[data-kind]');
    if (!chip) return;
    var list = chip.getAttribute('data-kind') === 'svc' ? state.services : state.tags;
    var id = chip.getAttribute('data-id');
    var i = list.indexOf(id);
    if (i === -1) list.push(id); else list.splice(i, 1);
    chip.setAttribute('aria-pressed', String(i === -1));
    generate(false);
  });

  seg.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-rl]');
    if (!b) return;
    state.rLang = b.getAttribute('data-rl');
    loadBank(state.rLang).catch(function () {});
    renderSeg();
    generate(true);
  });

  $('another').addEventListener('click', function () {
    var btn = this;
    btn.classList.remove('spin');
    void btn.offsetWidth;
    btn.classList.add('spin');
    generate(true);
  });

  textEl.addEventListener('focus', finishTyping);
  textEl.addEventListener('input', function () {
    state.edited = true;
    autosize();
    updateWa();
  });

  $('post').addEventListener('click', function () {
    if (!state.rating) { App.toast(App.t('rv.pickFirst'), 'star'); return; }
    finishTyping();
    var text = textEl.value.trim();
    if (!text) { generate(true); return; }
    var link = App.reviewLink();
    App.copy(text).then(function (ok) {
      var s = App.sheet(
        '<div class="center">' +
        '<svg class="check-anim" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="35"/><path d="M23 39l10 10 20-21"/></svg>' +
        '<h2 class="sheet-title center">' + App.esc(App.t(ok ? 'rv.copiedTitle' : 'rv.copyFailTitle')) + '</h2>' +
        (ok ? '' : '<p class="muted">' + App.esc(App.t('rv.copyFail')) + '</p>') +
        '</div>' +
        (ok ? '' : '<div class="copy-preview">' + App.esc(text) + '</div>') +
        '<ol class="steps">' +
        '<li style="--i:0">' + App.esc(App.t('rv.step1', { n: App.num(state.rating) })) + '</li>' +
        '<li style="--i:1">' + App.esc(App.t('rv.step2')) + '</li>' +
        '<li style="--i:2">' + App.esc(App.t('rv.step3')) + '</li>' +
        '</ol>' +
        '<a class="btn btn-primary btn-shine btn-block btn-google" href="' + App.esc(link) + '" target="_blank" rel="noopener">' +
        '<span class="g-badge">' + window.icon('google') + '</span><span>' + App.esc(App.t('rv.open')) + '</span></a>'
      );
      s.el.querySelector('a.btn-google').addEventListener('click', function () { setTimeout(s.close, 600); });
    });
  });

  var uiLang = App.lang();
  App.onLang(function (l) {
    if (l === uiLang) return; /* theme button bhi yahi callback chalata hai */
    uiLang = l;
    var before = state.rLang;
    if (state.rLang !== 'hi') state.rLang = l;
    renderSeg();
    renderStars();
    if (state.rating) {
      renderChips();
      if (state.rLang !== before) generate(false);
      updateWa();
    }
  });

  renderSeg();
  renderStars();
  loadBank(state.rLang).catch(function () {});
  var q = +new URLSearchParams(location.search).get('r');
  if (q >= 1 && q <= 5) setTimeout(function () { setRating(q, true); }, 350);
})();
