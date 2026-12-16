import { defineConfig } from './src/lib/config';

export default defineConfig({
  name: 'Tymofii Striukov',
  title: 'DevOps & AI Platform Engineer',
  headline: 'Building tools that make engineers ship faster',
  bio: 'DevOps and AI Platform Engineer with 3 years at Pipedrive. Building developer tools, AI products, and infrastructure for a 300+ engineer organization.',

  profileImage: '/images/profile.jpg',
  ogImage: {
    path: '/og.png',
    alt: 'Tymofii Striukov, DevOps & AI Platform Engineer: Building tools that make engineers ship faster',
  },
  mark: {
    dark: '/brand/higanbana-dark.svg',
    light: '/brand/higanbana-light.svg',
  },
  email: 'tymofii.striukov@gmail.com',

  links: {
    github: 'https://github.com/backstabslash',
    linkedin: 'https://www.linkedin.com/in/tymofii-striukov/',
    resume: '/cv.pdf',
  },

  about: {
    image: '/images/about.jpg',
    text: 'I build the tools I wish I had. Curiosity about what a Claude Code habit really costs turned into goccc. A painful 40-file agent diff turned into moire. Even this site runs on a self-hosted k3s cluster, next to a few other side projects.\n\nStarted in DevOps, keeping CI/CD pipelines and Kubernetes clusters happy, then drifted toward the tools engineers touch every day. These days that mostly means coding agents: plugins, skills, evals, and a fair amount of arguing with prompts.',
  },

  skills: [
    { label: 'Coding Agents', items: 'Claude Code, Codex, Pi, MCP, skills & plugins' },
    {
      label: 'AI Engineering',
      items: 'RAG, vector search, semantic clustering, LLM evals, LLM-as-a-judge, guardrails',
    },
    { label: 'Languages', items: 'TypeScript, Go, Python, SQL, Bash' },
    { label: 'Stack', items: 'Node, Fastify, React, Electron, MySQL, MongoDB' },
    {
      label: 'Infrastructure',
      items: 'Kubernetes, Docker, AWS, Terraform, Helm, Vault',
    },
    { label: 'CI/CD & GitOps', items: 'GitHub Actions, Jenkins, Argo CD, Renovate' },
    { label: 'Observability', items: 'Prometheus, Grafana, Loki' },
  ],

  projects: [
    {
      title: 'moire',
      description:
        'See what your coding agent changed and why. Keep the good lines, throw out the rest.',
      image: '/images/moire.png',
      imageLight: '/images/moire-light.png',
      tech: ['Electron', 'TypeScript', 'Agent skill', 'Linux', 'macOS'],
      github: 'https://github.com/backstabslash/moire',
      liveStars: true,
      label: 'Open Source',
    },
    {
      title: 'goccc',
      description:
        'CLI cost calculator for Claude Code. Parses session logs, breaks down costs by model, tracks spending over time.',
      image: '/images/goccc.png',
      imageLight: '/images/goccc-light.png',
      tech: ['Go', 'CLI', 'Zero deps', 'Homebrew'],
      github: 'https://github.com/backstabslash/goccc',
      stars: 35,
      liveStars: true,
      label: 'Open Source',
    },
    {
      title: 'murmur',
      description:
        "Reads selected text, web articles, PDFs and your coding agent's replies aloud, lighting up each phrase as it goes. Skim or save long reads and sync them to your own S3 bucket. The voice runs on your CPU.",
      image: '/images/murmur.png',
      imageLight: '/images/murmur-light.png',
      tech: ['Python', 'Qt', 'Kokoro TTS', 'S3', 'Linux', 'macOS', 'Windows'],
      github: 'https://github.com/backstabslash/murmur',
      liveStars: true,
      label: 'Open Source',
    },
    {
      title: 'eb-spending-tracker',
      description:
        'Personal finance tracker pulling multi-bank transactions via a PSD2 bank API. Self-hosted on my k3s cluster with Terraform, Vault, Grafana monitoring, and daily S3 backups.',
      image: '/images/spending-tracker.png',
      imageLight: '/images/spending-tracker-light.png',
      tech: ['TypeScript', 'k3s', 'Terraform', 'Vault', 'Helm', 'GitHub Actions'],
      github: 'https://github.com/backstabslash/eb-spending-tracker',
      label: 'Open Source',
    },
  ],

  work: [
    {
      title: 'Automating pull request approvals in production',
      description:
        "Built Pipedrive's AI approval gate from scratch. Combined deterministic risk checks with LLM verdicts, per-repository policies, a kill switch, and backtesting against real merged PRs.",
      tag: 'AI platform',
    },
    {
      title: 'Owning the development environment at Pipedrive',
      description:
        'Owned Devbox, giving engineers isolated Kubernetes environments with hot-reload against real dependencies. Built MCP tools that let coding agents diagnose and repair broken environments independently.',
      tag: 'Developer experience',
    },
    {
      title: 'Turning nearly a million customer conversations into roadmap decisions',
      description:
        "Built Voice of Customer's pipeline to extract 200,000+ feedback items and group them into 2,000+ clusters. PMs and engineers use them to prioritize fixes that protect recurring revenue.",
      tag: 'Applied AI',
    },
    {
      title: 'Getting 300+ engineers to adopt AI-assisted development',
      description:
        'Led adoption to 90%+ weekly usage through 30+ hands-on training sessions, pair programming, and an internal usage dashboard. Presented the practices at the CTO All-Hands.',
      tag: 'Engineering leadership',
    },
    {
      title: 'Shipping 150+ coding agent plugins across Pipedrive',
      description:
        'Launched the internal Claude Code marketplace where teams publish and distribute versioned plugins. Built a CLI for sharing configurations and extended support to the Pi agent harness.',
      tag: 'Developer tooling',
    },
    {
      title: 'Moving CI off Jenkins and upgrading six Kubernetes clusters',
      description:
        'Moved testbox CI to GitHub Actions, retired Jenkins workers and upgraded EKS with Terraform. Led a production Argo CD security upgrade, debugged incidents on call and joined disaster recovery drills.',
      tag: 'Infrastructure',
    },
  ],

  contact: {
    heading: "Let's work together",
    description:
      'Open to AI Platform, Developer Productivity, and DevOps roles. Based in Tallinn, open to relocating within the EU.',
  },

  theme: {
    dark: {
      bg: '#101318',
      bgSecondary: '#13161c',
      card: '#1b1d25',
      cardHover: '#21242d',
      border: '#343843',
      borderHover: '#4a505c',
      text: '#e6e8eb',
      textSecondary: '#a5a9b4',
      textTertiary: '#8e939f',
      accent: '#2cb9a6',
      accentAlt: '#ff4b4b',
    },
    light: {
      bg: '#e6e8e4',
      bgSecondary: '#dcdfda',
      card: '#eff1ee',
      cardHover: '#f5f6f4',
      border: '#b5bab6',
      borderHover: '#959a98',
      text: '#191d24',
      textSecondary: '#474c57',
      textTertiary: '#585d68',
      accent: '#0b5a9b',
      accentAlt: '#d90429',
    },
  },
});
