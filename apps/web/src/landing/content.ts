/** Home-page copy. Figures are sourced (see `sources`); keep claims factual — no invented statistics. */
type L = { en: string; ar: string };
const t = (en: string, ar: string): L => ({ en, ar });

export const landing = {
  nav: { approach: t("How it works", "كيف يعمل"), tracks: t("Tracks", "المسارات"), orgs: t("For organizations", "للمؤسسات"), standards: t("Standards", "المعايير"), faq: t("FAQ", "أسئلة شائعة"), sections: t("Sections", "أقسام الصفحة"), language: t("Language", "اللغة"), signIn: t("Sign in", "تسجيل الدخول"), start: t("Start learning", "ابدأ التعلّم") },
  hero: {
    kicker: t("AI, programming, data, IoT and cyber security — for teachers and their students", "الذكاء الاصطناعي والبرمجة والبيانات وإنترنت الأشياء والأمن السيبراني — للمعلمين وطلابهم"),
    title: t("Teachers who understand technology change a country.", "المعلم الذي يفهم التقنية يغيّر بلدًا."),
    body: t("Darsi gives school and university teachers serious, practical training in AI, programming, data, IoT and cyber security, with courses for their students too: short lessons with narrated videos, real projects in their own classrooms, and ready-to-teach slides and lesson plans — in their language, on any phone, even offline.",
            "يقدّم «درسي» لمعلمي المدارس والجامعات تدريبًا جادًا وعمليًا في الذكاء الاصطناعي والبرمجة والبيانات وإنترنت الأشياء والأمن السيبراني، مع دورات لطلابهم أيضًا: دروس قصيرة مع فيديوهات مشروحة بالصوت، ومشاريع حقيقية في فصولهم، وشرائح وخطط دروس جاهزة للتدريس — بلغتهم، على أي هاتف، وحتى دون اتصال."),
    primary: t("Start learning", "ابدأ التعلّم"), secondary: t("Bring Darsi to your school", "اجلب «درسي» إلى مؤسستك"),
    proof: t("Works offline · In your language · Designed for low-cost phones", "يعمل دون اتصال، بلغتك، ومصمَّم للهواتف منخفضة التكلفة"),
  },
  why: {
    title: t("Why this matters", "لماذا هذا مهم"),
    items: [
      { stat: t("44 million", "٤٤ مليون"), text: t("additional teachers the world needs by 2030 — 15 million in sub-Saharan Africa alone (UNESCO, 2024).", "معلم إضافي يحتاجه العالم بحلول ٢٠٣٠، منهم ١٥ مليونًا في أفريقيا جنوب الصحراء وحدها (اليونسكو، ٢٠٢٤).") },
      { stat: t("2.2 billion", "٢٫٢ مليار"), text: t("people are still offline; in low-income countries only 23% use the internet (ITU, 2025).", "شخص ما زالوا دون اتصال بالإنترنت، وفي البلدان منخفضة الدخل لا يستخدمه سوى ٢٣٪ (الاتحاد الدولي للاتصالات، ٢٠٢٥).") },
      { stat: t("1 teacher", "معلم واحد"), text: t("reaches hundreds of pupils over a career. Upskilling teachers is the fastest way to bring AI and digital safety into every classroom.", "يصل إلى مئات الطلاب خلال مسيرته. تأهيل المعلمين هو أسرع طريق لإدخال الذكاء الاصطناعي والسلامة الرقمية إلى كل فصل.") },
    ],
    note: t("Most technology training is designed for well-connected offices, in English, on laptops. Darsi is designed for the staff room, the phone and the language teachers actually use.",
            "معظم برامج التدريب التقني صُمّمت لمكاتب متصلة جيدًا، بالإنجليزية، وعلى أجهزة محمولة. أما «درسي» فمصمَّم لغرفة المعلمين، وللهاتف، وللغة التي يستخدمها المعلمون فعلًا."),
  },
  how: {
    title: t("How Darsi works", "كيف يعمل «درسي»"),
    steps: [
      { title: t("Learn", "تعلّم"), text: t("10–12 minute lessons: a narrated animated video, a clear reading with key terms, and the ideas behind the tools — not just which button to press.", "دروس من ١٠ إلى ١٢ دقيقة: فيديو متحرّك مشروح بالصوت، وقراءة واضحة مع المصطلحات الأساسية، والأفكار التي تقف وراء الأدوات — لا مجرد الزر الذي تضغطه.") },
      { title: t("Practise", "تدرّب"), text: t("Many kinds of questions — from spotting phishing in a real message to fixing a bug in real code that runs on your phone — plus more than 100 hands-on Labs apps: train a neural network, wire a sensor, crack a cipher, plan a delivery route.", "أنواع كثيرة من الأسئلة — من اكتشاف التصيّد في رسالة حقيقية إلى إصلاح خطأ في شيفرة حقيقية تعمل على هاتفك — إضافة إلى أكثر من ١٠٠ تطبيق عملي في «المختبرات»: درّب شبكة عصبية، وصِل مستشعرًا، وفُكّ شيفرة، وخطّط مسار توصيل.") },
      { title: t("Apply", "طبّق"), text: t("Every lesson ends with a project done in your own school: map the AI your pupils use, write prompts for a real lesson, draft your classroom AI policy. Teachers or admins review it against a rubric.", "ينتهي كل درس بمشروع تنفّذه في مدرستك: ارسم خريطة أدوات الذكاء الاصطناعي التي يستخدمها طلابك، اكتب طلبات لدرس حقيقي، صُغ سياسة فصلك لاستخدام الذكاء الاصطناعي. يراجعه معلم أو مشرف وفق معايير واضحة.") },
      { title: t("Teach", "علّم"), text: t("Download the lesson's slides as PDF or PowerPoint, the narrated video, and a lesson plan with a pupil worksheet — activities that work with chalk and paper.", "نزّل شرائح الدرس بصيغة PDF أو PowerPoint، والفيديو المشروح، وخطة درس مع ورقة عمل للطلاب — بأنشطة تعمل بالطباشير والورق.") },
      { title: t("Prove it", "أثبت ذلك"), text: t("Progress is mapped to international competency frameworks, so certificates and reports say exactly what a teacher can do.", "يرتبط التقدّم بأطر كفايات دولية، فتوضّح الشهادات والتقارير بدقة ما يستطيع المعلم فعله.") },
    ],
  },
  tracks: {
    title: t("Ten tracks, four levels, for teachers and students", "عشرة مسارات، أربعة مستويات، للمعلمين والطلاب"),
    levels: t("Every track has a course per level, Beginner → Elementary → Intermediate → Advanced, for teachers and for their students, plus one for universities.", "لكل مسار دورة لكل مستوى، مبتدئ ← أساسي ← متوسط ← متقدم، للمعلمين ولطلابهم، ودورة للجامعات."),
    items: [
      { track: "ai" as const, title: t("Artificial intelligence", "الذكاء الاصطناعي"), points: [t("How models learn, and why they fail", "كيف تتعلّم النماذج، ولماذا تخطئ"), t("Prompting for planning, feedback and differentiation", "كتابة الطلبات للتخطيط والتغذية الراجعة ومراعاة الفروق"), t("Bias, privacy, academic honesty", "التحيّز والخصوصية والنزاهة الأكاديمية")] },
      { track: "iot" as const, title: t("Internet of Things", "إنترنت الأشياء"), points: [t("Sensors, data and measurement", "المستشعرات والبيانات والقياس"), t("Low-cost builds: rain gauges, soil sensors, attendance counters", "مشاريع منخفضة التكلفة: مقاييس المطر، مستشعرات التربة، عدّادات الحضور"), t("Securing connected devices", "تأمين الأجهزة المتصلة")] },
      { track: "cyber" as const, title: t("Cyber security", "الأمن السيبراني"), points: [t("Passwords, two-step verification, phishing", "كلمات المرور، والتحقّق بخطوتين، والتصيّد"), t("Protecting pupils' and school data", "حماية بيانات الطلاب والمدرسة"), t("Running a school incident plan", "تطبيق خطة المدرسة للتعامل مع الحوادث")] },
      { track: "code" as const, title: t("Programming", "البرمجة"), points: [t("From blocks to Python, run right on the phone", "من الكتل إلى بايثون، تعمل على الهاتف نفسه"), t("Reading, testing and fixing code", "قراءة الشيفرة واختبارها وإصلاحها"), t("Teaching programming without a computer lab", "تدريس البرمجة دون معمل حاسوب")] },
      { track: "data" as const, title: t("Data engineering", "هندسة البيانات"), points: [t("Collecting and cleaning school data", "جمع بيانات المدرسة وتنظيفها"), t("Tables, SQL and pipelines", "الجداول وSQL وخطوط المعالجة"), t("Data quality and privacy", "جودة البيانات وخصوصيتها")] },
      { track: "data-science" as const, title: t("Data science", "علم البيانات"), points: [t("Charts that tell the truth", "رسوم بيانية تقول الحقيقة"), t("Statistics and simple models", "الإحصاء والنماذج البسيطة"), t("Asking good questions of data", "طرح أسئلة جيدة على البيانات")] },
      { track: "robotics" as const, title: t("Robotics", "الروبوتات"), points: [t("Sense–decide–act, robot arms and kinematics", "حلقة الاستشعار والقرار وحركة الأذرع"), t("Scene reasoning, points, boxes and path planning", "فهم المشهد والنقاط وتخطيط المسارات"), t("Foundation models, safe control and school design", "النماذج التأسيسية والتحكم الآمن والتصميم")] },
      { track: "agents" as const, title: t("AI agents", "وكلاء الذكاء الاصطناعي"), points: [t("How agents plan, use tools and remember", "كيف يخطّط الوكلاء ويستخدمون الأدوات ويتذكّرون"), t("Keeping a person in charge", "إبقاء القرار في يد الإنسان"), t("Testing an agent before trusting it", "اختبار الوكيل قبل الوثوق به")] },
      { track: "aisec" as const, title: t("AI security", "أمن الذكاء الاصطناعي"), points: [t("Prompt injection and data leaks", "حقن التعليمات وتسرّب البيانات"), t("Poisoned data and fooled models", "البيانات المسمومة والنماذج المخدوعة"), t("Safe AI rules for a school", "قواعد آمنة للذكاء الاصطناعي في المدرسة")] },
      { track: "opt" as const, title: t("Optimization", "الحلول المثلى"), points: [t("Timetables, routes and fair duties", "الجداول والمسارات وتوزيع المهام بعدل"), t("From trial and error to solvers", "من التجربة والخطأ إلى أدوات الحل"), t("Choosing what to optimise, and for whom", "اختيار ما نحسّنه، ولمن")] },
    ],
    note: t("Every course is in English and Arabic, with a voiced video for every lesson.", "كل دورة بالعربية والإنجليزية، ولكل درس فيديو مشروح بالصوت."),
  },
  real: {
    title: t("Built for real conditions", "مصمَّم للظروف الحقيقية"),
    items: [
      [t("Offline first", "دون اتصال أولًا"), t("Download a unit on Wi-Fi; lessons, videos and kits then work without signal. Progress syncs later.", "نزّل وحدة عبر Wi-Fi، فتعمل الدروس والفيديوهات والحقائب دون إشارة، ويُزامَن التقدّم لاحقًا.")],
      [t("Light on data", "استهلاك قليل للبيانات"), t("The whole app is under 2 MB to install; videos default to low resolution and show their size before you download.", "حجم التطبيق كله أقل من ٢ ميغابايت، والفيديوهات بدقة منخفضة افتراضيًا وتعرض حجمها قبل التنزيل.")],
      [t("Your language first", "لغتك أولًا"), t("The app speaks {languages}, with right-to-left layouts designed — not translated. Courses are in Arabic and English today; more languages are coming.", "التطبيق متاح بهذه اللغات: {languages}، بتصميم من اليمين إلى اليسار مُعَدّ بعناية لا مترجم. والدورات بالعربية والإنجليزية اليوم، ولغات أخرى قادمة.")],
      [t("Any screen", "أي شاشة"), t("Phone, tablet or computer. Install it like an app from the browser; Android and iOS apps will follow.", "هاتف أو جهاز لوحي أو حاسوب. ثبّته كتطبيق من المتصفح، وتطبيقات أندرويد وiOS قادمة.")],
      [t("Readable in sunlight", "مقروء تحت الشمس"), t("A high-contrast mode for outdoor classrooms and low-brightness screens.", "وضع عالي التباين للفصول الخارجية والشاشات منخفضة السطوع.")],
      [t("No ads, no tricks", "بلا إعلانات ولا حيل"), t("Streaks count teaching weeks, not days. Mistakes cost nothing. Pupils' data never goes into a chatbot.", "تُحسب السلسلة بأسابيع التدريس لا بالأيام، والأخطاء لا تكلّف شيئًا، وبيانات الطلاب لا تدخل أي روبوت دردشة.")],
    ],
  },
  orgs: {
    title: t("For ministries, school networks, universities and NGOs", "للوزارات وشبكات المدارس والجامعات والمنظمات"),
    body: t("Register your organization, get approved, and bring your teachers and students in within an afternoon.", "سجّل مؤسستك، واحصل على الموافقة، وأضف معلميك وطلابك في فترة ما بعد الظهر."),
    items: [
      [t("Add people in bulk", "أضف الأشخاص دفعة واحدة"), t("Upload an Excel or CSV file, match the columns, and Darsi creates accounts with secure random passwords — with printable login slips for people without email.", "ارفع ملف Excel أو CSV، وطابق الأعمدة، فينشئ «درسي» الحسابات بكلمات مرور عشوائية آمنة — مع بطاقات دخول قابلة للطباعة لمن ليس لديهم بريد إلكتروني.")],
      [t("See real capability", "شاهد القدرات الحقيقية"), t("For every teacher and student: lessons finished, accuracy, projects submitted, and a capability profile mapped to UNESCO and DigComp competencies.", "لكل معلم وطالب: الدروس المكتملة، والدقة، والمشاريع المرسلة، وملف قدرات مرتبط بكفايات اليونسكو وDigComp.")],
      [t("Teachers and students", "المعلمون والطلاب"), t("Teachers see their own students' progress and review their projects; admins see everyone.", "يرى المعلمون تقدّم طلابهم ويراجعون مشاريعهم، ويرى المشرفون الجميع.")],
      [t("Invite codes", "رموز الدعوة"), t("Share a teacher code and a student code; people join from their own phones.", "شارك رمزًا للمعلمين ورمزًا للطلاب، وينضم الأشخاص من هواتفهم.")],
    ],
    cta: t("Register your organization", "سجّل مؤسستك"),
  },
  standards: {
    title: t("Aligned with international frameworks", "متوافق مع الأطر الدولية"),
    items: [
      [t("UNESCO AI competency framework for teachers (2024)", "إطار اليونسكو لكفايات الذكاء الاصطناعي للمعلمين (٢٠٢٤)"), t("15 competencies across 5 dimensions — human-centred mindset, ethics, foundations and applications, pedagogy, professional learning — at three levels: acquire, deepen, create.", "١٥ كفاية في ٥ أبعاد — عقلية محورها الإنسان، والأخلاقيات، والأسس والتطبيقات، والتدريس، والتطوّر المهني — بثلاثة مستويات: اكتساب، وتعميق، وإبداع.")],
      [t("UNESCO AI competency framework for students (2024)", "إطار اليونسكو لكفايات الذكاء الاصطناعي للطلاب (٢٠٢٤)"), t("12 competencies across 4 dimensions at three levels: understand, apply, create — used for student tracks.", "١٢ كفاية في ٤ أبعاد بثلاثة مستويات: فهم، وتطبيق، وإبداع — تُستخدم لمسارات الطلاب.")],
      [t("EU DigComp 2.2", "إطار DigComp 2.2 الأوروبي"), t("21 digital competences in 5 areas; Darsi uses the safety and information-literacy competences for cyber security.", "٢١ كفاية رقمية في ٥ مجالات، ويستخدم «درسي» كفايات السلامة والثقافة المعلوماتية للأمن السيبراني.")],
    ],
  },
  quality: {
    title: t("Our quality bar", "معاييرنا للجودة"),
    items: [
      t("Concepts before buttons: teachers learn how the technology works, so their knowledge outlasts any app.", "المفاهيم قبل الأزرار: يتعلّم المعلم كيف تعمل التقنية، فتبقى معرفته بعد زوال أي تطبيق."),
      t("Every lesson ends in practice in a real classroom, reviewed by people — not just a quiz.", "ينتهي كل درس بتطبيق في فصل حقيقي يراجعه بشر — لا مجرد اختبار."),
      t("Local examples: school WhatsApp groups, exam timetables, solar lamps, market prices.", "أمثلة محلية: مجموعات واتساب المدرسية، وجداول الامتحانات، والمصابيح الشمسية، وأسعار السوق."),
      t("Content is checked by subject specialists and native-language editors before it is published.", "يراجع المحتوى مختصون في المادة ومحرّرون بلغتها الأم قبل نشره."),
    ],
  },
  faq: {
    title: t("Frequently asked questions", "أسئلة شائعة"),
    items: [
      [t("Do I need a computer?", "هل أحتاج إلى حاسوب؟"), t("No. Darsi is designed for phones first and also works on tablets and computers.", "لا. صُمّم «درسي» للهاتف أولًا، ويعمل أيضًا على الأجهزة اللوحية والحواسيب.")],
      [t("Does it work without internet?", "هل يعمل دون إنترنت؟"), t("Yes. After you download a unit, its lessons, videos and teaching kits work offline. Your progress uploads when you reconnect.", "نعم. بعد تنزيل وحدة، تعمل دروسها وفيديوهاتها وحقائبها دون اتصال، ويُرفع تقدّمك عند عودة الاتصال.")],
      [t("Can I use the slides with my class?", "هل يمكنني استخدام الشرائح مع فصلي؟"), t("Yes. Kits are free to copy for your school. Slides come as PDF or editable PowerPoint, with speaker notes.", "نعم. يُسمح بنسخ الحقائب لمدرستك مجانًا. الشرائح متاحة بصيغة PDF أو PowerPoint قابلة للتعديل مع ملاحظات المتحدّث.")],
      [t("How does my school or ministry join?", "كيف تنضم مدرستي أو وزارتي؟"), t("Create an account, choose “Register your organization”, and tell us about it. After approval you become its admin and can add people.", "أنشئ حسابًا، واختر «سجّل مؤسستك»، وأخبرنا عنها. بعد الموافقة تصبح مشرفها وتستطيع إضافة الأشخاص.")],
      [t("Who can see my progress?", "من يستطيع رؤية تقدّمي؟"), t("Only you — unless you belong to an organization, where its admins (and, for students, their teacher) can see your learning record.", "أنت فقط — إلا إذا كنت عضوًا في مؤسسة، فيرى مشرفوها (ومعلمك إن كنت طالبًا) سجل تعلّمك.")],
      [t("Which languages are available?", "ما اللغات المتاحة؟"), t("The app: {languages}. Courses: Arabic and English today, with more on the way. The platform is built so languages can be added without redesign.", "التطبيق: {languages}. والدورات: بالعربية والإنجليزية اليوم، ولغات أخرى في الطريق. والمنصة مبنية بحيث يمكن إضافة لغات دون إعادة تصميم.")],
    ],
  },
  /** The phone drawn beside the title (decorative). */
  mock: {
    learn: t("Learn", "تعلّم"), choose: t("Choose one", "اختر إجابة"), prompt: t("Which of these learns from examples?", "أيّ هذه يتعلّم من الأمثلة؟"),
    wrong: t("A light switch", "مفتاح الإضاءة"), right: t("A spam filter", "فلتر الرسائل المزعجة"), why: t("It learns from thousands of labelled emails.", "يتعلّم من آلاف الرسائل المصنّفة."),
    offline: t("Offline ready", "متاح دون اتصال"), track: t("AI", "الذكاء الاصطناعي"), lesson: t("Check before you trust", "تحقّق قبل أن تثق"), meta: t("Lesson 3 · 12 min", "الدرس ٣، ١٢ دقيقة"),
  },
  sourcesTitle: t("Sources", "المصادر"),
  /**
   * Links to the public pages (TECHNICAL.md "Public pages"): static files outside the app, so plain links (a full page
   * load), in English, or under /ar/ for Arabic.
   */
  explore: {
    title: t("Explore Darsi", "استكشف «درسي»"),
    items: [
      { path: "courses", title: t("Every course", "كل الدورات"), text: t("What each course teaches, lesson by lesson: its videos, labs, projects and the standards it builds.", "ماذا تعلّم كل دورة، درسًا درسًا: فيديوهاتها ومختبراتها ومشروعاتها والمعايير التي تبنيها.") },
      { path: "features", title: t("What Darsi does", "ماذا يقدّم «درسي»"), text: t("Labs that run on the phone, classroom kits, offline use and the rest, one page each.", "مختبرات تعمل على الهاتف، وحقائب للفصل، والعمل دون اتصال، وغيرها، لكل منها صفحة.") },
      { path: "why-darsi", title: t("Why Darsi exists", "لماذا وُجد «درسي»"), text: t("The education needs Darsi answers, in sourced figures, and how it answers each one.", "احتياجات التعليم التي يستجيب لها «درسي»، بأرقام موثّقة المصادر، وكيف يستجيب لكل منها.") },
    ],
    trackCourses: t("See the courses", "شاهد الدورات"),
  },
  cta: { title: t("Start with one lesson today.", "ابدأ بدرس واحد اليوم."), body: t("Ten minutes, your phone, your language.", "عشر دقائق، هاتفك، لغتك.") },
  /** An organization's own web address (Landing's SiteLanding): its name and logo, no word about Darsi in the copy. */
  site: {
    body: t("Courses in AI, programming, data, IoT and cyber security, with hands-on labs and real projects — in Arabic and English, on any phone, even offline.",
            "دورات في الذكاء الاصطناعي والبرمجة والبيانات وإنترنت الأشياء والأمن السيبراني، مع مختبرات تفاعلية ومشاريع حقيقية — بالعربية والإنجليزية، على أي هاتف، وحتى دون اتصال."),
    welcome: t("Welcome", "أهلًا بك"),
  },
  footer: t("technology training for teachers and their students. Kits are free to copy for your school.", "تدريب تقني للمعلمين وطلابهم. يُسمح بنسخ الحقائب لمدرستك مجانًا."), // after "Darsi (درسي) — " (Landing.tsx)
  sources: [
    { label: "UNESCO (2024), Global report on teachers — via UN News", url: "https://news.un.org/en/node/1147067" },
    { label: "ITU (2025), Facts and Figures 2025", url: "https://www.itu.int/en/mediacentre/Pages/PR-2025-11-17-Facts-and-Figures.aspx" },
    { label: "UNESCO (2024), AI competency framework for teachers", url: "https://gcedclearinghouse.org/en/node/146447" },
    { label: "UNESCO (2024), AI competency framework for students", url: "https://inee.org/fr/node/13027706" },
    { label: "European Commission JRC, DigComp 2.2", url: "https://joint-research-centre.ec.europa.eu/oldpage-digcomp/digcomp-framework_es" },
  ],
};
