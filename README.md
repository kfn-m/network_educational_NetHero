# NetHero

منصة تعليمية تفاعلية من صفحة واحدة تشرح أساسيات الشبكات «من الصفر إلى الاحتراف»، مشروع مقياس **Multimedia Development** (EduMedia)، جامعة 8 ماي 1945 قالمة، 2026/2027.

## الحالة الحالية

المراحل 1–3 مكتملة: الأساس، المحتوى، والمشاهد الاثنا عشر.

- صفحة واحدة عربية RTL بهوية داكنة نيون.
- 12 فصلًا مع تنقّل جانبي وشريط تقدّم وحركة ظهور.
- مشهد بداية ثلاثي الأبعاد (شبكة عقد وحزم) بـ React Three Fiber، وبرج OSI ثلاثي الأبعاد.
- شعار SVG متحرك، صوت خلفية مولّد بـ Web Audio مع زر كتم.
- نصوص تعليمية كاملة لكل فصل، أسئلة «تحقق سريع» بتصحيح فوري، وقسم مراجع.
- 12 مشهدًا تفاعليًا: حركة حزمة (ch1)، المكوّنات (ch2)، الطبولوجيات (ch3)، مؤشر المسافة (ch4)، الأدوار (ch5)، المنافذ (ch6)، IPv4/CIDR (ch7)، MAC/ARP (ch8)، برج OSI (ch9)، مطابقة TCP/IP (ch10)، DHCP/DORA (ch11)، وDNS مع الكاش (ch12).
- المشاهد مقسّمة إلى حزم كسولة، ولا يُركَّب مشهد الفصل إلا عند الاقتراب منه.
- المتبقي: المرحلة 4 (صقل الحركة والهاتف)، 5 (فيديو وصوت ولقطات)، 6 (اختبار ونشر).

## التشغيل

```bash
npm install
npm run dev
```

ثم افتح `http://localhost:5173`.

```bash
npm run build     # بناء للإنتاج
npm run preview   # معاينة البناء
```

## التقنيات

| التقنية | الدور |
| --- | --- |
| React 19 | البنية والحالة |
| three.js + React Three Fiber | مشهد البداية وبرج OSI ثلاثي الأبعاد |
| GSAP + ScrollTrigger | ظهور الفصول، ومحاكاة ARP وDORA وDNS |
| anime.js | حركات SVG والشعار والعناصر الصغيرة |
| Lenis | تمرير ناعم ومتصل بـ ScrollTrigger |
| Vite | التطوير والبناء |

## البنية

```
index.html
src/
  App.jsx
  main.jsx
  components/   Logo, TopBar, SideRail, AudioToggle, MiniQuiz
  sections/     Hero, Chapter, Footer
  scenes/       12 مشهدًا تفاعليًا (SVG + R3F)
  three/        HeroScene
  data/         chapters.js
  hooks/        useSmoothScroll.js
  audio/        engine.js
  styles/       tokens, base, layout, logo, hero, chapter, scenes, footer
docs/
  plan.md       الخطة المعتمدة
  storyboard.md الستوريبورد التعليمي
CREDITS.md
```

## الوثائق

- [docs/plan.md](docs/plan.md): القرارات، المعمارية، المراحل، ومطابقة متطلبات المشروع.
- [docs/storyboard.md](docs/storyboard.md): سيناريو الصفحة والفصول الاثني عشر.
- [CREDITS.md](CREDITS.md): تراخيص ومصادر ما يُستخدم من خارج المشروع.

## الأداء والوصول

- احترام `prefers-reduced-motion` في الحركة والتمرير.
- الـCanvas يُوقف الحركة عند تقليل الحركة، ومحدود بـDPR 1.6.
- ألوان النيون للزينة؛ النص الأساسي بتباين عالٍ.
- تنقّل بلوحة المفاتيح، رابط تجاوز، و`aria-current` للفصل النشط.
- الوسائط الثقيلة ستُحمَّل كسولًا في المراحل القادمة.
- كل مشهد يُقسَّم إلى حزمة منفصلة ويُحمَّل عند اقتراب فصله (`React.lazy` + `IntersectionObserver`).
