/* ============ وضع الشرائح — بيحوّل أي درس لعرض زي البوربوينت ============
   - كل قسم (h3) بيبقى شريحة أو أكتر
   - الفقرات الطويلة بتتقسم لنقط، وكل نقطة بتظهر بدوسة (زي الـ animation)
   - الجداول والقيود بياخدوا شريحة لوحدهم                                      */
(function () {
  'use strict';
  const MAX_POINTS = 3;      // أقصى عدد نقط في الشريحة
  const MAX_CHARS = 300;     // أقصى طول كلام في الشريحة
  const SPLIT_AT = 200;      // الفقرة اللي أطول من كده بتتقسم لجمل

  const textLen = el => (el.textContent || '').replace(/\s+/g, ' ').trim().length;

  // يقسم فقرة طويلة لجمل مع الحفاظ على التنسيق البسيط
  function splitParagraph(p) {
    const html = p.innerHTML;
    if (textLen(p) <= SPLIT_AT) return [{ kind: 'p', html }];
    const parts = html.split(/(?<=[.؟!:])\s+(?=[^\s<])/);
    const out = []; let buf = '';
    parts.forEach(s => {
      const plainLen = (buf + s).replace(/<[^>]+>/g, '').length;
      if (buf && plainLen > SPLIT_AT) { out.push(buf); buf = s; } else buf = buf ? buf + ' ' + s : s;
    });
    if (buf) out.push(buf);
    return out.map(h => ({ kind: 'p', html: fixTags(h) }));
  }
  // يقفل أي <strong> اتقسم في النص
  function fixTags(h) {
    const o = (h.match(/<strong>/g) || []).length, c = (h.match(/<\/strong>/g) || []).length;
    if (o > c) h += '</strong>'.repeat(o - c);
    if (c > o) h = '<strong>'.repeat(c - o) + h;
    return h;
  }

  // يحوّل محتوى الدرس لقايمة أقسام، وكل قسم فيه «قطع» (نقط أو بلوكات كاملة)
  function sectionsOf(chapter) {
    const box = document.createElement('div');
    box.innerHTML = chapter.html;
    const secs = [];
    let cur = { title: null, items: [] };
    const push = () => { if (cur.items.length) secs.push(cur); };
    [...box.children].forEach(el => {
      const tag = el.tagName.toLowerCase();
      if (tag === 'h3') { push(); cur = { title: el.textContent.replace(/^[\d.]+\s*/, ''), items: [] }; return; }
      if (tag === 'h4') { cur.items.push({ kind: 'sub', html: el.innerHTML }); return; }
      if (tag === 'p') { splitParagraph(el).forEach(x => cur.items.push(x)); return; }
      if (tag === 'ul') { [...el.children].forEach(li => cur.items.push({ kind: 'li', html: li.innerHTML })); return; }
      if (el.classList.contains('callout')) {
        const cls = [...el.classList].find(c => c !== 'callout') || '';
        cur.items.push({ kind: 'callout', cls, html: el.innerHTML, len: textLen(el) }); return;
      }
      if (el.classList.contains('entry-box') || el.classList.contains('table-wrap') || el.classList.contains('caption')) {
        // العنوان (caption) بيتلزق في الجدول اللي بعده
        if (el.classList.contains('caption')) { cur.pendingCaption = el.outerHTML; return; }
        cur.items.push({ kind: 'block', html: (cur.pendingCaption || '') + el.outerHTML });
        cur.pendingCaption = null; return;
      }
      cur.items.push({ kind: 'p', html: el.innerHTML });
    });
    push();
    return secs;
  }

  function buildSlides(chapter) {
    const slides = [];
    sectionsOf(chapter).forEach(sec => {
      const title = sec.title || chapter.short;
      let slide = null, part = 0;
      const open = () => { part++; slide = { type: 'content', title, part, points: [], chars: 0 }; slides.push(slide); };
      sec.items.forEach(it => {
        if (it.kind === 'block') { part++; slides.push({ type: 'block', title, part, html: it.html }); slide = null; return; }
        const len = it.len || it.html.replace(/<[^>]+>/g, '').length;
        if (!slide || slide.points.length >= MAX_POINTS || (slide.chars + len > MAX_CHARS && slide.points.length)) open();
        slide.points.push(it); slide.chars += len;
      });
    });
    // ترقيم الأجزاء «(2/3)» لو القسم اتقسم على أكتر من شريحة
    const counts = {};
    slides.forEach(s => { counts[s.title] = (counts[s.title] || 0) + 1; });
    slides.forEach(s => { s.of = counts[s.title]; });
    return slides;
  }

  /* ---------- العرض ---------- */
  window.mountDeck = function (root, chapter, opts) {
    const A = window.APP, esc = A.esc;
    const body = buildSlides(chapter);
    const all = [{ type: 'cover' }, ...body, { type: 'end' }];
    let i = Math.min(A.store.get('slide:' + chapter.id, 0), all.length - 1), step = 0;
    const steps = s => s.type === 'content' ? s.points.length : 1;

    function pointHtml(p, k, shown) {
      const vis = k < shown ? 'in' : '';
      if (p.kind === 'sub') return `<h4 class="pt sub ${vis}">${p.html}</h4>`;
      if (p.kind === 'callout') return `<div class="pt callout ${p.cls} ${vis}">${p.html}</div>`;
      return `<div class="pt ${p.kind === 'li' ? 'bullet' : 'para'} ${vis}">${p.html}</div>`;
    }

    function slideHtml(s) {
      if (s.type === 'cover') {
        return `<div class="slide cover">
          <div class="cover-text"><span class="kicker">${esc(opts.kicker)}</span><h2>${esc(chapter.short)}</h2>
            <p>الدرس ${chapter.no} · ${body.length} شريحة · ${opts.minutes} دقيقة</p><span class="hint-key">دوس «التالي» أو السهم ← أو المسافة</span></div>
          <div class="cover-cast">${window.figure('f', 'explain')}${window.figure('s', 'calm')}</div></div>`;
      }
      if (s.type === 'end') {
        return `<div class="slide end"><div class="end-text"><h2>خلّصت الدرس!</h2><p>${esc(chapter.short)}</p>
          <div class="end-actions">${opts.endActions}</div></div><div class="end-cast">${window.figure('s', 'happy')}</div></div>`;
      }
      const head = `<header class="s-head"><h3>${esc(s.title)}</h3>${s.of > 1 ? `<span class="s-part">${s.part}/${s.of}</span>` : ''}</header>`;
      if (s.type === 'block') return `<div class="slide block">${head}<div class="s-body block-body">${s.html}</div></div>`;
      const shown = step + 1;
      return `<div class="slide content">${head}<div class="s-body">${s.points.map((p, k) => pointHtml(p, k, shown)).join('')}</div>
        <div class="presenter">${window.avatar('f', 'explain', 64)}</div></div>`;
    }

    function draw() {
      const s = all[i];
      const pct = Math.round(i / (all.length - 1) * 100);
      root.innerHTML = `<div class="deck" tabindex="0" aria-roledescription="عرض شرائح" aria-label="شرائح الدرس">
          <div class="deck-frame">${slideHtml(s)}
            <div class="deck-foot"><span>${esc(chapter.short)}</span><span>${i + 1} / ${all.length}</span></div>
            <div class="deck-bar"><i style="width:${pct}%"></i></div>
            <button class="nav-hit prev" data-go="prev" aria-label="اللي قبله"></button><button class="nav-hit next" data-go="next" aria-label="اللي بعده"></button>
          </div>
          <div class="deck-ctrl">
            <button class="btn ghost small" data-go="prev" ${i === 0 && step === 0 ? 'disabled' : ''}>السابق</button>
            <button class="btn small" data-go="next" ${i === all.length - 1 ? 'disabled' : ''}>التالي</button>
            <select class="jump" aria-label="روح لشريحة">${all.map((x, k) => `<option value="${k}" ${k === i ? 'selected' : ''}>${k + 1}. ${esc(x.type === 'cover' ? 'الغلاف' : x.type === 'end' ? 'النهاية' : x.title + (x.of > 1 ? ` (${x.part})` : ''))}</option>`).join('')}</select>
            <button class="btn ghost small" data-go="full" aria-label="ملء الشاشة">ملء الشاشة</button>
          </div></div>`;
      window.APP.erpify(root);
      fit();
      bind();
    }
    // لو الكلام أطول من الشريحة: نصغّر الخط خطوة خطوة لحد ما يدخل (من غير شريط تمرير)
    function fit() {
      const body = root.querySelector('.s-body'); if (!body) return;
      body.querySelectorAll('.pt').forEach(p => p.classList.add('measure'));
      let scale = 1;
      while (body.scrollHeight > body.clientHeight + 2 && scale > 0.6) {
        scale -= 0.06; body.style.fontSize = `calc(${getComputedStyle(body).getPropertyValue('--fs') || '2.9cqw'} * ${scale.toFixed(2)})`;
      }
      body.querySelectorAll('.pt').forEach(p => p.classList.remove('measure'));
    }
    function go(dir) {
      const s = all[i];
      if (dir === 'next') {
        if (s.type === 'content' && step < steps(s) - 1) { step++; revealOnly(); return; }
        if (i < all.length - 1) { i++; step = 0; }
      } else {
        if (s.type === 'content' && step > 0) { step--; revealOnly(); return; }
        if (i > 0) { i--; const p = all[i]; step = p.type === 'content' ? steps(p) - 1 : 0; }
      }
      A.store.set('slide:' + chapter.id, i);
      draw();
      root.querySelector('.deck').focus({ preventScroll: true });
    }
    // إظهار النقطة الجاية من غير ما نرسم الشريحة من الأول (عشان الحركة تبان)
    function revealOnly() {
      root.querySelectorAll('.s-body .pt').forEach((el, k) => el.classList.toggle('in', k <= step));
      const prev = root.querySelector('.deck-ctrl [data-go="prev"]'); if (prev) prev.disabled = i === 0 && step === 0;
    }
    function bind() {
      root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
        const g = b.dataset.go;
        if (g === 'full') {
          const d = root.querySelector('.deck');
          if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen();
          return;
        }
        go(g);
      });
      root.querySelector('.jump').onchange = e => { i = +e.target.value; step = 0; A.store.set('slide:' + chapter.id, i); draw(); };
      root.querySelector('.deck').onkeydown = e => {
        if (e.target.tagName === 'SELECT') return;
        if (['ArrowLeft', ' ', 'PageDown', 'Enter'].includes(e.key)) { e.preventDefault(); go('next'); }
        if (['ArrowRight', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go('prev'); }
        if (e.key === 'Home') { i = 0; step = 0; draw(); }
        if (e.key === 'End') { i = all.length - 1; step = 0; draw(); }
        if (e.key === 'f' || e.key === 'F') root.querySelector('[data-go="full"]').click();
      };
      if (opts.onBind) opts.onBind(root);
    }
    draw();
  };
})();
