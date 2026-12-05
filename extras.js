/* Cloud Gold - extras.js
   إضافات آمنة: مؤشر حالة الحفظ + زر نسخة احتياطية (تصدير).
   لا يغيّر cloud.js ولا index.html سوى سطر <script> واحد.
   للتراجع: احذف سطر السكربت من index.html. */
(function () {
  var DY = 'cg_dirty', LS = 'cg1', LB = 'cg_last_backup';
  var WEEK = 7 * 24 * 3600 * 1000;
  var box, pill, btn;
  var dirtySince = 0, lastSaved = 0, wasDirty = null;

  function isDirty() { try { return localStorage.getItem(DY) === '1'; } catch (e) { return false; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(t) { var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }

  function exitBtn() {
    var bs = document.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) if (bs[i].textContent === 'خروج ☁') return bs[i];
    return null;
  }

  function build() {
    if (box) return;
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;top:6px;left:78px;z-index:60;display:none;gap:4px;align-items:center;direction:rtl;font-family:system-ui,Tahoma,Arial,sans-serif';
    pill = document.createElement('span');
    pill.style.cssText = 'font-size:11px;padding:3px 8px;border-radius:10px;border:1px solid #e6dcc3;background:#fff;color:#7a6f5a';
    btn = document.createElement('button');
    btn.style.cssText = 'font-size:11px;padding:3px 8px;border:1px solid #e6dcc3;border-radius:10px;background:#fff;color:#7a6f5a';
    btn.textContent = '💾 نسخة احتياطية';
    btn.onclick = exportBackup;
    box.appendChild(pill);
    box.appendChild(btn);
    document.body.appendChild(box);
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
    box.style.display = shown ? 'flex' : 'none';
    if (!shown) return;

    var d = isDirty();
    if (wasDirty === null) { wasDirty = d; if (!d) lastSaved = Date.now(); if (d) dirtySince = Date.now(); }
    if (d && !wasDirty) dirtySince = Date.now();
    if (!d && wasDirty) lastSaved = Date.now();
    wasDirty = d;

    if (!navigator.onLine) {
      setPill('⚠ لا إنترنت — محفوظ على هذا الهاتف فقط', '#fdecea', '#8a1c12', '#e0a39c');
    } else if (d && Date.now() - dirtySince > 60000) {
      setPill('⚠ لم يُحفظ في السحابة بعد', '#fdecea', '#8a1c12', '#e0a39c');
    } else if (d) {
      setPill('⏳ جارٍ الحفظ…', '#fff3cd', '#5c4400', '#e0c36a');
    } else {
      setPill('✓ تم الحفظ' + (lastSaved ? ' ' + clock(lastSaved) : ''), '#e8f5e9', '#1b5e20', '#a5d6a7');
    }

    var last = 0;
    try { last = Number(localStorage.getItem(LB) || 0); } catch (e) {}
    var due = !last || (Date.now() - last > WEEK);
    btn.textContent = due ? '💾 نسخة احتياطية (مستحقة)' : '💾 نسخة احتياطية';
    btn.style.background = due ? '#fff3cd' : '#fff';
    btn.style.color = due ? '#5c4400' : '#7a6f5a';
    btn.style.borderColor = due ? '#e0c36a' : '#e6dcc3';
  }

  function exportBackup() {
    var raw = null, data = null;
    try { raw = localStorage.getItem(LS); data = JSON.parse(raw || 'null'); } catch (e) {}
    if (!data || typeof data !== 'object') { alert('لا توجد بيانات لتصديرها.'); return; }
    var company = data.company ? String(data.company) : '';
    var now = new Date();
    var stamp = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    var out = {
      app: 'CloudGold',
      type: 'backup',
      exported_at: now.toISOString(),
      company: company,
      data: data
    };
    var blob = new Blob([JSON.stringify(out)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'cloud-gold-backup-' + stamp + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 2000);
    try { localStorage.setItem(LB, String(Date.now())); } catch (e) {}
    setTimeout(tick, 100);
  }

  function start() { tick(); setInterval(tick, 1000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
