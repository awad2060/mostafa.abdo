/* ============ أدوات التدريب التفاعلية ============ */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const A = () => window.APP;
  const esc = s => A().esc(s);
  const fmt = n => A().fmt(n);
  const FAM = window.FAMILIES, ACC = window.ACCOUNTS, TX = window.TRANSACTIONS;
  const fam = a => FAM[ACC[a]];
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ACC_NAMES = Object.keys(ACC);

  window.TOOLS_LIST = [
    { id: 'dc', icon: '⚖️', title: 'مدرب المدين والدائن', desc: 'عملية حقيقية قدامك — اختار الطرف المدين والطرف الدائن، وشوف ليه.', chapter: 'الباب الثاني والتالت' },
    { id: 'nature', icon: '🧭', title: 'لعبة طبيعة الحساب', desc: 'حساب زاد أو نقص؟ قول مدين ولا دائن في ثانية. أسرع طريقة تثبّت «أ م م».', chapter: 'الباب التالت — الفصل الأول' },
    { id: 'equation', icon: '🟰', title: 'المعادلة المحاسبية حيّة', desc: 'طبّق عمليات وشوف الأصول والالتزامات وحقوق الملكية بتتحرك وتفضل متوازنة.', chapter: 'الباب التالت — الفصل التاني' },
    { id: 'ledger', icon: '📒', title: 'دفتر اليومية (محاكي ERP)', desc: 'سجّل قيود برقم وتاريخ ومستند زي البرامج الحقيقية، وشوف كشف الحساب وميزان المراجعة والقوائم.', chapter: 'الباب الرابع' },
    { id: 'calc-dep', icon: '🚗', title: 'حاسبة الإهلاك', desc: 'قسط ثابت أو متناقص — جدول الإهلاك والقيد جاهزين.', chapter: 'الباب الخامس — الأصول الثابتة' },
    { id: 'calc-vat', icon: '🧾', title: 'حاسبة ضريبة القيمة المضافة', desc: 'مصر 14% والسعودية 15% — شامل أو غير شامل الضريبة، مع القيد.', chapter: 'الباب السادس' },
    { id: 'calc-ratio', icon: '📊', title: 'حاسبة النسب المالية', desc: 'دخّل أرقام القوائم وخد النسب ومعناها بالبلدي.', chapter: 'الباب الثامن' },
    { id: 'glossary', icon: '🔤', title: 'المصطلحات عربي–إنجليزي', desc: 'المسرد كامل مع بحث وكروت مراجعة.', chapter: 'ملحق (2)' }
  ];

  const R = {};
  window.TOOL_R = R;
  window.renderTool = function (id) {
    const t = window.TOOLS_LIST.find(x => x.id === id);
    if (!t || !R[id]) { location.hash = '#/tools'; return; }
    document.title = t.title + ' — من القيد إلى القرار';
    A().setMain(`<div class="container ${['ledger', 'equation', 'docs', 'case'].includes(id) ? 'wide' : ''}">
      <div class="tool-head"><h1>${esc(t.title)}</h1><p>${esc(t.desc)}</p></div><div id="tool"></div></div>`);
    R[id]($('#tool'));
  };

  function explain(t) {
    const d = fam(t.dr), c = fam(t.cr);
    const dv = d.nature === 'dr' ? 'زاد' : 'نقص', cv = c.nature === 'cr' ? 'زاد' : 'نقص';
    return `<ul>
      <li><b>${esc(t.dr)}</b> (${d.name} — طبيعته ${d.nature === 'dr' ? 'مدينة' : 'دائنة'}) ${dv} ← يبقى <b style="color:var(--debit)">مدين</b>.</li>
      <li><b>${esc(t.cr)}</b> (${c.name} — طبيعته ${c.nature === 'dr' ? 'مدينة' : 'دائنة'}) ${cv} ← يبقى <b style="color:var(--credit)">دائن</b>.</li>
      ${t.note ? `<li>${esc(t.note)}</li>` : ''}</ul>
      <div class="journal-line"><span>من حـ/ ${esc(t.dr)}</span><span>${fmt(t.amt)}</span><span class="to">إلى حـ/ ${esc(t.cr)}</span><span>${fmt(t.amt)}</span></div>`;
  }

  /* ================= 1) مدرب المدين والدائن ================= */
  R.dc = function (root) {
    const st = A().store.get('dc', { right: 0, total: 0, best: 0 });
    let order = shuffle(TX.map((_, i) => i)), pos = 0, streak = 0, cur, pick = { dr: null, cr: null }, answered = false, opts;

    function next() {
      if (pos >= order.length) { order = shuffle(order); pos = 0; }
      cur = TX[order[pos++]]; pick = { dr: null, cr: null }; answered = false;
      const others = shuffle(ACC_NAMES.filter(a => a !== cur.dr && a !== cur.cr)).slice(0, 4);
      opts = shuffle([cur.dr, cur.cr, ...others]);
      draw();
    }
    function chipCls(a, side) {
      if (!answered) return pick[side] === a ? 'sel-' + side : '';
      if (a === cur[side]) return 'right';
      if (pick[side] === a) return 'wrong';
      return '';
    }
    function draw() {
      root.innerHTML = `<div class="panel">
        <div class="score-row"><span class="pill">صح: <b>${st.right}</b> من ${st.total}</span><span class="pill">🔥 متتالي: <b>${streak}</b></span><span class="pill">أحسن رقم: <b>${st.best}</b></span></div>
        <div class="q-num">العملية:</div>
        <div class="q-text">${esc(cur.q)}</div>
        <div class="pick-row"><div class="lbl dr">مدين (من حـ/)</div><div class="chips">${opts.map(a => `<button class="chip ${chipCls(a, 'dr')}" data-s="dr" data-a="${esc(a)}" ${answered ? 'disabled' : ''}>${esc(a)}</button>`).join('')}</div></div>
        <div class="pick-row"><div class="lbl cr">دائن (إلى حـ/)</div><div class="chips">${opts.map(a => `<button class="chip ${chipCls(a, 'cr')}" data-s="cr" data-a="${esc(a)}" ${answered ? 'disabled' : ''}>${esc(a)}</button>`).join('')}</div></div>
        <div id="fb"></div>
        <div class="actions">${answered ? '<button class="btn" id="nextBtn">العملية اللي بعدها</button>' : `<button class="btn" id="checkBtn" ${pick.dr && pick.cr ? '' : 'disabled'}>صحّح</button><button class="btn ghost" id="hintBtn">تلميح</button>`}</div>
      </div>
      <div class="callout tip">${A().faridSays('اسأل نفسك تلات أسئلة: إيه الحسابين اللي اتأثروا؟ كل واحد من أنهي عائلة؟ زاد ولا نقص؟ والحساب بيزيد في ناحية طبيعته. «أ م م» (أصول، مصروفات، مسحوبات) طبيعتهم مدينة، والباقي دائن.')}</div>`;
      root.querySelectorAll('.chip').forEach(b => b.onclick = () => { pick[b.dataset.s] = b.dataset.a; draw(); });
      const cb = $('#checkBtn', root); if (cb) cb.onclick = check;
      const nb = $('#nextBtn', root); if (nb) nb.onclick = next;
      const hb = $('#hintBtn', root); if (hb) hb.onclick = () => {
        $('#fb', root).innerHTML = `<div class="feedback good">${A().faridSays(`واحد من الحسابين هو «${esc(cur.dr)}»، وده ${fam(cur.dr).name}. فكّر: زاد ولا نقص؟`)}</div>`;
      };
    }
    function check() {
      answered = true;
      const ok = pick.dr === cur.dr && pick.cr === cur.cr;
      st.total++; if (ok) { st.right++; streak++; st.best = Math.max(st.best, streak); } else streak = 0;
      A().store.set('dc', st);
      draw();
      $('#fb', root).innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}">${A().faridSays(`<h4>${ok ? 'برافو يا سعيد! القيد صح ✓' : (pick.dr === cur.cr && pick.cr === cur.dr ? 'قربت جداً يا سعيد — بس عكست الطرفين' : 'مش مظبوط يا سعيد — تعالى نفهمها')}</h4>${explain(cur)}`, ok ? 'happy' : 'explain')}</div>`;
    }
    next();
  };

  /* ================= 2) لعبة طبيعة الحساب ================= */
  R.nature = function (root) {
    const st = A().store.get('nature', { right: 0, total: 0, best: 0 });
    let streak = 0, cur, answered;
    const pool = ACC_NAMES;
    function next() {
      const a = pool[Math.floor(Math.random() * pool.length)];
      cur = { a, up: Math.random() < 0.5 };
      answered = null; draw();
    }
    function correct() { const n = fam(cur.a).nature; return cur.up ? n : (n === 'dr' ? 'cr' : 'dr'); }
    function draw() {
      const f = fam(cur.a), c = correct();
      const cls = s => answered ? (s === c ? 'right' : (answered === s ? 'wrong' : '')) : '';
      root.innerHTML = `<div class="panel">
        <div class="score-row"><span class="pill">صح: <b>${st.right}</b> من ${st.total}</span><span class="pill">🔥 متتالي: <b>${streak}</b></span><span class="pill">أحسن رقم: <b>${st.best}</b></span></div>
        <div class="nature-q"><div class="acc">${esc(cur.a)}</div><span class="pill fam">${f.name}</span>
          <div class="dir ${cur.up ? 'up' : 'down'}">${cur.up ? '▲ زاد' : '▼ نقص'}</div></div>
        <p style="text-align:center;margin:8px 0 0">يتسجل في أنهي جانب؟</p>
        <div class="big-choices"><button class="big-choice dr ${cls('dr')}" data-s="dr" ${answered ? 'disabled' : ''}>مدين</button><button class="big-choice cr ${cls('cr')}" data-s="cr" ${answered ? 'disabled' : ''}>دائن</button></div>
        <div id="fb">${answered ? `<div class="feedback ${answered === c ? 'good' : 'bad'}">${A().faridSays(`<h4>${answered === c ? 'صح ✓' : 'لأ يا سعيد — الإجابة: ' + (c === 'dr' ? 'مدين' : 'دائن')}</h4>
          «${esc(cur.a)}» ${f.name}، طبيعته <b>${f.nature === 'dr' ? 'مدينة' : 'دائنة'}</b>. والحساب ${cur.up ? 'بيزيد في نفس ناحية طبيعته' : 'بينقص في الناحية العكسية لطبيعته'} ← <b>${c === 'dr' ? 'مدين' : 'دائن'}</b>.`, answered === c ? 'happy' : 'explain')}</div>` : ''}</div>
        <div class="actions">${answered ? '<button class="btn" id="nextBtn">اللي بعده (Enter)</button>' : ''}</div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>العائلة</th><th>طبيعتها</th><th>بتزيد</th><th>بتنقص</th></tr></thead><tbody>
        <tr><td>الأصول</td><td>مدينة</td><td>مدين</td><td>دائن</td></tr><tr><td>المصروفات</td><td>مدينة</td><td>مدين</td><td>دائن</td></tr>
        <tr><td>المسحوبات</td><td>مدينة</td><td>مدين</td><td>دائن</td></tr><tr><td>الالتزامات</td><td>دائنة</td><td>دائن</td><td>مدين</td></tr>
        <tr><td>حقوق الملكية والإيرادات</td><td>دائنة</td><td>دائن</td><td>مدين</td></tr></tbody></table></div>`;
      root.querySelectorAll('.big-choice').forEach(b => b.onclick = () => answer(b.dataset.s));
      const nb = $('#nextBtn', root); if (nb) { nb.onclick = next; nb.focus(); }
    }
    function answer(s) {
      answered = s; st.total++;
      if (s === correct()) { st.right++; streak++; st.best = Math.max(st.best, streak); } else streak = 0;
      A().store.set('nature', st); draw();
    }
    next();
  };

  /* ================= 3) المعادلة المحاسبية ================= */
  function effect(dr, cr, amt) {
    const e = { A: 0, L: 0, E: 0 };
    [[dr, 'dr'], [cr, 'cr']].forEach(([a, side]) => {
      const f = fam(a); const inc = f.nature === side ? 1 : -1;
      e[f.eq] += f.sign * inc * amt;
    });
    return e;
  }
  R.equation = function (root) {
    const list = TX.slice(0, 16);
    let applied = [], tot = { A: 0, L: 0, E: 0 }, last = null;
    function draw() {
      const max = Math.max(tot.A, tot.L + tot.E, 1);
      const col = (k, name, cls) => `<div class="eq-col ${cls}"><div class="delta ${last && last[k] > 0 ? 'up' : last && last[k] < 0 ? 'down' : ''}">${last && last[k] ? (last[k] > 0 ? '+' : '−') + fmt(Math.abs(last[k])) : ''}</div>
        <div class="eq-bar"><i style="height:${Math.max(0, tot[k]) / max * 100}%"></i></div><div class="val">${fmt(tot[k])}</div><div class="name">${name}</div></div>`;
      const balanced = Math.abs(tot.A - tot.L - tot.E) < 0.01;
      root.innerHTML = `<div class="two-col">
        <div class="panel"><h3>المعادلة</h3>
          <div class="eq">${col('A', 'الأصول', 'a')}<div class="op">=</div>${col('L', 'الالتزامات', 'l')}<div class="op">+</div>${col('E', 'حقوق الملكية', 'e')}</div>
          <div class="eq-status ${balanced ? 'ok' : ''}">${balanced ? `✓ متوازنة: ${fmt(tot.A)} = ${fmt(tot.L)} + ${fmt(tot.E)}` : 'مش متوازنة!'}</div>
          ${last ? `<div class="feedback good" style="margin-top:14px"><b>آخر عملية:</b> ${esc(last.q)}${explain(last.t)}<p class="hint" style="margin:8px 0 0">${last.A === 0 && last.L === 0 && last.E === 0 ? 'العملية دي ما غيرتش مجموع أي طرف — أصل اتحوّل لأصل (أو التزام لالتزام). مش كل عملية بتغيّر المعادلة.' : 'لاحظ: الطرفين اتحركوا بنفس القيمة، فالمعادلة فضلت متوازنة.'}</p></div>` : '<p class="hint">اختار عملية من القايمة وشوف أثرها. الإيرادات بتزوّد حقوق الملكية، والمصروفات والمسحوبات بتقللها.</p>'}
          <div class="actions"><button class="btn ghost small" id="resetEq">ابدأ من الأول</button></div>
        </div>
        <div class="panel"><h3>العمليات</h3><div class="tx-list">${list.map((t, i) => `<button class="tx-btn ${applied.includes(i) ? 'used' : ''}" data-i="${i}">${applied.includes(i) ? '✓ ' : ''}${esc(t.q)}</button>`).join('')}</div></div>
      </div>`;
      root.querySelectorAll('.tx-btn').forEach(b => b.onclick = () => {
        const i = +b.dataset.i, t = list[i], e = effect(t.dr, t.cr, t.amt);
        tot.A += e.A; tot.L += e.L; tot.E += e.E; applied.push(i); last = { ...e, q: t.q, t }; draw();
      });
      $('#resetEq', root).onclick = () => { applied = []; tot = { A: 0, L: 0, E: 0 }; last = null; draw(); };
    }
    draw();
  };

  /* 4) دفتر اليومية بشكل ERP — موجود في js/erp.js */

  /* ================= 5) الحاسبات ================= */
  const num = id => +($('#' + id).value || 0);
  const field = (id, label, val, extra = '') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="number" step="any" min="0" inputmode="decimal" value="${val}" ${extra}></div>`;

  R['calc-dep'] = function (root) {
    root.innerHTML = `<div class="panel"><div class="form-grid">
      ${field('cost', 'تكلفة الأصل', 120000)}${field('salv', 'القيمة التخريدية (المتبقية)', 20000)}${field('life', 'العمر الإنتاجي (سنين)', 5)}
      <div class="field"><label for="meth">الطريقة</label><select id="meth"><option value="sl">القسط الثابت</option><option value="ddb">القسط المتناقص (ضعف المعدل)</option></select></div>
      <div class="field"><label for="asset">اسم الأصل</label><input id="asset" value="السيارات"></div></div><div id="out"></div></div>
      <div class="callout rule">الإهلاك مش فلوس خارجة — ده توزيع لتكلفة الأصل على السنين اللي هيخدم فيها (فرض الاستمرارية). القيد كل فترة: من حـ/ مصروف الإهلاك إلى حـ/ مجمع الإهلاك.</div>`;
    const calc = () => {
      const c = num('cost'), s = num('salv'), n = Math.max(1, Math.round(num('life'))), m = $('#meth').value, name = $('#asset').value || 'الأصل';
      if (s > c) { $('#out').innerHTML = '<p class="unbalanced">القيمة التخريدية لازم تبقى أقل من التكلفة.</p>'; return; }
      let rows = [], acc = 0, book = c;
      for (let y = 1; y <= n; y++) {
        let d = m === 'sl' ? (c - s) / n : Math.min(book * 2 / n, book - s);
        if (m === 'ddb' && y === n) d = book - s;
        d = Math.max(0, d); acc += d; book = c - acc;
        rows.push(`<tr><td>${y}</td><td class="num">${fmt(d)}</td><td class="num">${fmt(acc)}</td><td class="num">${fmt(book)}</td></tr>`);
      }
      const first = m === 'sl' ? (c - s) / n : Math.min(c * 2 / n, c - s);
      $('#out').innerHTML = `<div class="result-grid"><div class="result"><span>إهلاك السنة الأولى</span><b>${fmt(first)}</b></div><div class="result"><span>إهلاك شهري (السنة الأولى)</span><b>${fmt(first / 12)}</b></div><div class="result"><span>معدل الإهلاك</span><b>${fmt((m === 'sl' ? 1 / n : 2 / n) * 100)}%</b></div></div>
        <div class="journal-line"><span>من حـ/ مصروف الإهلاك</span><span>${fmt(first)}</span><span class="to">إلى حـ/ مجمع إهلاك ${esc(name)}</span><span>${fmt(first)}</span></div>
        <h3 style="margin-top:18px">جدول الإهلاك</h3><table class="fin-table"><thead><tr><th>السنة</th><th class="num">قسط الإهلاك</th><th class="num">مجمع الإهلاك</th><th class="num">صافي القيمة الدفترية</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
    };
    root.querySelectorAll('input,select').forEach(e => e.addEventListener('input', calc)); calc();
  };

  R['calc-vat'] = function (root) {
    root.innerHTML = `<div class="panel"><div class="form-grid">
      ${field('amt', 'المبلغ', 10000)}
      <div class="field"><label for="rate">النسبة</label><select id="rate"><option value="14">مصر — 14%</option><option value="15">السعودية — 15%</option><option value="c">نسبة تانية</option></select></div>
      ${field('crate', 'النسبة المخصصة %', 5, 'disabled')}
      <div class="field"><label for="incl">المبلغ ده</label><select id="incl"><option value="ex">قبل الضريبة (غير شامل)</option><option value="in">شامل الضريبة</option></select></div>
      <div class="field"><label for="kind">نوع الفاتورة</label><select id="kind"><option value="s">فاتورة بيع (آجل)</option><option value="p">فاتورة شراء بضاعة (آجل)</option></select></div>
      </div><div id="out"></div></div>
      <div class="callout warn">النسب عرضة للتغيير بالقوانين والقرارات — راجع مصلحة الضرائب المصرية أو هيئة الزكاة والضريبة والجمارك قبل أي إقرار حقيقي.</div>`;
    const calc = () => {
      const rs = $('#rate').value; $('#crate').disabled = rs !== 'c';
      const r = (rs === 'c' ? num('crate') : +rs) / 100, a = num('amt'), inc = $('#incl').value === 'in';
      const net = inc ? a / (1 + r) : a, vat = net * r, tot = net + vat, s = $('#kind').value === 's';
      $('#out').innerHTML = `<div class="result-grid"><div class="result"><span>المبلغ قبل الضريبة</span><b>${fmt(net)}</b></div><div class="result"><span>الضريبة</span><b>${fmt(vat)}</b></div><div class="result"><span>الإجمالي</span><b>${fmt(tot)}</b></div></div>
        ${s ? `<div class="journal-line"><span>من حـ/ العملاء</span><span>${fmt(tot)}</span><span class="to">إلى حـ/ المبيعات</span><span>${fmt(net)}</span><span class="to">إلى حـ/ ض.ق.م مستحقة</span><span>${fmt(vat)}</span></div>
          <p class="hint">الضريبة على المبيعات مش إيراد ليك — إنت محصّلها لحساب الدولة، فهي التزام.</p>`
        : `<div class="journal-line"><span>من حـ/ المخزون</span><span>${fmt(net)}</span><span>من حـ/ ض.ق.م قابلة للخصم</span><span>${fmt(vat)}</span><span class="to">إلى حـ/ الموردون</span><span>${fmt(tot)}</span></div>
          <p class="hint">ضريبة المشتريات (المدخلات) بتتخصم من ضريبة المبيعات في الإقرار — عشان كده بتتسجل أصل مش تكلفة.</p>`}`;
    };
    root.querySelectorAll('input,select').forEach(e => e.addEventListener('input', calc)); calc();
  };

  R['calc-ratio'] = function (root) {
    root.innerHTML = `<div class="panel"><h3>دخّل أرقام القوائم</h3><div class="form-grid">
      ${field('ca', 'الأصول المتداولة', 500000)}${field('inv', 'منها: المخزون', 180000)}${field('cash', 'منها: النقدية', 90000)}${field('cl', 'الالتزامات المتداولة', 300000)}
      ${field('ta', 'إجمالي الأصول', 1200000)}${field('tl', 'إجمالي الالتزامات', 650000)}${field('eq', 'حقوق الملكية', 550000)}
      ${field('rev', 'صافي المبيعات', 1500000)}${field('cogs', 'تكلفة المبيعات', 1050000)}${field('np', 'صافي الربح', 120000)}${field('ar', 'رصيد العملاء', 250000)}
      </div><div id="out"></div></div>`;
    const calc = () => {
      const v = id => num(id), d = (a, b) => b ? a / b : 0;
      const items = [
        ['نسبة التداول', d(v('ca'), v('cl')), 'x', r => r >= 1.5 ? ['good', 'مريحة — الأصول المتداولة تغطي الالتزامات القصيرة كويس.'] : r >= 1 ? ['warn', 'مقبولة بس محتاجة متابعة.'] : ['bad', 'أقل من 1: الالتزامات القصيرة أكبر من الأصول المتداولة — خطر سيولة.']],
        ['نسبة السيولة السريعة', d(v('ca') - v('inv'), v('cl')), 'x', r => r >= 1 ? ['good', 'تقدر تسدد من غير ما تبيع المخزون.'] : ['warn', 'معتمد على بيع المخزون عشان تسدد.']],
        ['نسبة النقدية', d(v('cash'), v('cl')), 'x', r => r >= 0.2 ? ['good', 'نقدية كافية للطوارئ.'] : ['warn', 'النقدية قليلة مقارنة بالالتزامات.']],
        ['هامش مجمل الربح', d(v('rev') - v('cogs'), v('rev')) * 100, '%', r => r >= 25 ? ['good', 'التسعير وتكلفة البضاعة في وضع كويس.'] : ['warn', 'هامش ضعيف — راجع التسعير أو تكلفة الشراء.']],
        ['هامش صافي الربح', d(v('np'), v('rev')) * 100, '%', r => r >= 10 ? ['good', 'كل 100 جنيه مبيعات بيفضل منها ربح كويس.'] : r > 0 ? ['warn', 'ربح موجود بس المصاريف واكلة جزء كبير.'] : ['bad', 'خسارة.']],
        ['العائد على الأصول ROA', d(v('np'), v('ta')) * 100, '%', r => r >= 8 ? ['good', 'الأصول شغّالة كويس.'] : ['warn', 'الأصول مش بتولّد ربح كفاية.']],
        ['العائد على حقوق الملكية ROE', d(v('np'), v('eq')) * 100, '%', r => r >= 15 ? ['good', 'عائد كويس لأصحاب الشركة.'] : ['warn', 'قارنه بعائد الشهادات البنكية — هل الاستثمار مستاهل؟']],
        ['نسبة المديونية (الالتزامات ÷ حقوق الملكية)', d(v('tl'), v('eq')), 'x', r => r <= 1 ? ['good', 'الشركة ممولة من أصحابها أكتر من الديون.'] : r <= 2 ? ['warn', 'اعتماد ملحوظ على الديون.'] : ['bad', 'اعتماد عالي على الديون — مخاطرة.']],
        ['معدل دوران المخزون', d(v('cogs'), v('inv')), 'مرة', r => ['', `يعني المخزون بيتباع ويتجدد كل ~${fmt(d(365, r))} يوم.`]],
        ['متوسط فترة التحصيل', d(v('ar'), v('rev')) * 365, 'يوم', r => r <= 60 ? ['good', 'التحصيل سريع.'] : ['warn', 'العملاء بياخدوا وقت طويل — راجع سياسة الائتمان وكشف الأعمار.']]
      ];
      $('#out').innerHTML = `<div class="result-grid">${items.map(([n, r, u, f]) => { const [cls, msg] = f(r); return `<div class="result ${cls}"><span>${n}</span><b>${fmt(r)} ${u}</b><small>${msg}</small></div>`; }).join('')}</div>
        <p class="hint" style="margin-top:12px">الحدود دي إرشادية — النسبة بتتقرا مقارنة بنفس الشركة في السنين اللي فاتت وبالشركات في نفس النشاط، مش لوحدها.</p>`;
    };
    root.querySelectorAll('input').forEach(e => e.addEventListener('input', calc)); calc();
  };

  /* ================= 6) المصطلحات ================= */
  R.glossary = function (root) {
    const G = window.BOOK.glossary || [];
    let mode = 'list', q = '', order = shuffle(G.map((_, i) => i)), k = 0, flipped = false;
    function draw() {
      const ql = q.trim().toLowerCase();
      const f = G.filter(x => !ql || x.ar.includes(q.trim()) || x.en.toLowerCase().includes(ql));
      root.innerHTML = `<div class="tabs"><button class="${mode === 'list' ? 'active' : ''}" data-m="list">القائمة (${G.length})</button><button class="${mode === 'cards' ? 'active' : ''}" data-m="cards">كروت مراجعة</button></div>
        ${mode === 'list' ? `<div class="field" style="margin-bottom:14px;max-width:420px"><input id="gq" type="search" placeholder="دوّر بالعربي أو English..." value="${esc(q)}"></div>
          <div class="gloss-list">${f.map(x => `<div class="gloss"><b>${esc(x.ar)}</b><span>${esc(x.en)}</span></div>`).join('') || '<p class="hint">مفيش نتايج.</p>'}</div>`
        : `<p class="hint" style="text-align:center">اقرا المصطلح بالعربي وافتكر الإنجليزي — دوس على الكارت عشان تقلبه. (${k + 1} من ${G.length})</p>
          <div class="flashcard ${flipped ? 'flipped' : ''}" id="fc" tabindex="0" role="button" aria-label="اقلب الكارت"><div class="inner"><div class="face">${esc(G[order[k]].ar)}</div><div class="face back">${esc(G[order[k]].en)}</div></div></div>
          <div class="actions" style="justify-content:center"><button class="btn ghost" id="prevC">السابق</button><button class="btn" id="nextC">اللي بعده</button></div>`}`;
      root.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
      const gq = $('#gq', root); if (gq) { gq.oninput = e => { q = e.target.value; const p = gq.selectionStart; draw(); const n = $('#gq', root); n.focus(); n.setSelectionRange(p, p); }; }
      const fc = $('#fc', root);
      if (fc) {
        fc.onclick = () => { flipped = !flipped; fc.classList.toggle('flipped', flipped); };
        fc.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fc.click(); } };
        $('#nextC', root).onclick = () => { k = (k + 1) % G.length; flipped = false; draw(); };
        $('#prevC', root).onclick = () => { k = (k - 1 + G.length) % G.length; flipped = false; draw(); };
      }
    }
    draw();
  };
})();
