import type { SiteContent } from './index';

// Tone rules are in CLAUDE.md: light Saudi dialect for headings and buttons,
// simple standard Arabic for long descriptions and testimonials.
export const ar: SiteContent = {
  meta: {
    title: 'GhaziDev',
  },
  brand: {
    logoLabel: 'شعار غازي G/S',
    toDark: 'التبديل إلى الوضع الداكن',
    toLight: 'التبديل إلى الوضع الفاتح',
  },
  header: {
    logoAlt: 'الشعار',
    menuLabel: 'القائمة',
    nav: {
      about: 'عنّي',
      makkah: 'من مكة',
      projects: 'المشاريع',
      testimonials: 'العملاء',
      contact: 'تواصل',
    },
  },
  hero: {
    greeting: 'هلا، أنا غازي',
    headline: 'مطوّر ويب شغوف ومبدع',
    description:
      'أحب أسوّي تجارب رقمية تعلق في البال، وعندي حس عالي بالتصميم. أطوّر مهاراتي باستمرار وأتابع كل جديد في المجال.',
    cta: 'شوف أعمالي',
    photoAlt: 'غازي من الخلف يعمل على حاسوبه في غرفة معتمة، وضوء الشاشة ينير المكان',
    // A small technical label under the photo, in IBM Plex Mono, so it stays in Latin.
    photoCaption: 'FIG. 01 — LATE-NIGHT BUILD',
    // The headline word set as an accent sticker. It must appear in the headline.
    highlight: 'شغوف',
    keysLabel: 'مفاتيح التعريف',
    keysHint: 'جرّب المفاتيح، أو اضغط 1 و2 و3 من لوحة المفاتيح.',
    keys: {
      home: {
        label: 'G/S',
        name: 'رجّع التعريف الأساسي',
      },
      design: {
        label: 'تصميم',
        sentence: 'أصمم واجهات سهلة الاستخدام، وأهتم بأدق التفاصيل من الفكرة الأولى حتى آخر بكسل.',
      },
      develop: {
        label: 'تطوير',
        sentence: 'أحوّل التصميم إلى موقع حديث بكود نظيف، متجاوب مع كل الشاشات وسريع التحميل.',
      },
      experience: {
        label: 'تجربة',
        sentence: 'أفكر في الزائر قبل كل شيء، حتى يكون استخدام الموقع سهلاً وسلساً ويعلق في البال.',
      },
    },
  },
  makkah: {
    // Read by screen readers only: the section has no visible heading.
    title: 'من مكة',
    coordinates: '// 21.4225° N · 39.8262° E',
    paragraphs: [
      'أنا مكاوي، وكل خبراتي كانت في جهات مكاوية الأصل.',
      'اشتغلت في موسم الحج، وهناك تعلمت إن التقنية لازم تكون سهلة لكل شخص، مهما كانت لغته أو من وين جاي.',
      'اليوم أشتغل في تطبيق «منهاج» التابع لرابطة العالم الإسلامي، اللي يخدم المسلمين حول العالم بأكثر من لغة. وشعارنا: من مكة إلى العالم.',
    ],
    // After the first paragraph: a line, then the logos. Each logo's name is its alt text only.
    partners: {
      label: 'ومن المكاويين اللي اشتغلت معهم:',
      wadiMakkah: 'وادي مكة',
      kahatain: 'كهاتين',
    },
    // The app's small logo stands before this word. It must appear in one of the paragraphs.
    app: {
      word: '«منهاج»',
      logoAlt: 'منهاج',
    },
    // Set in bold accent. It must appear in one of the paragraphs.
    highlight: 'من مكة إلى العالم',
    photoAlt: 'برج الساعة في مكة من خلال قوس حجري معتم',
    photoCaption: 'FIG. 02 — MAKKAH',
  },
  projects: {
    title: 'مشاريعي',
    subtitle: 'هذه بعض مشاريعي وأعمالي السابقة! عندك أسئلة عنها؟ تواصل معي بكل راحة.',
    visitLink: 'شوف المشروع',
    repoLink: 'GitHub',
    // Prefix of the file number on each folder (PRJ-01), in IBM Plex Mono, so it stays in Latin.
    fileCode: 'PRJ',
    // The big file that holds every project. {n} is the number of projects, chosen by count.
    file: {
      countOne: 'مشروع واحد',
      countTwo: 'مشروعان',
      countFew: '{n} مشاريع',
      countMany: '{n} مشروعاً',
      open: 'افتح الملف',
    },
    items: {
      discoverMakkah: {
        title: 'اكتشف مكة',
        description:
          'موقع لمشروع تخرج يرشد زوار مكة، فيه إرشادات وخدمات، وواجهات API للطقس والوقت والعملات، وروبوت محادثة يساعدهم.',
      },
      jathwah: {
        title: 'جذوة',
        description: 'موقع لعميل، وهو فريق جذوة، يعرض رسالتهم وخدماتهم وأعمالهم ومعلومات التواصل معهم.',
      },
      darAlrahmah: {
        title: 'دار الرحمة',
        description:
          'موقع بتصميم فريد لعميل، وهو دار الرحمة العقارية، يعرض ما يقدمونه ومشاريعهم وإحصائياتهم وخدماتهم.',
      },
      alkashaf: {
        title: 'الكشاف',
        description:
          'مدونة لمعجم ذكي يكشف معاني الكلمات في أكثر من 35000 مدخل، مجموعة من أمهات المعاجم العربية.',
      },
      knowledgeX: {
        title: 'KnowledgeX',
        description: 'موقع لعميل باللغتين العربية والإنجليزية، يعرّف بهوية الشركة وما تقدمه وبرامجها.',
      },
      quote: {
        title: 'اقتباس اليوم',
        description:
          'مشروع شخصي يعرض اقتباسات عشوائية لشخصيات مؤثرة، مع إمكانية مشاركتها على مواقع التواصل.',
      },
      osul: {
        title: 'موقع أصول',
        description:
          'مشروع عقاري في السعودية طوّرته مع فريق Kerneltics، وكنت فيه مدير المشروع ومطوّر الواجهات.',
      },
      photographer: {
        title: 'بورتفوليو مصوّر',
        description:
          'موقع احترافي يعرض أعمال مصوّر، طوّرته مع فريق Kerneltics، وكنت فيه مدير المشروع ومطوّر الواجهات.',
      },
      reports: {
        title: 'صفحة عرض التقارير',
        description: 'مساهمة في مشروع بطاقات نسك لموسم الحج، بصفحة واضحة وجذابة وسريعة لعرض التقارير.',
      },
      todo: {
        title: 'قائمة المهام',
        description:
          'مشروع شخصي لإدارة المهام (To-Do-List)، تقدر تضيف المهام وتعدّلها وتحذفها، مع فصل المكتملة عن غير المكتملة.',
      },
      wadiMakkah: {
        title: 'صفحة وادي مكة',
        description: 'مشروع تدريبي لتصميم صفحات موقع شركة وادي مكة وتنفيذها، بأفكار جديدة وتصميم مناسب.',
      },
      story: {
        title: 'شارك قصتك',
        description:
          'منصة ينشر فيها المستخدمون قصصهم الإبداعية بعنوان واسم، مع نظام إعجاب يبرز القصص الأكثر شعبية.',
      },
    },
  },
  testimonials: {
    title: 'ايش يقولوا عني',
    items: {
      ayman: {
        quote:
          '«سعدت مؤخراً بالعمل مع غازي على تصميم موقعنا وبرمجته، وقد أبهرتنا النتائج إلى أبعد حد. يظهر اهتمامه بالتفاصيل وإبداعه وخبرته التقنية في كل خطوة من خطوات العمل، إضافة إلى ما قدمه من ملاحظات واقتراحات قيّمة لموقعنا.»',
        name: 'أيمن الشريف',
        title: 'الرئيس التنفيذي لجذوة',
      },
      salwa: {
        quote:
          '«أوصي بشدة بغازي كمطوّر واجهات متميز. سعدت بالعمل معه على أحد المشاريع، وأظهر مهارات استثنائية في تصميم واجهات المستخدم وتطويرها. لدى غازي فهم عميق لمبادئ تصميم تجربة المستخدم، وقدرة على تحويل الأفكار المعقدة إلى واجهات سلسة وسهلة الاستخدام. اهتمامه بالتفاصيل وقدرته على العمل تحت الضغط جعلاه إضافة قيّمة لفريقنا.»',
        name: 'سلوى إبراهيم',
        title: 'فريق KnowledgeX',
      },
    },
  },
  contact: {
    title: 'خلنا نتواصل',
    description:
      'عندك فرصة شغل؟ تبي تتعرف على ناس شرواك؟ تحتاج موقع، أو أي مساعدة تقنية أو غير تقنية؟ أنا موجود.',
    write: {
      title: 'أرسل لي رسالة سريعة',
      hint: 'اكتبها على الآلة الكاتبة، أو يمديك تكتب بكيبورد جهازك عادي.',
      // On phones and tablets, which have no keyboard of their own.
      touchHint: 'المس الورقة وابدأ الكتابة، أو اكتب على مفاتيح الآلة.',
    },
    direct: 'أو تواصل معي مباشرة:',
    linkedInLabel: 'LinkedIn',
    linkedInUrl: 'https://www.linkedin.com/in/ghazi-suruji-104544276/',
    // What is printed on the typewriter's paper and keys.
    form: {
      name: 'الاسم:',
      email: 'البريد:',
      message: 'الرسالة',
      count: 'عدد حروف الرسالة',
      space: 'مسافة',
      send: 'أرسل',
      sending: 'لحظة...',
      // Printed on a new sheet once the message is off.
      sent: 'وصلت رسالتك، أرد عليك قريب',
      again: 'اكتب رسالة ثانية',
      // Printed at the bottom of the paper.
      errors: {
        name: 'اكتب اسمك',
        email: 'اكتب بريدك',
        emailFormat: 'تأكد من البريد، صيغته غير صحيحة',
        message: 'اكتب رسالتك',
        failed: 'ما انرسلت. جرّب مرة ثانية أو راسلني على البريد',
      },
      mute: 'اكتم الصوت',
      unmute: 'شغّل الصوت',
      // A field for spam robots: people never see it.
      trap: 'اترك هذا الحقل فارغاً',
    },
    copyright: 'غازي. جميع الحقوق محفوظة.',
  },
};
