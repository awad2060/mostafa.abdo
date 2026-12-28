/* ============ شخصيات الموقع: سعيد وأستاذ فريد (رسم SVG أصلي) ============
   avatar(who, mood, size)
   who:  's' سعيد (محاسب مبتدئ)  |  'f' أستاذ فريد (محاسب خبير)
   mood: 'calm' | 'think' | 'happy' | 'explain' | 'worried'                  */
(function () {
  'use strict';
  const SKIN = { s: '#e9b78f', f: '#d9a27a' };
  const SKIN_SH = { s: '#d79f76', f: '#c48a62' };

  function eyes(mood, y, glasses) {
    let e;
    if (mood === 'happy') {
      e = `<path d="M44 ${y} q5 -6 10 0" /><path d="M66 ${y} q5 -6 10 0" />`;
      e = `<g fill="none" stroke="#1d2433" stroke-width="2.6" stroke-linecap="round">${e}</g>`;
    } else if (mood === 'think') {
      e = `<circle cx="51" cy="${y - 1}" r="3.2" fill="#1d2433"/><circle cx="73" cy="${y - 1}" r="3.2" fill="#1d2433"/>
           <circle cx="52.2" cy="${y - 2.2}" r="1" fill="#fff"/><circle cx="74.2" cy="${y - 2.2}" r="1" fill="#fff"/>`;
    } else {
      e = `<circle cx="49" cy="${y}" r="3.2" fill="#1d2433"/><circle cx="71" cy="${y}" r="3.2" fill="#1d2433"/>
           <circle cx="50.2" cy="${y - 1.2}" r="1" fill="#fff"/><circle cx="72.2" cy="${y - 1.2}" r="1" fill="#fff"/>`;
    }
    const g = glasses ? `<g fill="none" stroke="#2b3245" stroke-width="2"><rect x="40" y="${y - 7}" width="18" height="13" rx="5"/><rect x="62" y="${y - 7}" width="18" height="13" rx="5"/><path d="M58 ${y - 2} h4"/></g>` : '';
    return e + g;
  }

  function brows(mood, y, color) {
    const s = `fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"`;
    if (mood === 'think') return `<path ${s} d="M42 ${y + 1} q7 -5 13 -1"/><path ${s} d="M65 ${y - 3} q7 -3 13 2"/>`;
    if (mood === 'worried') return `<path ${s} d="M43 ${y + 2} q6 -2 12 -6"/><path ${s} d="M65 ${y - 4} q6 4 12 6"/>`;
    if (mood === 'happy' || mood === 'explain') return `<path ${s} d="M42 ${y - 1} q7 -5 13 -1"/><path ${s} d="M65 ${y - 2} q7 -4 13 1"/>`;
    return `<path ${s} d="M43 ${y} q6 -3 12 0"/><path ${s} d="M65 ${y} q6 -3 12 0"/>`;
  }

  function mouth(mood, y) {
    const st = 'fill="none" stroke="#7a3328" stroke-width="2.6" stroke-linecap="round"';
    if (mood === 'happy') return `<path d="M50 ${y - 2} q10 12 20 0 z" fill="#7a3328"/><path d="M53 ${y + 1} q7 4 14 0" fill="#f3a0a0"/>`;
    if (mood === 'explain') return `<ellipse cx="60" cy="${y}" rx="6" ry="4.5" fill="#7a3328"/>`;
    if (mood === 'think') return `<path ${st} d="M53 ${y + 1} q4 -3 9 -1 t7 0"/>`;
    if (mood === 'worried') return `<path ${st} d="M52 ${y + 3} q8 -6 16 0"/>`;
    return `<path ${st} d="M52 ${y} q8 6 16 0"/>`;
  }

  function saeed(mood) {
    // شاب في العشرينات: شعر أسود مموّج، قميص تركواز، شنطة لابتوب على كتفه
    return `
      <path d="M18 120 q4 -30 42 -32 q38 2 42 32 z" fill="#1aa2a0"/>
      <path d="M48 89 l12 12 l12 -12" fill="#ffffff" opacity=".9"/>
      <path d="M86 98 l10 22" stroke="#3b3f4a" stroke-width="5" stroke-linecap="round"/>
      <rect x="52" y="78" width="16" height="14" rx="5" fill="${SKIN_SH.s}"/>
      <ellipse cx="60" cy="54" rx="25" ry="28" fill="${SKIN.s}"/>
      <ellipse cx="35" cy="56" rx="5" ry="7" fill="${SKIN.s}"/><ellipse cx="85" cy="56" rx="5" ry="7" fill="${SKIN.s}"/>
      <path d="M34 50 q-4 -26 20 -30 q4 -6 14 -2 q16 2 19 14 q3 8 -1 18 q-3 -12 -12 -15 q-6 4 -14 1 q-6 4 -14 2 q-6 4 -8 12 z" fill="#20232b"/>
      <circle cx="44" cy="25" r="6" fill="#20232b"/><circle cx="56" cy="20" r="6" fill="#20232b"/><circle cx="70" cy="21" r="6" fill="#20232b"/>
      ${brows(mood, 45, '#20232b')}
      ${eyes(mood, 54, false)}
      <path d="M59 58 q-3 7 1 9" fill="none" stroke="${SKIN_SH.s}" stroke-width="2.4" stroke-linecap="round"/>
      ${mouth(mood, 70)}
      ${mood === 'happy' ? '<circle cx="42" cy="65" r="4" fill="#f08b7a" opacity=".45"/><circle cx="78" cy="65" r="4" fill="#f08b7a" opacity=".45"/>' : ''}
      ${mood === 'think' ? '<g fill="#2f5bd3"><circle cx="99" cy="20" r="3"/><circle cx="107" cy="11" r="4.5"/></g>' : ''}
      ${mood === 'worried' ? '<path d="M88 34 q3 6 0 9 q-3 -3 0 -9z" fill="#7fc4ff"/>' : ''}`;
  }

  function farid(mood) {
    // محاسب خبير في الخمسينات: شعر رمادي وصلعة خفيفة، شنب، نضارة، بدلة كحلي وكرافتة نبيتي
    return `
      <path d="M16 120 q4 -32 44 -33 q40 1 44 33 z" fill="#1d3461"/>
      <path d="M46 88 l14 16 l14 -16" fill="#ffffff"/>
      <path d="M57 92 h6 l2 8 l-5 20 l-5 -20 z" fill="#8c2f39"/>
      <path d="M44 88 l16 20 l-10 12 l-10 -26z M76 88 l-16 20 l10 12 l10 -26z" fill="#152848"/>
      <rect x="52" y="77" width="16" height="13" rx="5" fill="${SKIN_SH.f}"/>
      <ellipse cx="60" cy="53" rx="25" ry="28" fill="${SKIN.f}"/>
      <ellipse cx="35" cy="56" rx="5" ry="7" fill="${SKIN.f}"/><ellipse cx="85" cy="56" rx="5" ry="7" fill="${SKIN.f}"/>
      <path d="M35 52 q-3 -16 6 -24 q-2 10 2 14 z M85 52 q3 -16 -6 -24 q2 10 -2 14 z" fill="#b9bec7"/>
      <path d="M44 30 q16 -10 32 0" fill="none" stroke="#b9bec7" stroke-width="4" stroke-linecap="round" opacity=".7"/>
      ${brows(mood, 44, '#8e949f')}
      ${eyes(mood, 53, true)}
      <path d="M59 57 q-3 7 1 9" fill="none" stroke="${SKIN_SH.f}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M48 66 q12 -6 24 0 q-4 4 -12 2 q-8 2 -12 -2z" fill="#9aa0aa"/>
      ${mouth(mood, 72)}
      ${mood === 'explain' ? '<g><path d="M100 70 q-6 -10 -2 -22" stroke="' + SKIN.f + '" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="98" cy="46" r="4" fill="' + SKIN.f + '"/></g>' : ''}
      ${mood === 'happy' ? '<circle cx="41" cy="64" r="4" fill="#e7796a" opacity=".35"/><circle cx="79" cy="64" r="4" fill="#e7796a" opacity=".35"/>' : ''}`;
  }

  const BG = { s: '#dff3f2', f: '#e3e9f6' };

  /* صور واقعية (لو موجودة) — وإلا الرسم */
  function photoSrc(who, mood) {
    const P = window.CHARACTER_PHOTOS;
    if (!P || !P.enabled) return null;
    const list = P[who] || [];
    const m = list.includes(mood) ? mood : (list.includes('calm') ? 'calm' : list[0]);
    return m ? `${P.path}${who === 's' ? 'saeed' : 'farid'}-${m}${P.ext || '.png'}` : null;
  }
  // لو الصورة فشلت تتحمّل، نرجع للرسم ونقفل الصور عشان باقي الصفحة
  window.__charFallback = function (img, who, mood, kind) {
    if (window.CHARACTER_PHOTOS) window.CHARACTER_PHOTOS.enabled = false;
    const holder = document.createElement('span');
    holder.innerHTML = kind === 'fig' ? window.figure(who, mood) : window.avatar(who, mood, img.width || 56);
    img.replaceWith(holder.firstElementChild);
  };

  window.avatar = function (who, mood, size) {
    const id = 'c' + Math.random().toString(36).slice(2, 8);
    const name = who === 's' ? 'سعيد' : 'أستاذ فريد';
    const src = photoSrc(who, mood || 'calm');
    if (src) return `<img class="avatar photo" src="${src}" width="${size || 56}" height="${size || 56}" alt="${name}" onerror="__charFallback(this,'${who}','${mood || 'calm'}','av')">`;
    return `<svg class="avatar" width="${size || 56}" height="${size || 56}" viewBox="0 0 120 120" role="img" aria-label="${name}">
      <defs><clipPath id="${id}"><circle cx="60" cy="60" r="60"/></clipPath></defs>
      <g clip-path="url(#${id})"><rect width="120" height="120" fill="${BG[who]}"/>${who === 's' ? saeed(mood || 'calm') : farid(mood || 'calm')}</g></svg>`;
  };

  /* الشخصية كاملة من غير دايرة — للمشهد الكرتوني */
  window.figure = function (who, mood) {
    const name = who === 's' ? 'سعيد' : 'أستاذ فريد';
    const src = photoSrc(who, mood || 'calm');
    if (src) return `<img class="figure-svg photo" src="${src}" alt="${name}" onerror="__charFallback(this,'${who}','${mood || 'calm'}','fig')">`;
    return `<svg class="figure-svg" viewBox="0 0 120 120" role="img" aria-label="${name}">${who === 's' ? saeed(mood || 'calm') : farid(mood || 'calm')}</svg>`;
  };

  /* خلفية المشهد: مكتب محاسبة (حيطة، شباك، رف ملفات، مكتب) */
  window.officeScene = function () {
    return `<svg class="scene-bg" viewBox="0 0 800 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="800" height="340" fill="var(--scene-wall)"/>
      <rect y="250" width="800" height="90" fill="var(--scene-floor)"/>
      <g transform="translate(340 34)"><rect width="130" height="100" rx="6" fill="var(--scene-window)"/><path d="M65 0v100M0 50h130" stroke="var(--scene-wall)" stroke-width="6"/>
        <circle cx="100" cy="28" r="12" fill="#ffd56b" opacity=".8"/></g>
      <g transform="translate(560 60)"><rect width="120" height="8" fill="var(--scene-shelf)"/><rect y="60" width="120" height="8" fill="var(--scene-shelf)"/>
        <rect x="10" y="22" width="16" height="38" fill="#2f5bd3"/><rect x="30" y="18" width="16" height="42" fill="#1aa2a0"/><rect x="50" y="26" width="14" height="34" fill="#e0a526"/><rect x="68" y="20" width="16" height="40" fill="#c2412d"/></g>
      <g transform="translate(110 70)"><rect width="110" height="76" rx="4" fill="var(--scene-board)"/><path d="M12 22h86M55 22v44" stroke="var(--scene-ink)" stroke-width="3"/>
        <text x="77" y="16" font-size="11" fill="var(--scene-ink)" text-anchor="middle" font-family="sans-serif">مدين</text><text x="33" y="16" font-size="11" fill="var(--scene-ink)" text-anchor="middle" font-family="sans-serif">دائن</text></g>
    </svg>`;
  };

  /* تخمين تعبير الوش من الكلام لو مش محدد */
  window.guessMood = function (who, text) {
    if (who === 's') {
      if (/فهمت|أهو كده|حلو|تمام|حاسس إني بقيت/.test(text)) return 'happy';
      if (/اتجمدت|بتلخبط|كترت|مش عارف|!$/.test(text) && !/فهمت/.test(text)) return 'worried';
      // سؤال متابعة («طب…؟»، «وبعدين؟») = بيسأل بإيده · سؤال تاني = بيفكر
      if (/[؟?]/.test(text)) return /^(طب|و|يعني|ولو)/.test(text) ? 'explain' : 'think';
      return 'calm';
    }
    // أستاذ فريد: فرحان لما يمدح أو يرحّب · جاد لما يحذّر · بيفكر لما يسأل · غير كده بيشرح
    if (/^(بالظبط|برافو|تشبيه حلو|طبيعي جداً|ده كان الهدف|أهلاً|ممتاز|حلو|جميل|أيوه)|يلا بينا|ولا خوف/.test(text)) return 'happy';
    if (/^(لأ|خالص|للأسف|متكتبش|متفتحش|متحطش|ولا جنيه|اسمع|اوعى|استنى)|خلي بالك|خد بالك|غلط|فخ|خطر|متدارية|مش «فرق بسيط»|بتبوّظ/.test(text)) return 'worried';
    if (/[؟?]\s*$/.test(text) || /^(ومعاك|طب|يعني إيه)/.test(text)) return 'think';
    return 'explain';
  };
})();
