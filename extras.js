/* Cloud Gold - extras.js
   1) نقطة صغيرة لحالة الحفظ.
   2) رابط "نسيت كلمة المرور؟" في شاشة الدخول + شاشة تعيين كلمة مرور جديدة.
   للتراجع: احذف سطر <script src="extras.js"></script> من index.html. */
(function () {
  var U = 'https://eijqkqdjkgfseykghofj.supabase.co';
  var K = 'sb_publishable_1eapR9qprPKILPltpiNwaQ_aevcqLr6';
  var APP = 'https://zbggk4565.github.io/CLoud-Gold-/';
  var DY = 'cg_dirty';
  var FONT = 'system-ui,Tahoma,Arial,sans-serif';
  var pill, dirtySince = 0, lastSaved = 0, wasDirty = null;

  function isDirty() { try { return localStorage.getItem(DY) === '1'; } catch (e) { return false; } }
  function $(id) { return document.getElementById(id); }

  /* ---------- 1) مؤشر الحفظ ---------- */
  function exitBtn() {
    var bs = document.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) if (bs[i].textContent === 'خروج ☁') return bs[i];
    return null;
  }
  function build() {
    if (pill) return;
    pill = document.createElement('span');
    pill.style.cssText = 'position:fixed;top:6px;left:72px;z-index:60;display:none;font-size:10px;line-height:1;padding:3px 6px;border-radius:10px;border:1px solid #e6dcc3;background:#fff;color:#7a6f5a;direction:rtl;font-family:' + FONT + ';opacity:.9';
    document.body.appendChild(pill);
  }
  function setPill(txt, bg, fg, bd) {
    pill.textContent = txt; pill.style.background = bg; pill.style.color = fg; pill.style.borderColor = bd;
  }
  function tickPill() {
    build();
    var shown = !!exitBtn();
    pill.style.display = shown ? 'inline-block' : 'none';
    if (!shown) return;
    var d = isDirty();
    if (wasDirty === null) { wasDirty = d; if (!d) lastSaved = Date.now(); else dirtySince = Date.now(); }
    if (d && !wasDirty) dirtySince = Date.now();
    if (!d && wasDirty) lastSaved = Date.now();
    wasDirty = d;
    if (!navigator.onLine) setPill('⚠ لا إنترنت', '#fdecea', '#8a1c12', '#e0a39c');
    else if (d && Date.now() - dirtySince > 60000) setPill('⚠ لم يُحفظ بعد', '#fdecea', '#8a1c12', '#e0a39c');
    else if (d) setPill('⏳ جارٍ الحفظ…', '#fff3cd', '#5c4400', '#e0c36a');
    else setPill('✓', '#e8f5e9', '#1b5e20', '#a5d6a7');
  }

  /* ---------- 2) نسيت كلمة المرور ---------- */
  function say(el, txt, ok) { el.textContent = txt; el.style.color = ok ? '#2e7d32' : '#c62828'; }

  function addForgotLink() {
    if (!$('cgb') || $('cg_forgot')) return;
    var msg = $('cgm');
    var a = document.createElement('p');
    a.textContent = 'نسيت كلمة المرور؟';
    a.style.cssText = 'text-align:center;color:#8a6508;text-decoration:underline;font-size:14px;margin:14px 0 0;padding:6px';
    a.onclick = function () {
      var em = ($('cge') && $('cge').value || '').trim();
      if (!em || em.indexOf('@') < 1) { if (msg) say(msg, 'اكتب بريدك الإلكتروني في الخانة أعلاه ثم اضغط هنا', false); return; }
      if (msg) say(msg, 'جارٍ الإرسال…', true);
      fetch(U + '/auth/v1/recover?redirect_to=' + encodeURIComponent(APP), {
        method: 'POST',
        headers: { 'apikey': K, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: em })
      }).then(function (r) {
        if (r.status === 429) { if (msg) say(msg, 'محاولات كثيرة، انتظر دقيقة ثم حاول مجددًا', false); return; }
        if (!r.ok) { if (msg) say(msg, 'تعذّر الإرسال، تحقق من البريد والإنترنت', false); return; }
        if (msg) say(msg, 'إن كان هذا البريد مسجّلًا فقد أُرسل إليه رابط تعيين كلمة المرور. افحص الوارد والبريد المزعج (Spam).', true);
      }).catch(function () { if (msg) say(msg, 'لا اتصال بالإنترنت', false); });
    };
    var lk = 'color:#8a6508;text-decoration:underline;font-size:14px;margin:0;padding:6px 4px;direction:rtl;text-align:right';
    a.style.cssText = lk;
    var c = document.createElement('p');
    c.textContent = '🔑 كلمة مرور جديدة';
    c.style.cssText = lk;
    c.onclick = function () { openChange(($('cge') && $('cge').value || '').trim()); };
    var wrap = document.createElement('div');
    wrap.id = 'cg_forgot';
    wrap.style.cssText = 'margin:2px 0 6px';
    wrap.appendChild(c);
    wrap.appendChild(a);
    var pw = $('cgp');
    if (pw && pw.parentNode) pw.parentNode.insertBefore(wrap, pw.nextSibling);
    else $('cgb').parentNode.insertBefore(wrap, $('cgb'));
  }

  function recoveryParams() {
    var h = location.hash || '';
    if (h.length < 2) return null;
    var p = {};
    h.slice(1).split('&').forEach(function (kv) {
      var i = kv.indexOf('=');
      if (i > 0) p[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' '));
    });
    return p;
  }
  function clearHash() { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }

  function modal(html) {
    var ov = $('cg_rec');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'cg_rec';
      ov.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:100000;background:#faf7f0;display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl;font-family:' + FONT + ';color:#2a2418';
      document.body.appendChild(ov);
    }
    ov.innerHTML = html;
    return ov;
  }

  function checkRecovery() {
    var p = recoveryParams();
    if (!p) return;
    if (p.error || p.error_code) {
      clearHash();
      var ov0 = modal('<div style="width:100%;max-width:360px;text-align:center"><h2>الرابط غير صالح</h2><p>انتهت صلاحية رابط الاستعادة أو سبق استخدامه. اطلب رابطًا جديدًا من شاشة الدخول.</p><button id="cg_rx" style="width:100%;padding:12px;border:0;border-radius:8px;background:#8a6508;color:#fff;font-size:16px;font-weight:700">حسنًا</button></div>');
      $('cg_rx').onclick = function () { ov0.remove(); };
      return;
    }
    if (p.type !== 'recovery' || !p.access_token) return;
    var token = p.access_token;
    clearHash();
    var st = 'width:100%;padding:12px;margin:6px 0;border:1px solid #e6dcc3;border-radius:8px;font-size:16px;direction:ltr;box-sizing:border-box';
    modal('<div style="width:100%;max-width:360px"><h2 style="text-align:center">كلمة مرور جديدة 🔐</h2><input id="cg_p1" type="password" placeholder="كلمة المرور الجديدة (8 أحرف أو أكثر)" style="' + st + '"><input id="cg_p2" type="password" placeholder="أعد كتابتها" style="' + st + '"><button id="cg_ps" style="width:100%;padding:12px;margin-top:8px;border:0;border-radius:8px;background:#8a6508;color:#fff;font-size:16px;font-weight:700">حفظ</button><p id="cg_pm" style="text-align:center;color:#c62828"></p></div>');
    $('cg_ps').onclick = function () {
      var a = $('cg_p1').value, b = $('cg_p2').value, m = $('cg_pm');
      if (a.length < 8) { say(m, 'كلمة المرور قصيرة (8 أحرف على الأقل)', false); return; }
      if (a !== b) { say(m, 'كلمتا المرور غير متطابقتين', false); return; }
      say(m, 'جارٍ الحفظ…', true);
      fetch(U + '/auth/v1/user', {
        method: 'PUT',
        headers: { 'apikey': K, 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: a })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) { say(m, String((j && (j.msg || j.message || j.error_description)) || 'تعذّر الحفظ، اطلب رابطًا جديدًا'), false); return; }
          modal('<div style="width:100%;max-width:360px;text-align:center"><h2>تم تغيير كلمة المرور ✓</h2><p>سجّل الدخول الآن بكلمة المرور الجديدة.</p><button id="cg_pd" style="width:100%;padding:12px;border:0;border-radius:8px;background:#8a6508;color:#fff;font-size:16px;font-weight:700">متابعة</button></div>');
          $('cg_pd').onclick = function () { location.reload(); };
        });
      }).catch(function () { say(m, 'لا اتصال بالإنترنت', false); });
    };
  }

  /* ---------- تغيير كلمة المرور من داخل التطبيق ---------- */
  var keyBtn;
  function buildKey() {
    if (keyBtn) return;
    keyBtn = document.createElement('button');
    keyBtn.textContent = '🔑';
    keyBtn.title = 'تغيير كلمة المرور';
    keyBtn.style.cssText = 'position:fixed;top:6px;left:72px;z-index:60;display:none;font-size:11px;line-height:1;padding:3px 7px;border:1px solid #e6dcc3;border-radius:10px;background:#fff;color:#7a6f5a;opacity:.8';
    keyBtn.onclick = function () { openChange(); };
    document.body.appendChild(keyBtn);
  }
  function openChange(prefill) {
    var st = 'width:100%;padding:12px;margin:6px 0;border:1px solid #e6dcc3;border-radius:8px;font-size:16px;direction:ltr;box-sizing:border-box';
    var em = (typeof prefill === 'string' && prefill) ? prefill : '';
    if (!em) { try { em = sessionStorage.getItem('cg_email') || ''; } catch (e) {} }
    var ov = modal('<div style="width:100%;max-width:360px"><h2 style="text-align:center">تغيير كلمة المرور 🔑</h2>'
      + '<input id="cg_ce" type="email" placeholder="البريد الإلكتروني" value="' + em.replace(/"/g, '') + '" style="' + st + '">'
      + '<input id="cg_cp" type="password" placeholder="كلمة المرور الحالية" style="' + st + '">'
      + '<input id="cg_n1" type="password" placeholder="كلمة المرور الجديدة (8 أحرف أو أكثر)" style="' + st + '">'
      + '<input id="cg_n2" type="password" placeholder="أعد كتابة الجديدة" style="' + st + '">'
      + '<button id="cg_cs" style="width:100%;padding:12px;margin-top:8px;border:0;border-radius:8px;background:#8a6508;color:#fff;font-size:16px;font-weight:700">حفظ</button>'
      + '<button id="cg_cx" style="width:100%;padding:10px;margin-top:6px;border:1px solid #e6dcc3;border-radius:8px;background:#fff;color:#7a6f5a;font-size:15px">إلغاء</button>'
      + '<p id="cg_cm" style="text-align:center;color:#c62828"></p></div>');
    $('cg_cx').onclick = function () { ov.remove(); };
    $('cg_cs').onclick = function () {
      var e = $('cg_ce').value.trim(), cur = $('cg_cp').value, a = $('cg_n1').value, b = $('cg_n2').value, m = $('cg_cm');
      if (!e || e.indexOf('@') < 1) { say(m, 'اكتب بريدك الإلكتروني', false); return; }
      if (!cur) { say(m, 'اكتب كلمة المرور الحالية', false); return; }
      if (a.length < 8) { say(m, 'كلمة المرور الجديدة قصيرة (8 أحرف على الأقل)', false); return; }
      if (a !== b) { say(m, 'كلمتا المرور الجديدتان غير متطابقتين', false); return; }
      if (a === cur) { say(m, 'الجديدة مثل الحالية، اختر كلمة مختلفة', false); return; }
      say(m, 'جارٍ التحقق…', true);
      /* نتحقق من الحالية بتسجيل دخول مؤقت منفصل، ولا نلمس جلسة التطبيق الحالية */
      fetch(U + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { 'apikey': K, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: e, password: cur })
      }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (x) {
          if (!x.ok || !x.j.access_token) { say(m, 'البريد أو كلمة المرور الحالية غير صحيحة', false); return; }
          say(m, 'جارٍ الحفظ…', true);
          return fetch(U + '/auth/v1/user', {
            method: 'PUT',
            headers: { 'apikey': K, 'Authorization': 'Bearer ' + x.j.access_token, 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: a })
          }).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (j) {
              if (!r.ok) { say(m, String((j && (j.msg || j.message || j.error_description)) || 'تعذّر الحفظ'), false); return; }
              say(m, 'تم تغيير كلمة المرور ✓', true);
              $('cg_cs').style.display = 'none';
              $('cg_cx').textContent = 'إغلاق';
            });
          });
        }).catch(function () { say(m, 'لا اتصال بالإنترنت', false); });
    };
  }
  function tickKey() {
    buildKey();
    var shown = !!exitBtn();
    keyBtn.style.display = shown ? 'inline-block' : 'none';
    if (shown && pill) pill.style.left = '104px';
  }

  function tick() { tickPill(); tickKey(); addForgotLink(); }
  function start() { checkRecovery(); tick(); setInterval(tick, 700); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
