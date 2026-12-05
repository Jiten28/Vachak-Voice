/* ---------- voice commands (Bolkar chalaiye) ----------
   Two ways to talk to Vachak:
   1. Tap mode: press the mic (or M), speak one command.
   2. Hands-free: turn it on in Settings. The mic stays on and wakes only on "Vachak",
      e.g. "वाचक, धीरे पढ़ो" / "Vachak, read slowly" / "Vachak" ... "रुको".
   Commands work in Hindi, English or a mix. Replies follow the App language setting.
   Recognition: the browser's built-in SpeechRecognition (no API key). Understanding: plain
   rule-based matching below, so there is no AI model, no token cost and no usage limit. */
var VX = (function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  /* Offline voice: newer Chrome/Edge can recognise on the device once a language pack is installed.
     LOCAL.st: 'available' | 'downloadable' | 'downloading' | 'unavailable' | 'none' (not supported) | '?' (unknown) */
  var SRX = window.SpeechRecognition || SR, LOCAL = { st: '?' };
  function checkLocal() {
    if (!SRX || typeof SRX.available !== 'function') { LOCAL.st = 'none'; return; }
    try { Promise.resolve(SRX.available({ langs: ['hi-IN'], processLocally: true })).then(function (x) { LOCAL.st = String(x); }, function () { LOCAL.st = 'none'; }); } catch (e) { LOCAL.st = 'none'; }
  }
  function isOffline() { return navigator.onLine === false; }
  function useLocal() { return isOffline() && LOCAL.st === 'available'; }
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var userStop = false;
  var BRAVE = !!(navigator.brave && navigator.brave.isBrave);
  function braveMsg() { show(L('Brave में बोलकर चलाना काम नहीं करता', 'Voice commands do not work in Brave'), L('Brave, Google की आवाज़-पहचान सेवा बंद रखता है। Chrome या Edge में खोलिए। पढ़ना और बटन यहाँ भी चलते हैं।', 'Brave turns off the speech service browsers use. Open this in Chrome or Edge. Reading and buttons still work here.'), CHIPS()); }
  var vx = { box: $('#vx'), state: $('#vxState'), heard: $('#vxHeard'), chips: $('#vxChips'), close: $('#vxClose'), mic: $('#micBtn') };
  var mic2 = $('#micHome'), mics = [vx.mic, mic2].filter(Boolean);
  (function () { var hm = $('#home'); if (!hm || !mic2) return; var sync = function () { mic2.hidden = hm.hidden; }; sync(); new MutationObserver(sync).observe(hm, { attributes: true, attributeFilter: ['hidden'] }); })();
  function EN() { return S.appLang === 'en'; }
  function L(hi, en) { return EN() ? en : hi; }

  /* ================= understanding ================= */
  function norm(s) {
    s = String(s || '').toLowerCase();
    s = s.replace(/[०-९]/g, function (d) { return String('०१२३४५६७८९'.indexOf(d)); });
    s = s.replace(/ँ/g, 'ं').replace(/़/g, '').replace(/ः/g, '');
    s = s.replace(/(\d+)/g, ' $1 ');
    s = s.replace(/[.,!?।॥"'’‘“”:;()\-–—]/g, ' ').replace(/\s+/g, ' ').trim();
    return s;
  }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 9;
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }

  /* numbers: digits, Hindi words, English words (in Latin or Devanagari), romanised Hindi, ordinals */
  var NUM = {}, ONES = {}, TENS = {};
  function addList(str, start) { str.split(' ').forEach(function (w, i) { w.split('|').forEach(function (x) { var k = norm(x); if (NUM[k] === undefined) NUM[k] = start + i; }); }); }
  addList('एक दो तीन चार पांच|पाँच|पाच छह|छः|छे|छ सात आठ नौ|नो दस ग्यारह बारह तेरह चौदह पंद्रह|पन्द्रह सोलह सत्रह|सतरह अठारह|अट्ठारह उन्नीस बीस ' +
    'इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस|अठाईस उनतीस|उन्तीस तीस इकतीस|इकत्तीस बत्तीस तैंतीस|तेतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस|उन्तालीस चालीस ' +
    'इकतालीस बयालीस|ब्यालीस तैंतालीस|तेंतालीस चवालीस|चौवालीस पैंतालीस छियालीस सैंतालीस|सेंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरेपन|तिरपन चौवन|चव्वन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ ' +
    'इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ|सरसठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी|उनासी अस्सी', 1);
  addList('ek do teen|tin char|chaar panch|paanch chhe|che|chah saat|sat aath|ath nau das gyarah|gyaarah barah|baarah terah chaudah|chodah pandrah|pandhrah solah satrah atharah|athaarah unnis|unees bees|bis ' +
    'ikkis bais|baais teis|teyis chaubis|chaubees pachchis|pachis chhabbis|chabbis sattais|sattaees atthais|athais untis tees|tis iktis|ikattis battis taintis|tetis chauntis paintis chhattis|chattis saintis|sentis adtis|artis untalis chalis|chaalis ' +
    'iktalis bayalis|byalis taintalis|tentalis chavalis|chauvalis paintalis chhiyalis|chiyalis saintalis|sentalis|saintaalis adtalis|artalis unchas pachas|pachaas ikyavan|ikyawan bavan|baawan tirpan|tirepan chauvan|chauwan pachpan chhappan|chappan sattavan|sattawan atthavan|athawan unsath saath ' +
    'iksath basath tirsath chausath painsath chhiyasath sadsath|sarsath adsath|arsath unhattar sattar ikhattar bahattar tihattar chauhattar pachhattar|pachattar chhihattar sathattar athattar unasi|unyasi assi|assee', 1);
  'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').forEach(function (w, i) { NUM[w] = i + 1; if (i < 9) ONES[w] = i + 1; });
  'वन टू थ्री फोर|फ़ोर फाइव|फ़ाइव सिक्स सेवन|सेवेन एट|ऐट नाइन टेन इलेवन ट्वेल्व|ट्वेल्भ थर्टीन फोर्टीन|फ़ोर्टीन फिफ्टीन|फ़िफ़्टीन सिक्सटीन सेवनटीन|सेवेंटीन एटीन|ऐटीन नाइनटीन'.split(' ').forEach(function (w, i) {
    w.split('|').forEach(function (x) { var k = norm(x); if (NUM[k] === undefined) NUM[k] = i + 1; if (i < 9) ONES[k] = i + 1; });
  });
  var T10 = { twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
     'ट्वेंटी': 20, 'ट्वेन्टी': 20, 'थर्टी': 30, 'फोर्टी': 40, 'फ़ोर्टी': 40, 'फिफ्टी': 50, 'फ़िफ़्टी': 50, 'सिक्सटी': 60, 'सिक्स्टी': 60, 'सेवंटी': 70, 'सेवेंटी': 70, 'सेवनटी': 70, 'एटी': 80, 'ऐटी': 80, 'नाइंटी': 90, 'नाइन्टी': 90 };
  Object.keys(T10).forEach(function (k) { var n = norm(k); TENS[n] = T10[k]; if (NUM[n] === undefined) NUM[n] = T10[k]; });
  var ORD = { 'पहला': 1, 'पहले': 1, 'पहली': 1, 'प्रथम': 1, 'दूसरा': 2, 'दूसरे': 2, 'दूसरी': 2, 'द्वितीय': 2, 'तीसरा': 3, 'तीसरे': 3, 'तीसरी': 3, 'तृतीय': 3, 'चौथा': 4, 'चौथे': 4, 'चौथी': 4,
     first: 1, second: 2, third: 3, fourth: 4, fifth: 5, pehla: 1, pahla: 1, doosra: 2, dusra: 2, teesra: 3, tisra: 3, chautha: 4 };
  Object.keys(ORD).forEach(function (k) { NUM[norm(k)] = ORD[k]; });

  function numOf(t) {
    if (/^\d+$/.test(t)) return +t;
    if (NUM[t] !== undefined) return NUM[t];
    var s = t.replace(/(वां|वें|वीं|वी|वा|वे)$/, '');        /* सैंतालीसवां -> सैंतालीस */
    if (s !== t && NUM[s] !== undefined) return NUM[s];
    var e = t.replace(/(th|st|nd|rd)$/, '');
    if (e !== t && NUM[e] !== undefined) return NUM[e];
    return null;
  }
  function numbers(tokens) {
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      var n = numOf(tokens[i]);
      if (n === null) { out.push(null); continue; }
      if (TENS[tokens[i]] && i + 1 < tokens.length && ONES[tokens[i + 1]]) { out.push(n + ONES[tokens[i + 1]]); out.push(null); i++; continue; }   /* forty seven / फोर्टी सेवन */
      out.push(n);
    }
    return out;
  }

  /* keywords. English words are also listed in Devanagari, because the Hindi recogniser
     writes English speech that way ("stop" -> "स्टॉप", "read slowly" -> "रीड स्लोली"). */
  var W = {
    gita: ['गीता', 'गीत', 'गिता', 'गीताजी', 'भगवद', 'भगवत', 'gita', 'geeta', 'geetha', 'githa', 'bhagavad', 'bhagwat', 'bhagavat', 'bhagwad'],
    chalisa: ['हनुमान', 'चालीसा', 'चालिसा', 'hanuman', 'chalisa', 'chaalisa'],
    aarti: ['आरती', 'आरति', 'aarti', 'arti', 'aarati', 'arati', 'aarathi'],
    mantra: ['मंत्र', 'मन्त्र', 'स्तुति', 'mantra', 'mantras', 'stuti', 'मंत्रा'],
    story: ['स्टोरीज', 'स्टोरीज़', 'टेल मी', 'कहानी', 'कहानियां', 'कथा', 'किस्सा', 'स्टोरी', 'kahani', 'kahaani', 'story', 'stories', 'katha'],
    ch: ['अध्याय', 'अध्यय', 'अधयाय', 'अध्याए', 'चैप्टर', 'चेप्टर', 'adhyay', 'adhyaya', 'adhyaay', 'adhyae', 'adhya', 'chapter'],
    sl: ['श्लोक', 'शलोक', 'स्लोक', 'श्लोका', 'सलोक', 'वर्स', 'shlok', 'shloka', 'sloka', 'slok', 'shlokh', 'shlokas', 'slokas', 'verse', 'verses'],
    resume: ['व्हेयर डिड आई स्टॉप', 'व्हेयर डिड', 'व्हेयर वॉज आई', 'कंटिन्यू रीडिंग', 'रिज्यूम रीडिंग', 'कहां रुका', 'कहां रुके', 'कहा रुका', 'पिछली बार', 'जहां छोड़ा', 'जहां रुका', 'कहां छोड़ा', 'लास्ट टाइम', 'kahan ruka', 'kaha ruka', 'last time', 'continue reading', 'where i stopped', 'where did i stop', 'where was i', 'resume reading', 'pick up where'],
    bookmark: ['बुकमार्क दिस', 'मार्क दिस', 'याद रख', 'याद कर', 'बुकमार्क', 'निशान लगा', 'सेव कर', 'सेव दिस', 'yaad rakh', 'yad rakh', 'bookmark', 'save this', 'save it', 'mark this', 'remember this', 'रिमेंबर'],
    help: ['व्हाट कैन आई से', 'कमांड्स', 'मदद', 'सहायता', 'क्या बोलूं', 'क्या बोल सकते', 'हेल्प', 'help', 'madad', 'what can i say', 'commands'],
    sleep: ['सुनना बंद', 'माइक बंद', 'stop listening', 'mic off', 'माइक ऑफ', 'स्टॉप लिसनिंग'],
    slow: ['धीरे', 'धीमे', 'धीमा', 'आहिस्ता', 'स्लो', 'स्लोली', 'स्लोअर', 'slow', 'slower', 'slowly', 'dheere', 'dhire', 'dheeme'],
    fast: ['तेज', 'तेजी', 'जल्दी', 'फास्ट', 'फास्टर', 'क्विक', 'fast', 'faster', 'quick', 'quickly', 'speed up', 'tez', 'tej', 'jaldi'],
    repeat: ['फिर से', 'फिरसे', 'दोबारा', 'दुबारा', 'दोहराओ', 'रिपीट', 'अगेन', 'repeat', 'again', 'once more', 'phir se', 'phirse', 'dobara', 'dubara'],
    next: ['आगे', 'अगला', 'अगली', 'अगले', 'नेक्स्ट', 'स्किप', 'फॉरवर्ड', 'next', 'skip', 'aage', 'agla', 'agli', 'forward'],
    prev: ['पीछे', 'पिछला', 'पिछली', 'पिछले', 'प्रीवियस', 'बैक', 'previous', 'back', 'go back', 'peeche', 'piche', 'pichla', 'pichhla'],
    pause: ['होल्ड ऑन', 'वेट', 'रुको', 'रुकिए', 'रुक', 'रुक जाओ', 'बंद', 'ठहरो', 'रोको', 'स्टॉप', 'स्टाप', 'स्टोप', 'पॉज', 'पोज', 'stop', 'pause', 'paws', 'hold on', 'wait', 'ruko', 'rukiye', 'band'],
    play: ['चलो', 'चलाओ', 'चलाइए', 'शुरू', 'सुनाओ', 'सुनाइए', 'पढो', 'पढ़िए', 'लगाओ', 'जारी', 'प्ले', 'रिज्यूम', 'स्टार्ट', 'कंटिन्यू', 'play', 'resume', 'start', 'continue', 'go on', 'chalo', 'shuru', 'suru', 'sunao', 'padho', 'jari'],
    langHi: ['indi', 'indie', 'hindee', 'hindy', 'हिंदी में', 'हिंदी', 'हिन्दी', 'hindi'],
    langEn: ['angrezi', 'angreji', 'इंग्लिश', 'अंग्रेजी', 'अंग्रेज़ी', 'english', 'inglish'],
    langBn: ['बांग्ला', 'बंगाली', 'बंगला', 'bangla', 'bengali', 'bangali'],
    langCue: ['स्पीक इन', 'टॉक इन', 'स्विच टू', 'रिप्लाई इन', 'में बात', 'में बोलो', 'में बोलिए', 'में जवाब', 'भाषा', 'speak in', 'talk in', 'switch to', 'reply in', 'language', 'लैंग्वेज'],
    short: ['छोटी', 'छोटा', 'छोटे', 'short', 'quick', 'small', 'शॉर्ट'],
    long: ['लॉन्ग', 'बेडटाइम', 'नाइट', 'लंबी', 'लम्बी', 'बड़ी', 'long', 'night', 'bedtime', 'रात', 'सोते', 'सोने'],
    timer: ['टाइमर', 'timer', 'मिनट', 'minute', 'minutes', 'min'],
    what: ['व्हाट इज प्लेइंग', 'व्हाट्स प्लेइंग', 'व्हिच वर्स', 'व्हिच चैप्टर', 'व्हेयर एम आई', 'क्या चल रहा', 'कौन सा श्लोक', 'कौनसा श्लोक', 'कौन सा अध्याय', 'कहां हूं', 'कहां पर हूं', 'क्या पढ़ रहे', 'what is playing', 'whats playing', 'what s playing', 'where am i', 'which verse', 'which chapter', 'which page'],
    sotd: ['वर्स ऑफ द डे', 'श्लोक ऑफ द डे', 'आज का श्लोक', 'आज का शलोक', 'sloka of the day', 'shloka of the day', 'verse of the day', 'today s verse', 'todays verse', 'today s shlok'],
    nextPage: ['नेक्स्ट पेज', 'अगला अध्याय', 'अगले अध्याय', 'अगला पेज', 'अगला पन्ना', 'अगले पेज', 'next chapter', 'next page', 'नेक्स्ट चैप्टर', 'नेक्स्ट पेज'],
    prevPage: ['पिछला अध्याय', 'पिछले अध्याय', 'पिछला पेज', 'पिछला पन्ना', 'पिछले पेज', 'previous chapter', 'previous page', 'last chapter', 'प्रीवियस चैप्टर'],
    bigger: ['बिगर', 'लार्जर', 'ज़ूम इन', 'जूम इन', 'अक्षर बड', 'बडे अक्षर', 'बडा अक्षर', 'बडा करो', 'बडे करो', 'टेक्स्ट बडा', 'bigger', 'larger', 'zoom in', 'increase text', 'text size up'],
    smaller: ['स्मॉलर', 'ज़ूम आउट', 'जूम आउट', 'अक्षर छोट', 'छोटे अक्षर', 'छोटा अक्षर', 'छोटा करो', 'छोटे करो', 'टेक्स्ट छोटा', 'smaller', 'zoom out', 'decrease text', 'text size down'],
    yes: ['हां', 'हा', 'जी', 'जी हां', 'ठीक', 'सही', 'बिल्कुल', 'हम्म', 'यस', 'ओके', 'haan', 'han', 'ha', 'yes', 'yeah', 'yep', 'ji', 'ok', 'okay', 'correct', 'right', 'sure'],
    no: ['ना', 'नहीं', 'नही', 'मत', 'गलत', 'नो', 'no', 'nahi', 'nahin', 'nope', 'wrong', 'galat', 'cancel'],
    /* "from the start" said on its own, without needing से / from */
    fromStart: ['शुरुआत', 'सुरुआत', 'शुरूआत', 'बिगिनिंग', 'रीस्टार्ट', 'स्टार्ट ओवर', 'एकदम शुरू', 'बिल्कुल शुरू', 'पहली लाइन', 'पहले पन्ने', 'पहला पन्ना', 'beginning', 'shuruat', 'suruat', 'shuruaat', 'restart', 'start over', 'from scratch', 'from the top', 'first line', 'first page', 'pehle panne', 'shuru se', 'suru se', 'churu se', 'shuru say', 'starting se', 'starting say', 'start se', 'pehle se'],
    fromResume: ['जहां रुका', 'जहां रुके', 'जहां रुकी', 'जहा रुका', 'जहां छोड़ा', 'जहां छोडा', 'वहीं से', 'वही से', 'आगे से', 'लास्ट से', 'पिछली बार से', 'कंटिन्यू', 'रिज्यूम', 'जारी रखो', 'jahan ruka', 'jaha ruka', 'jahan ruke', 'jahan chhoda', 'jahan choda', 'wahi se', 'vahi se', 'wahin se', 'vahin se', 'aage se', 'age se', 'last se', 'continue', 'resume', 'left off', 'where i left', 'where i stopped', 'where we stopped', 'carry on']
  };
  Object.keys(W).forEach(function (k) { W[k] = W[k].map(norm); });
  function tokHit(t, p) { return t === p || (numOf(t) === null && ((p.length >= 4 && t.indexOf(p) === 0) || (p.length >= 5 && lev(t, p) <= 1))); }
  function has(c, key) {
    var list = W[key];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (p.indexOf(' ') >= 0) { if ((' ' + c.s + ' ').indexOf(' ' + p) >= 0) return true; continue; }
      for (var j = 0; j < c.t.length; j++) if (tokHit(c.t[j], p)) return true;
    }
    return false;
  }
  function labelIdx(c, key) { var out = []; c.t.forEach(function (t, j) { if (W[key].some(function (p) { return tokHit(t, p); })) out.push(j); }); return out; }
  function near(c, idx, used) {
    var order = [1, -1, 2, -2, 3];
    for (var k = 0; k < order.length; k++) {
      var j = idx + order[k];
      if (j >= 0 && j < c.n.length && c.n[j] !== null && used.indexOf(j) < 0) { used.push(j); return c.n[j]; }
    }
    return null;
  }
  function gitaNumbers(c) {
    var used = [], ch = null, sl = null, ci = labelIdx(c, 'ch'), si = labelIdx(c, 'sl');
    if (ci.length) ch = near(c, ci[0], used);
    if (si.length) sl = near(c, si[0], used);
    var rest = [];
    c.n.forEach(function (n, j) { if (n !== null && used.indexOf(j) < 0) rest.push(n); });
    if (ch === null && sl === null) { ch = rest.length ? rest[0] : null; sl = rest.length > 1 ? rest[1] : null; }
    return { ch: ch, sl: sl, hadCh: ci.length > 0, hadSl: si.length > 0 };
  }

  var pending = null;
  var START_ROOTS = ['शुरू', 'शुरु', 'सुरू', 'सुरु', 'शूरू', 'चुरू', 'चुरु', 'स्टार्टिंग', 'स्टार्ट', 'पहले', 'फर्स्ट', 'shuru', 'suru', 'shuroo', 'churu', 'shoru', 'starting', 'start', 'pehle', 'pahle', 'first', 'beginning'];
  var SE = ['से', 'सें', 'सै', 'se', 'say', 'sey', 'sai', 'she'];
  function isStartRoot(t) { for (var i = 0; i < START_ROOTS.length; i++) { var r = norm(START_ROOTS[i]); if (t === r || (r.length >= 4 && lev(t, r) <= 1)) return true; } return false; }
  /* 'start' | 'resume' | null: did the person say where to begin? */
  function fromWhere(c) {
    if (has(c, 'fromResume')) return 'resume';
    if (has(c, 'fromStart')) return 'start';
    for (var i = 0; i < c.t.length; i++) {
      if (isStartRoot(c.t[i]) && SE.indexOf(c.t[i + 1]) >= 0) return 'start';                     /* शुरू से, starting se */
      if ((c.t[i] === 'from' || c.t[i] === 'फ्रॉम') && (isStartRoot(c.t[i + 1] || '') || (c.t[i + 1] === 'the' && isStartRoot(c.t[i + 2] || '')))) return 'start';
    }
    return null;
  }
  function parse(text) {
    var s = norm(text), t = s ? s.split(' ') : [];
    if (!s) return null;
    var c = { s: s, t: t, n: numbers(t) };
    if (pending && pending.ask) {                                   /* answering "वहीं से सुनाऊँ, या शुरू से?" */
      var f = fromWhere(c) || (has(c, 'no') ? 'start' : has(c, 'yes') ? 'resume' : null);
      if (f) return Object.assign({}, pending.cmd, { from: f });
    }
    if (pending && !pending.ask) {
      if (has(c, 'no')) return { type: 'no' };
      if (has(c, 'yes')) return { type: 'yes' };
    }
    if (has(c, 'sleep')) return { type: 'sleep' };
    var lang = has(c, 'langHi') ? 'hi' : has(c, 'langEn') ? 'en' : has(c, 'langBn') ? 'bn' : null;
    if (lang && lang !== 'bn' && has(c, 'langCue') && !has(c, 'story')) return { type: 'applang', lang: lang };
    var from = fromWhere(c);
    var named = has(c, 'chalisa') || has(c, 'aarti') || has(c, 'mantra') || has(c, 'gita') || has(c, 'story');
    if (has(c, 'resume') && !named) return { type: 'resume' };
    if (has(c, 'bookmark')) return { type: 'bookmark' };
    if (has(c, 'help')) return { type: 'help' };
    if (has(c, 'timer') && (has(c, 'timer') && (c.n.some(function (x) { return x !== null; }) || has(c, 'pause') || has(c, 'no')))) {
      var mins = null; c.n.forEach(function (x) { if (x !== null && mins === null) mins = x; });
      return { type: 'timer', mins: mins === null ? 0 : mins };
    }
    if (has(c, 'what')) return { type: 'what' };
    if (has(c, 'sotd')) return { type: 'sotd' };
    if (has(c, 'nextPage')) return { type: 'nextPage' };
    if (has(c, 'prevPage')) return { type: 'prevPage' };
    var gn = gitaNumbers(c);
    if (has(c, 'gita')) return { type: 'gita', ch: gn.ch, sl: gn.sl, lang: lang, from: from };
    if ((gn.hadCh && gn.ch !== null) || (gn.hadSl && gn.sl !== null)) {          /* "अध्याय 2 श्लोक 47" without saying Gita */
      if (!gn.hadCh && DOC && DOC.kind === 'gita') return { type: 'gita', ch: P.page, sl: gn.sl };
      return { type: 'gita', ch: gn.ch, sl: gn.sl };
    }
    if (has(c, 'chalisa')) return { type: 'book', id: 'hi-hanuman-chalisa', from: from };
    if (has(c, 'aarti')) return { type: 'book', id: 'hi-aarti-sangrah', from: from };
    if (has(c, 'mantra')) return { type: 'book', id: 'sa-mantra-stuti', from: from };
    if (has(c, 'story')) return { type: 'story', words: t, lang: lang, len: has(c, 'short') ? 'short' : has(c, 'long') ? 'long' : null, from: from };
    if (from === 'start') return { type: 'restart' };                  /* "शुरू से सुनाओ" for whatever is open */
    if (has(c, 'bigger')) return { type: 'font', dir: 1 };
    if (has(c, 'smaller')) return { type: 'font', dir: -1 };
    if (has(c, 'slow')) return { type: 'slow' };
    if (has(c, 'fast')) return { type: 'fast' };
    if (has(c, 'repeat')) return { type: 'repeat' };
    if (has(c, 'prev')) return { type: 'prev' };
    if (has(c, 'next')) return { type: 'next' };
    if (has(c, 'pause')) return { type: 'pause' };
    if (has(c, 'play')) return { type: 'play' };
    return null;
  }

  /* wake word */
  var WAKE = ['वाचक', 'वाचिक', 'बाचक', 'वाचाक', 'वचक', 'वाचक्', 'वाचकजी', 'वाचन', 'वचन', 'बाचन', 'वाचका', 'वाचकी', 'वाजक', 'वाशक', 'वॉचक', 'वाचे', 'vachan', 'wachan', 'bachan', 'vaachan', 'watch', 'वॉच', 'vachak', 'vaachak', 'wachak', 'bachak', 'vachaq', 'vachac', 'vachek', 'watchak', 'vacha', 'vachakji'].map(norm);
  var FILL = ['जी', 'ji', 'हे', 'hey', 'ओके', 'ok', 'okay', 'सुनो', 'suno', 'please', 'प्लीज'].map(norm);
  function splitWake(text) {
    var t = norm(text).split(' ');
    for (var i = 0; i < t.length; i++) {
      var w = t[i];
      if (WAKE.indexOf(w) >= 0 || (/^[a-z]+$/.test(w) && w.length >= 5 && lev(w, 'vachak') <= 1)) {
        var rest = t.slice(i + 1); while (rest.length && FILL.indexOf(rest[0]) >= 0) rest.shift();
        return { found: true, rest: rest.join(' ') };
      }
    }
    return { found: false, rest: '' };
  }

  /* ================= beep ================= */
  var actx = null;
  function primeBeep() { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {} }
  function beep() {
    try {
      primeBeep(); if (!actx) return;
      var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = 'sine'; o.frequency.value = 880; g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.2);
    } catch (e) {}
  }

  /* ================= speaking ================= */
  var speaking = false, lastSaid = '', keepU = [], warnedVoice = false;
  function stopSpeech() {
    return new Promise(function (res) {
      var ss = window.speechSynthesis; if (!ss) return res();
      if (ss.speaking || ss.pending) { ss.cancel(); setTimeout(res, 150); } else res();
    });
  }
  function sayOne(text, lang) {
    return new Promise(function (res) {
      var ss = window.speechSynthesis; if (!ss || !text) return res();
      var u = new SpeechSynthesisUtterance(text), done = false, v = null;
      u.lang = lang === 'en' ? 'en-IN' : 'hi-IN';
      try { v = pickVoice(lang === 'en' ? 'en' : 'hi'); } catch (e) {}
      if (v) u.voice = v;
      else if (lang !== 'en' && !warnedVoice && ss.getVoices().length) { warnedVoice = true; toast(L('इस डिवाइस में हिन्दी आवाज़ नहीं मिली। सेटिंग्स में App language English चुनें, या हिन्दी आवाज़ जोड़ें।', 'No Hindi voice on this device, so Hindi replies may be silent. Add one in your device speech settings.'), 7000); }
      u.rate = Math.max(0.8, Math.min(1.05, S.rate));
      keepU.push(u); if (keepU.length > 8) keepU.shift();             /* Chrome drops utterances that get garbage-collected */
      function fin() { if (!done) { done = true; res(); } }
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 2500 + text.length * 110);
      try { ss.resume(); } catch (e) {}
      ss.speak(u);
    });
  }
  /* say('text') in the app language, or say([[text, 'hi'|'en'], ...]) for mixed replies */
  function say(parts) {
    if (typeof parts === 'string') parts = [[parts, EN() ? 'en' : 'hi']];
    speaking = true; lastSaid = norm(parts.map(function (p) { return p[0]; }).join(' '));
    var chain = stopSpeech();
    parts.forEach(function (p) { chain = chain.then(function () { return sayOne(p[0], p[1]); }); });
    return chain.then(function () { setTimeout(function () { speaking = false; }, 400); });
  }
  function isEcho(text) {
    var t = norm(text).split(' ').filter(Boolean); if (!t.length) return true;
    var said = lastSaid.split(' ');
    return t.every(function (w) { return said.indexOf(w) >= 0; });
  }

  /* ================= the panel ================= */
  var hideT = 0;
  function HANDS_CHIP() { return [S.handsFree ? L('हैंड्स-फ़्री बंद करें', 'Turn off hands-free') : L('हैंड्स-फ़्री चालू करें', 'Turn on hands-free'), { type: 'hands' }]; }
  function CHIPS() {
    return [[L('गीता', 'Bhagavad Gita'), { type: 'gita' }], [L('हनुमान चालीसा', 'Hanuman Chalisa'), { type: 'book', id: 'hi-hanuman-chalisa' }], [L('कहानी', 'A story'), { type: 'story', words: [] }]];
  }
  var lastChips = null, lastHeard = '';
  function show(state, heard, chips, autoHide) {
    clearTimeout(hideT); lastChips = chips || null; lastHeard = heard || '';
    vx.box.hidden = false;
    vx.state.textContent = state || '';
    vx.heard.textContent = heard || ''; vx.heard.hidden = !heard;
    vx.chips.innerHTML = '';
    (chips || []).forEach(function (cdef) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'btn vx-chip'; b.textContent = cdef[0];
      b.onclick = function () { if (mode === 'once') stopOnce(); clearAwaiting(); run(cdef[1], 1); };
      vx.chips.appendChild(b);
    });
    vx.chips.hidden = !(chips && chips.length);
    if (autoHide) hideT = setTimeout(hide, autoHide);
  }
  function hide() { clearTimeout(hideT); vx.box.hidden = true; }
  function setMic(on) { mics.forEach(function (m) { m.classList.toggle('on', on); m.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  function setArmed(on) { mics.forEach(function (m) { m.classList.toggle('armed', on); m.title = on ? L('हैंड्स-फ़्री चालू: “वाचक” बोलिए · दबाकर रखें तो बंद', 'Hands-free on: say “Vachak” · press and hold to turn off') : L('बोलकर चलाएँ (M) · दबाकर रखें तो हैंड्स-फ़्री', 'Speak a command (M) · press and hold for hands-free'); }); }

  /* ================= doing the command ================= */
  var wasPlaying = false;
  function speedStep(dir) {
    var a = [0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5], i = a.indexOf(closestRate(S.rate)) + dir;
    S.rate = a[Math.max(0, Math.min(a.length - 1, i))]; save('rate'); syncRate();
    return S.rate;
  }
  function restartHere() { if (!DOC) return; var i = P.idx; P.token++; P.playing = false; stopAudio(); P.idx = i; markCurrent(); play(); }
  function closeAll() { try { closePop(); } catch (e) {} closePanel(); closeRail(); }
  function resumeIf(was) { if (was && DOC && !P.playing) play(); }
  function pickStory(words, lang, len) {
    var all = (window.LIBRARY || []).filter(function (b) { return (b.cat || 'story') === 'story'; }), best = null, bs = 0;
    var skip = W.story.concat(W.play, W.langHi, W.langEn, W.langBn, W.short, W.long, ['कोई', 'एक', 'koi', 'ek', 'tell', 'me', 'the', 'की', 'का', 'के', 'और', 'sunao', 'में']);
    all.forEach(function (b) {
      var tt = norm(b.title + ' ' + (b.sub || '')).split(' '), sc = 0;
      (words || []).forEach(function (w) { if (w.length >= 3 && skip.indexOf(w) < 0 && tt.some(function (x) { return x === w || (w.length >= 4 && x.length >= 4 && lev(x, w) <= 1); })) sc++; });
      if (sc > bs) { bs = sc; best = b; }
    });
    if (best) return best;
    var pool = all.filter(function (b) { return b.lang === (lang || (EN() ? 'en' : 'hi')); });
    if (!pool.length) return null;
    if (len) {
      pool = pool.slice().sort(function (x, y) { return (x.w || 0) - (y.w || 0); });
      var third = Math.max(1, Math.ceil(pool.length / 3));
      pool = len === 'short' ? pool.slice(0, third) : pool.slice(-third);
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }
  /* Open something either from the start or where the person stopped. If they did not say and there is
     real progress saved, ask once: "वहीं से सुनाऊँ, या शुरू से?" (yes = continue, no = start). */
  async function startOrResume(cmd, pos, title, where, openStart, openResume, tlang) {
    var spoken = function (pre) { return EN() ? [[pre, 'en'], [title, tlang === 'en' ? 'en' : 'hi']] : (pre ? [[pre, 'hi'], [title, 'hi']] : title); };
    var progress = pos && (pos.p > 1 || pos.i > 0);
    var from = cmd.from || (progress ? null : 'start');
    if (!from) {
      pending = { ask: true, cmd: cmd };
      var q = L('पिछली बार आप ' + (where ? where + ' पर ' : 'बीच में ') + 'रुके थे। वहीं से सुनाऊँ, या शुरू से?', 'Last time you stopped ' + (where ? 'at ' + where : 'part way') + '. Continue from there, or start from the beginning?');
      show(title, q, [[L('वहीं से', 'Continue'), Object.assign({}, cmd, { from: 'resume' })], [L('शुरू से', 'From the start'), Object.assign({}, cmd, { from: 'start' })]]);
      await say(q); followUp(); return;
    }
    if (from === 'start') { show(title, progress ? L('शुरू से', 'From the start') : '', null, 3000); await say(spoken(progress ? L('शुरू से,', 'From the start,') : (EN() ? 'Playing' : ''))); closeAll(); await openStart(); }
    else { show(title, L('जहाँ रुके थे, वहीं से', 'Continuing where you stopped'), null, 3000); await say(spoken(L('वहीं से,', 'Continuing'))); closeAll(); await openResume(); }
    play();
  }
  var LNAMES = { hi: ['हिन्दी', 'Hindi'], en: ['अंग्रेज़ी', 'English'], bn: ['बांग्ला', 'Bengali'], sa: ['संस्कृत', 'Sanskrit'] };
  function lname(code) { var n = LNAMES[code] || [code, code]; return EN() ? n[1] : n[0]; }

  async function run(cmd, fromTap) {
    if (!cmd) return;
    var was = wasPlaying; wasPlaying = false;
    if (cmd.type !== 'yes' && cmd.type !== 'no') pending = null;
    fails = 0;
    switch (cmd.type) {
      case 'yes': { var p = pending; pending = null; if (p) return run(p, 1); return; }
      case 'no': pending = null; show(L('ठीक है। फिर से बोलिए।', 'Okay. Please say it again.'), '', CHIPS(), 7000); await say(L('ठीक है, फिर से बोलिए।', 'Okay, please say it again.')); return;
      case 'installLocal': {
        if (!SRX || typeof SRX.install !== 'function') { show(L('यह ब्राउज़र ऑफ़लाइन आवाज़ नहीं जानता', 'This browser has no offline voice'), L('Chrome या Edge का नया संस्करण आज़माइए। इंटरनेट के साथ आवाज़ चलती है।', 'Try a recent Chrome or Edge. Voice works with internet.'), CHIPS(), 10000); return; }
        if (isOffline()) { show(L('डाउनलोड के लिए इंटरनेट चाहिए', 'Downloading needs internet'), L('इंटरनेट चालू करके फिर दबाइए।', 'Turn internet on and try again.'), null, 8000); return; }
        show(L('ऑफ़लाइन आवाज़ डाउनलोड हो रही है…', 'Downloading offline voice…'), L('थोड़ा रुकिए।', 'Please wait.'), null);
        var ok = false; try { ok = await SRX.install({ langs: ['hi-IN'], processLocally: true }); } catch (e) { ok = false; }
        checkLocal(); await new Promise(function (z) { setTimeout(z, 600); });
        show(ok ? L('ऑफ़लाइन आवाज़ तैयार है', 'Offline voice is ready') : L('ऑफ़लाइन हिंदी आवाज़ नहीं मिली', 'Offline Hindi voice is not available'), ok ? L('अब इंटरनेट बंद होने पर भी बोलकर चला सकते हैं।', 'Voice commands now work without internet.') : L('आपके ब्राउज़र या फ़ोन पर यह सुविधा शायद उपलब्ध नहीं। इंटरनेट के साथ आवाज़ चलती रहेगी।', 'Your browser or phone may not support it. Voice still works with internet.'), null, 9000);
        return;
      }
      case 'sleep': setHands(false); return;
      case 'hands': primeBeep(); setHands(!S.handsFree); return;
      case 'gita': {
        var G = window.GITA_INDEX;
        if (cmd.lang && cmd.lang !== 'sa') { show(L('गीता अभी संस्कृत में है', 'The Gita is in Sanskrit for now'), L(lname(cmd.lang) + ' अर्थ जल्द आएगा', lname(cmd.lang) + ' meaning is coming soon'), null, 3000); await say(L('गीता अभी संस्कृत में है।', 'The Gita is in Sanskrit for now.')); }
        if ((cmd.ch === null || cmd.ch === undefined) && cmd.sl) cmd.ch = (DOC && DOC.kind === 'gita') ? P.page : 1;
        if (cmd.ch === null || cmd.ch === undefined) {
          var gpos = store.get('pos.gita', null);
          return startOrResume(cmd, gpos, L('भगवद् गीता', 'Bhagavad Gita'), gpos ? L('अध्याय ' + gpos.p, 'chapter ' + gpos.p) : '',
            function () { return openGita(1); }, function () { return openGita(); });
        }
        if (cmd.ch < 1 || cmd.ch > G.length) {
          show(L('गीता में ' + G.length + ' अध्याय हैं', 'The Gita has ' + G.length + ' chapters'), L('1 से ' + G.length + ' के बीच कोई अध्याय बोलिए', 'Say a chapter from 1 to ' + G.length), CHIPS(), 8000);
          await say(L('गीता में अठारह अध्याय हैं। एक से अठारह के बीच कोई अध्याय बोलिए।', 'The Gita has 18 chapters. Please say a chapter from 1 to 18.')); return;
        }
        var chap = G[cmd.ch - 1], max = chap.count;
        if (cmd.sl !== null && cmd.sl !== undefined) {
          if (cmd.sl < 1 || cmd.sl > max) {
            show(L('अध्याय ' + cmd.ch + ' में ' + max + ' श्लोक हैं', 'Chapter ' + cmd.ch + ' has ' + max + ' verses'), L('1 से ' + max + ' के बीच कोई श्लोक बोलिए', 'Say a verse from 1 to ' + max), CHIPS(), 8000);
            await say(L('अध्याय ' + cmd.ch + ' में ' + max + ' श्लोक हैं। एक से ' + max + ' के बीच कोई श्लोक बोलिए।', 'Chapter ' + cmd.ch + ' has ' + max + ' verses. Please say a verse from 1 to ' + max + '.')); return;
          }
          if (!fromTap && cmd.conf > 0 && cmd.conf < 0.5) {
            pending = { type: 'gita', ch: cmd.ch, sl: cmd.sl };
            show(L('क्या आपने कहा: अध्याय ' + cmd.ch + ', श्लोक ' + cmd.sl + '?', 'Did you say chapter ' + cmd.ch + ', verse ' + cmd.sl + '?'), L('हाँ या ना बोलिए', 'Say yes or no'), [[L('हाँ', 'Yes'), { type: 'yes' }], [L('ना', 'No'), { type: 'no' }]]);
            await say(L('क्या आप अध्याय ' + cmd.ch + ', श्लोक ' + cmd.sl + ' सुनना चाहते हैं? हाँ या ना बोलिए।', 'Do you want chapter ' + cmd.ch + ', verse ' + cmd.sl + '? Say yes or no.'));
            followUp(); return;
          }
          show(L('अध्याय ' + cmd.ch + ' · श्लोक ' + cmd.sl, 'Chapter ' + cmd.ch + ' · Verse ' + cmd.sl), chap.name, null, 3000);
          await say(L('अध्याय ' + cmd.ch + ', श्लोक ' + cmd.sl, 'Chapter ' + cmd.ch + ', verse ' + cmd.sl));
          await gotoVerse(cmd.ch, cmd.sl); return;
        }
        show(L('अध्याय ' + cmd.ch, 'Chapter ' + cmd.ch) + ' · ' + chap.name, EN() ? chap.en : '', null, 3000);
        await say(L('अध्याय ' + cmd.ch, 'Chapter ' + cmd.ch));
        closeAll(); await openGita(cmd.ch); play(); return;
      }
      case 'book': {
        var b = (window.LIBRARY || []).filter(function (x) { return x.id === cmd.id; })[0]; if (!b) return;
        var bpos = store.get('pos.book:' + b.id, null);
        return startOrResume(cmd, bpos, b.title, bpos && bpos.p > 1 ? L('पेज ' + bpos.p, 'page ' + bpos.p) : '',
          function () { return openBook(b.id, 1); }, function () { return openBook(b.id); }, b.lang);
      }
      case 'story': {
        var st = pickStory(cmd.words, cmd.lang, cmd.len);
        if (!st) { show(L(lname(cmd.lang) + ' में अभी कोई कहानी नहीं है', 'No ' + lname(cmd.lang) + ' stories yet'), L('हिन्दी, अंग्रेज़ी और बांग्ला कहानियाँ हैं', 'There are Hindi, English and Bengali stories'), CHIPS(), 8000); await say(L(lname(cmd.lang) + ' में अभी कोई कहानी नहीं है।', 'There are no ' + lname(cmd.lang) + ' stories yet.')); return; }
        show(L('कहानी: ', 'Story: ') + st.title, '', null, 3500);
        await say([[L('कहानी,', 'Story,'), EN() ? 'en' : 'hi'], [st.title, st.lang === 'en' ? 'en' : 'hi']]);
        closeAll(); if (cmd.from === 'resume') await openBook(st.id); else await openBook(st.id, 1); play(); return;
      }
      case 'restart': {
        if (!DOC || DOC.kind === 'text') { show(L('पहले कुछ खोलिए', 'Open something first'), L('जैसे: "हनुमान चालीसा शुरू से"', 'For example: "Hanuman Chalisa from the start"'), CHIPS(), 8000); await say(L('पहले कुछ खोलिए। जैसे, हनुमान चालीसा शुरू से।', 'Please open something first. For example, Hanuman Chalisa from the start.')); return; }
        show(L('शुरू से', 'From the start'), DOC.title, null, 2500); await say(L('शुरू से सुनाता हूँ।', 'Starting from the beginning.'));
        if (DOC.kind === 'gita') { closeAll(); await openGita(1); } else if (DOC.kind === 'book') { closeAll(); await openBook(DOC.book.id, 1); } else await jump(1, 0);
        play(); return;
      }
      case 'resume': {
        var l = store.get('last', null);
        if (!l || (l.kind !== 'gita' && l.kind !== 'book')) { show(L('अभी तक कुछ नहीं पढ़ा', 'Nothing read yet'), L('कुछ चुनिए', 'Pick something'), CHIPS(), 8000); await say(L('अभी तक कुछ नहीं पढ़ा गया है। कुछ चुनिए।', 'You have not listened to anything yet. Please pick something.')); return; }
        show(L('जहाँ रुके थे, वहीं से', 'Continuing where you stopped'), l.title, null, 3000); await say(L('जहाँ रुके थे, वहीं से सुनाता हूँ।', 'Continuing where you stopped.'));
        closeAll(); if (l.kind === 'gita') await openGita(); else await openBook(l.id); play(); return;
      }
      case 'bookmark': {
        if (!DOC || !P.model || DOC.kind === 'text') { show(L('पहले कुछ खोलिए', 'Open something first'), '', CHIPS(), 7000); await say(L('पहले कुछ पढ़ना शुरू कीजिए।', 'Please start reading something first.')); return; }
        if (findSaved(0, P.page, P.idx) < 0) toggleSaved(0);
        show(L('यह पंक्ति याद रख ली', 'Bookmarked this line'), '', null, 2500); await say(L('यह पंक्ति याद रख ली।', 'Bookmarked.')); resumeIf(was); return;
      }
      case 'applang': {
        S.appLang = cmd.lang; store.set('appLang', S.appLang); applyUiLang();
        if (mode === 'hands') { stopHands(); startHands(); }
        show(L('अब मैं हिन्दी में बोलूँगा', 'I will speak English now'), '', null, 3000); await say(L('ठीक है, अब मैं हिन्दी में बोलूँगा।', 'Okay, I will speak English now.')); resumeIf(was); return;
      }
      case 'sotd': {
        var sd = await slokaOfDay();
        show(L('आज का श्लोक', 'Sloka of the day') + ' · ' + sd[0].n + '.' + sd[1][0], '', null, 3000);
        await say(L('आज का श्लोक: अध्याय ' + sd[0].n + ', श्लोक ' + sd[1][0], 'Sloka of the day: chapter ' + sd[0].n + ', verse ' + sd[1][0]));
        await gotoVerse(sd[0].n, sd[1][0]); return;
      }
      case 'timer': {
        setSleep(cmd.mins ? String(cmd.mins) : '0');
        if (cmd.mins) { show(L(cmd.mins + ' मिनट बाद पढ़ना बंद होगा', 'Reading stops in ' + cmd.mins + ' minutes'), '', null, 3000); await say(L(cmd.mins + ' मिनट बाद पढ़ना बंद हो जाएगा।', 'Reading will stop in ' + cmd.mins + ' minutes.')); }
        else { show(L('टाइमर बंद', 'Timer off'), '', null, 2500); await say(L('टाइमर बंद।', 'Timer off.')); }
        resumeIf(was); return;
      }
      case 'font': {
        S.font = Math.max(1, Math.min(2.4, +(S.font + cmd.dir * 0.2).toFixed(2))); save('font'); applyFont();
        show(cmd.dir > 0 ? L('अक्षर बड़े किए', 'Bigger text') : L('अक्षर छोटे किए', 'Smaller text'), '', null, 2000);
        await say(cmd.dir > 0 ? L('अक्षर बड़े कर दिए।', 'Text is bigger.') : L('अक्षर छोटे कर दिए।', 'Text is smaller.')); resumeIf(was); return;
      }
      case 'help': {
        var hf = mode === 'hands';
        show(L('ऐसे बोलिए', 'You can say'),
          L((hf ? 'पहले “वाचक”, फिर: ' : '') + '“गीता अध्याय दो श्लोक सैंतालीस” · “हनुमान चालीसा लगाओ” · “कोई कहानी सुनाओ” · “धीरे पढ़ो” · “तेज़ पढ़ो” · “फिर से” · “आगे” · “पीछे” · “रुको” · “याद रखो” · “कहाँ रुका था”',
            (hf ? 'First “Vachak”, then: ' : '') + '“Gita chapter 2 verse 47” · “play Hanuman Chalisa” · “tell me a story” · “read slowly” · “read faster” · “repeat” · “next” · “back” · “stop” · “bookmark this” · “where did I stop”'), CHIPS().concat([HANDS_CHIP()]), 15000);
        await say(L('आप ऐसे बोल सकते हैं: गीता अध्याय दो, श्लोक सैंतालीस। हनुमान चालीसा लगाओ। कोई कहानी सुनाओ। धीरे पढ़ो। फिर से। रुको।', 'You can say: Gita chapter 2, verse 47. Play Hanuman Chalisa. Tell me a story. Read slowly. Repeat. Stop.')); return;
      }
    }
    if (!DOC) { show(L('पहले बताइए क्या सुनना है', 'First tell me what to play'), L('जैसे: “गीता अध्याय दो श्लोक सैंतालीस”', 'e.g. “Gita chapter 2 verse 47”'), CHIPS(), 8000); await say(L('पहले बताइए क्या सुनना है।', 'First tell me what you want to hear.')); return; }
    switch (cmd.type) {
      case 'slow': { var r = speedStep(-1); show(L('धीरे', 'Slower') + ' · ' + r + '×', '', null, 2000); await say(L('धीरे पढ़ता हूँ।', 'Reading slower.')); restartHere(); return; }
      case 'fast': { var r2 = speedStep(1); show(L('तेज़', 'Faster') + ' · ' + r2 + '×', '', null, 2000); await say(L('तेज़ पढ़ता हूँ।', 'Reading faster.')); restartHere(); return; }
      case 'repeat': show(L('फिर से', 'Repeating'), '', null, 1500); await say(L('फिर से।', 'Again.')); restartHere(); return;
      case 'next': show(L('आगे', 'Next'), '', null, 1500); step(1); setTimeout(function () { if (!P.playing) play(); }, 150); return;
      case 'prev': show(L('पीछे', 'Back'), '', null, 1500); step(-1); setTimeout(function () { if (!P.playing) play(); }, 150); return;
      case 'pause': pause(); show(L('रुक गया', 'Paused'), mode === 'hands' ? L('“वाचक, चलो” बोलकर फिर शुरू करें', 'Say “Vachak, play” to continue') : '', null, 3000); return;
      case 'play': show(L('चल रहा है', 'Playing'), '', null, 1500); play(); return;
      case 'nextPage': case 'prevPage': {
        var np = P.page + (cmd.type === 'nextPage' ? 1 : -1), tot = DOC.pages || 0;
        if (np < 1 || (tot && np > tot)) { show(L('यहाँ से आगे-पीछे कुछ नहीं', 'There is nothing further'), '', null, 2500); await say(L('यह आख़िरी है।', 'That is the end.')); resumeIf(was); return; }
        var isG = DOC.kind === 'gita';
        show((isG ? L('अध्याय ', 'Chapter ') : L('पेज ', 'Page ')) + np, '', null, 2000); await say((isG ? L('अध्याय ', 'Chapter ') : L('पेज ', 'Page ')) + np);
        await jump(np, 0, true); return;
      }
      case 'what': {
        var where = DOC.kind === 'gita' ? (function () { var u = P.model && P.model.units && P.model.units[P.idx]; var vn = u && (u.no || u.v || u.n); return L('गीता, अध्याय ' + P.page + (vn ? ', श्लोक ' + vn : ''), 'Gita, chapter ' + P.page + (vn ? ', verse ' + vn : '')); })()
          : (el.nowTitle.textContent + ', ' + L('पेज ', 'page ') + P.page);
        show(where, el.nowSub.textContent, null, 4000); await say(DOC.kind === 'gita' ? where : [[el.nowTitle.textContent, /[\u0900-\u097F]/.test(el.nowTitle.textContent) ? 'hi' : 'en'], [L('पेज ', 'page ') + P.page, EN() ? 'en' : 'hi']]); resumeIf(was); return;
      }
    }
  }

  /* ================= listening ================= */
  var rec = null, mode = 'off', fails = 0, safetyT = 0, gotResult = false, awaiting = false, awaitT = 0, restartT = 0, netFails = 0;
  function makeRec(continuous) { var r = new SR(); if (useLocal()) { try { r.processLocally = true; } catch (e) {} } r.lang = (!continuous && fails % 2 === 1) ? 'en-IN' : 'hi-IN'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = continuous; return r; }
  function killRec() { if (rec) { rec.onresult = rec.onerror = rec.onend = null; try { rec.abort(); } catch (e) {} rec = null; } }
  function alts(r) { var a = []; for (var i = 0; i < r.length; i++) a.push({ t: r[i].transcript, c: r[i].confidence }); return a; }

  function failed(heard) {
    var was = wasPlaying; wasPlaying = false;
    fails++;
    var ex = L('जैसे: “गीता अध्याय दो श्लोक सैंतालीस”', 'e.g. “Gita chapter 2 verse 47”');
    var p;
    if (fails >= 2) { show(L('मुझे ठीक से समझ नहीं आया', 'Sorry, I did not get that'), (heard ? L('सुना: ', 'Heard: ') + '“' + heard + '” · ' : '') + L('नीचे से चुनिए', 'Pick one below'), CHIPS(), 15000); p = say(L('मुझे ठीक से समझ नहीं आया। नीचे दिए बटन से चुन लीजिए।', 'Sorry, I did not get that. Please pick one of the buttons.')); }
    else { show(heard ? L('समझ नहीं आया, फिर से बोलिए', 'Sorry, please say that again') : L('मुझे सुनाई नहीं दिया', 'I could not hear you'), heard ? L('सुना: ', 'Heard: ') + '“' + heard + '”' : ex, CHIPS(), 12000);
      p = say(heard ? L('समझ नहीं आया। फिर से बोलिए। जैसे, गीता अध्याय दो, श्लोक सैंतालीस।', 'Sorry, please say that again. For example, Gita chapter 2, verse 47.') : L('मुझे सुनाई नहीं दिया। माइक के पास, थोड़ा धीरे बोलिए।', 'I could not hear you. Please speak a little closer to the mic.')); }
    /* in hands-free mode a false alarm should not leave the reading stopped */
    return p.then(function () { if (mode === 'hands') resumeIf(was); });
  }
  function handle(list, heardFallback) {
    var cmd = null, heard = heardFallback || (list[0] && list[0].t) || '';
    for (var i = 0; i < list.length && !cmd; i++) { cmd = parse(list[i].t); if (cmd) { cmd.conf = list[i].c; heard = list[i].t; } }
    if (cmd && (cmd.type === 'story' || cmd.type === 'gita') && !cmd.lang) {
      for (var j = 0; j < list.length; j++) { var o = parse(list[j].t); if (o && o.lang) { cmd.lang = o.lang; break; } }
    }
    vx.heard.hidden = false; vx.heard.textContent = heard;
    if (cmd) run(cmd, 0); else failed(heard);
  }
  function permissionMsg() { show(L('माइक की अनुमति दीजिए', 'Please allow the microphone'), L('ब्राउज़र के पता-बार में माइक की अनुमति चालू करें। तब तक नीचे से चुनिए।', 'Turn on microphone access in the browser address bar. Meanwhile, pick one below.'), CHIPS()); say(L('माइक की अनुमति दीजिए।', 'Please allow the microphone.')); }
  function offlineMsg() {
    show(L('इंटरनेट नहीं है', 'No internet'), L('इस ब्राउज़र में आवाज़ पहचानने के लिए इंटरनेट चाहिए। पढ़ना और बटन बिना इंटरनेट चलते हैं। नीचे से चुनिए।', 'Voice commands need internet in this browser. Reading and the buttons still work offline. Pick one below.'), CHIPS(), 15000);
    try { say(L('इंटरनेट नहीं है। नीचे से चुनिए।', 'No internet. Please use the buttons.')); } catch (e) {}
  }
  function noSR() { show(L('इस ब्राउज़र में बोलकर चलाना उपलब्ध नहीं है', 'Voice commands are not available in this browser'), L('Chrome या Edge में खोलिए। पढ़ना और बटन यहाँ भी चलते हैं।', 'Open in Chrome or Edge. Reading and buttons still work here.'), CHIPS()); }

  /* ---- tap mode: one command per press ---- */
  function stopOnce() { clearTimeout(safetyT); killRec(); mode = 'off'; setMic(false); }
  function errNote(code) { return ' (' + code + ')'; }
  function listenOnce(isFollowUp) {
    if (!SR) return noSR();
    if (BRAVE) return braveMsg();
    if (isOffline() && !useLocal()) return offlineMsg();
    if (mode === 'once' && !isFollowUp) { userStop = true; stopOnce(); hide(); return; }
    userStop = false;
    if (!isFollowUp) { wasPlaying = P.playing; if (P.playing) pause(); try { stopAudio(); } catch (e) {} }
    stopSpeech();
    killRec(); rec = makeRec(false); mode = 'once'; gotResult = false;
    if (isFollowUp) show(pending && pending.ask ? L('“वहीं से” या “शुरू से” बोलिए…', 'Say “continue” or “from the start”…') : L('हाँ या ना बोलिए…', 'Say yes or no…'), pending && pending.ask ? lastHeard : '', lastChips);
    else show(L('बोलिए…', 'Listening…'), L('“गीता अध्याय दो श्लोक सैंतालीस”', '“Gita chapter 2 verse 47”'), null);
    rec.onresult = function (e) {
      var r = e.results[e.results.length - 1];
      if (!r.isFinal) { vx.heard.hidden = false; vx.heard.textContent = r[0].transcript; return; }
      gotResult = true; var list = alts(r); stopOnce();       /* release the mic before replying, so the reply is not muted */
      handle(list);
    };
    rec.onerror = function (e) {
      var err = e.error; gotResult = true; stopOnce();
      if (err === 'aborted') { if (!userStop) show(L('माइक बीच में बंद हो गया', 'The mic was interrupted'), L('माइक फिर से दबाइए। फ़ोन पर कोई और ऐप माइक इस्तेमाल न कर रहा हो।', 'Press the mic again. Make sure no other app is using the mic.') + errNote(err), CHIPS(), 10000); return; }
      if (err === 'no-speech') failed('');
      else if (err === 'service-not-allowed' && useLocal()) show(L('ऑफ़लाइन आवाज़ तैयार नहीं है', 'Offline voice is not ready'), L('सेटिंग्स में “ऑफ़लाइन आवाज़ डाउनलोड करें” दबाइए (इंटरनेट चाहिए)।', 'Open Settings and press “Download offline voice” (needs internet).'), CHIPS(), 12000);
      else if (err === 'not-allowed' || err === 'service-not-allowed') permissionMsg();
      else if (err === 'audio-capture') show(L('माइक नहीं मिला', 'No microphone found'), L('माइक्रोफ़ोन जोड़िए, या नीचे से चुनिए।', 'Connect a microphone, or pick one below.'), CHIPS());
      else if (err === 'network') { show(L('आवाज़ पहचानने के लिए इंटरनेट चाहिए', 'Voice commands need internet'), L('पढ़ना बिना इंटरनेट चलता है। तब तक नीचे से चुनिए।', 'Reading works offline. Meanwhile, pick one below.'), CHIPS()); say(L('आवाज़ पहचानने के लिए इंटरनेट चाहिए।', 'Voice commands need internet.')); }
      else { show(L('माइक शुरू नहीं हो पाया', 'Could not start the mic'), L('फिर से दबाइए, या नीचे से चुनिए।', 'Press it again, or pick one below.') + errNote(err), CHIPS(), 12000); }
    };
    rec.onend = function () { var g = gotResult; stopOnce(); if (!g) failed(''); };
    try { rec.start(); setMic(true); } catch (e) { stopOnce(); show(L('माइक शुरू नहीं हो पाया', 'Could not start the mic'), L('पेज को रीफ़्रेश करके फिर दबाइए।', 'Refresh the page and press the mic again.') + errNote(e.name || 'start'), CHIPS(), 12000); return; }
    safetyT = setTimeout(function () { if (rec) { try { rec.stop(); } catch (e) {} } }, 8000);
  }

  /* ---- hands-free: always listening, acts only after "Vachak" ---- */
  function clearAwaiting() { awaiting = false; clearTimeout(awaitT); if (mode !== 'once') setMic(false); }
  function enterAwaiting(silent) {
    awaiting = true; setMic(true);
    if (P.playing) { wasPlaying = true; pause(); }
    show(L('जी, बोलिए…', 'Yes? Listening…'), L('जैसे: “धीरे पढ़ो”, “रुको”, “गीता अध्याय दो श्लोक सैंतालीस”', 'e.g. “read slowly”, “stop”, “Gita chapter 2 verse 47”'), null);
    clearTimeout(awaitT);
    awaitT = setTimeout(function () { if (awaiting) { var was = wasPlaying; wasPlaying = false; clearAwaiting(); hide(); resumeIf(was); } }, 8000);
    if (!silent) beep();
  }
  function onHandsFinal(list) {
    var heard = list[0] ? list[0].t : '';
    if (speaking && isEcho(heard)) return;
    if (awaiting) {
      if (isEcho(heard)) return;                               /* our own reply coming back through the mic */
      var cleaned = list.map(function (a) { var w = splitWake(a.t); return { t: w.found ? w.rest : a.t, c: a.c }; });
      if (!norm(cleaned[0].t)) return;                          /* just "Vachak" again */
      clearAwaiting(); handle(cleaned, heard); return;
    }
    var hit = null;
    for (var i = 0; i < list.length; i++) { var w2 = splitWake(list[i].t); if (w2.found) { hit = { w: w2, c: list[i].c, t: list[i].t }; break; } }
    if (!hit) return;                                           /* normal talk, TV, or the reading itself: ignore */
    if (!hit.w.rest) { enterAwaiting(); return; }
    if (P.playing) { wasPlaying = true; pause(); }
    var rests = list.map(function (a) { var w = splitWake(a.t); return { t: w.found ? w.rest : '', c: a.c }; }).filter(function (a) { return a.t; });
    handle(rests, hit.t);
  }
  function startHands() {
    if (!SR) { noSR(); return; }
    if (BRAVE) { braveMsg(); return; }
    if (isOffline() && !useLocal()) { offlineMsg(); return; }
    if (mode === 'once') stopOnce();
    if (mode === 'hands' && rec) return;
    killRec(); mode = 'hands';
    rec = makeRec(true);
    rec.onresult = function (e) {
      for (var k = e.resultIndex; k < e.results.length; k++) {
        var r = e.results[k];
        if (!r.isFinal) {
          var txt = r[0].transcript;
          if (splitWake(txt).found || awaiting) {
            if (P.playing) { wasPlaying = true; pause(); }      /* stop reading as soon as "Vachak" is heard */
            if (!vx.box.hidden || awaiting || splitWake(txt).found) { show(L('सुन रहा हूँ…', 'Listening…'), txt, null); setMic(true); }
          }
          continue;
        }
        netFails = 0;
        onHandsFinal(alts(r));
      }
    };
    rec.onerror = function (e) {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { mode = 'off'; killRec(); setArmed(false); permissionMsg(); return; }
      if (e.error === 'network') { netFails++; if (netFails === 2) show(L('आवाज़ पहचानने के लिए इंटरनेट चाहिए', 'Voice commands need internet'), L('पढ़ना बिना इंटरनेट चलता है।', 'Reading still works offline.'), CHIPS(), 8000); }
    };
    rec.onend = function () { rec = null; if (mode === 'hands') { clearTimeout(restartT); restartT = setTimeout(startHands, netFails > 2 ? 5000 : 300); } };
    try { rec.start(); setArmed(true); } catch (e) { mode = 'off'; rec = null; setArmed(false); }
  }
  function stopHands() { clearTimeout(restartT); if (mode === 'hands') mode = 'off'; killRec(); clearAwaiting(); setMic(false); setArmed(false); }
  function setHands(on) {
    S.handsFree = !!on; store.set('handsFree', S.handsFree);
    var cb = document.getElementById('vxHands'); if (cb) cb.checked = S.handsFree;
    if (on && IOS) toast(L('हैंड्स-फ़्री iPhone पर ठीक से नहीं चलता। माइक बटन इस्तेमाल करें।', 'Hands-free is unreliable on iPhone. Use the mic button there.'), 6000);
    if (on) { startHands(); show(L('हैंड्स-फ़्री चालू', 'Hands-free is on'), L('“वाचक” बोलिए, बीप के बाद आदेश। जैसे: “वाचक … हनुमान चालीसा”। बंद करने के लिए माइक दबाकर रखें।', 'Say “Vachak”, then the command after the beep. e.g. “Vachak … Hanuman Chalisa”. Press and hold the mic to turn it off.'), null, 7000); say(L('हैंड्स-फ़्री चालू है। वाचक बोलिए।', 'Hands-free is on. Say Vachak.')); }
    else { stopHands(); show(L('हैंड्स-फ़्री बंद', 'Hands-free is off'), L('बोलने के लिए माइक दबाइए', 'Press the mic to speak'), null, 4000); }
  }
  function followUp() { if (mode === 'hands') { awaiting = true; setMic(true); clearTimeout(awaitT); awaitT = setTimeout(function () { if (awaiting) { clearAwaiting(); pending = null; hide(); } }, 9000); } else listenOnce(true); }

  function micPress() {
    primeBeep();
    if (IOS) unlockAudio();                      /* only iPhone needs this; on Android it can steal the mic */
    if (S.handsFree) { if (mode !== 'hands') startHands(); if (awaiting) { clearAwaiting(); hide(); var was = wasPlaying; wasPlaying = false; resumeIf(was); } else enterAwaiting(true); return; }
    listenOnce(false);
  }
  var lpT = 0, lpDone = false;
  mics.forEach(function (M) { M.addEventListener('pointerdown', function () { lpDone = false; clearTimeout(lpT); lpT = setTimeout(function () { lpDone = true; primeBeep(); setHands(!S.handsFree); }, 700); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { M.addEventListener(ev, function () { clearTimeout(lpT); }); });
  M.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  M.onclick = function (e) { if (lpDone) { lpDone = false; e.preventDefault(); return; } micPress(); }; });
  vx.close.onclick = function () { if (mode === 'once') stopOnce(); clearAwaiting(); pending = null; hide(); };
  window.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'm' || e.key === 'M') { e.preventDefault(); micPress(); }
  });

  /* ================= app language ================= */
  var UI = {
    'Open a PDF': 'PDF खोलें', 'Install app': 'ऐप इंस्टॉल करें', 'Or drop a file anywhere. It never leaves your device.': 'या कोई फ़ाइल यहाँ छोड़ें। यह आपके डिवाइस से बाहर नहीं जाती।',
    'Continue reading': 'पढ़ना जारी रखें', 'Now reading': 'अभी पढ़ रहे हैं', 'Built in': 'ऐप में शामिल', 'Today': 'आज', 'Contents': 'विषय-सूची',
    'Bhagavad Gita': 'भगवद् गीता', '701 slokas · 18 chapters · Sanskrit': '701 श्लोक · 18 अध्याय · संस्कृत', 'Story shelf': 'कहानियाँ', 'Spiritual shelf': 'भक्ति पाठ',
    'Search in this book': 'इस पुस्तक में खोजें', 'Find a word, a line or a sloka': 'कोई शब्द, पंक्ति या श्लोक खोजें', 'Bookmarks and highlights': 'बुकमार्क और हाइलाइट',
    'Paste any text': 'कोई भी पाठ चिपकाएँ', 'Hindi, Sanskrit or English': 'हिन्दी, संस्कृत या अंग्रेज़ी', 'Library': 'लाइब्रेरी', 'Reader': 'पढ़ें', 'Settings': 'सेटिंग्स',
    'Speed': 'गति', 'Continue to next page': 'अगले पेज पर जारी रखें', 'Text': 'पाठ', 'Original page': 'मूल पेज'
  };
  var orig = new WeakMap();
  function applyUiLang() {
    document.documentElement.lang = EN() ? 'en' : 'hi';
    var roots = document.querySelectorAll('.drop, .sec-label, .lib b, #libGita span, #libSearch span, #libPaste span, #tabbar, .dock label, #tabs');
    Array.prototype.forEach.call(roots, function (root) {
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (n.parentNode && n.parentNode.tagName === 'OPTION') continue;
        if (!orig.has(n)) { var k = n.nodeValue.trim(); if (!UI[k]) continue; orig.set(n, k); }
        var en = orig.get(n); n.nodeValue = EN() ? en : UI[en];
      }
    });
    mics.forEach(function (m) { m.setAttribute('aria-label', L('बोलकर चलाएँ', 'Speak a command')); });
    setArmed(mode === 'hands');
  }
  function settingsHTML() {
    return '<div class="group"><h3>' + L('बोलकर चलाना', 'Voice commands') + '</h3>' +
      '<div class="row"><span class="lab">' + L('ऐप की भाषा', 'App language') + '</span>' + seg('segAppLang', [['hi', 'हिन्दी'], ['en', 'English']], S.appLang) +
      '<span class="hint">' + L('जवाब और बटन हिन्दी में। आदेश हिन्दी या अंग्रेज़ी, दोनों में दे सकते हैं। किताबों का पाठ अपनी भाषा में ही रहता है।', 'Replies and buttons in English. You can give commands in English or Hindi. Book text stays in its own language.') + '</span></div>' +
      '<div class="row"><button class="btn" type="button" id="vxLocal">' + L('ऑफ़लाइन आवाज़ डाउनलोड करें', 'Download offline voice') + '</button><span class="hint">' + L('एक बार इंटरनेट से डाउनलोड करें; फिर इंटरनेट बंद होने पर भी बोलकर चला सकेंगे (नए Chrome/Edge में ही चलता है)।', 'Download once with internet; then voice commands can work without it (only in recent Chrome or Edge).') + '</span></div>' +
      '<div class="row"><label class="toggle"><input type="checkbox" id="vxHands"' + (S.handsFree ? ' checked' : '') + '>' + L('हैंड्स-फ़्री: “वाचक” बोलकर जगाएँ', 'Hands-free: wake it by saying “Vachak”') + '</label>' +
      '<span class="hint">' + L('माइक चालू रहता है, पर सिर्फ़ “वाचक” सुनकर ही कुछ करता है। जैसे: “वाचक, धीरे पढ़ो”, “वाचक, रुको”। बंद करने के लिए: “वाचक, सुनना बंद करो”। Chrome या Edge में चलता है।', 'The mic stays on but acts only after it hears “Vachak”. Example: “Vachak, read slowly”, “Vachak, stop”. To turn off: “Vachak, stop listening”. Works in Chrome or Edge.') + '</span></div></div>';
  }
  function bindSettings() {
    var sg = document.getElementById('segAppLang'); if (!sg) return;
    if (!EN()) el.panelTitle.textContent = 'आवाज़ और पढ़ना';
    sg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      S.appLang = b.dataset.v; store.set('appLang', S.appLang); applyUiLang();
      if (mode === 'hands') { stopHands(); startHands(); }
      buildSettings();
    });
    document.getElementById('vxHands').onchange = function (e) { setHands(e.target.checked); };
    var lb = document.getElementById('vxLocal'); if (lb) lb.onclick = function () { closeAll(); run({ type: 'installLocal' }, 1); };
  }

  /* ================= start ================= */
  applyUiLang(); if (isOffline()) checkLocal();
  window.addEventListener('offline', function () { checkLocal(); if (mode === 'hands') { stopHands(); } });
  window.addEventListener('online', function () { if (S.handsFree && SR && mode === 'off') setTimeout(startHands, 400); });
  if (S.handsFree && SR) setTimeout(startHands, 600);
  if (!store.get('vxSeen', false)) {
    store.set('vxSeen', true);
    setTimeout(function () { show(L('नया: बोलकर चलाइए', 'New: control it by voice'), L('माइक दबाइए और बोलिए: “गीता अध्याय दो श्लोक सैंतालीस”', 'Press the mic and say: “Gita chapter 2 verse 47”'), CHIPS().concat([HANDS_CHIP()]), 12000); }, 900);
  }
  /* for testing without a microphone: vachakVoice.run('धीरे पढ़ो'), vachakVoice.heard('वाचक रुको') */
  window.vachakVoice = {
    parse: parse,
    run: function (text) { var c = parse(text); if (c) run(c, 1); return c; },
    heard: function (text) { onHandsFinal([{ t: text, c: 0.9 }]); },
    state: function () { return { mode: mode, awaiting: awaiting, speaking: speaking, lang: S.appLang }; }
  };
  return { settingsHTML: settingsHTML, bindSettings: bindSettings, applyUiLang: applyUiLang };
})();
