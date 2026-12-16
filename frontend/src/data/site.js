// ============================================================
// SITE CONFIG — edit everything here, the layout stays put.
// ============================================================
import { DEFAULT_PRIVACY_POLICY, DEFAULT_TERMS_OF_SERVICE } from "./legalContent.js";

export const SITE = {
  name: "Shubham",
  role: "Computer Science Student & Full-Stack Developer",
  location: "Bengaluru, India",
  education: "BMS Institute of Technology and Management (BMSIT&M)",
  tagline:
    "I turn ideas into real projects — from student management systems to hackathon builds that mix hardware, software, and a bit of AI.",
  email: "shubhamshah.business05@gmail.com",
  privacyPolicy: DEFAULT_PRIVACY_POLICY,
  termsOfService: DEFAULT_TERMS_OF_SERVICE,
  socials: [
    { label: "GitHub", href: "https://github.com/shubhamshah847", icon: "Github" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shubham-shah-631160401/", icon: "Linkedin" },
    { label: "Email", href: "mailto:shubhamshah.business05@gmail.com", icon: "Mail" },
  ],
  about: [
    "I'm a Computer Science Engineering student at BMSIT&M, Bengaluru, passionate about building software and learning how modern technology actually works under the hood.",
    "I'm currently focused on full-stack web development — JavaScript, React, Node.js, Express, MongoDB, and PostgreSQL — and exploring generative AI, AI agents, APIs, and intelligent applications on the side.",
  ],
  facts: [
    { k: "education", v: "BMSIT&M, Bengaluru" },
    { k: "focus", v: "Full-Stack Web Development" },
    { k: "exploring", v: "Generative AI & AI Agents" },
    { k: "goal", v: "Software Engineer, building real products" },
  ],
  learning: [
    "Full-Stack Development",
    "React & Next.js",
    "Node.js & Express",
    "Databases & APIs",
    "DSA & CS Fundamentals",
    "Generative AI & AI Agents",
    "Cloud, Docker & DevOps",
  ],
  goal:
    "To become a skilled software engineer, gain real-world experience through internships and hackathons, and build useful products that combine software, AI, and technology.",
  highlights: [
    { label: "Stack", value: "MERN & Postgres", detail: "End-to-end web apps" },
    { label: "Hackathons", value: "24h Rapid Builds", detail: "Hardware x Software" },
    { label: "Exploring", value: "GenAI & Agents", detail: "Practical AI workflows" },
  ],
  showcase: [
    {
      id: "frame-1",
      tag: "01 // ARCHITECTURE",
      title: "Full-Stack System Design",
      caption:
        "Structuring clean REST APIs, MongoDB schemas, and modular React interfaces built to stay fast and maintainable.",
      image: "",
      fallback: "/showcase-1.svg",
    },
    {
      id: "frame-2",
      tag: "02 // HACKATHON BUILD",
      title: "Hardware × Software Prototypes",
      caption:
        "Connecting live microcontroller sensors to real-time web dashboards under 24-hour hackathon sprints.",
      image: "",
      fallback: "/showcase-2.svg",
    },
    {
      id: "frame-3",
      tag: "03 // AI WORKFLOWS",
      title: "Generative AI Experiments",
      caption:
        "Exploring AI agents, smart search, and practical automation woven cleanly into everyday products.",
      image: "",
      fallback: "/showcase-3.svg",
    },
  ],
  projects: [
    {
      name: "student-hub",
      title: "Student Management System",
      description:
        "A full-stack platform for managing student records, attendance, and grades, built with role-based dashboards for students, faculty, and admins.",
      tags: ["React", "Node.js", "Express", "MongoDB"],
      github: "#",
      live: "#",
      accent: "coral",
    },
    {
      name: "hackfolio",
      title: "Hackathon Project — Hardware x Software",
      description:
        "A hackathon build combining a hardware sensor setup with a web dashboard for live monitoring, built under a tight 24-hour deadline.",
      tags: ["React", "Node.js", "PostgreSQL", "IoT"],
      github: "#",
      live: "#",
      accent: "teal",
    },
    {
      name: "E-Commerce with GEN_AI",
      title: "AI-Enhanced E-Commerce Platform",
      description:
        "A full-stack e-commerce experience in progress, exploring how generative AI can make product discovery and shopping more helpful.",
      tags: ["React", "Express", "MongoDB", "Generative AI"],
      github: "#",
      live: "#",
      accent: "mint",
    },
  ],
  skills: {
    languages: ["JavaScript", "TypeScript", "Python", "C++"],
    frontend: ["React", "Next.js", "Tailwind CSS"],
    backend: ["Node.js", "Express", "MongoDB", "PostgreSQL"],
    tools: ["Git", "GitHub"],
    exploring: ["Generative AI", "AI Agents", "Docker", "Cloud & DevOps"],
  },
};



export function normalizeProjectId(project = {}) {
  return String(project.id || project.name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function mergeProjects(remoteProjects = [], initialized = false) {
  if (Array.isArray(remoteProjects) && (remoteProjects.length > 0 || initialized)) {
    return remoteProjects.map((proj) => {
      const project = { ...proj };
      delete project.image;
      return {
        ...project,
        id: normalizeProjectId(project),
        tags: Array.isArray(project.tags)
          ? project.tags
          : typeof project.tags === "string"
            ? project.tags.split(",").map((t) => t.trim()).filter(Boolean)
            : [],
      };
    });
  }
  return (SITE.projects || []).map((proj) => ({
    ...proj,
    id: normalizeProjectId(proj),
    tags: Array.isArray(proj.tags) ? proj.tags : [],
  }));
}

export const TABS = [
  { id: "about", label: "About", dot: "#09090b" },
  { id: "projects", label: "Projects", dot: "#09090b" },
  { id: "showcase", label: "Showcase", dot: "#09090b" },
  { id: "approach", label: "Approach", dot: "#09090b" },
  { id: "focus", label: "Focus", dot: "#09090b" },
  { id: "skills", label: "Skills", dot: "#09090b" },
  { id: "contact", label: "Contact", dot: "#09090b" },
];

