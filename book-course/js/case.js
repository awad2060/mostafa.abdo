/* ============ شهر في شركة النور (ملحق 10) ============
   القارئ بيسجّل 25 عملية + 3 تسويات، كل قيد بيتصحّح قبل الترحيل،
   وميزان المراجعة بيتبني قدامه، وفي الآخر بنقارن بأرقام الكتاب.        */
(function () {
  'use strict';
  const R = window.TOOL_R;
  const A = () => window.APP;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => A().esc(s);
  const fmt = n => A().fmt(n);
  const r2 = n => Math.round(n * 100) / 100;
  const C = window.CASE_ALNOUR;
  const FAM = window.FAMILIES;
  const famOf = {}; C.accounts.forEach(([n, f]) => { famOf[n] = f; });
  const ORDER = C.accounts.map(a => a[0]);

  window.TOOLS_LIST.splice(2, 0, { id: 'case', icon: '', title: 'شهر في شركة النور', desc: 'الحالة الشاملة من ملحق (10): 25 عملية و3 تسويات، وفي الآخر بنقارن ميزانك وقوائمك بالكتاب.', chapter: 'ملحق (10)' });

  // مقارنة قيد المستخدم بالقيد الصح (بنجمع كل حساب بطرفه)
  function compare(expected, lines) {
    const want = {}, got = {};
    expected.forEach(([a, d, c]) => { want[a] = { side: d ? 'dr' : 'cr', amt: d || c }; });
    lines.filter(l => l.acc && (+l.dr || +l.cr)).forEach(l => {
      const side = +l.dr ? 'dr' : 'cr', amt = +l.dr || +l.cr;
      if (got[l.acc] && got[l.acc].side === side) got[l.acc].amt += amt; else got[l.acc] = { side, amt };
    });
    const notes = [];
    Object.entries(got).forEach(([a, g]) => {
      const w = want[a];
      if (!w) notes.push({ ok: false, t: `«${a}» مالوش مكان في القيد ده.` });
      else if (w.side !== g.side) notes.push({ ok: false, t: `«${a}» حطيته ${g.side === 'dr' ? 'مدين' : 'دائن'} — والصح ${w.side === 'dr' ? 'مدين' : 'دائن'}.` });
      else if (r2(w.amt) !== r2(g.amt)) notes.push({ ok: false, t: `«${a}» في الطرف الصح، بس المبلغ ${fmt(g.amt)} والصح ${fmt(w.amt)}.` });
      else notes.push({ ok: true, t: `«${a}» ${w.side === 'dr' ? 'مدين' : 'دائن'} ${fmt(w.amt)}` });
    });
    const missing = Object.keys(want).filter(a => !got[a]).length;
    if (missing) notes.push({ ok: false, t: missing === 1 ? 'ناقص حساب واحد في القيد.' : `ناقص ${missing} حسابات في القيد.` });
    return { ok: !missing && notes.every(n => n.ok), notes };
  }

  R.case = function (root) {
    const KEY = 'case-alnour';
    let st = A().store.get(KEY, null) || { started: false, i: 0, posted: [], first: 0, helped: 0 };
    let lines, result, tries;
    const save = () => A().store.set(KEY, st);
    const blank = () => { lines = [{ acc: '', dr: '', cr: '' }, { acc: '', dr: '', cr: '' }]; result = null; tries = 0; };
    blank();

    function balances() {
      const b = {}; ORDER.forEach(a => { b[a] = 0; });
      C.opening.forEach(([a, d, c]) => { b[a] += d - c; });
      st.posted.forEach(p => C.steps[p].entry.forEach(([a, d, c]) => { b[a] += d - c; }));
      return b;
    }
    const balCell = v => v === 0 ? '—' : `${fmt(Math.abs(v))} <span class="${v > 0 ? 'dr-t' : 'cr-t'}">${v > 0 ? 'م' : 'د'}</span>`;

    function tbHtml(compact) {
      const b = balances(); let D = 0, Cr = 0;
      const rows = ORDER.filter(a => b[a] !== 0).map(a => { const v = r2(b[a]); if (v > 0) D += v; else Cr -= v; return `<tr><td>${esc(a)}</td><td class="num">${v > 0 ? fmt(v) : ''}</td><td class="num">${v < 0 ? fmt(-v) : ''}</td></tr>`; }).join('');
      return `<table class="erp-grid ${compact ? 'tb-compact' : ''}"><thead><tr><th>الحساب</th><th class="num">مدين</th><th class="num">دائن</th></tr></thead><tbody>${rows}</tbody>
        <tfoot><tr><td>الإجمالي</td><td class="num">${fmt(D)}</td><td class="num">${fmt(Cr)}</td></tr></tfoot></table>
        <p class="${r2(D) === r2(Cr) ? 'balanced' : 'unbalanced'}" style="font-weight:700;margin:8px 12px;font-size:14px">${r2(D) === r2(Cr) ? '✓ متوازن' : 'مش متوازن'}</p>`;
    }

    /* ---------- البداية ---------- */
    function introView() {
      const tot = C.opening.reduce((a, r) => a + r[1], 0);
      return `<div class="case-intro">${A().faridSays(`<h4>أهلاً بيك في ${esc(C.company)}</h4><p>${esc(C.about)} النهارده 1 يناير، وإنت المحاسب. عندك 25 عملية حصلت في الشهر و3 تسويات آخر الشهر. سجّل كل قيد، ولو غلطت أنا هقولك فين. وفي الآخر هنقارن ميزانك وقوائمك بحل الكتاب بالمليم.</p>`, 'explain')}
        <h3>الأرصدة الافتتاحية (1 يناير)</h3>
        <div class="erp-scroll"><table class="erp-grid"><thead><tr><th>الحساب</th><th class="num">مدين</th><th class="num">دائن</th></tr></thead><tbody>
        ${C.opening.map(([a, d, c]) => `<tr><td>${esc(a)}</td><td class="num">${d ? fmt(d) : ''}</td><td class="num">${c ? fmt(c) : ''}</td></tr>`).join('')}</tbody>
        <tfoot><tr><td>الإجمالي</td><td class="num">${fmt(tot)}</td><td class="num">${fmt(tot)}</td></tr></tfoot></table></div>
        <div class="actions"><button class="btn" id="start">ابدأ الشهر</button></div></div>`;
    }

    /* ---------- عملية ---------- */
    function stepView() {
      const s = C.steps[st.i], n = st.i + 1, N = C.steps.length;
      const tD = r2(lines.reduce((a, l) => a + (+l.dr || 0), 0)), tC = r2(lines.reduce((a, l) => a + (+l.cr || 0), 0));
      const opts = v => `<option value="">— اختار —</option>${['asset', 'contra', 'liability', 'equity', 'drawings', 'revenue', 'contrarev', 'expense'].map(f => {
        const arr = C.accounts.filter(x => x[1] === f).map(x => x[0]); return arr.length ? `<optgroup label="${FAM[f].name}">${arr.map(a => `<option ${a === v ? 'selected' : ''}>${esc(a)}</option>`).join('')}</optgroup>` : '';
      }).join('')}`;
      const recent = st.posted.slice(-4).reverse().map(p => { const x = C.steps[p]; return `<li><span>${x.date.slice(8)}/1</span> ${esc(x.text.split('—')[0])}</li>`; }).join('');
      return `<div class="case-grid">
        <div>
          <div class="case-task ${s.adj ? 'adj' : ''}"><div class="ct-top"><span class="ct-n">${s.adj ? 'تسوية جردية' : 'عملية'} ${n} من ${N}</span><span class="ct-date">${s.date}</span></div>
            <p class="ct-text">${esc(s.text)}</p><span class="ct-doc">المستند: ${esc(s.doc)}</span>
            ${s.hint ? `<details class="ct-hint"><summary>محتاج تلميح؟</summary><p>${esc(s.hint)}</p></details>` : ''}</div>
          <div class="erp erp-mini-form"><div class="erp-title"><span>قيد يومية</span><span class="erp-status">JV-${String(n).padStart(4, '0')}</span></div>
            <div class="erp-scroll"><table class="erp-grid editable"><thead><tr><th>الحساب</th><th class="num" style="width:120px">مدين</th><th class="num" style="width:120px">دائن</th><th class="c-x"></th></tr></thead><tbody>
            ${lines.map((l, k) => `<tr><td><select data-i="${k}" data-f="acc" aria-label="الحساب">${opts(l.acc)}</select></td>
              <td><input type="number" min="0" step="any" class="num" inputmode="decimal" data-i="${k}" data-f="dr" value="${l.dr}" aria-label="مدين"></td>
              <td><input type="number" min="0" step="any" class="num" inputmode="decimal" data-i="${k}" data-f="cr" value="${l.cr}" aria-label="دائن"></td>
              <td class="c-x">${lines.length > 2 ? `<button class="del" data-rm="${k}" aria-label="امسح">×</button>` : ''}</td></tr>`).join('')}
            </tbody><tfoot><tr><td><button class="link-btn" id="addL">+ سطر</button></td><td class="num">${fmt(tD)}</td><td class="num">${fmt(tC)}</td><td></td></tr></tfoot></table></div></div>
          <div class="actions"><button class="btn" id="chk" ${tD > 0 && tD === tC ? '' : 'disabled'}>صحّح ورحّل</button>
            ${tries ? '<button class="btn ghost" id="ans">اعرض الحل ورحّله</button>' : ''}
            ${tD !== tC && (tD || tC) ? `<span class="unbalanced" style="font-size:14px">الفرق ${fmt(Math.abs(tD - tC))}</span>` : ''}</div>
          <div id="res">${result ? `<div class="feedback bad">${A().faridSays(`<h4>لسه مش مظبوط — المحاولة ${tries}</h4><ul class="chk-list">${result.notes.map(x => `<li class="${x.ok ? 'y' : 'n'}">${esc(x.t)}</li>`).join('')}</ul>`, 'think')}</div>` : ''}</div>
          ${recent ? `<div class="case-recent"><b>آخر قيود اترحّلت</b><ul>${recent}</ul></div>` : ''}
        </div>
        <aside class="case-side"><div class="erp"><div class="erp-title-bar">ميزان المراجعة — لحظة بلحظة</div>${tbHtml(true)}</div>
          <div class="case-stats"><span>صح من أول مرة: <b>${st.first}</b></span><span>بمساعدة: <b>${st.helped}</b></span></div>
          <button class="link-btn" id="restart">ابدأ الحالة من الأول</button></aside>
      </div>`;
    }

    /* ---------- النتيجة ---------- */
    function endView() {
      const b = balances(), bal = a => (FAM[famOf[a]].nature === 'dr' ? b[a] : -b[a]);
      let D = 0, Cr = 0; ORDER.forEach(a => { const v = r2(b[a]); if (v > 0) D += v; else Cr -= v; });
      const sales = bal('المبيعات'), ret = bal('مردودات المبيعات'), netSales = sales - ret, cogs = bal('تكلفة المبيعات'), gross = netSales - cogs;
      const opexNames = ['مصروف الرواتب', 'مصروف التأمينات (حصة الشركة)', 'مصروف الإيجار', 'كهرباء ومياه', 'مصروفات نثرية', 'صيانة', 'خصم مسموح به', 'مصروف الإهلاك', 'مصروف خسائر ائتمان', 'مصروفات بنكية'];
      const opex = opexNames.reduce((a, n) => a + bal(n), 0), gain = bal('أرباح بيع أصول'), interest = bal('مصروف فوائد');
      const net = r2(gross - opex + gain - interest);
      const assets = ['البنك', 'الصندوق', 'العملاء', 'المخزون', 'مصروفات مقدمة', 'عهد العاملين', 'الأجهزة'].reduce((a, n) => a + bal(n), 0) - bal('مخصص خسائر ائتمان') - bal('مجمع إهلاك الأجهزة');
      const liab = ['الموردون', 'مصروفات مستحقة', 'فوائد مستحقة', 'التأمينات المستحقة', 'قروض بنكية'].reduce((a, n) => a + bal(n), 0);
      const equity = bal('رأس المال') + bal('الأرباح المحتجزة') + net - bal('المسحوبات الشخصية');
      const cash = bal('البنك') + bal('الصندوق');
      const K = C.book;
      const cmp = [['إجمالي ميزان المراجعة', D, K.tb], ['صافي المبيعات', netSales, K.netSales], ['مجمل الربح', gross, K.gross], ['المصروفات التشغيلية', opex, K.opex],
        ['صافي ربح الشهر', net, K.net], ['إجمالي الأصول', assets, K.assets], ['إجمالي الالتزامات', liab, K.liabilities], ['حقوق الملكية', equity, K.equity], ['النقدية آخر الشهر', cash, K.cash]];
      const allOk = cmp.every(([, a, b2]) => r2(a) === b2);
      const row = (n, v, neg) => `<tr><td>${n}</td><td class="num">${neg ? '(' + fmt(v) + ')' : fmt(v)}</td></tr>`;
      return `<div class="case-end">${A().faridSays(`<h4>${allOk ? 'برافو يا محاسب! أرقامك طابقت الكتاب بالمليم' : 'خلّصت الشهر — قارن أرقامك بالكتاب'}</h4>
          <p>سجّلت ${C.steps.length} قيد: ${st.first} صح من أول محاولة، و${st.helped} بمساعدة.</p>`, allOk ? 'happy' : 'explain')}
        <h3>المقارنة بحل الكتاب</h3>
        <div class="erp-scroll"><table class="erp-grid"><thead><tr><th>البند</th><th class="num">أرقامك</th><th class="num">الكتاب</th><th></th></tr></thead><tbody>
          ${cmp.map(([n, a, b2]) => `<tr><td>${n}</td><td class="num">${fmt(a)}</td><td class="num">${fmt(b2)}</td><td>${r2(a) === b2 ? '<span class="balanced">✓</span>' : '<span class="unbalanced">✗</span>'}</td></tr>`).join('')}</tbody></table></div>
        <div class="two-col" style="margin-top:18px">
          <div><h3>قائمة الدخل — يناير</h3><table class="erp-grid"><tbody>
            ${row('المبيعات', sales)}${row('يُخصم: مردودات المبيعات', ret, true)}<tr class="subtotal"><td>صافي المبيعات</td><td class="num">${fmt(netSales)}</td></tr>
            ${row('يُخصم: تكلفة المبيعات', cogs, true)}<tr class="subtotal"><td>مجمل الربح</td><td class="num">${fmt(gross)}</td></tr>
            ${opexNames.map(n => row(n, bal(n), true)).join('')}<tr class="subtotal"><td>إجمالي المصروفات التشغيلية</td><td class="num">(${fmt(opex)})</td></tr>
            ${row('يُضاف: أرباح بيع أصول', gain)}${row('يُخصم: فوائد', interest, true)}<tr class="subtotal"><td>صافي ربح الشهر</td><td class="num">${fmt(net)}</td></tr></tbody></table></div>
          <div><h3>ميزان المراجعة بعد التسويات</h3>${tbHtml(false)}</div></div>
        <div class="callout tip" style="margin-top:16px">${A().faridSays('بص على الرقمين دول: مجمل الربح 102,000 بس صافي الربح 2,900 بس. الرواتب والتأمينات لوحدهم 70,800. الشركة «شغالة» بس مش «مربحة» — ودي الحكاية اللي المفروض تحكيها للإدارة. اقرا التحليل الكامل في ملحق (10).', 'think')}</div>
        <div class="actions"><button class="btn" id="restart">ابدأ الحالة من الأول</button><a class="btn ghost" href="#/read/${(A().chapters.find(c => c.title.includes('ملحق (10)')) || {}).id || ''}">اقرا الحل والتحليل في الكتاب</a></div></div>`;
    }

    function draw() {
      const done = st.posted.length, N = C.steps.length;
      root.innerHTML = `<div class="case-head"><div><b>${esc(C.company)}</b><span>يناير 2026 · الجرد المستمر</span></div>
        <div class="case-prog"><div class="bar"><i style="width:${Math.round(done / N * 100)}%"></i></div><span>${done} / ${N}</span></div></div>
        ${!st.started ? introView() : st.i >= N ? endView() : stepView()}`;
      bind();
    }
    function bind() {
      const s0 = $('#start', root); if (s0) s0.onclick = () => { st.started = true; save(); draw(); };
      root.querySelectorAll('#restart').forEach(b => b.onclick = () => { st = { started: true, i: 0, posted: [], first: 0, helped: 0 }; save(); blank(); draw(); window.scrollTo(0, 0); });
      if (!st.started || st.i >= C.steps.length) return;
      root.querySelectorAll('[data-f]').forEach(el => el.addEventListener('change', () => {
        const l = lines[+el.dataset.i]; l[el.dataset.f] = el.value;
        if (el.dataset.f === 'dr' && +el.value) l.cr = '';
        if (el.dataset.f === 'cr' && +el.value) l.dr = '';
        draw();
      }));
      root.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { lines.splice(+b.dataset.rm, 1); draw(); });
      $('#addL', root).onclick = () => { lines.push({ acc: '', dr: '', cr: '' }); draw(); };
      const post = helped => {
        st.posted.push(st.i); st.i++;
        if (helped) st.helped++; else if (tries === 0) st.first++;
        save(); blank(); draw();
      };
      $('#chk', root).onclick = () => {
        const r = compare(C.steps[st.i].entry, lines);
        if (r.ok) { A().toast(tries === 0 ? 'صح من أول مرة! اترحّل' : 'صح — اترحّل'); post(false); }
        else { tries++; result = r; draw(); }
      };
      const an = $('#ans', root); if (an) an.onclick = () => {
        const e = C.steps[st.i].entry;
        A().toast('اترحّل القيد الصح — بص عليه في الميزان');
        lines = e.map(([a, d, c]) => ({ acc: a, dr: d || '', cr: c || '' }));
        post(true);
      };
    }
    draw();
  };
})();
