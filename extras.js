/* Cloud Gold - extras.js
   مؤشر صغير لحالة الحفظ فقط (بدون أي زر).
   للتراجع: احذف سطر <script src="extras.js"></script> من index.html. */
(function () {
  var DY = 'cg_dirty';
  var pill, dirtySince = 0, lastSaved = 0, wasDirty = null;

  function isDirty() { try { return localStorage.getItem(DY) === '1'; } catch (e) { return false; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(t) { var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }

  function exitBtn() {
    var bs = document.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) if (bs[i].textContent === 'خروج ☁') return bs[i];
    return null;
  }

  function build() {
    if (pill) return;
    pill = document.createElement('span');
    pill.style.cssText = 'position:fixed;top:6px;left:72px;z-index:60;display:none;font-size:10px;line-height:1;padding:3px 6px;border-radius:10px;border:1px solid #e6dcc3;background:#fff;color:#7a6f5a;direction:rtl;font-family:system-ui,Tahoma,Arial,sans-serif;opacity:.9';
    document.body.appendChild(pill);
  }

  function setPill(txt, bg, fg, bd) {
    pill.textContent = txt;
    pill.style.background = bg;
    pill.style.color = fg;
    pill.style.borderColor = bd;
  }

  function tick() {
    build();
    var shown = !!exitBtn();
    pill.style.display = shown ? 'inline-block' : 'none';
    if (!shown) return;

    var d = isDirty();
    if (wasDirty === null) { wasDirty = d; if (!d) lastSaved = Date.now(); else dirtySince = Date.now(); }
    if (d && !wasDirty) dirtySince = Date.now();
    if (!d && wasDirty) lastSaved = Date.now();
    wasDirty = d;

    if (!navigator.onLine) {
      setPill('⚠ لا إنترنت', '#fdecea', '#8a1c12', '#e0a39c');
    } else if (d && Date.now() - dirtySince > 60000) {
      setPill('⚠ لم يُحفظ بعد', '#fdecea', '#8a1c12', '#e0a39c');
    } else if (d) {
      setPill('⏳ جارٍ الحفظ…', '#fff3cd', '#5c4400', '#e0c36a');
    } else {
      setPill('✓', '#e8f5e9', '#1b5e20', '#a5d6a7');
    }
  }

  function start() { tick(); setInterval(tick, 1000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
