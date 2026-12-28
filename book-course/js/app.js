/* ============ من القيد إلى القرار — التطبيق الأساسي ============ */
(function () {
  'use strict';
  const B = window.BOOK;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  /* ---------- تخزين محلي آمن ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('qayd:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('qayd:' + k, JSON.stringify(v)); } catch (e) { /* التخزين مقفول — الموقع يكمل عادي */ } }
  };

  /* ---------- الوحدات والدروس ---------- */
  const chapters = [];
  B.parts.forEach((p, pi) => { p.no = pi; p.chapters.forEach(c => { c.part = p; chapters.push(c); }); });
  chapters.forEach((c, i) => { c.no = i + 1; c.short = c.title.replace(/^(الفصل|الباب) \S+:\s*/, ''); });
  const byId = Object.fromEntries(chapters.map(c => [c.id, c]));
  const isModule = p => p.title.startsWith('الباب');
  // إيميل التصويبات المنشور في صفحة «عن المؤلف» في الكتاب
  const AUTHOR_MAIL = ((B.front.html.match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [])[0]) || '';
  const shortTitle = t => t.replace(/^(الفصل|الباب) \S+:\s*/, '');
  const done = () => new Set(store.get('done', []));
  function setDone(id, v) { const s = done(); v ? s.add(id) : s.delete(id); store.set('done', [...s]); }
  const readMinutes = c => Math.max(1, Math.round(c.text.split(/\s+/).length / 170));
  const pct = () => Math.round(done().size / chapters.length * 100);
  const nextLesson = () => { const d = done(); return chapters.find(c => !d.has(c.id)) || chapters[0]; };

  /* ---------- الأدوات المرتبطة بكل درس ---------- */
  const TOOL_LINKS = [
    [/مدين ودائن|يعني إيه محاسبة|يعني إيه حساب|أنواع الحسابات/, ['dc', 'nature']],
    [/المعادلة المحاسبية|افهم الشركة/, ['equation', 'dc']],
    [/من المستند للقيد|المستندات والدورة المستندية|ورشة تطبيقية/, ['docs', 'ledger']],
    [/تحلل أي عملية|القيود اليومية|العملاء والموردون|الصندوق والبنوك/, ['dc', 'docs']],
    [/ملحق \(10\)|ملحق \(8\)/, ['case', 'ledger']],
    [/الدورة المحاسبية|دفتر الأستاذ|دليل الحسابات|ملحق \(5\)|ملحق \(4\)/, ['ledger', 'case']],
    [/الضرائب والالتزامات الحكومية في مصر/, ['calc-vat', 'docs']],
    [/الأصول الثابتة/, ['calc-dep']],
    [/الضرائب|الزكاة/, ['calc-vat']],
    [/التحليل المالي|من الرقم للقرار/, ['calc-ratio']],
    [/مسرد المصطلحات/, ['glossary']]
  ];
  const toolsFor = c => { for (const [re, ids] of TOOL_LINKS) if (re.test(c.title)) return ids; return null; };

  /* ================= الحوار الكرتوني ================= */
  const NAMES = { s: 'سعيد', f: 'أستاذ فريد' };
  const moodOf = l => l[2] || window.guessMood(l[0], l[1]);
  const dialogueFor = title => (window.DIALOGUES || []).find(d => title.includes(d.key));

  function mountStage(el, d) {
    let i = 0, mode = 'scene';
    function draw() {
      const l = d.lines[i], who = l[0];
      // اللي بيتكلم: تعبيره من كلامه · اللي بيسمع: بيتفاعل مع الكلام
      const spk = moodOf(l);
      const sMood = who === 's' ? spk : (spk === 'happy' ? 'happy' : spk === 'worried' ? 'worried' : spk === 'think' ? 'think' : 'calm');
      const fMood = who === 'f' ? spk : (/[؟?]/.test(l[1]) ? 'think' : spk === 'happy' ? 'happy' : 'calm');
      const last = i === d.lines.length - 1;
      el.innerHTML = `${mode === 'scene' ? `<div class="scene">${window.officeScene()}
          <div class="actor s ${who === 's' ? 'talking' : 'quiet'}">${window.figure('s', sMood)}</div>
          <div class="actor f ${who === 'f' ? 'talking' : 'quiet'}">${window.figure('f', fMood)}</div>
          <div class="desk"><span class="plate s">سعيد</span><span class="plate f">أستاذ فريد</span></div>
          <div class="speech ${who}" aria-live="polite"><span class="who">${NAMES[who]}</span>${esc(l[1])}</div></div>`
        : `<div class="script">${d.lines.map(x => `<div class="line ${x[0]}">${window.avatar(x[0], moodOf(x), 44)}<div class="bubble"><b>${NAMES[x[0]]}</b>${esc(x[1])}</div></div>`).join('')}</div>`}
        <div class="stage-bar"><span class="title">${esc(d.title)}<small>حوار سعيد وأستاذ فريد</small></span>
          <span class="ctrls">${mode === 'scene' ? `
            <button class="btn ghost small" data-a="prev" ${i === 0 ? 'disabled' : ''} aria-label="الجملة اللي قبلها">السابق</button>
            <span class="count">${i + 1} / ${d.lines.length}</span>
            <button class="btn small" data-a="${last ? 'restart' : 'next'}">${last ? 'من الأول' : 'كمّل'}</button>
            <button class="btn ghost small" data-a="script">الحوار كله</button>`
          : `<button class="btn ghost small" data-a="scene">ارجع للمشهد</button>`}</span></div>`;
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
        const a = b.dataset.a;
        if (a === 'next') i++; else if (a === 'prev') i--; else if (a === 'restart') i = 0;
        else if (a === 'script') mode = 'script'; else if (a === 'scene') mode = 'scene';
        draw();
        const f = el.querySelector(`[data-a="${a === 'restart' ? 'next' : a === 'script' ? 'scene' : a === 'scene' ? 'script' : a}"]`) || el.querySelector('[data-a="restart"]');
        if (f) f.focus({ preventScroll: true });
      });
    }
    el.classList.add('stage');
    el.tabIndex = -1;
    el.addEventListener('keydown', e => {
      if (mode !== 'scene') return;
      if (e.key === 'ArrowLeft' && i < d.lines.length - 1) { i++; draw(); }
      if (e.key === 'ArrowRight' && i > 0) { i--; draw(); }
    });
    draw();
  }
  const faridSays = (inner, mood) => `<div class="farid-says">${window.avatar('f', mood || 'explain', 48)}<div>${inner}</div></div>`;

  /* ================= القيود داخل الكتاب بشكل ERP ================= */
  function erpifyEntries(root) {
    root.querySelectorAll('.entry-box').forEach(box => {
      const txt = box.innerText.replace(/\s+/g, ' ');
      const rx = /(من|إلى)\s*حـ\/\s*([^\d\n]+?)\s*([\d][\d,]*(?:\.\d+)?)/g;
      const rows = []; let m;
      while ((m = rx.exec(txt))) rows.push({ side: m[1] === 'من' ? 'dr' : 'cr', acc: m[2].replace(/[\s،,.]+$/, '').trim(), amt: +m[3].replace(/,/g, '') });
      const dr = rows.filter(r => r.side === 'dr'), cr = rows.filter(r => r.side === 'cr');
      if (!dr.length || !cr.length) return;
      const tD = dr.reduce((a, r) => a + r.amt, 0), tC = cr.reduce((a, r) => a + r.amt, 0);
      if (Math.abs(tD - tC) > 0.01) return;
      const code = a => window.accCode ? window.accCode(a) : '';
      box.outerHTML = `<div class="erp erp-mini"><div class="erp-title"><span>قيد يومية</span><span class="erp-status">مثال من الكتاب</span></div>
        <div class="erp-scroll"><table class="erp-grid"><thead><tr><th class="c-code">كود</th><th>الحساب</th><th class="num">مدين</th><th class="num">دائن</th></tr></thead><tbody>
        ${[...dr, ...cr].map(r => `<tr><td class="c-code">${code(r.acc)}</td><td class="${r.side === 'cr' ? 'indent' : ''}">${esc(r.acc)}</td><td class="num">${r.side === 'dr' ? fmt(r.amt) : ''}</td><td class="num">${r.side === 'cr' ? fmt(r.amt) : ''}</td></tr>`).join('')}
        </tbody><tfoot><tr><td></td><td>الإجمالي</td><td class="num">${fmt(tD)}</td><td class="num">${fmt(tC)}</td></tr></tfoot></table></div></div>`;
    });
  }

  /* ================= الشريط الجانبي ================= */
  function renderSidebar(activeId) {
    const d = done();
    const openPart = activeId && byId[activeId] ? byId[activeId].part.id : null;
    let mi = 0;
    const html = [`<div class="side-progress">تقدّمك في الكورس <span class="pct">${pct()}%</span><div class="bar"><i style="width:${pct()}%"></i></div></div>`];
    B.parts.forEach(p => {
      const isOpen = p.id === openPart;
      const label = isModule(p) ? `الوحدة ${++mi}` : '';
      html.push(`<div class="toc-part ${isOpen ? 'open' : ''}"><button type="button" aria-expanded="${isOpen}"><span>${label ? `<small>${label}</small>` : ''}${esc(isModule(p) ? shortTitle(p.title) : p.title)}</span><span class="chev">◀</span></button><ul>`);
      p.chapters.forEach(c => {
        const t = c.title === p.title ? 'اقرا' : shortTitle(c.title);
        html.push(`<li><a href="#/read/${c.id}" class="${c.id === activeId ? 'active' : ''} ${d.has(c.id) ? 'done' : ''}"><span class="dot">${d.has(c.id) ? '✓' : c.no}</span><span>${esc(t)}</span></a></li>`);
      });
      html.push('</ul></div>');
    });
    $('#sidebar').innerHTML = html.join('');
  }
  $('#sidebar').addEventListener('click', e => {
    const b = e.target.closest('.toc-part > button');
    if (b) { const p = b.parentElement; p.classList.toggle('open'); b.setAttribute('aria-expanded', p.classList.contains('open')); }
    if (e.target.closest('a')) document.body.classList.remove('side-open');
  });

  /* ================= صفحة الكورس (الرئيسية) ================= */
  function renderHome() {
    const d = done(), nx = nextLesson(), started = d.size > 0;
    let mi = 0;
    const modules = B.parts.map(p => {
      const n = p.chapters.filter(c => d.has(c.id)).length;
      const mins = p.chapters.reduce((a, c) => a + readMinutes(c), 0);
      const num = isModule(p) ? ++mi : '';
      return `<details class="module" ${p.chapters.includes(nx) ? 'open' : ''}><summary><span class="num">${num || '•'}</span>
        <span class="t"><b>${esc(isModule(p) ? shortTitle(p.title) : p.title)}</b><small>${p.chapters.length} ${p.chapters.length > 2 ? 'دروس' : 'درس'} · ${mins} دقيقة${n ? ` · خلّصت ${n}` : ''}</small></span><span class="chev">◀</span></summary>
        <ol>${p.chapters.map(c => `<li><a href="#/read/${c.id}" class="${d.has(c.id) ? 'done' : ''}"><span class="st">${d.has(c.id) ? '✓' : c.no}</span><span>${esc(c.title === p.title ? 'اقرا' : shortTitle(c.title))}</span><span class="mins">${readMinutes(c)} د</span></a></li>`).join('')}</ol></details>`;
    }).join('');
    const tools = window.TOOLS_LIST.map(t => `<a class="tool-item" href="#/tool/${t.id}"><b>${esc(t.title)}</b><p>${esc(t.desc)}</p><small>${esc(t.chapter || '')}</small></a>`).join('');
    const totalMin = chapters.reduce((a, c) => a + readMinutes(c), 0);

    setMain(`<section class="course-hero"><div class="inner">
        <div>
          <span class="tag">كورس مجاني · بالعامية المصرية</span>
          <h1>المحاسبة المالية من القيد إلى القرار</h1>
          <p class="lead">لكل واحد خرج من الكلية وهو حافظ ومش فاهم. هتتعلم تحلل العملية، وتكتب قيدها بنفسك، وتطلّع الميزان والقوائم، وتفسّر الأرقام للإدارة.</p>
          <div class="facts"><span><b>${mi}</b> وحدات</span><span><b>${chapters.length}</b> درس وملحق</span><span>حوالي <b>${Math.round(totalMin / 60)}</b> ساعة قراءة</span><span>إعداد: <b>مصطفى عبده سليم</b></span></div>
          <div class="actions"><a class="btn light" href="#/read/${nx.id}">${started ? 'كمّل الكورس' : 'ابدأ الكورس'}</a><a class="btn outline-light" href="#/tool/ledger">جرّب دفتر اليومية</a></div>
        </div>
        <div id="homeStage"></div>
      </div></section>
      <div class="course-body">
        <div>
          <h2 class="block-title">محتوى الكورس</h2><p class="block-sub">امشِ بالترتيب — كل وحدة مبنية على اللي قبلها.</p>
          ${modules}
          <h2 class="block-title" style="margin-top:28px">اتدرّب بإيدك</h2><p class="block-sub">القراءة لوحدها مابتعلّمش محاسبة.</p>
          <div class="tool-list">${tools}</div>
        </div>
        <aside class="progress-card"><h3>تقدّمك</h3><div class="big">${pct()}%</div><div class="bar"><i style="width:${pct()}%"></i></div>
          <p class="hint" style="margin:6px 0 0">خلّصت ${d.size} من ${chapters.length} درس. التقدّم بيتحفظ على جهازك.</p>
          <div class="next">${started ? 'الدرس الجاي' : 'ابدأ من هنا'}<b>${nx.no}. ${esc(shortTitle(nx.title))}</b><a class="btn" href="#/read/${nx.id}">${started ? 'كمّل' : 'ابدأ'}</a></div></aside>
      </div>`, false);
    const hd = dialogueFor('يعني إيه مدين ودائن؟');
    if (hd) mountStage($('#homeStage'), hd);
  }

  /* ================= الدرس ================= */
  function renderChapter(id, sid, q) {
    const c = byId[id]; if (!c) return renderHome();
    store.set('last', id);
    const i = chapters.indexOf(c), prev = chapters[i - 1], next = chapters[i + 1];
    const isDone = done().has(id), notes = store.get('notes', {});
    const tl = toolsFor(c), dlg = dialogueFor(c.title);
    const mIndex = B.parts.filter(isModule).indexOf(c.part);
    const tryBox = tl ? `<div class="try-box">${faridSays(`<h4>جرّب اللي اتعلمته</h4><p>قبل ما تكمّل يا سعيد، طبّق الدرس ده بإيدك.</p>`, 'explain')}<div class="btns">${tl.map(t => { const o = window.TOOLS_LIST.find(x => x.id === t); return o ? `<a class="btn small" href="#/tool/${o.id}">${esc(o.title)}</a>` : ''; }).join('')}</div></div>` : '';
    const secNav = c.sections.length > 2 ? `<details class="section-nav" ${c.sections.length < 12 ? 'open' : ''}><summary>محتويات الدرس (${c.sections.length})</summary><ol>${c.sections.map(s => `<li><a href="#/read/${id}/${s.id}">${esc(s.title.replace(/^[\d.]+\s*/, ''))}</a></li>`).join('')}</ol></details>` : '';
    const body = q ? highlight(c.html, q) : c.html;
    // طريقة العرض: قراءة · شرائح · خريطة ذهنية (لو جاي من بحث أو رابط قسم يبقى قراءة)
    let mode = (q || sid) ? 'read' : store.get('mode', 'read');
    if (mode !== 'read' && c.sections.length < 2) mode = 'read';
    const MODES = [['read', 'قراءة'], ['slides', 'شرائح'], ['map', 'خريطة ذهنية']];

    setMain(`<div class="container ${mode === 'map' ? 'wide' : ''}">
      <div class="lesson-head">
        <div class="crumbs">${mIndex >= 0 ? `<b>الوحدة ${mIndex + 1}</b> · ${esc(shortTitle(c.part.title))}` : esc(c.part.title)}</div>
        <h1>${esc(shortTitle(c.title))}</h1>
        <div class="lesson-meta"><span class="pill">الدرس <b>${c.no}</b> من ${chapters.length}</span><span class="pill">${readMinutes(c)} دقيقة قراءة</span>${isDone ? '<span class="pill" style="color:var(--ok)">✓ خلّصته</span>' : ''}</div>
      </div>
      ${c.sections.length >= 2 ? `<div class="mode-tabs" role="tablist" aria-label="طريقة عرض الدرس">${MODES.map(([k, n]) => `<button role="tab" aria-selected="${mode === k}" class="${mode === k ? 'on' : ''}" data-mode="${k}"><span class="mi mi-${k}"></span>${n}</button>`).join('')}</div>` : ''}
      <div id="lessonView">${mode === 'read' ? `${dlg ? '<div id="chStage"></div>' : ''}${secNav}<article class="content">${body}</article>` : ''}</div>
      ${window.quizFor && window.quizFor(c.title) ? '<div id="quizBox"></div>' : ''}
      ${tryBox}
      <div class="lesson-footer">
        <div class="complete-bar"><button class="btn ${isDone ? 'is-done' : ''}" id="doneBtn">${isDone ? '✓ خلّصت الدرس ده' : 'علّم الدرس إنه خلص'}</button>
          ${next ? `<a class="next-l" href="#/read/${next.id}" style="text-decoration:none">الدرس الجاي<b>${next.no}. ${esc(shortTitle(next.title))}</b></a>` : ''}</div>
        ${AUTHOR_MAIL ? `<p class="report">لقيت غلطة أو عندك ملاحظة على الدرس ده؟ <a href="mailto:${AUTHOR_MAIL}?subject=${encodeURIComponent('ملاحظة على درس: ' + c.short)}">ابعتها للمؤلف</a> — هتتصحح في الطبعة الجاية.</p>` : ''}
        <div class="notes"><label for="noteBox">ملاحظاتي</label><textarea id="noteBox" placeholder="اكتب اللي فهمته أو اللي محتاج ترجعله... بيتحفظ على جهازك بس.">${esc(notes[id] || '')}</textarea><small id="noteSaved"></small></div>
        <div class="pager">${prev ? `<a href="#/read/${prev.id}"><small>الدرس اللي قبله</small>${esc(shortTitle(prev.title))}</a>` : '<span></span>'}${next ? `<a class="next" href="#/read/${next.id}"><small>الدرس اللي بعده</small>${esc(shortTitle(next.title))}</a>` : '<span></span>'}</div>
      </div></div>`, true, id);

    if (mode === 'read') {
      if (dlg) mountStage($('#chStage'), dlg);
      if (window.enhanceExercises) window.enhanceExercises($('.content'), c);
      erpifyEntries($('.content'));
    } else if (mode === 'slides') {
      const tl2 = (tl || []).map(t => window.TOOLS_LIST.find(x => x.id === t)).filter(Boolean);
      window.mountDeck($('#lessonView'), c, {
        kicker: mIndex >= 0 ? `الوحدة ${mIndex + 1} · ${shortTitle(c.part.title)}` : c.part.title,
        minutes: readMinutes(c),
        endActions: `${tl2.map(o => `<a class="btn" href="#/tool/${o.id}">${esc(o.title)}</a>`).join('')}${next ? `<a class="btn ghost" href="#/read/${next.id}">الدرس اللي بعده</a>` : ''}`
      });
    } else if (mode === 'map') {
      window.mountMindmap($('#lessonView'), c, secId => { store.set('mode', 'read'); location.hash = `#/read/${id}/${secId}`; });
    }
    if ($('#quizBox')) window.mountQuiz($('#quizBox'), c);
    document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { store.set('mode', b.dataset.mode); renderChapter(id); });
    $('#doneBtn').onclick = () => {
      const v = !done().has(id); setDone(id, v);
      if (v && next) { toast('برافو! يلا على الدرس اللي بعده'); location.hash = '#/read/' + next.id; } else renderChapter(id);
    };
    let tmr;
    $('#noteBox').addEventListener('input', e => {
      clearTimeout(tmr);
      tmr = setTimeout(() => { const n = store.get('notes', {}); n[id] = e.target.value; store.set('notes', n); $('#noteSaved').textContent = 'اتحفظت ✓'; }, 500);
    });
    if (sid) { const t = document.getElementById(sid); if (t) setTimeout(() => t.scrollIntoView(), 30); }
    else if (q) { const m = $('.content mark'); if (m) setTimeout(() => m.scrollIntoView({ block: 'center' }), 30); }
  }

  /* ================= البحث ================= */
  const normalize = s => s.replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
  function highlight(htmlStr, q) {
    const words = q.trim().split(/\s+/).filter(w => w.length > 1).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!words.length) return htmlStr;
    const re = new RegExp('(' + words.join('|') + ')', 'g');
    return htmlStr.replace(/>([^<]+)</g, (m, t) => '>' + t.replace(re, '<mark>$1</mark>') + '<');
  }
  function renderSearch(q) {
    $('#searchInput').value = q;
    const words = normalize(q.trim()).split(/\s+/).filter(w => w.length > 1);
    const results = [];
    if (words.length) {
      chapters.forEach(c => {
        const nt = normalize(c.text), nti = normalize(c.title);
        if (!words.every(w => nt.includes(w) || nti.includes(w))) return;
        let score = 0; words.forEach(w => { score += nt.split(w).length - 1; if (nti.includes(w)) score += 10; });
        const pos = Math.max(0, nt.indexOf(words[0]));
        results.push({ c, score, snip: c.text.slice(Math.max(0, pos - 70), pos + 160) });
      });
      results.sort((a, b) => b.score - a.score);
    }
    const g = (B.glossary || []).filter(x => words.length && words.some(w => normalize(x.ar).includes(w) || x.en.toLowerCase().includes(w)));
    setMain(`<div class="container"><div class="tool-head"><h1>نتايج البحث</h1><p>${words.length ? `${results.length} درس فيه «${esc(q)}»` : 'اكتب كلمة من حرفين على الأقل'}</p></div>
      ${g.length ? `<div class="panel"><h3>في المسرد</h3><div class="gloss-list">${g.map(x => `<div class="gloss"><b>${esc(x.ar)}</b><span>${esc(x.en)}</span></div>`).join('')}</div></div>` : ''}
      <div class="search-results">${results.map(r => `<a class="sr" href="#/read/${r.c.id}?q=${encodeURIComponent(q)}"><b>${r.c.no}. ${esc(shortTitle(r.c.title))}</b><small>${esc(r.c.part.title)}</small><p>…${highlight('>' + esc(r.snip) + '<', q).slice(1, -1)}…</p></a>`).join('') || (words.length ? '<p class="hint">مالقيناش حاجة. جرّب كلمة تانية أو من غير «ال».</p>' : '')}</div></div>`, false);
  }
  $('#searchForm').addEventListener('submit', e => { e.preventDefault(); const q = $('#searchInput').value.trim(); if (q) location.hash = '#/search/' + encodeURIComponent(q); });

  /* ================= صفحات تانية ================= */
  function renderAbout() {
    setMain(`<div class="container"><div class="lesson-head"><h1>عن الكتاب</h1></div><article class="content">${B.front.html}</article>
      <div class="callout rule" style="margin-top:18px">الموقع ده النسخة التفاعلية من الكتاب. تقدّمك وملاحظاتك بيتحفظوا على جهازك إنت بس.</div></div>`, false);
  }
  function renderToolsIndex() {
    setMain(`<div class="container wide"><div class="tool-head"><h1>اتدرّب بإيدك</h1><p>كل أداة مربوطة بدرس في الكورس. لو لسه في الأول ابدأ بمدرب المدين والدائن.</p></div>
      <div class="tool-list">${window.TOOLS_LIST.map(t => `<a class="tool-item" href="#/tool/${t.id}"><b>${esc(t.title)}</b><p>${esc(t.desc)}</p><small>${esc(t.chapter || '')}</small></a>`).join('')}</div></div>`, false);
  }

  /* ================= مساعدات ================= */
  let currentKey = 'home';
  function setMain(html, withSide, activeId) {
    $('#layout').classList.toggle('no-side', !withSide);
    renderSidebar(activeId);
    $('#main').innerHTML = `${html}<footer class="site">«المحاسبة المالية من القيد إلى القرار» — مصطفى عبده سليم · متاح مجاناً للأغراض التعليمية مع ذكر المصدر · ممنوع البيع أو الاستغلال التجاري</footer>`;
    window.scrollTo(0, 0);
    document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.dataset.k === currentKey));
  }
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }

  /* ================= الراوتر ================= */
  function route() {
    const h = decodeURIComponent(location.hash.slice(1) || '/');
    const [path, query] = h.split('?');
    const seg = path.split('/').filter(Boolean);
    const q = query && query.startsWith('q=') ? query.slice(2) : '';
    currentKey = seg[0] === 'read' ? 'read' : (seg[0] === 'tool' || seg[0] === 'tools') ? 'tools' : seg[0] || 'home';
    document.title = 'من القيد إلى القرار';
    if (seg[0] === 'read') { if (byId[seg[1]]) document.title = shortTitle(byId[seg[1]].title) + ' — من القيد إلى القرار'; return renderChapter(seg[1], seg[2], q); }
    if (seg[0] === 'search') return renderSearch(seg.slice(1).join('/'));
    if (seg[0] === 'about') return renderAbout();    if (seg[0] === 'tools') return renderToolsIndex();
    if (seg[0] === 'glossary') return window.renderTool('glossary');
    if (seg[0] === 'tool' && seg[1]) return window.renderTool(seg[1]);
    renderHome();
  }

  const savedTheme = store.get('theme', null);
  if (savedTheme) document.documentElement.dataset.theme = savedTheme;
  $('#themeBtn').onclick = () => {
    const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const nt = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nt; store.set('theme', nt);
  };
  $('#menuBtn').onclick = () => document.body.classList.toggle('side-open');
  $('#scrim').onclick = () => document.body.classList.remove('side-open');

  window.APP = { store, esc, fmt, setMain: h => setMain(h, false), toast, chapters, byId, faridSays, erpify: erpifyEntries };
  window.addEventListener('hashchange', route);
  window.addEventListener('DOMContentLoaded', route);
})();
