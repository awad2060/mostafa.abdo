/* ============ التمارين التفاعلية ============
   بيلاقي قسم «تمارين وتطبيقات» في الدرس، ويحط تحت كل تمرين:
   مكان يكتب فيه القارئ حله (بيتحفظ) + زرار «قارن بالحل» من ملحق (9)            */
(function () {
  'use strict';
  let SOLUTIONS = null;

  // بيقرا ملحق 9 مرة واحدة: { 'الباب الأول — الفصل الأول': [html, html, ...] }
  function loadSolutions() {
    if (SOLUTIONS) return SOLUTIONS;
    SOLUTIONS = {};
    const app = window.APP.chapters.find(c => c.title.includes('ملحق (9)'));
    if (!app) return SOLUTIONS;
    const box = document.createElement('div');
    box.innerHTML = app.html;
    let key = null;
    [...box.children].forEach(el => {
      if (el.tagName === 'H3') { key = el.textContent.replace(/^[\d.\s]+/, '').split('(')[0].trim(); SOLUTIONS[key] = []; return; }
      if (!key) return;
      if (el.tagName === 'UL') [...el.children].forEach(li => SOLUTIONS[key].push(li.innerHTML));
      else if (el.textContent.trim()) SOLUTIONS[key].push(el.innerHTML);
    });
    return SOLUTIONS;
  }

  function keyFor(chapter) {
    const p = chapter.part.title.match(/^الباب (\S+):/), c = chapter.title.match(/^الفصل (\S+):/);
    return p && c ? `الباب ${p[1]} — الفصل ${c[1]}` : null;
  }

  window.enhanceExercises = function (root, chapter) {
    const A = window.APP;
    const sols = (loadSolutions()[keyFor(chapter)] || []);
    const head = [...root.querySelectorAll('h3')].find(h => /تمارين|تدريبات شاملة/.test(h.textContent));
    if (!head) return;
    // التمارين = كل اللي بعد العنوان لحد العنوان اللي بعده
    const items = [];
    for (let el = head.nextElementSibling; el && el.tagName !== 'H3'; el = el.nextElementSibling) {
      if (el.tagName === 'UL') [...el.children].forEach(li => items.push(li));
      else if (el.tagName === 'P' && el.textContent.trim()) items.push(el);
    }
    if (!items.length) return;
    const saved = A.store.get('ex:' + chapter.id, {});
    const perItem = sols.length === items.length;
    const save = () => A.store.set('ex:' + chapter.id, saved);

    items.forEach((el, k) => {
      const st = saved[k] || {};
      const box = document.createElement('div');
      box.className = 'exercise' + (st.done ? ' solved' : '');
      box.innerHTML = `<div class="ex-q"><span class="ex-n">تمرين ${k + 1}</span><div>${el.innerHTML}</div></div>
        <textarea class="ex-a" rows="3" placeholder="اكتب حلك هنا الأول (بيتحفظ على جهازك)...">${A.esc(st.text || '')}</textarea>
        <div class="ex-actions">${perItem ? '<button class="btn small ex-show">قارن بالحل</button>' : ''}
          <label class="ex-done"><input type="checkbox" ${st.done ? 'checked' : ''}> حليته</label></div>
        ${perItem ? `<div class="ex-sol" hidden>${A.faridSays(`<b>حل الكتاب:</b><div>${sols[k]}</div>`, 'explain')}</div>` : ''}`;
      if (el.tagName === 'LI') { const ul = el.parentElement; ul.parentElement.insertBefore(box, ul); el.remove(); if (!ul.children.length) ul.remove(); }
      else el.replaceWith(box);
      const ta = box.querySelector('.ex-a');
      let t; ta.oninput = () => { clearTimeout(t); t = setTimeout(() => { saved[k] = Object.assign(saved[k] || {}, { text: ta.value }); save(); }, 400); };
      box.querySelector('.ex-done input').onchange = e => { saved[k] = Object.assign(saved[k] || {}, { done: e.target.checked }); box.classList.toggle('solved', e.target.checked); save(); };
      const sb = box.querySelector('.ex-show');
      if (sb) sb.onclick = () => {
        const s = box.querySelector('.ex-sol'); s.hidden = !s.hidden;
        sb.textContent = s.hidden ? 'قارن بالحل' : 'اخفي الحل';
        if (!s.hidden && !ta.value.trim()) A.toast('جرّب تحل الأول — الغلط في التمرين أرخص من الغلط في الدفاتر');
      };
    });

    // لو عدد الحلول مش زي عدد التمارين: نحط الحلول كلها في صندوق واحد في الآخر
    if (!perItem && sols.length) {
      const last = root.querySelectorAll('.exercise');
      const all = document.createElement('details');
      all.className = 'ex-all';
      all.innerHTML = `<summary>اعرض حلول تمارين الدرس</summary>${sols.map((s, k) => `<p><b>${k + 1}.</b> ${s}</p>`).join('')}`;
      last[last.length - 1].after(all);
    }
  };
})();
