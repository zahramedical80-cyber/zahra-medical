// Customer-side language switcher: Sorani Kurdish (default, the language the app is written in), Badini Kurdish, Arabic.
// It translates the screen text by exact match against the lists below, and keeps translating what the app adds later.
// Names, product texts, categories and announcements typed by the admin are never translated.
// To fix a translation, edit the matching row: [Sorani (as written in the code), Badini, Arabic].
(function () {
  const R = [
    ['سەرەتا', 'سەرەکی', 'الرئيسية'],
    ['بەرهەمەکان', 'بەرهەم', 'المنتجات'],
    ['بەرهەم', 'بەرهەم', 'منتجات'],
    ['پەیوەندی', 'پەیوەندی', 'تواصل'],
    ['بەڕێوەبردن', 'بەڕێڤەبرن', 'الإدارة'],
    ['🛒 سەبەتە', '🛒 سەبەتە', '🛒 السلة'],
    ['سەبەتە', 'سەبەتە', 'السلة'],
    ['سەبەتەی کڕین', 'سەبەتا کڕینێ', 'سلة الشراء'],
    ['سەبەتەکەم', 'سەبەتا من', 'سلتي'],
    ['گەڕان', 'گەڕیان', 'بحث'],
    ['زمان', 'زمان', 'اللغة'],
    ['گەڕان بە ناوی بەرهەم...', 'ب ناڤێ بەرهەمی بگەڕە...', 'ابحث باسم المنتج...'],
    ['پێویستت بە ڕاوێژ یان زانیارییە؟', 'تە پێدڤی ب ڕاوێژێ یان زانیاریێ هەی؟', 'تحتاج استشارة أو معلومات؟'],
    ['بۆ نرخ و بەردەستبوونی کاڵاکان پەیوەندیمان پێوە بکە.', 'بۆ نرخ و هەبوونا کاڵایان پەیوەندیێ ب مە ڤە بکە.', 'للأسعار وتوفر البضائع تواصل معنا.'],
    ['پەیوەندیمان پێوە بکە', 'پەیوەندیێ ب مە ڤە بکە', 'تواصل معنا'],
    ['نامەیەکمان بۆ بنێرە، لە زووترین کاتدا وەڵامت دەدەینەوە.', 'نامەیەکێ بۆ مە بهنێرە، ل زووترین دەمدا ڤەگەڕینێ ددەینە تە.', 'أرسل لنا رسالة وسنرد عليك في أقرب وقت.'],
    ['© 2026 Zahra Medical. هەموو مافەکان پارێزراون.', '© 2026 Zahra Medical. هەمی مافان پارێزراینە.', '© 2026 Zahra Medical. جميع الحقوق محفوظة.'],
    ['داخستن', 'داخستن', 'إغلاق'],
    ['کۆی گشتی', 'کۆمێ گشتی', 'المجموع'],
    ['ناردنی داواکاری', 'ناردنا داخوازیێ', 'إرسال الطلب'],
    ['ژمارەی مۆبایل (تەنها یەکجار دەنووسیت)', 'ژمارا موبایلێ (تنێ جارەکێ دنڤیسی)', 'رقم الهاتف (تكتبه مرة واحدة فقط)'],
    ['ناردن بەبێ شوێن', 'ناردن بێ جھ', 'إرسال بدون موقع'],
    ['ناو و ناونیشانەکەت لە هەژمارەکەتەوە دەنێردرێت، و شوێنەکەت (Location) لەگەڵی دەنێردرێت.', 'ناڤ و نیشانێ تە ژ ئەکاونتێ تە دهێتە ناردن، و جھێ تە (Location) ژی دگەل دهێت.', 'يُرسل اسمك وعنوانك من حسابك، ويُرسل موقعك (Location) معه.'],
    ['شوێنەکەت دەدۆزرێتەوە...', 'جھێ تە دهێتە دیتن...', 'جارٍ تحديد موقعك...'],
    ['دووبارە هەوڵبدەرەوە', 'جارەکا دی هەوڵ بدە', 'أعد المحاولة'],
    ['سەبەتەکەت بەتاڵە.', 'سەبەتا تە ڤالایە.', 'سلتك فارغة.'],
    ['بەرهەمەکە خرایە سەبەتە.', 'بەرهەم کەفتە سەبەتێ.', 'تمت إضافة المنتج إلى السلة.'],
    ['هیچ بەرهەمێک نەدۆزرایەوە.', 'چ بەرهەم نەهاتنە دیتن.', 'لم يتم العثور على أي منتج.'],
    ['نەتوانرا بەرهەمەکان بهێنرێن', 'بەرهەم نەهاتنە ئینان', 'تعذر جلب المنتجات'],
    ['هەمووی', 'هەمی', 'الكل'],
    ['کەمکردن', 'کێمکرن', 'تقليل'],
    ['زیادکردن', 'زێدەکرن', 'زيادة'],
    ['+ زیادکردن', '+ زێدەکرن', '+ إضافة'],
    ['داواکارییەکە تۆمار نەکرا.', 'داخوازی نەهاتە تۆمارکرن.', 'لم يتم تسجيل الطلب.'],
    ['هەژمارەکەت هێشتا ڕێپێدانی پێنەدراوە', 'ئەکاونتێ تە هێشتا ڕێپێدان بۆ نەهاتیە دان', 'حسابك لم تتم الموافقة عليه بعد'],
    ['سەبەتە بەتاڵە یان نادروستە', 'سەبەتە ڤالایە یان ڕاست نینە', 'السلة فارغة أو غير صالحة'],
    ['شوێن دروست نییە', 'جھ ڕاست نینە', 'الموقع غير صالح'],
    ['ژمارەی بەرهەم دروست نییە', 'ژمارا بەرهەمی ڕاست نینە', 'عدد المنتجات غير صالح'],
    ['بەرهەمەکە نەدۆزرایەوە', 'بەرهەم نەهاتە دیتن', 'المنتج غير موجود'],
    // access screen
    ['دروستکردنی هەژمار', 'هەژمارەکێ دروست بکە', 'إنشاء حساب'],
    ['چوونەژوورەوە', 'چوونە ژۆر', 'تسجيل الدخول'],
    ['ناوی تەواو', 'ناڤێ تەمام', 'الاسم الكامل'],
    ['شوێن / ناونیشان', 'جھ / ناڤ و نیشان', 'الموقع / العنوان'],
    ['ئیمەیڵ', 'ئیمەیل', 'البريد الإلكتروني'],
    ['وشەی نهێنی (لانیکەم ٨ پیت)', 'پەیڤا نهێنی (نەکێمتر ژ ٨ پیتان)', 'كلمة المرور (8 أحرف على الأقل)'],
    ['تۆمارکردن', 'تۆمارکرن', 'تسجيل'],
    ['هەژمارت هەیە؟ بچۆ ژوورەوە', 'هەژمارا تە هەیە؟ بچە ژۆر', 'لديك حساب؟ سجّل الدخول'],
    ['هەژمارت نییە؟ دروستی بکە', 'هەژمارا تە نینە؟ دروست بکە', 'ليس لديك حساب؟ أنشئ حساباً'],
    ['✓ تۆمارکرا', '✓ هاتە تۆمارکرن', '✓ تم التسجيل'],
    ['چاوەڕێی ڕێپێدان بە', 'چاڤەڕێی ڕێپێدانێ بە', 'بانتظار الموافقة'],
    ['پشکنینەوە', 'پشکنین', 'تحقق'],
    ['دەرچوون', 'دەرکەفتن', 'تسجيل الخروج'],
    ['دەستپێگەیشتن ڕێگەپێنەدراوە', 'گەهشتن ڕێ پێ نەهاتیە دان', 'الوصول غير مسموح'],
    ['ئیمەیڵ یان وشەی نهێنی هەڵەیە.', 'ئیمەیل یان پەیڤا نهێنی خەلەتە.', 'البريد أو كلمة المرور غير صحيحة.'],
    ['سەرەتا ئیمەیڵەکەت پشتڕاست بکەرەوە.', 'سەرەدەری ئیمەیلا خۆ پشتڕاست بکە.', 'يرجى تأكيد بريدك الإلكتروني أولاً.'],
    // profile
    ['پڕۆفایل', 'پڕۆفایل', 'الملف الشخصي'],
    ['پڕۆفایلەکەم', 'پڕۆفایلێ من', 'ملفي الشخصي'],
    ['هاوبەشیکردنی ئەپەکە', 'ئەپی بەلاڤ بکە', 'مشاركة التطبيق'],
    ['نۆتیفیکەیشنەکان', 'ئاگەهداری', 'الإشعارات'],
    ['نۆتیفیکەیشنی مۆبایل چالاکە ✓', 'ئاگەهداریا موبایلێ چالاکە ✓', 'إشعارات الهاتف مفعّلة ✓'],
    ['کوژاندنەوە', 'ڤەکوژان', 'إيقاف'],
    ['نۆتیفیکەیشنی مۆبایل چالاک بکە', 'ئاگەهداریا موبایلێ چالاک بکە', 'فعّل إشعارات الهاتف'],
    ['بینینی بەرهەم', 'بەرهەمی ببینە', 'عرض المنتج'],
    ['هێشتا نۆتیفیکەیشنت نییە.', 'هێشتا ئاگەهداریا تە نینە.', 'لا توجد إشعارات بعد.'],
    ['قەرد', 'قەرز', 'الدين'],
    ['قەردت نییە', 'قەرزێ تە نینە', 'لا دين عليك'],
    ['داواکارییەکانم', 'داخوازیێن من', 'طلباتي'],
    ['دووبارە داواکردنەوە', 'جارەکا دی داخواز بکە', 'إعادة الطلب'],
    ['هێشتا داواکاریت نییە.', 'هێشتا داخوازیا تە نینە.', 'لا توجد طلبات بعد.'],
    ['چاوەڕێی پشتڕاستکردنەوە', 'چاڤەڕێی پشتڕاستکرنێ', 'بانتظار التأكيد'],
    ['پشتڕاستکراوە', 'هاتیە پشتڕاستکرن', 'تم التأكيد'],
    ['دانراو', 'هاتە دانان', 'تم التجهيز'],
    ['هەڵوەشاوە', 'هاتە هەلوەشاندن', 'ملغي'],
    ['کۆمێ داواکارییە دانراوەکان', 'کۆمێ داخوازیێن هاتیننە دانان', 'مجموع الطلبات المجهّزة'],
    ['کۆی داواکارییە دانراوەکان', 'کۆمێ داخوازیێن هاتیننە دانان', 'مجموع الطلبات المجهّزة'],
    ['پارەدراو', 'پارەدایی', 'المدفوع'],
    ['ڕێگەپێدانی نۆتیفیکەیشن نەدرا.', 'ڕێپێدانا ئاگەهداریێ نەهاتە دان.', 'لم يتم السماح بالإشعارات.'],
    ['نۆتیفیکەیشنی مۆبایل چالاک کرا ✓', 'ئاگەهداریا موبایلێ هاتە چالاککرن ✓', 'تم تفعيل إشعارات الهاتف ✓'],
    ['نەتوانرا چالاک بکرێت.', 'نەهاتە چالاککرن.', 'تعذر التفعيل.'],
    ['لینکەکە کۆپی کرا', 'لینک هاتە کۆپیکرن', 'تم نسخ الرابط'],
    ['ئەم بەرهەمانە ئێستا بەردەست نین.', 'ئەڤ بەرهەمە نوکە نینن.', 'هذه المنتجات غير متوفرة حالياً.'],
    ['نەتوانرا بخوێنرێتەوە.', 'نەهاتە خواندن.', 'تعذّرت القراءة.'],
    ['نۆتیفیکەیشنی نوێ', 'ئاگەهداریا نوی', 'إشعار جديد'],
    ['کۆد', 'کۆد', 'الرمز'],
    ['داواکارییەکەت نێردرا ✓', 'داخوازیا تە هاتە ناردن ✓', 'تم إرسال طلبك ✓']
  ];
  // long texts, matched by their beginning: [start of the Sorani text, Badini, Arabic]
  const S = [
    ['رێگەپێدانی Location داخراوە', 'ڕێپێدانا Location هاتیە گرتن. ژ ڕێکخستنێن ماڵپەڕێ (ئایکۆنا قوفلێ ل تەنشت ناڤ و نیشانا وێبگەڕێ، یان Settings ← Chrome/Safari ← Location) ڕێ بدە، پاشی جارەکا دی هەوڵ بدە. ئەگەر تە ل ناڤ Instagram، Facebook یان WhatsApp ڤەکرییە، ل Chrome/Safari ڤەبکە.', 'إذن الموقع (Location) مغلق. من إعدادات الموقع (أيقونة القفل بجانب عنوان المتصفح، أو Settings ← Chrome/Safari ← Location) أعطِ الإذن ثم أعد المحاولة. إن فتحته داخل Instagram أو Facebook أو WhatsApp فافتحه في Chrome/Safari.'],
    ['نەتوانرا شوێنەکەت بدۆزرێتەوە', 'جھێ تە نەهاتە دیتن. GPS ڤەبکە و جارەکا دی هەوڵ بدە.', 'تعذّر تحديد موقعك. شغّل GPS وأعد المحاولة.'],
    ['دوای تۆمارکردن', 'دیانڤا تۆمارکرنێ، پێدڤیە بەڕێڤەبەر ڕێ بدەت پێش ئەوەی بەرهەمی ببینی.', 'بعد التسجيل، على المدير أن يوافق قبل أن ترى المنتجات.'],
    ['لینکێکمان بۆ ئیمەیڵەکەت', 'لینکەک بۆ ئیمەیلا تە هاتیە ناردن. سەرەتا ئیمەیلا خۆ پشتڕاست بکە، پاشی بچە ژۆر. دوای ئەوە بەڕێڤەبەر ڕێ دبته تە.', 'أرسلنا رابطاً إلى بريدك. أكّد بريدك أولاً ثم سجّل الدخول، وبعدها يوافق عليك المدير وترى المنتجات.'],
    ['هەژمارەکەت دروست کرا', 'ئەکاونتێ تە هاتیە دروستکرن. هەر دەمەکێ بەڕێڤەبەر ڕێ بدەتە، تو دشێی بەرهەمی ببینی.', 'تم إنشاء حسابك. متى ما وافق عليك المدير تستطيع رؤية المنتجات.'],
    ['داواکارییەکەت قبوڵ نەکراوە', 'داخوازیا تە نەهاتیە قەبوڵکرن. بۆ زانیارییا زێدەتر پەیوەندیێ ب فرۆشگەهێ ڤە بکە.', 'لم يتم قبول طلبك. للمزيد من المعلومات تواصل مع المتجر.'],
    ['داشکاندن و نامە نوێیەکان', 'داشکاندن و نامەیێن نوی ڕاستەوخۆ بۆ موبایلا تە دهێن، بێی ئەپ ڤەکری بیت.', 'تصلك التخفيضات والرسائل الجديدة مباشرة إلى هاتفك، حتى لو كان التطبيق مغلقاً.'],
    ['بۆ وەرگرتنی نۆتیفیکەیشنی مۆبایل لە iPhone', 'بۆ ئاگەهداریێن موبایلێ ل iPhone: ل Safari دوگمەیا Share ← Add to Home Screen، پاشی ئەپی ژ شاشا خۆ ڤەبکە.', 'للحصول على إشعارات الهاتف في iPhone: من Safari اضغط Share ← Add to Home Screen ثم افتح التطبيق من شاشتك.']
  ];

  const N = s => String(s).replace(/[\u200c\u200d\u0640]/g, '').replace(/\u0643/g, '\u06a9').replace(/[\u064a\u0649]/g, '\u06cc').replace(/\s+/g, ' ').trim();
  const D = new Map(R.map(r => [N(r[0]), r]));
  const SS = S.map(r => [N(r[0]), r]);
  const IDX = { bdn: 1, ar: 2 };
  let lang = localStorage.getItem('zm-lang') || 'ckb';
  if (!IDX[lang]) lang = 'ckb';
  const w = k => { const r = D.get(N(k)); return r ? r[IDX[lang]] : k; };
  // texts with numbers or names inside
  const P = [
    [/^سەبەتەکەم \((\d+)\)$/, m => `${w('سەبەتەکەم')} (${m[1]})`],
    [/^(.*) · (\d+) بەرهەم$/, m => `${m[1]} · ${m[2]} ${w('بەرهەم')}`],
    [/^نۆتیفیکەیشنی نوێ: (.*)$/, m => `${w('نۆتیفیکەیشنی نوێ')}: ${m[1]}`],
    [/^داواکارییەکەت نێردرا ✓ کۆد: (.*)$/, m => `${w('داواکارییەکەت نێردرا ✓')} ${w('کۆد')}: ${m[1]}`],
    [/^کۆی داواکارییە دانراوەکان: (.*) · پارەدراو: (.*)$/, m => `${w('کۆی داواکارییە دانراوەکان')}: ${m[1]} · ${w('پارەدراو')}: ${m[2]}`]
  ];

  function tr(src) {
    if (lang === 'ckb') return null;
    const core = src.trim();
    if (!core) return null;
    const n = N(core), r = D.get(n);
    let out = r ? r[IDX[lang]] : null;
    if (!out) for (const [re, f] of P) { const m = core.match(re); if (m) { out = f(m); break; } }
    if (!out) for (const [p, row] of SS) if (n.startsWith(p)) { out = row[IDX[lang]]; break; }
    return out ? src.replace(core, out) : null;
  }

  // ---- apply to text and attributes; remember the original so switching back and forth is lossless
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA']);
  const ATTR = ['placeholder', 'aria-label', 'title'];
  const tstate = new WeakMap(), astate = new WeakMap();
  function doText(n) {
    const p = n.parentNode;
    if (!p || SKIP.has(p.nodeName)) return;
    const cur = n.nodeValue, st = tstate.get(n);
    const src = st && st.out === cur ? st.src : cur;
    const out = lang === 'ckb' ? src : (tr(src) ?? src);
    if (out !== cur) n.nodeValue = out;
    tstate.set(n, { src, out });
  }
  function doAttrs(el) {
    for (const a of ATTR) {
      if (!el.hasAttribute(a)) continue;
      const m = astate.get(el) || {}, cur = el.getAttribute(a), st = m[a];
      const src = st && st.out === cur ? st.src : cur;
      const out = lang === 'ckb' ? src : (tr(src) ?? src);
      if (out !== cur) el.setAttribute(a, out);
      m[a] = { src, out }; astate.set(el, m);
    }
  }
  const filter = { acceptNode: n => n.nodeType === 1 && n.hasAttribute('data-no-i18n') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT };
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 || (root.closest && root.closest('[data-no-i18n]'))) return;
    doAttrs(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, filter);
    let n;
    while ((n = tw.nextNode())) n.nodeType === 3 ? doText(n) : doAttrs(n);
  }
  const obs = new MutationObserver(recs => {
    for (const r of recs) {
      if (r.type === 'childList') r.addedNodes.forEach(walk);
      else if (r.type === 'characterData') doText(r.target);
      else if (r.type === 'attributes') doAttrs(r.target);
    }
    obs.takeRecords(); // drop the records of our own changes
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });

  // ---- language button + menu (next to search)
  const css = document.createElement('style');
  css.textContent = `.nav-actions{position:relative}
#lang-toggle{flex:none;width:42px;height:42px;color:var(--ink)}
.lang-menu{display:none;position:absolute;top:calc(100% + 10px);left:0;min-width:190px;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 32px rgba(10,30,28,.2);padding:6px;z-index:60}
.lang-menu.open{display:block}
.lang-menu button{display:flex;justify-content:space-between;width:100%;border:0;background:none;padding:12px;border-radius:10px;font-weight:600;font-size:14px;cursor:pointer;color:var(--text)}
.lang-menu button.on{background:var(--sage);color:var(--ink)}`;
  document.head.appendChild(css);
  const LANGS = [['ckb', 'کوردی (سۆرانی)'], ['bdn', 'کوردی (بادینی)'], ['ar', 'العربية']];
  const btn = document.getElementById('lang-toggle');
  const menu = document.createElement('div');
  menu.className = 'lang-menu';
  menu.setAttribute('data-no-i18n', '');
  menu.innerHTML = LANGS.map(([k, l]) => `<button type="button" data-l="${k}">${l}<span>✓</span></button>`).join('');
  if (btn) btn.parentElement.appendChild(menu);
  const mark = () => menu.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.l === lang); b.lastChild.style.visibility = b.dataset.l === lang ? 'visible' : 'hidden'; });
  function setLang(l) {
    lang = l; localStorage.setItem('zm-lang', l);
    document.documentElement.lang = { ckb: 'ckb', bdn: 'kmr', ar: 'ar' }[l];
    walk(document.body); mark(); menu.classList.remove('open');
  }
  if (btn) btn.addEventListener('click', e => { e.stopPropagation(); menu.classList.toggle('open'); });
  menu.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) setLang(b.dataset.l); });
  document.addEventListener('click', e => { if (!menu.contains(e.target) && e.target !== btn) menu.classList.remove('open'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.classList.remove('open'); });
  setLang(lang);

  // ---- texts that leave the page (WhatsApp message, share sheet)
  const box = document.querySelector('.zm-contact');
  if (box) box.addEventListener('click', e => {
    const a = e.target.closest('a[data-c="wa"]');
    if (!a || lang === 'ckb') return;
    const u = new URL(a.href), m = (u.searchParams.get('text') || '').match(/^\S+،\s*(?:من (.+)م\s+)?پێویستم/);
    const name = m && m[1] ? m[1].trim() : '';
    u.searchParams.set('text', lang === 'ar'
      ? `مرحباً، ${name ? 'أنا ' + name + '، ' : ''}أحتاج إلى مساعدة (Zahra Medical).`
      : `سلاڤ، ${name ? 'ئەز ' + name + 'م، ' : ''}من پێدڤی ب هاریکاریێ هەیە (Zahra Medical).`);
    a.href = u.toString();
  });
  const SHARE = { bdn: 'فرۆشگەها زەهرا مێدیکاڵ — پێدڤیێن پزیشکی ل جھەکێ', ar: 'متجر زهراء ميديكال — مستلزماتك الطبية في مكان واحد' };
  if (navigator.share) {
    const share0 = navigator.share.bind(navigator);
    navigator.share = d => share0(lang === 'ckb' || !d ? d : { ...d, text: SHARE[lang] || d.text });
  }
})();
