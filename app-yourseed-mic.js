/* YourSeed: kullanıcı kapatana kadar açık kalan dikte.
   Tarayıcı bir oturumu kendiliğinden bitirince (sessizlik, süre sınırı) yenisi hemen başlatılır.
   Her oturum başladığı andaki hedefi taşır; geç gelen sonuç böylece doğru soruya yazılır. */
window.YSMic = function (cb) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  // Android'de sürekli kipte sonuçlar yineleniyor; orada kısa oturumlar art arda açılır.
  const isAndroid = /Android/i.test(navigator.userAgent);
  const MAX_FAILS = 6;
  let wanted = false, session = null, target = null, lang = 'en-US', local = false;
  let fails = 0, timer = 0, state = 'off';

  const set = (next, message) => { state = next; cb.state(next, message || ''); };

  function off(message) {
    wanted = false;
    clearTimeout(timer);
    const old = session;
    session = null;
    if (old) { try { old.rec.stop(); } catch { /* zaten durmuş */ } }
    set('off', message);
  }

  function open() {
    clearTimeout(timer);
    if (!wanted || session) return;
    const rec = new SR();
    const me = { rec, target, began: Date.now(), heard: false, interim: '', error: '', done: 0 };
    session = me;
    rec.lang = lang;
    rec.continuous = !isAndroid;
    rec.interimResults = true;
    if (local) rec.processLocally = true;

    rec.onstart = () => { if (session === me) set('on'); };
    rec.onresult = event => {
      me.heard = true;
      fails = 0;
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (!event.results[i].isFinal) interim += text;
        else if (i >= me.done) { me.done = i + 1; cb.final(me.target, text); }
      }
      me.interim = interim;
      cb.interim(me.target, interim);
    };
    rec.onerror = event => { me.error = event.error; };
    rec.onend = () => {
      // Kesinleşmeden biten sözü kaybetme
      if (me.interim.trim()) cb.final(me.target, me.interim);
      me.interim = '';
      cb.interim(me.target, '');
      if (session === me) session = null;
      else if (session) return;
      if (wanted) again(me);
    };
    try { rec.start(); } catch { session = null; again({ error: 'start', began: Date.now() }); }
  }

  function again(last) {
    const error = last.error;
    if (document.hidden && ['not-allowed', 'service-not-allowed', 'aborted'].includes(error)) {
      set('paused', 'pausedHidden');
      return;
    }
    if (error === 'not-allowed') return off('errDenied');
    if (error === 'service-not-allowed') return off(local ? 'errLocal' : 'errService');
    if (error === 'audio-capture') return off('errNoMic');
    if (error === 'language-not-supported') return off(local ? 'errLocal' : 'errLang');

    const quick = !last.heard && !last.moved && Date.now() - last.began < 1500;
    if (!quick && error !== 'network') { fails = 0; return open(); }
    fails += 1;
    if (fails > MAX_FAILS) return off('errNetwork');
    if (fails > 1) set('starting');
    timer = setTimeout(open, Math.min(4000, 250 * 2 ** (fails - 1)));
  }

  // Oturumu kapatıp yeni hedef ya da dille sürdür
  function renew() {
    if (!session) return;
    session.moved = true;
    try { session.rec.stop(); } catch { /* onend zaten gelecek */ }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && wanted && !session) { fails = 0; open(); }
  });
  window.addEventListener('pagehide', () => { if (wanted) off(); });

  return {
    supported: Boolean(SR),
    get on() { return wanted; },
    get state() { return state; },
    get target() { return target; },
    start(id) {
      target = id;
      if (wanted) return renew();
      wanted = true;
      fails = 0;
      set('starting');
      open();
    },
    stop() { off(); },
    move(id) { if (id !== target) { target = id; renew(); } },
    setLang(code) { if (code !== lang) { lang = code; renew(); } },
    setLocal(value) { local = value; },
    // 'unavailable' | 'downloadable' | 'downloading' | 'available'
    async localStatus(code) {
      if (!SR || !SR.available || !SR.install) return 'unavailable';
      try { return await SR.available({ langs: [code], processLocally: true }); } catch { return 'unavailable'; }
    },
    async installLocal(code) {
      try { return await SR.install({ langs: [code], processLocally: true }); } catch { return false; }
    }
  };
};
