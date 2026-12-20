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
      vision: 'الرؤية',
      services: 'الخدمات',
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
      'أنا مكاوي، وكل خبراتي كانت في جهات مكاوية الأصل. اشتغلت في موسم الحج، وهناك تعلمت إن التقنية لازم تكون سهلة لكل شخص، مهما كانت لغته أو من وين جاي.',
      'اليوم أشتغل في تطبيق «منهاج» التابع لرابطة العالم الإسلامي، اللي يخدم المسلمين حول العالم بأكثر من لغة. وشعارنا: من مكة إلى العالم.',
    ],
    // Set in bold accent. It must appear in one of the paragraphs.
    highlight: 'من مكة إلى العالم',
    photoAlt: 'برج الساعة في مكة من خلال قوس حجري معتم',
    stamps: {
      hajj: 'الحج',
      makkah: 'جهات مكاوية',
      minhaj: 'منهاج',
      league: 'رابطة العالم الإسلامي',
    },
  },
  vision: {
    title: 'الرؤية',
    subtitle: 'لمحة من رحلتي الإبداعية',
    items: {
      identity: {
        title: 'مين أنا',
        description: 'غازي، مطوّر ويب',
      },
      process: {
        title: 'طريقة شغلي',
        description: 'أحلل، أخطط، أصمم',
      },
      drive: {
        title: 'ايش يحرّكني',
        description: 'الشغف، الإبداع، الإنجاز',
      },
    },
  },
  services: {
    title: 'ايش أقدر أقدّم لك',
    items: {
      frontend: {
        title: 'تطوير الواجهات',
        description: 'أبني تطبيقات ويب حديثة، متجاوبة مع كل الشاشات، وقابلة للتوسع.',
      },
      uiux: {
        title: 'تصميم UI/UX',
        description:
          'أصمم واجهات سهلة الاستخدام، وأحوّلها إلى واقع بكود نظيف وفعّال واهتمام بأدق التفاصيل.',
      },
      performance: {
        title: 'الأداء',
        description:
          'أحلل أداء موقعك وأحسّنه ليكون سريع التحميل وسلس الاستخدام، فيزيد تفاعل الزوار معه.',
      },
      support: {
        title: 'الدعم',
        description:
          'دعم وتحديثات وتواصل مستمر، ليبقى منتجك الرقمي في تطور، وتُحل مشاكله، ويظل متوافقاً مع أهدافك.',
      },
      hosting: {
        title: 'الاستضافة والدومين',
        description:
          'أجهّز لك استضافة ودومين يمكن الاعتماد عليهما وأديرهما، مع إعداد سلس وحماية أقوى ومتابعة مستمرة.',
      },
    },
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
    title: 'خلّنا نتواصل',
    description:
      'أرحّب حالياً بالفرص الجديدة والتعاون. إذا عندك مشروع في بالك أو حاب تسلّم فقط، تواصل معي بكل راحة. خلّنا نبني شيء رائع مع بعض!',
    cta: 'راسلني',
    linkedInLabel: 'LinkedIn',
    copyright: 'غازي. جميع الحقوق محفوظة.',
  },
};
