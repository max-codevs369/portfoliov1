export const NAV_ITEMS = ["home", "about", "skills", "projects", "certificates", "game", "contact"];

export const SOCIALS = {
  instagram: "https://instagram.com/ganzeventeen",
  linkedin: "https://www.linkedin.com/in/gani-gustioa75a393b6",
  email: "ghanigustio28@gmail.com",
  github: "https://github.com/max-codevs369",
};

export const WHATSAPP_NUMBER = "6285363364853";

export const TECH_STACK = [
  { name: "JavaScript" },
  { name: "TypeScript" },
  { name: "React" },
  { name: "Next.js" },
  { name: "Node.js" },
  { name: "Express" },
  { name: "Laravel" },
  { name: "Livewire" },
  { name: "PHP" },
  { name: "Go" },
  { name: "Flask" },
  { name: "Dart" },
  { name: "C++" },
  { name: "PostgreSQL" },
  { name: "MySQL" },
  { name: "Redis" },
  { name: "Prisma" },
  { name: "Tailwind CSS" },
  { name: "Bootstrap" },
  { name: "Git" },
  { name: "GitHub" },
  { name: "Docker" },
  { name: "Nginx" },
  { name: "Linux" },
  { name: "Postman" },
];

export const SKILL_GROUPS = [
  {
    id: "frontend",
    color: "#9b87ff",
    skills: [
      { name: "React.js", percent: 85 },
      { name: "JavaScript", percent: 85 },
      { name: "TypeScript", percent: 80 },
      { name: "Next.js", percent: 83 },
      { name: "Tailwind CSS", percent: 92 },
      { name: "Bootstrap", percent: 90 },
    ],
    also: ["Livewire", "Inertia.js", "Alpine.js", "PWA"],
  },
  {
    id: "backend",
    color: "#dcf763",
    skills: [
      { name: "Laravel", percent: 95 },
      { name: "PHP", percent: 95 },
      { name: "Node.js", percent: 85 },
      { name: "Go", percent: 80 },
    ],
    also: ["Express.js", "Flask", "REST API", "WebSocket", "WebRTC", "Web Push"],
  },
  {
    id: "database",
    color: "#7dd3c0",
    skills: [
      { name: "MySQL", percent: 95 },
      { name: "Redis", percent: 80 },
    ],
    also: ["PostgreSQL", "Prisma", "Firebase Firestore"],
  },
  {
    id: "languages",
    color: "#93c5fd",
    skills: [
      { name: "C", percent: 90 },
      { name: "Java", percent: 85 },
      { name: "Dart", percent: 83 },
      { name: "C#", percent: 80 },
      { name: "C++", percent: 80 },
    ],
    also: [],
  },
  {
    id: "tools",
    color: "#fda4af",
    skills: [{ name: "Git", percent: 95 }],
    also: ["GitHub", "Docker", "Nginx", "Linux VPS", "Postman", "Vercel", "Netlify"],
  },
];

export const JOURNEY = ["edu", "work", "edu"];

export const CERTIFICATES = [{ id: "appskep", issuer: "Appskep Indonesia", image: "appskep" }];

export const PROJECTS = [
  {
    id: "genzchat",
    title: "GenZ Chat",
    stack: ["Laravel", "Livewire", "PostgreSQL", "Pusher", "WebRTC", "PWA"],
    private: false,
    site: "https://chat.mibersduoanam.my.id",
    repo: "https://github.com/max-codevs369/genzchat",
    accent: "#60a5fa",
  },
  {
    id: "resumate",
    title: "ResuMate",
    stack: ["Laravel", "React", "TypeScript", "Inertia.js", "MySQL", "Midtrans"],
    private: true,
    site: "https://resumate.alwaysdata.net",
    repo: null,
    accent: "#2dd4bf",
  },
  {
    id: "fintrack",
    title: "FinTrack",
    stack: ["Go", "React", "PostgreSQL", "Tailwind CSS", "PWA"],
    private: false,
    site: "https://fintrack-money.netlify.app",
    repo: "https://github.com/max-codevs369/Fintrack",
    accent: "#4ade80",
  },
  {
    id: "memospace",
    title: "MemoSpace",
    stack: ["Python", "Flask", "PostgreSQL", "Bootstrap"],
    private: false,
    site: "https://memospace.mibersduoanam.my.id",
    repo: "https://github.com/max-codevs369/MemoSpaceSystemV2",
    accent: "#facc15",
  },
  {
    id: "mibers",
    title: "Mibers Duo Anam",
    stack: ["Next.js", "React", "Prisma", "PostgreSQL", "Tailwind CSS"],
    private: true,
    site: "https://mibersduoanam.my.id",
    repo: null,
    accent: "#f472b6",
  },
  {
    id: "kas",
    title: "Kas MI 1B",
    stack: ["Laravel", "React", "Inertia.js", "PostgreSQL"],
    private: true,
    site: "https://finance.mibersduoanam.my.id",
    repo: null,
    accent: "#c084fc",
    membersOnly: true,
  },
];
