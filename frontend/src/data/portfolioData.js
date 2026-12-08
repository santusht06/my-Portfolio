export const curatedQuotes = [
  {
    text: "If the pain doesn't kill me, it will only make me stronger.",
    author: "Sung Jin-woo, Solo Leveling",
  },
  {
    text: "Talk is cheap. Show me the code.",
    author: "Linus Torvalds",
  },
  {
    text: "Simplicity is prerequisite for reliability.",
    author: "Edsger W. Dijkstra",
  },
  {
    text: "The best way to predict the future is to invent it.",
    author: "Alan Kay",
  },
  {
    text: "You have power over your mind - not outside events. Realize this, and you will find strength.",
    author: "Marcus Aurelius",
  },
  {
    text: "We suffer more often in imagination than in reality.",
    author: "Seneca",
  },
  {
    text: "There are only two hard things in Computer Science: cache invalidation and naming things.",
    author: "Phil Karlton",
  },
  {
    text: "Hard work is worthless for those that don't believe in themselves.",
    author: "Naruto Uzumaki",
  },
  {
    text: "Fear is not evil. It tells you what your weakness is. Once you know it, you become stronger.",
    author: "Gildarts Clive, Fairy Tail",
  },
  {
    text: "If you don't take risks, you can't create a future.",
    author: "Monkey D. Luffy",
  },
  {
    text: "Everything around you that you call life was made up by people no smarter than you.",
    author: "Steve Jobs",
  },
  {
    text: "It does not matter how slowly you go as long as you do not stop.",
    author: "Confucius",
  },
  {
    text: "Those who cannot acknowledge themselves will eventually fail.",
    author: "Itachi Uchiha",
  },
  {
    text: "Waste no more time arguing about what a good man should be. Be one.",
    author: "Marcus Aurelius",
  },
  {
    text: "First, solve the problem. Then, write the code.",
    author: "John Johnson",
  },
  {
    text: "Arise.",
    author: "Shadow Monarch, Solo Leveling",
  },
  {
    text: "A system is only as reliable as its weakest failure mode.",
    author: "Systems Architecture Axiom",
  },
  {
    text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    author: "Winston Churchill",
  },
];

export const profileData = {
  name: "Santusht Kotai",
  title: "Software Engineer | Backend Engineering | Distributed Systems",
  email: "santushtkotai1221@gmail.com",
  website: "https://santusht.online",
  websiteDisplay: "santusht.online",
  location: "Indore, India",
  summary:
    "Software engineer building reliable backend services, containerized sandboxes, and full-stack cloud systems — crafting things that work silently so life can happen loudly.",
  quote: curatedQuotes[0],
  socials: [
    { name: "GitHub", url: "https://github.com/santusht06", label: "github.com/santusht06" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/santusht-kotai-8a4454323", label: "LinkedIn Profile" },
    { name: "Website", url: "https://santusht.online", label: "santusht.online" },
    { name: "Email", url: "mailto:santushtkotai1221@gmail.com", label: "Email Santusht" },
  ],
};

export const coreExpertise = [
  {
    category: "Backend Engineering",
    skills: "REST APIs, Microservices Architecture, WebSockets, Async Workers, OpenAPI/Swagger",
  },
  {
    category: "Cloud and DevOps",
    skills: "AWS (EC2, S3, ECS, IAM), Cloudflare Workers, Docker, Kubernetes, GitHub Actions CI/CD",
  },
  {
    category: "System Design",
    skills: "Distributed Systems, Event-Driven Architecture, Caching, Connection Pooling, Fault Isolation",
  },
  {
    category: "Security",
    skills: "OAuth 2.0, JWT, RBAC, OWASP Top 10, API Rate Limiting, Non-Root Container Sandboxing",
  },
];

export const skillsData = {
  languages: ["Python", "TypeScript", "JavaScript", "SQL", "C++", "C"],
  backend: ["FastAPI", "Node.js", "SQLAlchemy", "REST API", "OpenAPI/Swagger", "WebSockets", "Cloudflare Workers"],
  cloudDevOps: ["AWS (EC2, S3, ECS, IAM)", "Cloudflare Workers", "Docker", "Kubernetes", "GitHub Actions", "CI/CD"],
  databases: ["PostgreSQL", "MongoDB", "MySQL", "Redis"],
  systems: ["Client-Server Architecture", "Networking Protocols (HTTP, TCP/IP)", "Microservices", "Operating Systems", "Linux"],
  practices: ["Agile/Scrum", "System Design", "Git", "Postman", "OWASP", "Code Review"],
};

export const experiences = [
  {
    company: "Lowebuys",
    role: "Full-Stack Software Engineer",
    status: "Remote (North America TZ)",
    period: "Jul 2026 – Present",
    location: "Remote (Canada / IST Night)",
    technologies: ["TypeScript", "React", "Tailwind CSS", "Cloudflare Workers", "REST API"],
    bullets: [
      "Engineering customer-facing web applications, interactive valuation tools, and wholesale/accelerator workflows using TypeScript, React, TanStack Start, and Cloudflare Workers.",
      "Building responsive edge-rendered UI systems, deployment pipelines, and client-requested product iterations in direct collaboration with North America stakeholders.",
    ],
  },
  {
    company: "47Billion Information Technologies",
    role: "Software Development Intern",
    status: "Internship",
    period: "Dec 2025 – April 2026",
    location: "Indore, India",
    technologies: ["FastAPI", "PostgreSQL", "SQLAlchemy", "AWS", "Redis", "Docker", "Kubernetes", "GitHub Actions", "OAuth 2.0", "JWT"],
    bullets: [
      "Built and maintained 25+ REST APIs using FastAPI, PostgreSQL, and SQLAlchemy across enterprise backend modules, supporting reliable daily service workloads.",
      "Developed and deployed containerized backend microservices on AWS with multi-stage Docker builds, Kubernetes deployments, and GitHub Actions CI/CD workflows.",
      "Implemented OAuth 2.0, JWT authentication, granular RBAC, and API rate limiting aligned with OWASP Top 10 security controls.",
      "Optimized PostgreSQL query performance via composite indexing, connection pooling, and Redis caching layers.",
    ],
  },
];

export const achievements = [
  {
    title: "Buildverse Education Technology Hackathon",
    badge: "Winner 2026",
    org: "Buildverse",
    description: "Won first prize for architecting scalable AI assessment and real-time distributed learning infrastructure.",
  },
  {
    title: "LeetCode Competitive Programming",
    badge: "Knight (Top 1.2%)",
    org: "LeetCode",
    description: "Solved 500+ algorithmic problems across Graphs, Dynamic Programming, Trees, and Data Structures.",
  },

  {
    title: "Cisco Certified Professional",
    badge: "Certified",
    org: "Cisco Networking Academy",
    description: "Certified in Introduction to Modern AI, Python Essentials 1 and 2, Introduction to Cybersecurity, and Introduction to Networks.",
  },
];

export const education = {
  degree: "B.Tech - Computer Science and Engineering",
  institution: "Medicaps University, Indore, India",
  period: "Aug 2023 – Aug 2027",
  coursework: "DSA, Operating Systems, Computer Networks, DBMS, System Design, Distributed Systems, Cloud Computing, Software Engineering",
};

export const developmentGears = [
  {
    title: "Core Stack & Runtimes",
    tagline: "Primary languages and backend frameworks in daily production.",
    items: [
      { name: "Python & FastAPI / SQLAlchemy", detail: "Async REST APIs, microservices, OpenAPI, high-throughput endpoints" },
      { name: "TypeScript & React / Cloudflare Workers", detail: "Full-stack web apps, edge routing, TanStack Start, Redux Toolkit" },
      { name: "Docker & Kubernetes", detail: "Multi-stage builds, container orchestration, non-root execution sandboxes" },
      { name: "PostgreSQL, MongoDB & Redis", detail: "ACID transactions, indexing, caching, connection pooling, async queues" },
      { name: "AWS Cloud Infrastructure", detail: "EC2, S3, ECS, IAM security policies, pre-signed object storage" },
    ],
  },
  {
    title: "Engineering Setup",
    tagline: "System configurations, IDEs, and developer toolchain.",
    items: [
      { name: "Cursor IDE & VS Code", detail: "Equipped with Python/TypeScript linters, Docker extensions, and terminal workflows" },
      { name: "Postman & curl", detail: "API contract testing, payload validation, and JWT header inspection" },
      { name: "Git & GitHub Actions", detail: "Automated CI/CD test runners, static checks, and deployment pipelines" },
    ],
  },
  {
    title: "Terminal & Linux Environment",
    tagline: "Shell configuration, networking utilities, and system profiling.",
    items: [
      { name: "Linux / macOS Shell", detail: "Zsh with custom aliases, grep, jq, and curl scripting" },
      { name: "Network & Security Tools", detail: "Wireshark, nmap, Burp Suite, and OWASP-aligned API testing" },
      { name: "Container & Process Profiling", detail: "Docker cgroups inspection, log tailing, and memory troubleshooting" },
    ],
  },
];

export const personalItems = [
  {
    title: "Books & Technical Literature",
    tagline: "Foundational computer science and systems texts.",
    items: [
      { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", takeaway: "Distributed consensus, replication, partitioning, and stream processing." },
      { title: "System Design Interview (Vol 1 & 2)", author: "Alex Xu", takeaway: "Architecting rate limiters, key-value stores, distributed message queues, and metrics systems." },
      { title: "Computer Networking: A Top-Down Approach", author: "Kurose & Ross", takeaway: "TCP/IP handshake mechanics, congestion control, socket programming, and DNS infrastructure." },
      { title: "Operating Systems: Three Easy Pieces", author: "Remzi & Andrea Arpaci-Dusseau", takeaway: "Virtualization, concurrency, lock-free structures, and file systems." },
    ],
  },
  {
    title: "Inspirations & Hobbies",
    tagline: "Interests in competitive programming, music, and storytelling.",
    items: [
      { title: "LeetCode & Competitive DSA", type: "Knight (Top 1.2%)", note: "Solving complex graph algorithms, dynamic programming, and tree problems." },
      { title: "Solo Leveling", type: "Anime / Manhwa", note: "The relentless mindset of leveling up from zero through daily disciplined effort." },
      { title: "Distributed Systems Research", type: "Interest", note: "Reading engineering postmortems and papers on consensus, sandboxing, and caching." },
    ],
  },
];

export const faqData = [
  {
    question: "So what do you actually do?",
    answer:
      "Backend engineering and full-stack web systems. REST APIs in FastAPI and Node.js/TypeScript, PostgreSQL and Redis tuned until they're fast, and containerized deploys on AWS and Cloudflare Workers.",
  },
  {
    question: "How do you think about system design?",
    answer:
      "Keep it modular and keep it boring. Clear service boundaries, atomic transactions, connection pooling, and containers that are locked down by default. Clever is cool; reliable pays the bills.",
  },
  {
    question: "What's the stack?",
    answer:
      "Python (FastAPI, SQLAlchemy), TypeScript/JavaScript (React, TanStack Start, Node.js), PostgreSQL, MongoDB, Redis, Docker, Kubernetes, AWS and Cloudflare Workers.",
  },
  {
    question: "Can you work with a remote team in another timezone?",
    answer:
      "Yep, I do it right now. I work North America hours from IST, plug into existing microservices, speed up slow queries, and patch OWASP-style API security gaps.",
  },
  {
    question: "How do I reach you?",
    answer:
      "Use the contact form on this site, email santushtkotai1221@gmail.com, or find me on GitHub (github.com/santusht06) and LinkedIn. I reply fast.",
  },
];

// Blog posts are fetched 100% dynamically from Supabase PostgreSQL via /api/v1/blogs
export const blogs = [];
export default blogs;


