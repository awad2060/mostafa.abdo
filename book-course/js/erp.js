/* ============ دفتر اليومية — محاكي شاشات ERP ============
   قيود برقم وتاريخ ومستند، كشف حساب من دفتر الأستاذ برصيد جاري،
   ميزان مراجعة بالحركة والأرصدة، قوائم مالية، وعكس القيود. */
(function () {
  'use strict';
  const R = window.TOOL_R;
  const A = () => window.APP;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => A().esc(s);
  const fmt = n => A().fmt(n);
  const ACC = window.ACCOUNTS, FAM = window.FAMILIES;
  const fam = a => FAM[ACC[a]];
  const code = a => window.ACC_CODES[a] || '';
  const ACC_LIST = Object.keys(ACC).sort((x, y) => code(x).localeCompare(code(y)));
  const sum = arr => arr.reduce((a, b) => a + b, 0);
  const today = () => new Date().toISOString().slice(0, 10);
  const r2 = n => Math.round(n * 100) / 100;

  /* ---------- البيانات ---------- */
  function normalize(list) {
    return list.map((j, k) => ({
      no: j.no || k + 1,
      date: j.date || `2026-01-${String(Math.min(28, k + 1)).padStart(2, '0')}`,
      ref: j.ref || '',
      desc: j.desc || '',
      reversalOf: j.reversalOf || null,
      created: j.created || null,
      lines: j.lines.map(l => ({ acc: l.acc, memo: l.memo || '', dr: +l.dr || 0, cr: +l.cr || 0 }))
    }));
  }
  const SAMPLE_REFS = ['إيصال إيداع 001', 'إذن صرف بنك 014', 'إيصال إيجار يناير', 'فاتورة بيع 1001'];
  function sample() {
    return normalize(window.LAB_SAMPLE.map((j, k) => Object.assign({}, j, { ref: SAMPLE_REFS[k] || '', date: `2026-01-${String(k * 3 + 1).padStart(2, '0')}` })));
  }
  const jvNo = n => 'JV-' + String(n).padStart(4, '0');

  R.ledger = function (root) {
    let journal = normalize(A().store.get('lab', null) || sample());
    let tab = 'journal', open = null, ledAcc = null, ledView = 'statement';
    const blankForm = () => ({ date: today(), ref: '', desc: '', lines: [{ acc: '', memo: '', dr: '', cr: '' }, { acc: '', memo: '', dr: '', cr: '' }] });
    let form = blankForm(), errors = [];
    const save = () => A().store.set('lab', journal);
    const nextNo = () => journal.reduce((m, j) => Math.max(m, j.no), 0) + 1;

    function movements() {
      const m = {};
      journal.slice().sort((a, b) => a.date.localeCompare(b.date) || a.no - b.no).forEach(j => j.lines.forEach(l => {
        (m[l.acc] = m[l.acc] || []).push({ date: j.date, no: j.no, desc: l.memo || j.desc, ref: j.ref, dr: l.dr, cr: l.cr });
      }));
      return m;
    }
    const usedAccs = mv => Object.keys(mv).sort((x, y) => code(x).localeCompare(code(y)));
    const balOf = rows => r2(sum(rows.map(r => r.dr)) - sum(rows.map(r => r.cr)));
    const balCell = b => b === 0 ? '0' : `${fmt(Math.abs(b))} <span class="${b > 0 ? 'dr-t' : 'cr-t'}">${b > 0 ? 'م' : 'د'}</span>`;

    /* ---------- شاشة: قيد جديد ---------- */
    function validate() {
      const e = [];
      const lines = form.lines.filter(l => l.acc || +l.dr || +l.cr);
      if (!form.date) e.push('اكتب تاريخ القيد.');
      if (!form.desc.trim()) e.push('اكتب بيان القيد — القيد من غير شرح محدش هيفهمه بعد شهر.');
      if (lines.length < 2) e.push('القيد محتاج سطرين على الأقل.');
      lines.forEach((l, k) => {
        if (!l.acc) e.push(`السطر ${k + 1}: اختار الحساب.`);
        if (+l.dr < 0 || +l.cr < 0) e.push(`السطر ${k + 1}: المبالغ لازم تكون موجبة.`);
        if (+l.dr && +l.cr) e.push(`السطر ${k + 1}: السطر الواحد يا مدين يا دائن، مش الاتنين.`);
        if (l.acc && !+l.dr && !+l.cr) e.push(`السطر ${k + 1}: اكتب مبلغ.`);
      });
      const d = r2(sum(lines.map(l => +l.dr || 0))), c = r2(sum(lines.map(l => +l.cr || 0)));
      if (d !== c) e.push(`القيد مش متوازن: الفرق ${fmt(Math.abs(d - c))}.`);
      if (!lines.some(l => +l.dr) || !lines.some(l => +l.cr)) e.push('لازم يبقى فيه طرف مدين وطرف دائن.');
      return e;
    }
    function formView() {
      const d = r2(sum(form.lines.map(l => +l.dr || 0))), c = r2(sum(form.lines.map(l => +l.cr || 0)));
      const opts = v => `<option value="">— اختار —</option>${ACC_LIST.map(a => `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${code(a)} · ${esc(a)}</option>`).join('')}`;
      return `<div class="erp-form">
        <div class="erp-fields">
          <div class="field"><label>رقم القيد</label><input value="${jvNo(nextNo())}" readonly class="ro"></div>
          <div class="field"><label for="f-date">التاريخ</label><input id="f-date" type="date" value="${esc(form.date)}" data-h="date"></div>
          <div class="field"><label for="f-ref">رقم المستند</label><input id="f-ref" value="${esc(form.ref)}" data-h="ref" placeholder="مثلاً: فاتورة 1023"></div>
          <div class="field wide"><label for="f-desc">البيان</label><input id="f-desc" value="${esc(form.desc)}" data-h="desc" placeholder="شراء بضاعة بالأجل من مورد"></div>
        </div>
        <div class="erp-scroll"><table class="erp-grid editable"><thead><tr><th class="c-n">#</th><th class="c-code">كود</th><th style="min-width:200px">الحساب</th><th style="min-width:150px">بيان السطر</th><th class="num" style="width:130px">مدين</th><th class="num" style="width:130px">دائن</th><th class="c-x"></th></tr></thead><tbody>
          ${form.lines.map((l, k) => `<tr><td class="c-n">${k + 1}</td><td class="c-code">${code(l.acc)}</td>
            <td><select data-i="${k}" data-f="acc" aria-label="الحساب">${opts(l.acc)}</select></td>
            <td><input data-i="${k}" data-f="memo" value="${esc(l.memo)}" aria-label="بيان السطر"></td>
            <td><input type="number" min="0" step="any" inputmode="decimal" class="num" data-i="${k}" data-f="dr" value="${l.dr}" aria-label="مدين"></td>
            <td><input type="number" min="0" step="any" inputmode="decimal" class="num" data-i="${k}" data-f="cr" value="${l.cr}" aria-label="دائن"></td>
            <td class="c-x">${form.lines.length > 2 ? `<button class="del" data-rm="${k}" aria-label="امسح السطر">×</button>` : ''}</td></tr>`).join('')}
        </tbody><tfoot><tr><td></td><td></td><td><button class="link-btn" id="addLine">+ إضافة سطر</button></td><td>الإجمالي</td><td class="num">${fmt(d)}</td><td class="num">${fmt(c)}</td><td></td></tr>
          <tr class="diff"><td colspan="4">الفرق</td><td colspan="2" class="num ${d === c && d > 0 ? 'balanced' : 'unbalanced'}">${d === c && d > 0 ? '✓ متوازن' : fmt(Math.abs(d - c))}</td><td></td></tr></tfoot></table></div>
        ${errors.length ? `<div class="erp-errors" role="alert"><b>مينفعش نرحّل القيد:</b><ul>${errors.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
        <div class="erp-actions"><button class="btn" id="post">ترحيل القيد</button><button class="btn ghost" id="resetForm">مسح النموذج</button></div>
      </div>`;
    }

    /* ---------- شاشة: قائمة القيود ---------- */
    function journalView() {
      if (!journal.length) return '<p class="hint" style="padding:16px">مافيش قيود. ابدأ من «قيد جديد» أو حمّل المثال.</p>';
      const list = journal.slice().sort((a, b) => a.date.localeCompare(b.date) || a.no - b.no);
      return `<div class="erp-scroll"><table class="erp-grid rows-click"><thead><tr><th class="c-code">رقم القيد</th><th>التاريخ</th><th>المستند</th><th>البيان</th><th class="num">القيمة</th><th>الحالة</th></tr></thead><tbody>
        ${list.map(j => {
          const tot = sum(j.lines.map(l => l.dr)), isOpen = open === j.no;
          const reversed = journal.some(x => x.reversalOf === j.no);
          return `<tr class="${isOpen ? 'sel' : ''}" data-open="${j.no}" tabindex="0"><td class="c-code">${jvNo(j.no)}</td><td>${j.date}</td><td>${esc(j.ref)}</td><td>${esc(j.desc)}</td><td class="num">${fmt(tot)}</td>
            <td><span class="status ${j.reversalOf ? 'rev' : reversed ? 'void' : 'ok'}">${j.reversalOf ? 'قيد عكسي' : reversed ? 'معكوس' : 'مرحّل'}</span></td></tr>
            ${isOpen ? `<tr class="detail"><td colspan="6"><table class="erp-grid inner"><thead><tr><th class="c-code">كود</th><th>الحساب</th><th>بيان السطر</th><th class="num">مدين</th><th class="num">دائن</th></tr></thead><tbody>
              ${j.lines.slice().sort((a, b) => (b.dr ? 1 : 0) - (a.dr ? 1 : 0)).map(l => `<tr><td class="c-code">${code(l.acc)}</td><td class="${l.cr ? 'indent' : ''}">${esc(l.acc)}</td><td>${esc(l.memo)}</td><td class="num">${l.dr ? fmt(l.dr) : ''}</td><td class="num">${l.cr ? fmt(l.cr) : ''}</td></tr>`).join('')}
              </tbody></table>
              <div class="erp-actions small">${!j.reversalOf && !reversed ? `<button class="btn ghost small" data-rev="${j.no}">عكس القيد</button>` : ''}<button class="btn ghost small" data-del="${j.no}">حذف</button>
              <span class="hint">في البرامج الحقيقية القيد المرحّل مابيتحذفش — بيتعكس بقيد عكسي عشان يفضل أثره في مسار التدقيق.</span></div></td></tr>` : ''}`;
        }).join('')}</tbody></table></div>`;
    }

    /* ---------- شاشة: دفتر الأستاذ (كشف حساب) ---------- */
    function ledgerView() {
      const mv = movements(), accs = usedAccs(mv);
      if (!accs.length) return '<p class="hint" style="padding:16px">مافيش حركات لسه.</p>';
      if (!ledAcc || !mv[ledAcc]) ledAcc = accs[0];
      const head = `<div class="erp-fields"><div class="field wide"><label for="ledSel">الحساب</label><select id="ledSel">${accs.map(a => `<option value="${esc(a)}" ${a === ledAcc ? 'selected' : ''}>${code(a)} · ${esc(a)}</option>`).join('')}</select></div>
        <div class="seg"><button class="${ledView === 'statement' ? 'on' : ''}" data-lv="statement">كشف حساب</button><button class="${ledView === 't' ? 'on' : ''}" data-lv="t">حسابات T</button></div></div>`;
      if (ledView === 't') {
        return head + `<div class="taccounts">${accs.map(a => {
          const rows = mv[a], b = balOf(rows);
          return `<div class="tacc"><h5>${code(a)} · ${esc(a)}</h5><div class="tbody"><div><div class="side-h dr">مدين</div>${rows.filter(r => r.dr).map(r => `<div>${fmt(r.dr)}</div>`).join('')}</div><div><div class="side-h cr">دائن</div>${rows.filter(r => r.cr).map(r => `<div>${fmt(r.cr)}</div>`).join('')}</div></div><div class="bal">الرصيد: <b>${balCell(b)}</b></div></div>`;
        }).join('')}</div>`;
      }
      const rows = mv[ledAcc]; let run = 0;
      const f = fam(ledAcc);
      return head + `<div class="acct-head"><div><span>كود الحساب</span><b>${code(ledAcc)}</b></div><div><span>اسم الحساب</span><b>${esc(ledAcc)}</b></div><div><span>النوع</span><b>${f.name}</b></div><div><span>الطبيعة</span><b>${f.nature === 'dr' ? 'مدينة' : 'دائنة'}</b></div></div>
        <div class="erp-scroll"><table class="erp-grid"><thead><tr><th>التاريخ</th><th class="c-code">رقم القيد</th><th>المستند</th><th>البيان</th><th class="num">مدين</th><th class="num">دائن</th><th class="num">الرصيد</th></tr></thead><tbody>
          <tr class="muted-row"><td colspan="6">رصيد أول المدة</td><td class="num">0</td></tr>
          ${rows.map(r => { run = r2(run + r.dr - r.cr); return `<tr><td>${r.date}</td><td class="c-code">${jvNo(r.no)}</td><td>${esc(r.ref)}</td><td>${esc(r.desc)}</td><td class="num">${r.dr ? fmt(r.dr) : ''}</td><td class="num">${r.cr ? fmt(r.cr) : ''}</td><td class="num">${balCell(run)}</td></tr>`; }).join('')}
        </tbody><tfoot><tr><td colspan="4">الإجمالي / رصيد آخر المدة</td><td class="num">${fmt(sum(rows.map(r => r.dr)))}</td><td class="num">${fmt(sum(rows.map(r => r.cr)))}</td><td class="num">${balCell(run)}</td></tr></tfoot></table></div>
        ${(f.nature === 'dr' && run < 0) || (f.nature === 'cr' && run > 0) ? `<div class="callout warn" style="margin:12px">${A().faridSays(`رصيد «${esc(ledAcc)}» عكس طبيعته. ده مش دايماً غلط (زي عميل دافع مقدم)، بس لازم تعرف سببه.`, 'think')}</div>` : ''}`;
    }

    /* ---------- شاشة: ميزان المراجعة ---------- */
    function tbView() {
      const mv = movements(), accs = usedAccs(mv);
      let tD = 0, tC = 0, bD = 0, bC = 0;
      const rows = accs.map(a => {
        const d = sum(mv[a].map(r => r.dr)), c = sum(mv[a].map(r => r.cr)), b = r2(d - c);
        tD += d; tC += c; if (b > 0) bD += b; else bC -= b;
        return `<tr><td class="c-code">${code(a)}</td><td>${esc(a)}</td><td class="num">${fmt(d)}</td><td class="num">${fmt(c)}</td><td class="num">${b > 0 ? fmt(b) : ''}</td><td class="num">${b < 0 ? fmt(-b) : ''}</td></tr>`;
      }).join('');
      const ok = r2(bD) === r2(bC);
      return `<div class="erp-scroll"><table class="erp-grid"><thead><tr><th rowspan="2" class="c-code">كود</th><th rowspan="2">اسم الحساب</th><th colspan="2" class="grp">الحركة</th><th colspan="2" class="grp">الرصيد</th></tr><tr><th class="num">مدين</th><th class="num">دائن</th><th class="num">مدين</th><th class="num">دائن</th></tr></thead>
        <tbody>${rows}</tbody><tfoot><tr><td></td><td>الإجمالي</td><td class="num">${fmt(tD)}</td><td class="num">${fmt(tC)}</td><td class="num">${fmt(bD)}</td><td class="num">${fmt(bC)}</td></tr></tfoot></table></div>
        <div class="callout ${ok ? 'rule' : 'warn'}" style="margin:12px">${A().faridSays(ok ? 'الميزان متوازن. بس افتكر: لو سجّلت في الحساب الغلط أو نسيت قيد كامل، الميزان هيفضل متوازن برضه.' : 'الميزان مش متوازن! راجع آخر قيود اترحّلت.', ok ? 'calm' : 'think')}</div>`;
    }

    /* ---------- شاشة: القوائم المالية ---------- */
    function fsView() {
      const mv = movements(), accs = usedAccs(mv);
      const bal = a => { const v = balOf(mv[a]); return fam(a).nature === 'dr' ? v : -v; };
      const of = (...ks) => accs.filter(a => ks.includes(ACC[a]));
      const rev = of('revenue'), crev = of('contrarev'), exp = of('expense'), drw = of('drawings');
      const tRev = sum(rev.map(bal)) - sum(crev.map(bal)), tExp = sum(exp.map(bal)), ni = r2(tRev - tExp);
      const assets = of('asset', 'contra'), liab = of('liability'), eq = of('equity');
      const tA = r2(sum(of('asset').map(bal)) - sum(of('contra').map(bal))), tL = sum(liab.map(bal));
      const tE = r2(sum(eq.map(bal)) + ni - sum(drw.map(bal)));
      const row = (n, v, neg) => `<tr><td><span class="c-code">${code(n)}</span> ${esc(n)}</td><td class="num">${neg ? '(' + fmt(v) + ')' : fmt(v)}</td></tr>`;
      const ok = r2(tA) === r2(tL + tE);
      return `<div class="two-col" style="padding:14px">
        <div><h3 class="fs-title">قائمة الدخل</h3><table class="erp-grid"><tbody>
          ${rev.map(a => row(a, bal(a))).join('')}${crev.map(a => row(a, bal(a), true)).join('')}
          <tr class="subtotal"><td>صافي الإيرادات</td><td class="num">${fmt(tRev)}</td></tr>
          ${exp.map(a => row(a, bal(a), true)).join('')}
          <tr class="subtotal"><td>${ni >= 0 ? 'صافي الربح' : 'صافي الخسارة'}</td><td class="num">${fmt(Math.abs(ni))}</td></tr></tbody></table></div>
        <div><h3 class="fs-title">قائمة المركز المالي</h3><table class="erp-grid"><tbody>
          <tr class="grp-row"><td colspan="2">الأصول</td></tr>${assets.map(a => row(a, bal(a), ACC[a] === 'contra')).join('')}
          <tr class="subtotal"><td>إجمالي الأصول</td><td class="num">${fmt(tA)}</td></tr>
          <tr class="grp-row"><td colspan="2">الالتزامات</td></tr>${liab.map(a => row(a, bal(a))).join('') || '<tr><td colspan="2" class="hint">لا يوجد</td></tr>'}
          <tr class="grp-row"><td colspan="2">حقوق الملكية</td></tr>${eq.map(a => row(a, bal(a))).join('')}
          <tr><td>${ni >= 0 ? 'صافي ربح الفترة' : 'صافي خسارة الفترة'}</td><td class="num">${ni < 0 ? '(' + fmt(-ni) + ')' : fmt(ni)}</td></tr>${drw.map(a => row(a, bal(a), true)).join('')}
          <tr class="subtotal"><td>إجمالي الالتزامات وحقوق الملكية</td><td class="num">${fmt(tL + tE)}</td></tr></tbody></table>
          <p class="${ok ? 'balanced' : 'unbalanced'}" style="font-weight:700;margin:8px 0 0">${ok ? '✓ الأصول = الالتزامات + حقوق الملكية' : 'فيه فرق — راجع القيود'}</p></div></div>`;
    }

    /* ---------- الرسم والأحداث ---------- */
    function draw() {
      const TABS = [['journal', 'قيود اليومية'], ['new', 'قيد جديد'], ['ledger', 'دفتر الأستاذ'], ['tb', 'ميزان المراجعة'], ['fs', 'القوائم المالية']];
      const views = { journal: journalView, new: formView, ledger: ledgerView, tb: tbView, fs: fsView };
      root.innerHTML = `<div class="erp">
        <div class="erp-top"><div class="erp-app"><span class="erp-logo"></span>المحاسبة العامة <small>شركة سعيد للتجارة · السنة المالية 2026</small></div>
          <div class="erp-top-actions"><button class="btn ghost small" id="sample">حمّل المثال</button><button class="btn ghost small" id="clear">ابدأ دفتر فاضي</button></div></div>
        <div class="erp-tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-tab="${k}">${n}${k === 'journal' ? ` <span class="badge">${journal.length}</span>` : ''}</button>`).join('')}</div>
        <div class="erp-body">${views[tab]()}</div>
        <div class="erp-status-bar"><span>${journal.length} قيد مرحّل</span><span>العملة: جنيه مصري</span><span>المستخدم: سعيد</span></div>
      </div>`;
      bind();
    }
    function bind() {
      root.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; errors = []; draw(); });
      $('#sample', root).onclick = () => { journal = sample(); save(); open = null; tab = 'journal'; A().toast('اتحمّل المثال'); draw(); };
      $('#clear', root).onclick = () => { journal = []; save(); open = null; tab = 'new'; draw(); };
      root.querySelectorAll('[data-open]').forEach(tr => {
        const go = () => { const n = +tr.dataset.open; open = open === n ? null : n; draw(); };
        tr.onclick = go; tr.onkeydown = e => { if (e.key === 'Enter') go(); };
      });
      root.querySelectorAll('[data-rev]').forEach(b => b.onclick = e => {
        e.stopPropagation();
        const j = journal.find(x => x.no === +b.dataset.rev);
        journal.push({ no: nextNo(), date: today(), ref: 'عكس ' + jvNo(j.no), desc: 'قيد عكسي لـ ' + jvNo(j.no) + ' — ' + j.desc, reversalOf: j.no, created: new Date().toISOString(), lines: j.lines.map(l => ({ acc: l.acc, memo: l.memo, dr: l.cr, cr: l.dr })) });
        save(); A().toast('اتعمل قيد عكسي'); draw();
      });
      root.querySelectorAll('[data-del]').forEach(b => b.onclick = e => {
        e.stopPropagation();
        const n = +b.dataset.del;
        journal = journal.filter(x => x.no !== n && x.reversalOf !== n); open = null; save(); draw();
      });
      const ls = $('#ledSel', root); if (ls) ls.onchange = () => { ledAcc = ls.value; draw(); };
      root.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { ledView = b.dataset.lv; draw(); });
      if (tab !== 'new') return;
      root.querySelectorAll('[data-h]').forEach(el => el.oninput = () => { form[el.dataset.h] = el.value; });
      root.querySelectorAll('[data-f]').forEach(el => el.addEventListener('change', () => {
        const k = +el.dataset.i, l = form.lines[k], f = el.dataset.f;
        l[f] = el.value;
        if (f === 'dr' && +el.value) l.cr = '';
        if (f === 'cr' && +el.value) l.dr = '';
        if (form.lines.length === 2 && (f === 'dr' || f === 'cr') && +el.value) {
          const o = form.lines[1 - k], other = f === 'dr' ? 'cr' : 'dr';
          if (!+o.dr && !+o.cr) o[other] = el.value;
        }
        errors = []; draw();
      }));
      root.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { form.lines.splice(+b.dataset.rm, 1); draw(); });
      $('#addLine', root).onclick = () => { form.lines.push({ acc: '', memo: '', dr: '', cr: '' }); draw(); };
      $('#resetForm', root).onclick = () => { form = blankForm(); errors = []; draw(); };
      $('#post', root).onclick = () => {
        errors = validate();
        if (errors.length) { draw(); return; }
        const no = nextNo();
        journal.push({ no, date: form.date, ref: form.ref.trim(), desc: form.desc.trim(), reversalOf: null, created: new Date().toISOString(),
          lines: form.lines.filter(l => l.acc).map(l => ({ acc: l.acc, memo: l.memo.trim(), dr: +l.dr || 0, cr: +l.cr || 0 })) });
        save(); form = blankForm(); tab = 'journal'; open = no; A().toast(`اترحّل القيد ${jvNo(no)}`); draw();
      };
    }
    draw();
  };
})();
