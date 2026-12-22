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

  var T = {
    en: {
      and: ' and ',
      open: {
        r5: ['Excellent experience at {name}!', 'Very happy with the service at {name}.', 'Really good work by {name}.', 'I had a great experience here.', '{name} is a very helpful place in our area.', 'Superb service!'],
        r4: ['Good experience at {name}.', 'Nice service overall.', 'I am happy with the service here.', '{name} did a good job.'],
        r3: ['The service at {name} was okay.', 'An average experience overall.', 'Decent service, with some room to improve.'],
        r2: ['I was not satisfied with my visit to {name}.', 'Unfortunately, my visit did not go well.', 'The service did not meet my expectations.']
      },
      service: {
        good: ['Got my {list} work done here without any hassle.', 'I came for {list} work and everything was done properly.', 'They handled my {list} work very smoothly.', 'Needed help with my {list} work and they took good care of it.'],
        bad: ['I visited for {list} work.', 'I had come for my {list} work.']
      },
      plain: ['Everything was done properly.', 'The whole process was smooth and simple.', 'A reliable place for online work.'],
      tag: {
        fast: ['The work was done quickly.', 'No long waiting, very fast service.', 'Everything was completed on time.'],
        staff: ['The staff are polite and friendly.', 'People here behave very nicely.', 'Very cooperative and respectful staff.'],
        price: ['The charges are reasonable.', 'Prices are fair and affordable.', 'Good value for money.'],
        accurate: ['The work was done accurately.', 'They checked every detail carefully.', 'Very neat and correct work.'],
        helpful: ['They explained the whole process clearly.', 'They guided me patiently about the documents.', 'I got very helpful advice.'],
        clean: ['The shop is clean and well organised.', 'It is a neat and tidy place.'],
        wait: ['I had to wait quite long.', 'It took more time than I expected.'],
        behaviour: ['Communication with customers could be better.', 'The staff could be a little more attentive.'],
        priceHigh: ['I felt the charges were a bit high.', 'The pricing could be explained more clearly.'],
        mistake: ['There was a mistake in my work that had to be corrected.', 'Details should be double-checked before submitting.'],
        info: ['The process could have been explained more clearly.', 'I had to ask several times to understand the process.'],
        space: ['The waiting space could be improved.', 'Better seating would help.']
      },
      close: {
        r5: ['Highly recommended!', 'I will definitely come again.', 'Thank you!', 'Recommended to everyone nearby.', 'Keep it up!'],
        r4: ['Would visit again.', 'Recommended.', 'Keep up the good work.', 'Overall a good place.'],
        r3: ['Hope it gets better next time.', 'With a few improvements it can be great.'],
        r2: ['Please look into this.', 'I hope this gets improved soon.']
      }
    },
    bn: {
      and: ' ও ',
      open: {
        r5: ['{name}-এ খুব ভালো অভিজ্ঞতা হলো!', '{name}-এর পরিষেবায় আমি খুব খুশি।', 'এখানে এসে সত্যিই ভালো লাগল।', 'দারুণ সার্ভিস!', 'আমাদের এলাকায় খুবই কাজের একটা জায়গা।'],
        r4: ['{name}-এ ভালো অভিজ্ঞতা হলো।', 'সার্ভিস বেশ ভালো।', 'এখানকার কাজে আমি সন্তুষ্ট।'],
        r3: ['{name}-এর পরিষেবা মোটামুটি লাগল।', 'সব মিলিয়ে অভিজ্ঞতা মাঝারি।'],
        r2: ['{name}-এ আমার অভিজ্ঞতা ভালো ছিল না।', 'দুঃখের সাথে বলছি, পরিষেবা আশানুরূপ হয়নি।']
      },
      service: {
        good: ['{list}-এর কাজ এখানে করালাম, কোনো ঝামেলা হয়নি।', '{list}-এর কাজ খুব সুন্দরভাবে করে দিয়েছেন।', '{list}-এর কাজে এসেছিলাম, সব ঠিকমতো হয়ে গেছে।'],
        bad: ['{list}-এর কাজে গিয়েছিলাম।', '{list}-এর কাজ করাতে এসেছিলাম।']
      },
      plain: ['সব কাজ ঠিকঠাক হয়েছে।', 'পুরো ব্যাপারটা খুব সহজে হয়ে গেল।', 'অনলাইন কাজের জন্য ভরসার জায়গা।'],
      tag: {
        fast: ['কাজ খুব তাড়াতাড়ি হয়ে গেল।', 'বেশিক্ষণ অপেক্ষা করতে হয়নি।', 'সময়মতো সব কাজ শেষ করে দিয়েছেন।'],
        staff: ['ব্যবহার খুবই ভালো আর আন্তরিক।', 'এখানকার সবাই খুব ভদ্র ও সহযোগিতাপূর্ণ।'],
        price: ['খরচও একদম ন্যায্য।', 'দাম বেশ সাশ্রয়ী।'],
        accurate: ['নির্ভুলভাবে কাজ করে দিয়েছেন।', 'প্রতিটি তথ্য ভালো করে যাচাই করে নিয়েছেন।'],
        helpful: ['পুরো প্রক্রিয়াটা ভালোভাবে বুঝিয়ে দিয়েছেন।', 'কী কী কাগজ লাগবে, ধৈর্য ধরে বুঝিয়ে দিয়েছেন।'],
        clean: ['দোকানটা পরিষ্কার ও গোছানো।'],
        wait: ['অনেকটা সময় অপেক্ষা করতে হয়েছে।', 'কাজ হতে আশার চেয়ে বেশি সময় লেগেছে।'],
        behaviour: ['গ্রাহকদের সাথে কথাবার্তা আরেকটু ভালো হতে পারে।'],
        priceHigh: ['আমার মনে হলো খরচটা একটু বেশি।'],
        mistake: ['কাজে একটা ভুল ছিল, পরে ঠিক করাতে হয়েছে।', 'জমা দেওয়ার আগে তথ্যগুলো আরেকবার মিলিয়ে নেওয়া দরকার।'],
        info: ['প্রক্রিয়াটা আরও পরিষ্কার করে বুঝিয়ে দিলে ভালো হতো।'],
        space: ['বসার জায়গা আরেকটু ভালো হলে সুবিধা হতো।']
      },
      close: {
        r5: ['সবাইকে এখানে আসতে বলব।', 'অবশ্যই আবার আসব।', 'অনেক ধন্যবাদ!', 'নিশ্চিন্তে রেকমেন্ড করছি।'],
        r4: ['আবার আসব।', 'সব মিলিয়ে ভালো জায়গা।', 'এভাবেই ভালো কাজ করে যান।'],
        r3: ['আশা করি পরের বার আরও ভালো হবে।', 'একটু উন্নতি করলেই দারুণ হবে।'],
        r2: ['বিষয়টা একটু দেখবেন।', 'আশা করি দ্রুত উন্নতি হবে।']
      }
    },
    hi: {
      and: ' और ',
      open: {
        r5: ['{name} में बहुत अच्छा अनुभव रहा!', '{name} की सर्विस से मैं बहुत खुश हूँ।', 'यहाँ आकर सच में अच्छा लगा।', 'शानदार सर्विस!', 'हमारे इलाके की बहुत काम की जगह है।'],
        r4: ['{name} में अच्छा अनुभव रहा।', 'सर्विस अच्छी है।', 'यहाँ के काम से संतुष्ट हूँ।'],
        r3: ['{name} की सर्विस ठीक-ठाक रही।', 'कुल मिलाकर अनुभव औसत रहा।'],
        r2: ['{name} में मेरा अनुभव अच्छा नहीं रहा।', 'सर्विस उम्मीद के मुताबिक नहीं थी।']
      },
      service: {
        good: ['{list} का काम यहाँ बिना किसी परेशानी के हो गया।', 'मैंने यहाँ {list} का काम करवाया, सब ठीक से हो गया।', '{list} का काम बहुत अच्छे से कर दिया।'],
        bad: ['{list} के काम के लिए आना हुआ था।', 'मैंने यहाँ {list} का काम करवाया।']
      },
      plain: ['सब काम ठीक से हो गया।', 'पूरा काम आसानी से हो गया।', 'ऑनलाइन काम के लिए भरोसेमंद जगह।'],
      tag: {
        fast: ['काम बहुत जल्दी हो गया।', 'ज़्यादा इंतज़ार नहीं करना पड़ा।', 'सारा काम समय पर पूरा हुआ।'],
        staff: ['स्टाफ का व्यवहार बहुत अच्छा है।', 'यहाँ के लोग विनम्र और मददगार हैं।'],
        price: ['चार्ज भी बिल्कुल वाजिब हैं।', 'रेट काफ़ी किफ़ायती हैं।'],
        accurate: ['काम बिना गलती के सही से हुआ।', 'हर जानकारी ध्यान से जाँची गई।'],
        helpful: ['पूरी प्रक्रिया अच्छे से समझाई।', 'किन कागज़ों की ज़रूरत है, धैर्य से बताया।'],
        clean: ['दुकान साफ़-सुथरी और व्यवस्थित है।'],
        wait: ['काफ़ी देर इंतज़ार करना पड़ा।', 'काम में उम्मीद से ज़्यादा समय लगा।'],
        behaviour: ['ग्राहकों से बातचीत थोड़ी और बेहतर हो सकती है।'],
        priceHigh: ['मुझे चार्ज थोड़े ज़्यादा लगे।'],
        mistake: ['काम में एक गलती थी जिसे बाद में ठीक करवाना पड़ा।', 'जमा करने से पहले जानकारी एक बार और जाँच लेनी चाहिए।'],
        info: ['प्रक्रिया और साफ़ तरीके से समझाई जा सकती थी।'],
        space: ['बैठने की जगह और अच्छी हो सकती है।']
      },
      close: {
        r5: ['सभी के लिए रिकमेंडेड!', 'अगली बार भी यहीं से काम करवाना है।', 'बहुत-बहुत धन्यवाद!', 'ऐसे ही अच्छा काम करते रहिए।'],
        r4: ['कुल मिलाकर अच्छी जगह है।', 'ऐसे ही अच्छा काम करते रहिए।', 'रिकमेंडेड।'],
        r3: ['उम्मीद है अगली बार और बेहतर होगा।', 'थोड़े सुधार से बहुत अच्छा हो जाएगा।'],
        r2: ['कृपया इस पर ध्यान दें।', 'उम्मीद है जल्द सुधार होगा।']
      }
    }
  };

  var EMOJI = ['', '😞', '😕', '🙂', '😄', '🤩'];

  var state = { rating: 0, services: [], tags: [], rLang: App.lang(), edited: false };
  var recent = [];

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
  function bucket(r) { return r >= 5 ? 'r5' : r === 4 ? 'r4' : r === 3 ? 'r3' : 'r2'; }
  function polarity(r) { return r >= 4 ? 'good' : 'bad'; }

  function compose() {
    var L = state.rLang, t = T[L], b = bucket(state.rating), pol = polarity(state.rating);
    var parts = [pick(t.open[b]).replace('{name}', App.L(C.name, L === 'bn' ? 'bn' : 'en'))];
    var names = state.services.slice(0, 3).map(function (id) {
      var s = C.reviewServices.filter(function (x) { return x.id === id; })[0];
      return L === 'en' ? s.enText || s.en : s[L];
    });
    if (names.length) parts.push(pick(t.service[pol]).replace('{list}', joinList(names, t.and)));
    var chosen = shuffle(state.tags).slice(0, 3);
    chosen.forEach(function (id) { parts.push(pick(t.tag[id])); });
    if (pol === 'good' && !names.length && !chosen.length) parts.push(pick(t.plain));
    parts.push(pick(t.close[b]));
    var out = parts.join(' ');
    return out.charAt(0).toUpperCase() + out.slice(1);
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

  function generate(force) {
    if (!state.rating || (state.edited && !force)) return;
    var out, tries = 0;
    do { out = compose(); tries++; } while (recent.indexOf(out) !== -1 && tries < 15);
    recent.push(out);
    if (recent.length > 8) recent.shift();
    state.edited = false;
    typeOut(out);
    updateWa();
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
    var link = App.reviewLink();
    var copying = text ? App.copy(text) : Promise.resolve(true);
    copying.then(function (ok) {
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

  App.onLang(function (l) {
    if (state.rLang !== 'hi') state.rLang = l;
    renderSeg();
    renderStars();
    if (state.rating) { renderChips(); generate(false); updateWa(); }
  });

  renderSeg();
  renderStars();
  var q = +new URLSearchParams(location.search).get('r');
  if (q >= 1 && q <= 5) setTimeout(function () { setRating(q, true); }, 350);
})();
