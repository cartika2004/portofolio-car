// All site copy lives here, so it is easy to edit without touching layout code.

export const profile = {
  name: 'Cartika Sabrina Khairunisa',
  code: 'CAR',
  number: '11',
  location: 'Jakarta, Indonesia',
  email: 'cartika2004@gmail.com',
  phone: '6282119394048',
  phoneLabel: '+62 821-1939-4048',
  linkedin: 'https://www.linkedin.com/in/cartikasabrinakhairunisa/',
  github: 'https://github.com/cartika2004',
  cv: '/CV-Cartika-Sabrina-Khairunisa.pdf',
}

/** Shown like an F1 timing tower under the hero. */
export const timing = [
  { pos: 1, label: 'GPA', value: '3.82', note: 'Computer Engineering · IPB University', best: true },
  { pos: 2, label: 'Enterprise apps', value: '4', note: 'worked on at PT PNM in 16 months' },
  { pos: 3, label: 'Sensors', value: '6', note: 'calibrated on one ESP32-S3' },
  { pos: 4, label: 'Research', value: '2', note: 'journal & patent draft' },
]

/** The layers of a system, from silicon to screen. */
export const LAYERS = ['PCB', 'Firmware', 'AI', 'Backend', 'Frontend']

export const marquee = [
  'react', 'espressif', 'claude', 'ts', 'arduino', 'vue', 'rpi', 'gemini', 'vite', 'opencv', 'go', 'python',
  'postgres', 'autocad', 'next', 'docker', 'gitlab', 'postman', 'gcal', 'figma',
]

export const setup = {
  hardware: {
    title: 'Hardware & embedded',
    logos: ['espressif', 'arduino', 'rpi', 'autocad', 'opencv', 'gcal', 'gsheets'],
    extra: ['PCB routing · Eagle', 'PLC systems', 'Dlib · CNN face recognition', 'Sensor calibration', 'Power management'],
  },
  software: {
    title: 'Software & web',
    logos: ['react', 'ts', 'vite', 'vue', 'quasar', 'js', 'html', 'css', 'go', 'python', 'php', 'postgres', 'mysql', 'next'],
    extra: ['SQL Server', 'Clean Architecture', 'Viper config'],
  },
  ai: {
    title: 'AI & automation',
    logos: ['claude', 'gemini', 'mcp'],
    extra: ['AI-assisted coding with Claude', 'Claude ↔ Gaung via MCP', 'Gemini API in Gaung', 'Workflow automation'],
  },
  delivery: {
    title: 'Delivery & QA',
    logos: ['postman', 'swagger', 'docker', 'gitlab', 'git', 'figma'],
    extra: ['Sprint Planning', 'UAT', 'MIG & UT documentation', 'IT governance (learning)'],
  },
}

export const builds = [
  {
    id: 'smr',
    title: 'Smart Meeting Room System',
    kicker: 'Final project · implemented at PNM',
    date: 'Aug – Dec 2025',
    photo: '/photos/smart-meeting-room.jpg',
    summary:
      'A meeting-room device that knows who walked in. It reads live availability from Google Calendar, books rooms in real time, and confirms attendance with on-device face recognition.',
    points: [
      'Raspberry Pi kiosk running Dlib face recognition for attendance',
      'Google Calendar API for real-time availability and automatic scheduling',
      'Custom PCB routed in Eagle and a 3D-designed enclosure in AutoCAD',
    ],
    layers: ['PCB', 'Firmware', 'AI', 'Backend', 'Frontend'],
    logos: ['rpi', 'python', 'opencv', 'gcal', 'autocad'],
  },
  {
    id: 'sicita',
    title: 'Si Cita · Citarum River Monitoring',
    kicker: 'Research with Toyo Sensing · software lead & publication',
    date: 'Jan – Jun 2025',
    photo: '/photos/si-cita.jpg',
    inset: '/projects/sicita-2.jpg',
    summary:
      'An off-grid station on the Citarum River that tracks water quality, rainfall and water level, and streams it over Wi-Fi to a web dashboard, built to catch pollution, flooding and erosion early.',
    points: [
      'TDS, turbidity, temperature, pH, ultrasonic level and rainfall on one ESP32-S3',
      'Runs off-grid on a solar panel and a motorcycle battery, with power management in firmware',
      'Led the technical journal, patent draft, research article and final report',
    ],
    layers: ['PCB', 'Firmware', 'Backend'],
    logos: ['espressif', 'arduino'],
  },
  {
    id: 'ticket',
    title: 'Smart Ticket System',
    kicker: 'Client project',
    date: null,
    photo: '/photos/smart-ticket-system.jpg',
    summary:
      'A desk device for field technicians. It shows each technician their assigned tickets and lets them update status from the device, with every change synced to Google Sheets.',
    points: [
      'Touchscreen IoT device built on the Smart Meeting Room platform',
      'Two-way sync with Google Sheets as the ticket source of truth',
      'Technicians update ticket status without opening a laptop',
    ],
    layers: ['Firmware', 'Backend', 'Frontend'],
    logos: ['rpi', 'python', 'gsheets'],
  },
]

/** Smaller projects shown in a grid under the main builds. `href` adds a link to a write-up. */
export const moreProjects = [
  {
    title: 'ITGC Review & Remediation · LazuLab',
    date: 'Nov 2026',
    tag: 'IT audit · governance',
    img: '/projects/itgc-case-study.jpg',
    desc: 'Tested 18 IT General Controls on LazuLab’s production platform against COBIT 2019 and ISO 27001, found 8 gaps (2 high-risk), and shipped the fixes in a day: 2FA, an audit trail, security headers and tests that gate every deploy.',
    href: '/projects/itgc-case-study.pdf',
    linkLabel: 'Read the case study (PDF)',
  },
  {
    title: 'PLC Garage Door System',
    date: 'Jun 2024',
    tag: 'Industrial automation',
    img: '/projects/plc-garage-1.jpg',
    desc: 'Automates a garage door with a PLC: IR sensors and limit switches for detection, and an HMI panel to open, close and watch every sensor live.',
  },
  {
    title: 'PLC Trainer',
    date: 'May – Jun 2024',
    tag: 'Project manager · hardware',
    img: '/projects/plc-trainer-2.jpg',
    desc: 'Led the team that designed and wired a PLC training panel with buttons, switches, LED indicators and sensors to simulate real industrial scenarios.',
  },
  {
    title: 'WAN Network Implementation',
    date: 'May 2024',
    tag: 'Networking',
    img: '/projects/wan.jpg',
    desc: 'Multi-router network with VLSM addressing, DHCP, EIGRP routing, CDP/LLDP discovery and NTP time sync across every device.',
  },
  {
    title: 'Automatic Clothesline',
    date: 'Sep – Nov 2023',
    tag: 'Digital logic · sensors',
    img: '/projects/clothesline-2.jpg',
    desc: 'Rain and IR sensors pull the line in on their own, driven by a programmable ATF16V8B logic IC, with manual and automatic modes.',
  },
]

/** Certifications, newest first. `url` opens the issuer's verification page. */
export const licence = {
  featured: {
    title: 'Hardware Installation Supervisor',
    by: 'BNSP · Badan Nasional Sertifikasi Profesi',
    logo: '/logos/bnsp.jpg',
    date: 'Oct 2026 – Oct 2029',
    note: 'National Certificate of Competence',
    id: '62090 2152 6 0005600 2026',
  },
  items: [
    { title: 'Machine Learning Development', orig: 'Belajar Pengembangan Machine Learning', by: 'Dicoding', logo: '/logos/dicoding.jpg', date: 'Feb 2024', url: 'https://www.dicoding.com/certificates/1RXY132N1PVM' },
    { title: 'Machine Learning for Beginners', orig: 'Belajar Machine Learning untuk Pemula', by: 'Dicoding', logo: '/logos/dicoding.jpg', date: 'Dec 2023', url: 'https://www.dicoding.com/certificates/1RXY11WK9PVM' },
    { title: 'Programming with Python', orig: 'Memulai Pemrograman dengan Python', by: 'Dicoding', logo: '/logos/dicoding.jpg', date: 'Dec 2023', url: 'https://www.dicoding.com/certificates/81P2V8EYNPOY' },
    { title: 'Cyber Threat Management', by: 'Cisco Networking Academy', logo: '/logos/cisco.jpg', date: 'Sep 2023', url: 'https://www.credly.com/badges/496793c5-294b-49ff-b41f-cc0dd2552338' },
    { title: 'Endpoint Security', by: 'Cisco Networking Academy', logo: '/logos/cisco.jpg', date: 'Sep 2023', url: 'https://www.credly.com/badges/4564a386-4efb-477e-a4d2-864ec135e83f' },
    { title: 'Network Defense', by: 'Cisco Networking Academy', logo: '/logos/cisco.jpg', date: 'Sep 2023', url: 'https://www.credly.com/badges/07a9f550-3c2d-43d9-a507-0e10a117c7a6' },
    { title: 'CCNA: Introduction to Networks', by: 'Cisco Networking Academy', logo: '/logos/cisco.jpg', date: null, url: null },
    { title: 'JavaScript Programming Basics', orig: 'Belajar Dasar Pemrograman JavaScript', by: 'Dicoding', logo: '/logos/dicoding.jpg', date: 'Aug 2023', url: 'https://www.dicoding.com/certificates/53XENV3EVXRN' },
    { title: 'DevOps Fundamentals', orig: 'Belajar Dasar-Dasar DevOps', by: 'Dicoding', logo: '/logos/dicoding.jpg', date: 'Aug 2023', url: 'https://www.dicoding.com/certificates/NVP7OM4OVPR0' },
    { title: 'Structured Query Language (SQL)', orig: 'Belajar Dasar Structured Query Language', by: 'Dicoding', logo: '/logos/dicoding.jpg', date: 'Aug 2023', url: 'https://www.dicoding.com/certificates/4EXGNW769ZRL' },
  ],
}

export const lazulab = {
  url: 'https://lazulab.com',
  role: 'Co-Founder & Operations Director',
  company: 'PT Lazulab Teknologi Digital',
  tagline: 'Teknologi Digital',
  blurb:
    'A web studio that plans, designs, builds and launches websites for growing Indonesian businesses. WordPress when a client needs to be online fast, custom code with Next.js and React when they need precision.',
  facts: ['Websites from Rp 500.000', 'Fixed written quotes', 'Strategy → UI/UX → build → launch → care'],
  work: [
    {
      name: 'lazulab.com',
      type: 'Company website',
      img: '/shots/lazulab-site.jpg',
      stack: ['Next.js', 'React'],
    },
    {
      name: 'Restaurant website',
      type: 'Company profile',
      img: '/shots/lazulab-restaurant.jpg',
      stack: ['React', 'Vite', 'Caddy', 'VPS'],
    },
    {
      name: 'Wedding invitation templates',
      type: 'Digital invitations',
      img: '/shots/wedding-jawa.jpg',
      stack: ['Javanese', 'Chinese Peranakan', 'Coastal', 'Black & white themes'],
    },
  ],
}

export const gaung = {
  url: 'https://gaung.lazulab.com',
  tagline: 'Write once, echo everywhere.',
  blurb:
    'A social media scheduler for Indonesian small businesses. AI writes a caption version for every platform, answers repeat questions, and shows which posts actually bring in orders.',
  features: [
    ['One caption, every platform', 'AI tunes length, tone and hashtags: short for Threads, POV for TikTok, polished for LinkedIn.'],
    ['Indonesian moments calendar', 'Payday on the 25th, Harbolnas 12.12, Ramadan. Content ideas arrive two weeks early.'],
    ['Auto-replies that know their limits', 'Prices and addresses are answered; complaints go straight to a human.'],
    ['Link-in-bio to WhatsApp', 'Tracks which post produced chats and orders, not just clicks.'],
    ['Client approval links', 'Agencies send one PIN-protected link; clients approve without an account.'],
    ['Schedule from an AI chat', 'Ask Claude to plan a post and Gaung queues each platform version.'],
  ],
  stack: ['next', 'react', 'ts', 'postgres', 'drizzle', 'gemini'],
  shots: [
    { src: '/shots/gaung-beranda.jpg', label: 'Home' },
    { src: '/shots/gaung-tulis.jpg', label: 'Compose' },
    { src: '/shots/gaung-kalender.jpg', label: 'Calendar' },
  ],
}

export const apps = [
  {
    title: 'PASS',
    full: 'Proctoring & Assessment System',
    org: 'PT PNM',
    logos: ['react', 'vite', 'ts'],
    desc: 'Built the main dashboard and the live exam-monitoring interface. Integrated real-time face verification and detection of proctoring bypasses such as OBS.',
    art: 'pass',
  },
  {
    title: 'IRS',
    full: 'Internal Recruitment System',
    org: 'PT PNM',
    logos: ['vue', 'quasar'],
    desc: 'Added the Document Completion module and an interview rescheduling system, and refined the end-to-end recruitment workflow.',
    art: 'irs',
  },
  {
    title: 'Beasiswa',
    full: 'Scholarship Management',
    org: 'PT PNM',
    logos: ['react', 'vite', 'ts'],
    desc: 'A tool for semester grade input that streamlines academic data collection for company-sponsored scholarship programs.',
    art: 'grades',
  },
  {
    title: 'Brosis',
    full: 'Mentorship Platform',
    org: 'Web app',
    logos: ['react', 'vite', 'ts'],
    desc: 'Lets mentors track, guide and evaluate mentees through structured progress logs, reports and periodic assessments.',
    art: 'mentor',
  },
]

export const experience = [
  {
    role: 'Co-Founder & Operations Director',
    org: 'PT Lazulab Teknologi Digital',
    date: 'Nov 2026 – Present',
    current: true,
    logo: '/brand/lazulab-mark.png',
    photos: ['/shots/lazulab-site.jpg', '/shots/lazulab-gaung.jpg'],
    points: [
      'Runs operations for a web studio serving growing Indonesian businesses, from first consultation to launch and maintenance',
      'Keeps delivery on track with fixed written quotes, clear scopes and staged client reviews',
      'Still writes code: the lazulab.com site, Gaung (AI social media scheduler), a restaurant website and wedding invitation templates',
    ],
  },
  {
    role: 'Application Development Intern',
    org: 'PT Permodalan Nasional Madani (PNM)',
    date: 'Jun 2025 – Sep 2026',
    photos: ['/photos/pnm-office.jpg', '/photos/pnm-team.jpg'],
    points: [
      'Shipped IRS, PASS and Scholarship features through structured Sprint Planning',
      'Integrated real-time face verification and anti-bypass exam security',
      'Ran User Acceptance Testing; wrote Migration Guides (MIG) and Unit Testing (UT) reports',
      'Backend training in Clean Architecture with Viper and SQL Server; APIs in Postman & Swagger',
    ],
  },
  {
    role: 'IoT Development Intern',
    org: 'PT Toyo Sensing Indonesia',
    date: 'Jan – May 2025',
    photos: ['/photos/toyo-fieldwork.jpg', '/photos/toyo-team.jpg'],
    points: [
      'Applied IoT to water management, hands-on with ESP32-S3 and Arduino',
      'Wired, flashed and field-tested sensor rigs from breadboard to deployment',
    ],
  },
]

export const education = [
  {
    logo: '/logos/ipb.jpg',
    school: 'IPB University, Bogor',
    degree: 'BASc, Computer Engineering Technology',
    date: 'Aug 2022 – Jun 2026',
    note: 'GPA 3.82 · 138 credits',
  },
  {
    logo: '/logos/sman1cimahi.jpg',
    school: 'SMAN 1 Cimahi',
    degree: 'Science',
    date: '2019 – 2022',
    note: '2nd in science major across 7 classes · 3rd place Chemistry Olympiad · POSN',
  },
]

export const languages = [
  { title: 'Indonesian', by: 'Native' },
  { title: 'English', by: 'IELTS 6.0 overall band score, 2025' },
  { title: 'Mandarin', by: 'HSK 3, in progress' },
]

export const organizations = [
  { name: 'Google Developer Group on Campus IPB', role: 'Member · UX & product workshops', date: 'Nov 2024 – Sep 2026' },
  { name: 'Toco Ranger Java', role: 'Head of ICT · main admin for LinkedIn & Instagram', date: 'Feb – Jun 2025' },
  { name: 'Computer Engineering Technology, IPB', role: 'Event Division · seminars & gatherings', date: 'Sep 2023 – Jun 2026' },
]

/** Fun-fact "driver's licence" shown when you hover the toy car in the garage. */
export const driverCard = {
  number: 'CAR-11-270104',
  photo: '/photos/portrait.jpg',
  fields: [
    ['Name', 'Cartika Sabrina Khairunisa'],
    ['Called', 'Car, because she loves cars'],
    ['Born', '27 January 2004'],
    ['Type', 'ENTJ-A'],
    ['Class', 'IT girl'],
    ['Loves', 'F1 & sushi 🍣'],
    ['Plays', 'Electric & acoustic guitar, drums, violin, ukulele'],
    ['Reads', 'Let Them · Alpha Women · The 48 Laws of Power · Stoicism'],
  ],
}
