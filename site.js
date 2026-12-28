// عرض الشهادات والصور بالحجم الكامل
(function () {
  var lb = document.getElementById('lb'), im = lb.querySelector('img');
  document.querySelectorAll('.zoom').forEach(function (b) {
    b.onclick = function () { im.src = b.dataset.full; im.alt = b.querySelector('img').alt; lb.showModal(); };
  });
  lb.onclick = function (e) { if (e.target !== im) lb.close(); };
})();
