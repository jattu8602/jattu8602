// Everything the README art says lives here. Edit, then `npm run build`.

export const profile = {
  first: 'NITESH',
  last: 'CHOURASIYA',
  nameJp: 'ニテーシュ・チョウラシヤ',
  verticalJp: 'フルスタック開発者', // "full-stack developer", set vertically on the banner edge
  status: 'OPEN FOR ROLES',
  roles: ['AI & Full Stack Engineer', 'IoT & Hardware Developer', 'Top 5 of 2,000+ @ Kriyeta 4.0', 'Building from Bhopal, India'],
  meta: 'B.TECH CSE (AI & DS) · LNCT BHOPAL',
  site: 'niteshjatin.me',
  quest: {
    label: 'Open source quest',
    jp: '仲間募集中', // "looking for party members"
    title: 'India College Data',
    desc: 'An open directory of contact details for every college in India. Fork it, add your college, open a PR.',
    cta: 'JOIN THE QUEST',
    bubble: 'PRs welcome!',
  },
  footer: {
    jp: 'またね', // "see you"
    title: 'Thanks for dropping by.',
    sub: 'Got an idea worth shipping? My inbox is open.',
  },
};

export const stats = [
  { value: '100K+', label: 'Platform views' },
  { value: 'TOP 5', label: 'of 2,000+ teams' },
  { value: '15+', label: 'Live repos & apps' },
  { value: '2,000+', label: 'Active students' },
];

export const sections = [
  { id: 'about', title: 'ABOUT', jp: '自己紹介' },
  { id: 'projects', title: 'SHIPPED', jp: '作品' },
  { id: 'honors', title: 'BATTLE RECORD', jp: '戦績' },
  { id: 'stack', title: 'LOADOUT', jp: '装備' },
  { id: 'activity', title: 'ACTIVITY', jp: '活動記録' },
];

// accent: orange | cyan | hot | violet | amber
export const projects = [
  {
    id: 'outlawed', name: 'Outlawed 2.0', tag: 'Flagship · Solo build', accent: 'hot', logo: null,
    desc: 'A whole life in law on one platform: CLAT mock tests, the Lexia study assistant, and OUT Study, 3D rooms where students study side by side.',
    metric: '6 career stages · 5 3D study rooms', linkLabel: 'outlawed.live',
    tech: ['Next.js', '3D rooms', 'AI assistant', 'Android'],
  },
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

export const honors = [
  { rank: 'TOP 5', accent: 'orange', title: 'Kriyeta 4.0 National Hackathon', detail: 'Built GoGreen, an AI travel and city management app, in 48 hours.', field: '2,000+ teams' },
  { rank: 'TOP 8', accent: 'cyan', title: 'Prayatna 2.0 Hackathon', detail: 'Went in solo with a Flutter + Firebase attendance app for PresentSir.', field: '3,000+ teams' },
  { rank: '2ND PRIZE', accent: 'amber', title: 'LNCT Website Development Competition', detail: 'Cash prize for a web app built around the Gemini AI API.', field: '100+ teams' },
  { rank: 'BEST AI/ML', accent: 'hot', title: 'Testverse Hack-to-Hire Ideathon', detail: 'Best AI/ML Solution for an automated intelligent assessment model.', field: 'Award' },
  { rank: 'TOP 11', accent: 'violet', title: 'SAMADHAN 2.0', detail: 'Shipped 8 to 10 new AI features into Outlawed during the event.', field: 'Finalist' },
];

// [label, simple-icons slug | null]
export const stack = [
  { group: 'Frontend', jp: 'フロント', items: [['React', 'react'], ['Next.js', 'nextdotjs'], ['TypeScript', 'typescript'], ['Tailwind', 'tailwindcss'], ['GSAP', 'greensock'], ['Three.js', 'threedotjs'], ['shadcn/ui', 'shadcnui']] },
  { group: 'Backend', jp: 'バック', items: [['Node.js', 'nodedotjs'], ['Python', 'python'], ['Django', 'django'], ['Prisma', 'prisma'], ['MongoDB', 'mongodb'], ['MySQL', 'mysql'], ['Firebase', 'firebase']] },
  { group: 'Mobile', jp: 'モバイル', items: [['React Native', 'react'], ['Flutter', 'flutter']] },
  { group: 'Cloud & DevOps', jp: 'クラウド', items: [['Google Cloud', 'googlecloud'], ['AWS', 'amazonaws'], ['Docker', 'docker'], ['GitHub Actions', 'githubactions'], ['Vercel', 'vercel'], ['Linux', 'linux']] },
  { group: 'Hardware & AI', jp: 'ハード', items: [['ESP32', 'espressif'], ['Arduino', 'arduino'], ['C / C++', 'cplusplus'], ['Gemini AI', 'googlegemini']] },
];

export const socials = [
  { id: 'portfolio', label: 'Portfolio', icon: 'vercel', color: '#ff8a1f' },
  { id: 'linkedin', label: 'LinkedIn', icon: 'linkedin' },
  { id: 'x', label: 'X', icon: 'x' },
  { id: 'youtube', label: 'YouTube', icon: 'youtube' },
  { id: 'leetcode', label: 'LeetCode', icon: 'leetcode' },
  { id: 'instagram', label: 'Instagram', icon: 'instagram' },
  { id: 'discord', label: 'Discord', icon: 'discord' },
  { id: 'whatsapp', label: 'WhatsApp', icon: 'whatsapp' },
  { id: 'email', label: 'Email', icon: 'gmail' },
];
