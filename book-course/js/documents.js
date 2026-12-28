/* ============ من المستند للقيد ============
   بيعرض مستند شبه الحقيقي (فاتورة، سند، إشعار بنكي، شيك...) والقارئ يسجّل قيده،
   وبعدين بيتصحّح سطر بسطر مع شرح أستاذ فريد.                                    */
(function () {
  'use strict';
  const R = window.TOOL_R;
  const A = () => window.APP;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => A().esc(s);
  const fmt = n => A().fmt(n);
  const ACC = window.ACCOUNTS, FAM = window.FAMILIES;
  const code = a => (window.ACC_CODES || {})[a] || '';
  const r2 = n => Math.round(n * 100) / 100;
  const COMPANY = 'شركة سعيد للتجارة';

  window.TOOLS_LIST.splice(1, 0, { id: 'docs', icon: '', title: 'من المستند للقيد', desc: 'فواتير وسندات وإشعارات بنك وشيكات زي اللي هتشوفها في الشغل — اقرا المستند وسجّل قيده.', chapter: 'الباب التالت والرابع' });

  /* ---------- رسم المستندات ---------- */
  const sum = items => items.reduce((a, it) => a + it[1] * it[2], 0);
  function docHtml(d) {
    const x = d.doc;
    const head = (title, sub) => `<div class="paper-head"><div class="ph-co"><span class="ph-logo"></span><div><b>${esc(x.from || x.bank || x.company || COMPANY)}</b><small>${sub || 'س.ت: 12345 · ب.ض: 456-789-123'}</small></div></div><div class="ph-title">${title}</div></div>`;
    const meta = rows => `<div class="paper-meta">${rows.map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
    const sign = labels => `<div class="paper-sign">${labels.map(l => `<div><span>${l}</span><i></i></div>`).join('')}</div>`;
    if (d.type.startsWith('invoice')) {
      const net = sum(x.items), vat = r2(net * x.vat / 100);
      return `<div class="paper invoice">${head('فاتورة ضريبية', 'رقم التسجيل الضريبي: 200-345-678')}
        ${meta([['رقم الفاتورة', x.no], ['التاريخ', x.date], ['العميل', x.to], ['شروط الدفع', x.terms]])}
        <table class="paper-table"><thead><tr><th>البيان</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>
        ${x.items.map(it => `<tr><td>${esc(it[0])}</td><td>${fmt(it[1])}</td><td>${fmt(it[2])}</td><td>${fmt(it[1] * it[2])}</td></tr>`).join('')}</tbody>
        <tfoot><tr><td colspan="3">الإجمالي قبل الضريبة</td><td>${fmt(net)}</td></tr><tr><td colspan="3">ضريبة القيمة المضافة ${x.vat}%</td><td>${fmt(vat)}</td></tr>
        <tr class="grand"><td colspan="3">الإجمالي المستحق</td><td>${fmt(net + vat)} ج.م</td></tr></tfoot></table>
        ${sign(['المستلم', 'الختم'])}<span class="stamp">${x.terms.startsWith('نقدي') || x.terms.includes('مدفوعة') ? 'مدفوعة' : 'آجل'}</span></div>`;
    }
    if (d.type === 'receipt' || d.type === 'payment') {
      const r = d.type === 'receipt';
      return `<div class="paper voucher ${r ? 'in' : 'out'}">${head(r ? 'سند قبض' : 'سند صرف')}
        ${meta([['رقم السند', x.no], ['التاريخ', x.date]])}
        <div class="v-amount"><span>المبلغ</span><b>${fmt(x.amount)} ج.م</b></div>
        <div class="v-lines"><p><span>${r ? 'استلمنا من' : 'صُرف إلى'}:</span> ${esc(x.party)}</p><p><span>طريقة ${r ? 'السداد' : 'الصرف'}:</span> ${esc(x.method)}</p><p><span>وذلك عن:</span> ${esc(x.reason)}</p></div>
        ${sign(r ? ['أمين الخزينة', 'المحاسب'] : ['المستلم', 'أمين الخزينة', 'المدير المالي'])}</div>`;
    }
    if (d.type.startsWith('bank')) {
      const cr = d.type === 'bank-credit';
      return `<div class="paper bank">${head(cr ? 'إشعار إضافة' : 'إشعار خصم', 'Credit / Debit Advice')}
        ${meta([['رقم الإشعار', x.no], ['التاريخ', x.date], ['اسم العميل', COMPANY], ['رقم الحساب', x.account]])}
        <div class="v-amount ${cr ? 'plus' : 'minus'}"><span>${cr ? 'تمت إضافة مبلغ لحسابكم' : 'تم خصم مبلغ من حسابكم'}</span><b>${cr ? '+' : '−'} ${fmt(x.amount)} ج.م</b></div>
        <div class="v-lines"><p><span>البيان:</span> ${esc(x.reason)}</p></div><p class="paper-note">هذا الإشعار صادر إلكترونياً ولا يحتاج إلى توقيع.</p></div>`;
    }
    if (d.type === 'cheque') {
      return `<div class="paper cheque"><div class="chq-top"><b>${esc(x.bank)}</b><span>رقم الشيك ${esc(x.no)}</span><span>التاريخ: ${esc(x.date)}</span></div>
        <div class="chq-line"><span>ادفعوا لأمر:</span> <b>${esc(x.payee)}</b></div>
        <div class="chq-line"><span>مبلغ وقدره:</span> ${esc(x.words)}</div>
        <div class="chq-amount">${fmt(x.amount)} ج.م</div>
        <div class="chq-foot"><span>${COMPANY} — حساب جاري 0123-456789-001</span><span class="chq-sign">التوقيع</span></div></div>`;
    }
    if (d.type === 'utility') {
      return `<div class="paper utility">${head('فاتورة استهلاك كهرباء', 'خدمة العملاء: 121')}
        ${meta([['رقم الفاتورة', x.no], ['المشترك', COMPANY], ['عن شهر', x.period], ['تاريخ الإصدار', x.date]])}
        <div class="v-amount minus"><span>المبلغ المطلوب</span><b>${fmt(x.amount)} ج.م</b></div>
        <div class="v-lines"><p><span>آخر موعد للسداد:</span> ${esc(x.due)}</p><p><span>حالة السداد:</span> لم تُسدد بعد</p></div></div>`;
    }
    return '';
  }

  /* ---------- الأداة ---------- */
  R.docs = function (root) {
    const DOCS = window.DOCUMENTS;
    const solved = new Set(A().store.get('docs', []));
    let cur = DOCS.findIndex(d => !solved.has(d.id)); if (cur < 0) cur = 0;
    let lines, result;
    const groups = {};
    Object.keys(ACC).sort((x, y) => code(x).localeCompare(code(y))).forEach(a => { const n = FAM[ACC[a]].name; (groups[n] = groups[n] || []).push(a); });
    const opts = v => `<option value="">— اختار الحساب —</option>${Object.entries(groups).map(([g, arr]) => `<optgroup label="${g}">${arr.map(a => `<option ${a === v ? 'selected' : ''}>${esc(a)}</option>`).join('')}</optgroup>`).join('')}`;
    const reset = () => { lines = [{ acc: '', dr: '', cr: '' }, { acc: '', dr: '', cr: '' }]; result = null; };
    reset();

    // التصحيح: بنجمع كل حساب بطرفه ومبلغه ونقارن
    function check(d) {
      const want = {}, got = {};
      d.entry.forEach(l => { want[l.acc] = { side: l.dr ? 'dr' : 'cr', amt: l.dr || l.cr }; });
      lines.filter(l => l.acc && (+l.dr || +l.cr)).forEach(l => {
        const side = +l.dr ? 'dr' : 'cr', amt = +l.dr || +l.cr;
        if (got[l.acc] && got[l.acc].side === side) got[l.acc].amt += amt; else got[l.acc] = { side, amt };
      });
      const notes = [];
      Object.entries(got).forEach(([a, g]) => {
        const w = want[a];
        if (!w) notes.push({ ok: false, t: `«${a}» مش مكانه في القيد ده.` });
        else if (w.side !== g.side) notes.push({ ok: false, t: `«${a}» حطيته ${g.side === 'dr' ? 'مدين' : 'دائن'} — والصح ${w.side === 'dr' ? 'مدين' : 'دائن'}.` });
        else if (r2(w.amt) !== r2(g.amt)) notes.push({ ok: false, t: `«${a}» في الطرف الصح، بس المبلغ ${fmt(g.amt)} والصح ${fmt(w.amt)}.` });
        else notes.push({ ok: true, t: `«${a}» ${w.side === 'dr' ? 'مدين' : 'دائن'} ${fmt(w.amt)}` });
      });
      Object.keys(want).filter(a => !got[a]).forEach(a => notes.push({ ok: false, t: `ناقص حساب «${a}».` }));
      const ok = notes.length === Object.keys(want).length && notes.every(n => n.ok);
      return { ok, notes };
    }

    function draw() {
      const d = DOCS[cur];
      const tD = r2(lines.reduce((a, l) => a + (+l.dr || 0), 0)), tC = r2(lines.reduce((a, l) => a + (+l.cr || 0), 0));
      root.innerHTML = `<div class="doc-progress">${DOCS.map((x, k) => `<button class="${k === cur ? 'on' : ''} ${solved.has(x.id) ? 'ok' : ''}" data-k="${k}" title="${esc(x.title)}">${solved.has(x.id) ? '✓' : k + 1}</button>`).join('')}<span>حليت ${solved.size} من ${DOCS.length}</span></div>
        <div class="doc-layout">
          <div class="doc-side"><div class="doc-cap"><b>${esc(d.title)}</b><span class="pill">${d.level}</span></div>${docHtml(d)}
            <p class="hint">إنت محاسب في «${COMPANY}». المستند ده وصل لمكتبك — سجّل قيده.</p></div>
          <div class="doc-entry"><div class="erp erp-mini-form"><div class="erp-title"><span>قيد يومية جديد</span><span class="erp-status">${esc(d.doc.no)}</span></div>
            <div class="erp-scroll"><table class="erp-grid editable"><thead><tr><th>الحساب</th><th class="num" style="width:110px">مدين</th><th class="num" style="width:110px">دائن</th><th class="c-x"></th></tr></thead><tbody>
            ${lines.map((l, k) => `<tr><td><select data-i="${k}" data-f="acc" aria-label="الحساب">${opts(l.acc)}</select></td>
              <td><input type="number" min="0" step="any" inputmode="decimal" class="num" data-i="${k}" data-f="dr" value="${l.dr}" aria-label="مدين"></td>
              <td><input type="number" min="0" step="any" inputmode="decimal" class="num" data-i="${k}" data-f="cr" value="${l.cr}" aria-label="دائن"></td>
              <td class="c-x">${lines.length > 2 ? `<button class="del" data-rm="${k}" aria-label="امسح السطر">×</button>` : ''}</td></tr>`).join('')}
            </tbody><tfoot><tr><td><button class="link-btn" id="addL">+ سطر</button></td><td class="num">${fmt(tD)}</td><td class="num">${fmt(tC)}</td><td></td></tr></tfoot></table></div></div>
            <div class="actions"><button class="btn" id="chk" ${tD > 0 && tD === tC ? '' : 'disabled'}>صحّح القيد</button><button class="btn ghost" id="showAns">اعرض الحل</button>
              ${tD !== tC && (tD || tC) ? `<span class="unbalanced" style="font-size:14px">الفرق ${fmt(Math.abs(tD - tC))}</span>` : ''}</div>
            <div id="res">${result ? resultHtml(d) : ''}</div></div>
        </div>`;
      bind();
    }
    function resultHtml(d) {
      const model = `<div class="journal-line">${d.entry.filter(l => l.dr).map(l => `<span>من حـ/ ${esc(l.acc)}</span><span>${fmt(l.dr)}</span>`).join('')}${d.entry.filter(l => l.cr).map(l => `<span class="to">إلى حـ/ ${esc(l.acc)}</span><span>${fmt(l.cr)}</span>`).join('')}</div>`;
      if (result === 'show') return `<div class="feedback good">${A().faridSays(`<h4>القيد الصح</h4>${model}<p style="margin:8px 0 0">${esc(d.why)}</p>`, 'explain')}</div>`;
      return `<div class="feedback ${result.ok ? 'good' : 'bad'}">${A().faridSays(`<h4>${result.ok ? 'برافو يا سعيد! القيد مظبوط' : 'قربت — راجع النقط دي'}</h4>
        <ul class="chk-list">${result.notes.map(n => `<li class="${n.ok ? 'y' : 'n'}">${esc(n.t)}</li>`).join('')}</ul>
        ${result.ok ? `<p style="margin:8px 0 0">${esc(d.why)}</p>` : ''}`, result.ok ? 'happy' : 'think')}</div>
        ${result.ok && cur < DOCS.length - 1 ? '<div class="actions"><button class="btn" id="nextDoc">المستند اللي بعده</button></div>' : ''}`;
    }
    function bind() {
      root.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { cur = +b.dataset.k; reset(); draw(); });
      root.querySelectorAll('[data-f]').forEach(el => el.addEventListener('change', () => {
        const l = lines[+el.dataset.i]; l[el.dataset.f] = el.value;
        if (el.dataset.f === 'dr' && +el.value) l.cr = '';
        if (el.dataset.f === 'cr' && +el.value) l.dr = '';
        result = null; draw();
      }));
      root.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { lines.splice(+b.dataset.rm, 1); draw(); });
      $('#addL', root).onclick = () => { lines.push({ acc: '', dr: '', cr: '' }); draw(); };
      $('#chk', root).onclick = () => {
        const d = DOCS[cur]; result = check(d);
        if (result.ok) { solved.add(d.id); A().store.set('docs', [...solved]); }
        draw();
      };
      $('#showAns', root).onclick = () => { result = 'show'; draw(); };
      const nd = $('#nextDoc', root); if (nd) nd.onclick = () => { cur++; reset(); draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    }
    draw();
  };
})();
