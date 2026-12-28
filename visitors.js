// عداد الزوار: يحسب كل متصفح مرة واحدة، ثم يقرأ العدد فقط.
// يعمل على الموقع المنشور وحده، ويبقى السطر مخفياً إن توقفت الخدمة.
(function () {
  var COUNTER = 'https://abacus.jasoncameron.dev/', KEY = 'p2356a7407f2c/visitors', SEEN = 'visited:p2356a7407f2c';
  var line = document.querySelector('.visitors');
  if (!line || location.hostname !== 'awad2060.github.io') return;

  var seen = false;
  try { seen = localStorage.getItem(SEEN) === '1'; } catch (e) {}
  fetch(COUNTER + (seen ? 'get/' : 'hit/') + KEY)
    .then(function (response) {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    })
    .then(function (counter) {
      if (typeof counter.value !== 'number') return;
      try { localStorage.setItem(SEEN, '1'); } catch (e) {}
      line.querySelector('strong').textContent = counter.value.toLocaleString('en');
      line.hidden = false;
    })
    .catch(function () {});
})();
