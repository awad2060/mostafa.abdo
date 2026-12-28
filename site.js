// عرض الشهادات والصور بالحجم الكامل
(function () {
  var lb = document.getElementById('lb'), im = lb.querySelector('img');
  document.querySelectorAll('.zoom').forEach(function (b) {
    b.onclick = function () { im.src = b.dataset.full; im.alt = b.querySelector('img').alt; lb.showModal(); };
  });
  lb.onclick = function (e) { if (e.target !== im) lb.close(); };
})();

// قائمة التابات على الشاشات الصغيرة
(function () {
  var button = document.querySelector('.menu'), nav = document.getElementById('menu');
  function toggle(open) {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
  }
  button.onclick = function () { toggle(!nav.classList.contains('open')); };
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); button.focus(); }
  });
})();

// صور أعلى الرئيسية: تتبدل وحدها، وتقف بزر الإيقاف أو عند التنقل فيها بلوحة المفاتيح
(function () {
  var SECONDS = 5;
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var slides = hero.querySelectorAll('.slide'), dots = hero.querySelectorAll('.dot');
  var pause = hero.querySelector('.pause'), current = 0, timer;
  var stopped = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(next) {
    slides[current].classList.remove('on');
    dots[current].removeAttribute('aria-current');
    current = next % slides.length;
    slides[current].classList.add('on');
    dots[current].setAttribute('aria-current', 'true');
  }
  function restart() {
    clearInterval(timer);
    pause.setAttribute('aria-pressed', stopped);
    if (!stopped) timer = setInterval(function () {
      if (!document.hidden && !hero.querySelector(':focus-visible')) show(current + 1);
    }, SECONDS * 1000);
  }

  dots.forEach(function (dot, number) {
    dot.onclick = function () { show(number); restart(); };
  });
  pause.onclick = function () { stopped = !stopped; restart(); };
  show(0);
  restart();
  hero.querySelector('.controls').hidden = false;
})();
