/* إعدادات صور الشخصيات
   الصور في img/characters/ — بتتجهز تلقائياً من مجلد «الشخصيات» بالأمر:
     python build/characters.py
   كل ما تولّد تعبير جديد (مثلاً saeed-happy.png) حطه في مجلد «الشخصيات»
   وشغّل الأمر، وبعدين زوّد اسم التعبير في القايمة تحت.
   أي تعبير مش موجود بيستخدم صورة «calm». */
window.CHARACTER_PHOTOS = {
  enabled: true,
  path: 'img/characters/',
  ext: '.png',
  s: ['calm', 'explain', 'happy', 'think', 'worried'],   // سعيد — التعبيرات المتاحة: calm, think, happy, explain, worried
  f: ['calm', 'explain', 'happy', 'think', 'worried']    // أستاذ فريد
};
