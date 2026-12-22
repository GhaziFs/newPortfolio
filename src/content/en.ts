// English copy. Every other language must match this shape (see index.ts).
export const en = {
  meta: {
    title: 'GhaziDev',
  },
  brand: {
    logoLabel: 'Ghazi G/S logo',
    toDark: 'Switch to dark mode',
    toLight: 'Switch to light mode',
  },
  header: {
    logoAlt: 'Logo',
    menuLabel: 'Menu',
    nav: {
      about: 'About',
      makkah: 'From Makkah',
      projects: 'Projects',
      testimonials: 'Clients',
      contact: 'Contact',
    },
  },
  hero: {
    photoAlt: 'Ghazi from behind, working on his laptop in a dark room lit by the screen',
    photoCaption: 'FIG. 01 — LATE-NIGHT BUILD',
    title: "Hello, I'm Ghazi",
    description:
      'I love to analyze, think, design and use AI, and I try to make digital experiences that stay with you.',
    cta: 'View My Work',
    // Set as an accent sticker. It must appear in the description.
    highlight: 'use AI',
    keysLabel: 'Intro keys',
    keysHint: 'Try the keys, or press 1, 2 and 3 on your keyboard.',
    keys: {
      home: {
        label: 'G/S',
        name: 'Back to the main intro',
      },
      design: {
        label: 'Design',
        sentence: 'I design easy-to-use interfaces and care about every detail, from the first idea to the last pixel.',
      },
      develop: {
        label: 'Develop',
        sentence: 'I turn designs into modern websites with clean code, responsive on every screen and fast to load.',
      },
      experience: {
        label: 'Experience',
        sentence: 'I think about the visitor first, so using the site feels easy, smooth and memorable.',
      },
    },
  },
  makkah: {
    // Read by screen readers only: the section has no visible heading.
    title: 'From Makkah',
    coordinates: '// 21.4225° N · 39.8262° E',
    paragraphs: [
      'I am from Makkah, and all my experience has been with organizations rooted in Makkah.',
      'I worked in the Hajj season, and there I learned that technology has to be easy for everyone, whatever their language and wherever they come from.',
      'Today I work on "Minhaj", an app by the Muslim World League that serves Muslims around the world in more than one language. And our motto: From Makkah to the world.',
    ],
    // After the first paragraph: a line, then the logos on stickers. Each logo's name is its alt text only.
    partners: {
      label: 'Some of the Makkah organizations I worked with:',
      wadiMakkah: 'Wadi Makkah',
      kahatain: 'Kahatain',
      evc: 'EVC',
    },
    // The app's logo, on a sticker beside the last paragraph.
    appLogoAlt: 'Minhaj',
    // Set in bold accent. It must appear in one of the paragraphs.
    highlight: 'From Makkah to the world',
    photoAlt: 'The Makkah clock tower seen through a dark stone arch',
    photoCaption: 'FIG. 02 — MAKKAH',
  },
  projects: {
    title: 'Some of my work',
    visitLink: 'Visit Project',
    repoLink: 'GitHub',
    fileCode: 'PRJ',
    file: {
      countOne: '1 project',
      countTwo: '2 projects',
      countFew: '{n} projects',
      countMany: '{n} projects',
      open: 'Open the file',
    },
    items: {
      knowledgeX: {
        title: 'KnowledgeX',
        year: 2025,
        description:
          "A website for KnowledgeX in Arabic and English, presenting the company's identity, what it offers and its programs.",
      },
      darAlrahmah: {
        title: 'Dar Alrahamah',
        year: 2024,
        description:
          'A website for Dar Al-Rahma Real Estate, showcasing their services, projects and figures.',
      },
      osul: {
        title: 'Osul website',
        year: 2024,
        description:
          'A website for a real estate project, developed with the Kerneltics team, where I was the project manager and front-end developer.',
      },
      photographer: {
        title: 'Photographer portfolio',
        year: 2024,
        description:
          "A professional website that shows a photographer's work, developed with the Kerneltics team, where I was the project manager and front-end developer.",
      },
      discoverMakkah: {
        title: 'Discover Makkah',
        year: 2023,
        description:
          'At the time of my graduation project, Makkah had no digital guide like the famous cities of the world, so I made this website to guide its visitors: instructions and services, APIs for weather, time and currency, and a chatbot that helps them.',
      },
      jathwah: {
        title: 'Jathwah',
        year: 2023,
        description:
          'A website for Jathwah, a visual production company, presenting their mission, services, work and ways to contact them.',
      },
      quote: {
        title: 'Get your quote',
        year: 2023,
        description:
          'A personal project from my student days that shows random quotes from influential people, with an option to share them on social media.',
      },
    },
  },
  testimonials: {
    title: 'Who have I worked with?',
    items: {
      ayman: {
        quote:
          '"I recently had the pleasure of working with Ghazi to design and program our website, and we couldn\'t be more impressed with the results. His attention to detail, creativity, and technical expertise reflect through every step of the process. In addition to offer valuable insights and suggestions to our website."',
        name: 'Ayman Alsharif',
        title: 'Jathwah CEO',
      },
      salwa: {
        quote:
          '"I would like to highly recommend Ghazi as an outstanding front-end developer. I had the pleasure of working with him on a project, and he demonstrated exceptional skills in designing and developing user interfaces. Ghazi has a deep understanding of user experience design principles and has the ability to transform complex ideas into smooth, user-friendly interfaces. His attention to detail and ability to work under pressure made him a valuable asset to our team."',
        name: 'Salwa Ibrahim',
        title: 'KnowledgeX team',
      },
    },
  },
  contact: {
    title: 'Say hello, as they say',
    description:
      "Got a job opportunity? Need a website, or any help, technical or not? We'd love to get to know people like you.",
    write: {
      title: 'Send me a quick message',
      hint: 'Type it on the typewriter, or just use your own keyboard.',
      // On phones and tablets, which have no keyboard of their own.
      touchHint: "Touch the paper and start typing, or type on the machine's keys.",
    },
    direct: 'Or contact me directly:',
    linkedInLabel: 'LinkedIn',
    linkedInUrl: 'https://www.linkedin.com/in/ghazi-suruji-104544276/',
    // What is printed on the typewriter's paper and keys.
    form: {
      name: 'Name:',
      email: 'Email:',
      message: 'Message',
      count: 'Message length',
      space: 'space',
      send: 'Send',
      sending: 'One moment...',
      // Printed on a new sheet once the message is off.
      sent: "Your message arrived, I'll reply soon",
      again: 'Write another message',
      // Printed at the bottom of the paper.
      errors: {
        name: 'Write your name',
        email: 'Write your email',
        emailFormat: 'Check your email, its format is wrong',
        message: 'Write your message',
        failed: 'It was not sent. Try again, or email me',
      },
      mute: 'Mute the sound',
      unmute: 'Turn the sound on',
      // A field for spam robots: people never see it.
      trap: 'Leave this field empty',
    },
    copyright: 'Ghazi. All rights reserved.',
  },
};

// Projects that are no longer on the site, kept with all their data. Nothing shows them. The logo is
// a path, not an import, so it stays out of the build. To bring one back, move its text to
// projects.items above and its logo and links to src/components/Projects.tsx.
export const archivedProjects = [
  {
    title: 'Alkashaf',
    description:
      'An intelligent lexicon blog website that reveals word meanings across over 35000 entries, compiled from major Arabic dictionaries.',
    logo: 'src/assets/projects/alkashaf.webp',
    liveUrl: 'https://blogs.alkashaf.com/',
    repoUrl: '#',
  },
  {
    title: 'Page for displaying reports',
    description:
      'A contribution to the Nusuk Cards project for the Hajj season, creating a clear, attractive, and fast report visualization page.',
    logo: 'src/assets/projects/reports.webp',
    liveUrl: 'https://reports1.vercel.app/',
    repoUrl: '#',
  },
  {
    title: 'To do list',
    description:
      'A personal task management project (To-Do-List) with add, edit, delete functionality, separating tasks into completed and unfinished.',
    logo: 'src/assets/projects/todo.webp',
    liveUrl: 'https://ghazi-todo-app-tset.netlify.app/',
    repoUrl: '#',
  },
  {
    title: 'Wadi Makkah page',
    description:
      'A training project to design and create the Wadi Makkah company website pages with new ideas and a suitable design.',
    logo: 'src/assets/projects/wadi-makkah.webp',
    liveUrl: 'https://summertrainner.wmitproj.com/#',
    repoUrl: '#',
  },
  {
    title: 'Share your story',
    description:
      'A platform for users to publish their creative stories with a title and name. A like system highlights the most popular entries.',
    logo: 'src/assets/projects/story.webp',
    liveUrl: '#https://github.com/Ghazi18',
    repoUrl: '#',
  },
];
