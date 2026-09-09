// ============================================================
// SITE CONFIG — edit everything here, the layout stays put.
// ============================================================
export const SITE = {
  name: "Shubham",
  role: "Computer Science Student & Full-Stack Developer",
  location: "Bengaluru, India",
  education: "BMS Institute of Technology and Management (BMSIT&M)",
  tagline:
    "I turn ideas into real projects — from student management systems to hackathon builds that mix hardware, software, and a bit of AI.",
  email: "shubhamshah.business05@gmail.com",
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
      name: "upcoming",
      title: "upcoming",
      description:
        "upcoming",
      tags: ["Node.js", "APIs", "Generative AI"],
      github: "#",
      live: "#",
      accent: "gold",
    },
    {
      name: "E-Commerce with GEN_AI",
      title: "currently working",
      description:
        "A full stack project e - commerce with gen ai.",
      tags: ["React", "Express", "MongoDB"],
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

export const DEFAULT_GALLERY = [
  {
    id: "gallery-1",
    title: "Full-Stack Dev & Architecture",
    caption: "cyberpunk dev workstation // backend & cloud mode",
    alt: "Developer workstation with red neon accent lighting and code",
    accent: "#ef4444",
    tag: "01 // ARCHITECTURE",
    src: "/gallery/demo-1.jpg",
    position: "50% 50%",
  },
  {
    id: "gallery-2",
    title: "Generative AI & Neural Matrix",
    caption: "autonomous neural agents // deep learning systems",
    alt: "Generative AI neural network glowing in crimson red",
    accent: "#dc2626",
    tag: "02 // NEURAL AI",
    src: "/gallery/demo-2.jpg",
    position: "50% 50%",
  },
  {
    id: "gallery-3",
    title: "Hardware x Software Engineering",
    caption: "hackathon IoT build // embedded microcontrollers & telemetry",
    alt: "Microcontroller circuit board with crimson red traces",
    accent: "#f87171",
    tag: "03 // IOT & HARDWARE",
    src: "/gallery/demo-3.jpg",
    position: "50% 50%",
  },
];

export function normalizeProjectId(project = {}) {
  return String(project.id || project.name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-");
}

export function mergeProjects(remoteProjects = []) {
  if (Array.isArray(remoteProjects) && remoteProjects.length > 0) {
    return remoteProjects.map((proj) => ({
      ...proj,
      id: normalizeProjectId(proj),
      tags: Array.isArray(proj.tags)
        ? proj.tags
        : typeof proj.tags === "string"
        ? proj.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [],
    }));
  }
  return (SITE.projects || []).map((proj) => ({
    ...proj,
    id: normalizeProjectId(proj),
    tags: Array.isArray(proj.tags) ? proj.tags : [],
  }));
}

export function mergeGallery(remoteGallery = []) {
  if (Array.isArray(remoteGallery) && remoteGallery.length > 0) {
    const valid = remoteGallery.filter((item) => item && Boolean(item.src));
    if (valid.length > 0) {
      valid.sort((a, b) => String(a.id || "").localeCompare(String(b.id || "")));
      return valid;
    }
  }
  return DEFAULT_GALLERY;
}

export const TABS = [
  { id: "about", label: "About", dot: "#6EC6CA" },
  { id: "projects", label: "Projects", dot: "#FF8A65" },
  { id: "skills", label: "Skills", dot: "#8BD3A0" },
  { id: "contact", label: "Contact", dot: "#FFD166" },
];

