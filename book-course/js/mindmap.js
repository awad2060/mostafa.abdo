/* ============ الخريطة الذهنية — بتتولد تلقائياً من أقسام الدرس ============
   المركز = عنوان الدرس · الفروع = الأقسام (h3) · الأوراق = الكلمات المفتاحية
   (الكلام العريض، العناوين الفرعية، أول جملة في كل نقطة)                     */
(function () {
  'use strict';
  const MAX_LEAVES = 6;
  const clean = s => s.replace(/\s+/g, ' ').replace(/[:،,.؛]+$/, '').trim();

  function extract(chapter) {
    const box = document.createElement('div');
    box.innerHTML = chapter.html;
    const branches = [];
    let cur = null;
    const add = (b, t) => {
      t = clean(t);
      if (t.length < 3 || t.length > 46 || b.leaves.some(x => x.t === t)) return;
      if (/^(القيد|من حـ|إلى حـ)/.test(t)) return;
      if (/^(مثال|مثلاً|المهم|المهم دايماً|ملاحظة|لاحظ|تنبيه|يعني|خلاصة|الخلاصة)$/.test(t)) return;
      b.leaves.push({ t });
    };
    [...box.children].forEach(el => {
      const tag = el.tagName.toLowerCase();
      if (tag === 'h3') { cur = { title: el.textContent.replace(/^[\d.]+\s*/, ''), id: el.id, leaves: [], fallback: '' }; branches.push(cur); return; }
      if (!cur) return;
      if (tag === 'h4') add(cur, el.textContent);
      el.querySelectorAll('strong').forEach(s => add(cur, s.textContent));
      // «مصطلح: شرح» — في الفقرات والقيود
      const paras = tag === 'p' ? [el] : el.querySelectorAll('p');
      paras.forEach(p => {
        p.textContent.split(/[.؛]\s+/).forEach(seg => {
          const m = seg.trim().match(/^([^:،]{3,38}):\s/);
          if (m && !/حـ\//.test(m[1])) add(cur, m[1]);
        });
      });
      if (tag === 'ul') [...el.children].forEach(li => {
        const t = li.textContent; const m = t.match(/^([^:—–]{3,40})[:—–]/);
        add(cur, m ? m[1] : (t.length <= 40 ? t : ''));
      });
      if (!cur.fallback && tag === 'p') cur.fallback = el.textContent;
    });
    branches.forEach(b => {
      if (!b.leaves.length && b.fallback) {
        const first = b.fallback.split(/[.؟!:]/)[0];
        b.leaves.push({ t: clean(first.length > 46 ? first.slice(0, 44) + '…' : first) });
      }
      b.leaves = b.leaves.slice(0, MAX_LEAVES);
    });
    return branches.filter(b => !/^(تمارين|خلاصة الفصل)/.test(b.title) || b.leaves.length);
  }

  const COLORS = ['#2f5bd3', '#1aa2a0', '#e0a526', '#c2412d', '#7b4fd6', '#1f8a5b', '#d1497b', '#3a7ca5'];

  window.mountMindmap = function (root, chapter, onPick) {
    const esc = window.APP.esc;
    const br = extract(chapter);
    if (!br.length) { root.innerHTML = '<p class="hint">الدرس ده قصير ومفيهوش أقسام كفاية لخريطة ذهنية.</p>'; return; }
    const openSet = new Set(br.map((_, k) => k)); // كلهم مفتوحين في الأول
    const half = Math.ceil(br.length / 2);
    const node = (b, k) => `<div class="mm-branch ${openSet.has(k) ? 'open' : ''}" style="--c:${COLORS[k % COLORS.length]}" data-k="${k}">
        <button class="mm-node" ${b.leaves.length ? '' : `data-go="${b.id}" title="روح للشرح"`} data-toggle="${k}" aria-expanded="${openSet.has(k)}"><span class="mm-dot"></span>${esc(b.title)}${b.leaves.length ? `<small>${b.leaves.length}</small>` : ''}</button>
        <div class="mm-leaves">${b.leaves.map(l => `<button class="mm-leaf" data-go="${b.id}">${esc(l.t)}</button>`).join('')}</div></div>`;

    function draw() {
      root.innerHTML = `<div class="mindmap">
        <div class="mm-tools"><button class="btn ghost small" data-all="open">افتح كل الفروع</button><button class="btn ghost small" data-all="close">اقفل الكل</button>
          <span class="hint">دوس على أي كلمة عشان تروح لشرحها</span></div>
        <div class="mm-canvas"><svg class="mm-lines" aria-hidden="true"></svg>
          <div class="mm-side right">${br.slice(0, half).map((b, k) => node(b, k)).join('')}</div>
          <div class="mm-center"><span>الدرس ${chapter.no}</span><b>${esc(chapter.short)}</b></div>
          <div class="mm-side left">${br.slice(half).map((b, k) => node(b, k + half)).join('')}</div>
        </div></div>`;
      bind();
      requestAnimationFrame(lines);
    }

    // رسم الخطوط المنحنية بين المركز والفروع والأوراق
    function lines() {
      const canvas = root.querySelector('.mm-canvas'); if (!canvas) return;
      const svg = canvas.querySelector('.mm-lines');
      const cr = canvas.getBoundingClientRect();
      svg.setAttribute('width', cr.width); svg.setAttribute('height', cr.height);
      const center = canvas.querySelector('.mm-center').getBoundingClientRect();
      const stacked = getComputedStyle(canvas).flexDirection === 'column';
      const paths = [];
      // P(مستطيل، الحافة): L = الحافة الشمال · R = اليمين · T = فوق · B = تحت
      const P = (r, e) => ({
        x: (e === 'L' ? r.left : e === 'R' ? r.right : r.left + r.width / 2) - cr.left,
        y: (e === 'T' ? r.top : e === 'B' ? r.bottom : r.top + r.height / 2) - cr.top
      });
      const curve = (a, b, color, w) => {
        const dx = (b.x - a.x) / 2;
        paths.push(`<path d="M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".85"/>`);
      };
      const vcurve = (a, b, color, w) => {
        const dy = (b.y - a.y) / 2;
        paths.push(`<path d="M${a.x},${a.y} C${a.x},${a.y + dy} ${b.x},${b.y - dy} ${b.x},${b.y}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".85"/>`);
      };
      canvas.querySelectorAll('.mm-branch').forEach(b => {
        const color = getComputedStyle(b).getPropertyValue('--c').trim();
        const n = b.querySelector('.mm-node').getBoundingClientRect();
        const onRight = b.closest('.mm-side').classList.contains('right');
        if (stacked) { vcurve(P(center, 'B'), { x: n.right - 14 - cr.left, y: n.top - cr.top }, color, 3); return; }
        // فروع اليمين: من حافة المركز اليمين لحافة الفرع الشمال، والأوراق أبعد ناحية اليمين
        curve(P(center, onRight ? 'R' : 'L'), P(n, onRight ? 'L' : 'R'), color, 3.5);
        if (b.classList.contains('open')) {
          b.querySelectorAll('.mm-leaf').forEach(l => {
            curve(P(n, onRight ? 'R' : 'L'), P(l.getBoundingClientRect(), onRight ? 'L' : 'R'), color, 1.6);
          });
        }
      });
      svg.innerHTML = paths.join('');
    }

    function bind() {
      root.querySelectorAll('[data-toggle]').forEach(b => b.onclick = () => {
        const k = +b.dataset.toggle; openSet.has(k) ? openSet.delete(k) : openSet.add(k);
        const el = b.parentElement; el.classList.toggle('open'); b.setAttribute('aria-expanded', el.classList.contains('open'));
        lines();
      });
      root.querySelectorAll('[data-all]').forEach(b => b.onclick = () => {
        if (b.dataset.all === 'open') br.forEach((_, k) => openSet.add(k)); else openSet.clear();
        draw();
      });
      root.querySelectorAll('.mm-leaf, .mm-node[data-go]').forEach(b => b.onclick = () => onPick(b.dataset.go, b.textContent));
    }
    const ro = new ResizeObserver(() => lines());
    draw();
    ro.observe(root);
  };
})();
