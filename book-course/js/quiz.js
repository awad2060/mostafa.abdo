/* ============ «اختبر نفسك» في آخر كل درس ============ */
(function () {
  'use strict';
  const PASS = 3; // النجاح: 3 من 4
  const A = () => window.APP;
  const quizFor = title => (window.QUIZZES || []).find(q => title.includes(q.key));
  window.quizFor = quizFor;
  const scores = () => A().store.get('quiz', {});

  window.mountQuiz = function (el, chapter) {
    const qz = quizFor(chapter.title); if (!qz) return;
    const esc = A().esc;
    let picks = {};
    function draw() {
      const answered = Object.keys(picks).length, right = Object.entries(picks).filter(([k, v]) => qz.qs[k].a === v).length;
      const best = scores()[qz.key];
      const doneAll = answered === qz.qs.length;
      el.innerHTML = `<div class="quiz"><div class="quiz-head"><h3>اختبر نفسك</h3><span>${qz.qs.length} أسئلة${best != null ? ` · أحسن نتيجة ليك: ${best}/${qz.qs.length}` : ''}</span></div>
        ${qz.qs.map((q, k) => {
          const p = picks[k];
          return `<div class="qz-item ${p != null ? (p === q.a ? 'ok' : 'no') : ''}"><p class="qz-q"><b>${k + 1}.</b> ${esc(q.q)}</p>
            <div class="qz-opts">${q.o.map((o, j) => `<button class="qz-opt ${p != null && j === q.a ? 'right' : ''} ${p === j && j !== q.a ? 'wrong' : ''}" data-q="${k}" data-o="${j}" ${p != null ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
            ${p != null ? `<p class="qz-why">${p === q.a ? '✓ ' : '✗ '}${esc(q.why)}</p>` : ''}</div>`;
        }).join('')}
        ${doneAll ? `<div class="feedback ${right >= PASS ? 'good' : 'bad'}">${A().faridSays(`<h4>${right}/${qz.qs.length} — ${right === qz.qs.length ? 'ممتاز! الدرس ده في جيبك' : right >= PASS ? 'كويس يا سعيد' : 'محتاج تراجع الدرس تاني'}</h4>
          <div class="actions"><button class="btn small ghost" id="qzAgain">أعِد الاختبار</button></div>`, right >= PASS ? 'happy' : 'worried')}</div>` : ''}</div>`;
      el.querySelectorAll('.qz-opt').forEach(b => b.onclick = () => {
        picks[+b.dataset.q] = +b.dataset.o;
        if (Object.keys(picks).length === qz.qs.length) {
          const r = Object.entries(picks).filter(([k, v]) => qz.qs[k].a === v).length;
          const s = scores(); s[qz.key] = Math.max(s[qz.key] || 0, r); A().store.set('quiz', s);
        }
        draw();
      });
      const ag = el.querySelector('#qzAgain'); if (ag) ag.onclick = () => { picks = {}; draw(); el.scrollIntoView({ behavior: 'smooth' }); };
    }
    draw();
  };
})();
