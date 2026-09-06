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
  resumeUrl: "/resume.html",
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
      name: "ai-agent-toolkit",
      title: "AI Agent Playground",
      description:
        "A small toolkit for experimenting with AI agents and APIs — chaining tool calls, testing prompts, and building simple intelligent workflows.",
      tags: ["Node.js", "APIs", "Generative AI"],
      github: "#",
      live: "#",
      accent: "gold",
    },
    {
      name: "task-tracker",
      title: "Full-Stack Task Tracker",
      description:
        "A clean task management app with authentication, drag-and-drop boards, and a REST API backend for persistence.",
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

export const TABS = [
  { id: "about", label: "about.js", dot: "#6EC6CA" },
  { id: "projects", label: "projects.js", dot: "#FF8A65" },
  { id: "skills", label: "skills.js", dot: "#8BD3A0" },
  { id: "contact", label: "contact.js", dot: "#FFD166" },
];
