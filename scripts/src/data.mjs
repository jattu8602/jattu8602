// Everything the README art says lives here. Edit, then `npm run build`.

export const profile = {
  name: 'Nitesh Chourasiya',
  mark: 'NITESH', // wordmark in the sidebar and the search box
  status: 'Open for roles',
  // [line 1, line 2 lead-in, highlighted words, line 3]
  headline: ["Hi, I'm Nitesh.", 'I ship', 'products', 'people use.'],
  sub: 'AI and full-stack engineer from Bhopal, India. Web, mobile and the ESP32 hardware behind them.',
  site: 'niteshjatin.me',
  cta2: 'Say hello',
  meta: 'B.TECH CSE (AI & DS) · LNCT BHOPAL',
  nav: [
    { label: 'Overview', icon: 'home' },
    { label: 'Outlawed 2.0', icon: 'star' },
    { label: 'More builds', icon: 'grid' },
    { label: 'Worked with', icon: 'case' },
    { label: 'Wins', icon: 'trophy' },
    { label: 'Toolkit', icon: 'bolt' },
  ],
  quest: {
    label: 'Open source',
    title: 'India College Data',
    desc: 'An open directory of contact details for every college in India. Fork it, add your college, open a PR.',
    cta: 'Join in',
    bubble: 'PRs welcome!',
  },
  footer: {
    highlight: 'Thanks',
    title: 'for dropping by.',
    sub: 'Jugnu is napping. My inbox is not: got an idea worth shipping?',
  },
};

// The companion. "Jugnu" is Hindi for firefly. Rename him here and rebuild.
export const companion = {
  name: 'Jugnu',
  role: 'firefly · build companion',
  short: 'my build buddy',
};

export const stats = [
  { value: '100K+', label: 'Platform views' },
  { value: 'Top 5', label: 'of 2,000+ teams' },
  { value: '15+', label: 'Live repos & apps' },
  { value: '2,000+', label: 'Active students' },
];

export const sections = [
  { id: 'about', title: 'About' },
  { id: 'flagship', title: 'Outlawed 2.0' },
  { id: 'projects', title: 'More builds' },
  { id: 'work', title: 'Worked with' },
  { id: 'honors', title: 'Wins' },
  { id: 'stack', title: 'Toolkit' },
  { id: 'activity', title: 'Activity' },
];

// accent: orange | cyan | hot | violet | amber
export const projects = [
  {
    id: 'notesmates', name: 'NotesMates', tag: 'EdTech platform', accent: 'orange', logo: 'notesmates.png',
    desc: "RGPV's go-to notes platform: study material, PYQs and academic tools, with subscriptions and Razorpay payments built in.",
    metric: '100K+ page views · 2,000+ students', linkLabel: 'notesmates.in',
    tech: ['Next.js', 'Prisma', 'shadcn/ui', 'Razorpay'],
  },
  {
    id: 'presentsir', name: 'PresentSir', tag: 'IoT · Hardware', accent: 'cyan', logo: 'presentsir.jpg',
    desc: 'ESP32 smart attendance: custom microcontroller firmware talking to a cloud dashboard in real time. No more paper registers.',
    metric: 'Top 8 of 3,000+ · Prayatna 2.0', linkLabel: 'presentsir.in',
    tech: ['ESP32', 'Next.js', 'Firebase', 'Flutter'],
  },
  {
    id: 'gogreen', name: 'GoGreen', tag: 'Hackathon build', accent: 'amber', logo: null,
    desc: 'AI-powered travel and city sustainability app, built in 48 hours on the TomTom and Google Maps APIs.',
    metric: 'Top 5 of 2,000+ · Kriyeta 4.0', linkLabel: '48-hour build',
    tech: ['React Native', 'Google Maps', 'TomTom', 'Clerk'],
  },
  {
    id: 'energinai', name: 'EnergInAI', tag: 'Mobile · AI', accent: 'violet', logo: 'energinai.png',
    desc: 'React Native app for smart energy monitoring, wired into an AI-driven energy intelligence platform.',
    metric: 'Live on the App Store', linkLabel: 'App Store',
    tech: ['React Native', 'AI', 'iOS'],
  },
  {
    id: 'assignmates', name: 'AssignMates', tag: 'Mobile app', accent: 'orange', logo: 'assignmates.png',
    desc: 'Flutter app that gets college students the assignment help they need, straight from their phone.',
    metric: 'Live on Google Play', linkLabel: 'Play Store',
    tech: ['Flutter', 'Android'],
  },
];

// The flagship gets its own banner and screenshot gallery instead of a card.
export const flagship = {
  name: 'Outlawed', version: '2.0', tag: 'Flagship · Solo build · Design to deploy', link: 'outlawed.live',
  lead: 'The product I am proudest of, designed and built end to end. It started as a CLAT mock-test site. Version 2.0 is a platform for a whole life in law, with OUT Study, a set of 3D study rooms, living inside it.',
  facts: [
    { value: '6', label: 'career stages' },
    { value: '5', label: '3D study rooms' },
    { value: '58', label: 'daily GK sets' },
    { value: '2', label: 'languages in Lexia' },
  ],
  tech: ['Next.js', '3D study rooms', 'AI assistant', 'Android app'],
};

// file: source screenshot in assets/shots, embedded into a framed card.
export const shots = [
  { id: 'home', file: 'outlawed-home.webp', url: 'outlawed.live', accent: 'hot', title: 'One journey, six stages', sub: 'The home screen asks one question: where are you now?' },
  { id: 'study', file: 'outlawed-study.webp', url: 'outlawed.live/study', accent: 'amber', title: 'OUT Study', sub: 'Five quiet 3D rooms where you study next to other people.' },
  { id: 'characters', file: 'outlawed-characters.webp', url: 'outlawed.live/study', accent: 'cyan', title: 'Characters and one shared clock', sub: 'Build someone who looks like you. Every room keeps the same hour.' },
  { id: 'tests', file: 'outlawed-tests.webp', url: 'outlawed.live/free-test', accent: 'violet', title: 'Mock tests', sub: 'Full papers, sectionals and earlier papers for CLAT and AILET.' },
  { id: 'plans', file: 'outlawed-plans.webp', url: 'outlawed.live/plans', accent: 'orange', title: 'Plan finder with Lexia', sub: 'Three short questions, or ask Lexia in English or Hindi.' },
  { id: 'oneliners', file: 'outlawed-oneliners.webp', url: 'outlawed.live/one-liners', accent: 'hot', title: 'One-liners', sub: 'Quick-fire GK and a fresh current-affairs set every day.' },
];

// Teams I worked with as an intern. I contributed to these; I did not build them alone.
export const work = [
  {
    id: 'anugat', name: 'Anugat AI', tag: 'Intern · Part-time', accent: 'violet', logo: null,
    desc: 'Worked on the app and the website of an AI platform that runs academic operations for colleges: class planning, lectures and student feedback.',
    metric: 'App and website', linkLabel: 'anugatai.com',
    tech: ['App', 'Website', 'AI product'],
  },
  {
    id: 'ssb', name: 'SSB CalmChase', tag: 'Intern · Part-time', accent: 'amber', logo: null,
    desc: 'Worked on the app and the website of an AI-evaluated SSB practice platform for NDA, CDS and AFCAT aspirants, with daily drills and a leaderboard.',
    metric: 'App and website', linkLabel: 'ssb.calmchase.com',
    tech: ['App', 'Website', 'AI evaluation'],
  },
  {
    id: 'mediatimes', name: 'The Media Times', tag: 'Internship work', accent: 'cyan', logo: null,
    desc: 'A live newsroom in English, Hindi and Marathi with a breaking-news ticker and regional desks. Built during my CalmChase internship.',
    metric: 'Three languages', linkLabel: 'themediatimes.live',
    tech: ['Next.js', 'WordPress', 'i18n'],
  },
];

export const honors = [
  { rank: 'Top 5', accent: 'orange', title: 'Kriyeta 4.0 National Hackathon', detail: 'Built GoGreen, an AI travel and city management app, in 48 hours.', field: '2,000+ teams' },
  { rank: 'Top 8', accent: 'cyan', title: 'Prayatna 2.0 Hackathon', detail: 'Went in solo with a Flutter + Firebase attendance app for PresentSir.', field: '3,000+ teams' },
  { rank: '2nd prize', accent: 'amber', title: 'LNCT Website Development Competition', detail: 'Cash prize for a web app built around the Gemini AI API.', field: '100+ teams' },
  { rank: 'Best AI/ML', accent: 'hot', title: 'Testverse Hack-to-Hire Ideathon', detail: 'Best AI/ML Solution for an automated intelligent assessment model.', field: 'Award' },
  { rank: 'Top 11', accent: 'violet', title: 'SAMADHAN 2.0', detail: 'Shipped 8 to 10 new AI features into Outlawed during the event.', field: 'Finalist' },
];

// [label, simple-icons slug | null]
export const stack = [
  { group: 'Languages', items: [['JavaScript', 'javascript'], ['TypeScript', 'typescript'], ['Python', 'python'], ['C', 'c'], ['C++', 'cplusplus'], ['Java', 'openjdk'], ['Dart', 'dart'], ['HTML', 'html5'], ['CSS', 'css3'], ['Bash', 'gnubash']] },
  { group: 'Frontend', items: [['React', 'react'], ['Next.js', 'nextdotjs'], ['Tailwind', 'tailwindcss'], ['GSAP', 'greensock'], ['Three.js', 'threedotjs'], ['Framer Motion', 'framer'], ['shadcn/ui', 'shadcnui'], ['Vite', 'vite']] },
  { group: 'Backend & data', items: [['Node.js', 'nodedotjs'], ['Django', 'django'], ['Prisma', 'prisma'], ['MongoDB', 'mongodb'], ['MySQL', 'mysql'], ['Firebase', 'firebase']] },
  { group: 'Mobile', items: [['React Native', 'react'], ['Flutter', 'flutter'], ['Android', 'android']] },
  { group: 'AI & hardware', items: [['Gemini AI', 'googlegemini'], ['ESP32', 'espressif'], ['Arduino', 'arduino']] },
  { group: 'Cloud & DevOps', items: [['Google Cloud', 'googlecloud'], ['AWS', 'amazonaws'], ['Docker', 'docker'], ['GitHub Actions', 'githubactions'], ['Vercel', 'vercel'], ['Render', 'render'], ['Linux', 'linux'], ['Ubuntu', 'ubuntu']] },
  { group: 'Tools', items: [['Git', 'git'], ['GitHub', 'github'], ['Figma', 'figma'], ['Vim', 'vim']] },
];

export const socials = [
  { id: 'portfolio', label: 'Portfolio', icon: 'vercel', color: '#7b4fc4' },
  { id: 'linkedin', label: 'LinkedIn', icon: 'linkedin' },
  { id: 'x', label: 'X', icon: 'x' },
  { id: 'youtube', label: 'YouTube', icon: 'youtube' },
  { id: 'leetcode', label: 'LeetCode', icon: 'leetcode' },
  { id: 'instagram', label: 'Instagram', icon: 'instagram' },
  { id: 'discord', label: 'Discord', icon: 'discord' },
  { id: 'whatsapp', label: 'WhatsApp', icon: 'whatsapp' },
  { id: 'email', label: 'Email', icon: 'gmail' },
];
