// الوضع الداكن: اختيار الزائر أولاً، ثم إعداد جهازه
(function () {
  var root = document.documentElement, saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  var system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.dataset.theme = saved || system;
  root.classList.add('js');  // القائمة تنطوي على الموبايل فقط لو JavaScript شغال
  document.addEventListener('click', function (event) {
    if (!event.target.closest('.theme')) return;
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  });
})();
