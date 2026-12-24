import { defineConfig } from './src/lib/config';

export default defineConfig({
  name: 'Tymofii Striukov',
  title: 'DevOps & AI Platform Engineer',
  headline: 'Building agents into tools engineers want to use',
  intro:
    '3 years at Pipedrive, building developer tools, AI products and infrastructure for a 300+ engineer organization.',
  bio: 'DevOps and AI Platform Engineer with 3 years at Pipedrive. Building developer tools, AI products, and infrastructure for a 300+ engineer organization.',

  profileImage: '/images/profile.jpg',
  ogImage: {
    path: '/og.png?v=4',
    alt: 'Tymofii Striukov, DevOps & AI Platform Engineer: Building agents into tools engineers want to use',
  },
  email: 'tymofii.striukov@gmail.com',

  links: {
    github: 'https://github.com/backstabslash',
    linkedin: 'https://www.linkedin.com/in/tymofii-striukov/',
    resume: '/cv.pdf',
  },

  about: {
    image: '/images/about.jpg',
    headline: 'I build the tools I wish I had',
    text: 'Curiosity about what a Claude Code habit really costs turned into goccc. A painful 40‑file agent diff turned into moire. Even this site runs on my own k3s cluster on a VPS, alongside other things I built and a few I just wanted to host myself.\n\nStarted in DevOps, keeping CI/CD pipelines and Kubernetes clusters happy, then drifted toward the tools engineers touch every day. These days that mostly means coding agents: plugins, skills, evals, and a fair amount of arguing with prompts.\n\nAfter hours I build crypto tools with friends and watch horror films nobody else wants to sit through. Start with November: with a little help from the devil, Estonian villagers bring old tools to life to do their work, then spend all their time keeping them busy. I relate.',
    links: { November: 'https://letterboxd.com/film/november-2017/' },
  },

  skills: [
    { label: 'Agent tooling', items: 'Claude Code, Codex, Pi, MCP, skills & plugins' },
    {
      label: 'AI engineering',
      items: 'RAG, vector search, semantic clustering, LLM evals, guardrails',
    },
    { label: 'Languages', items: 'TypeScript, Node.js, Go, Python, SQL, Bash' },
    {
      label: 'Infrastructure',
      items: 'Kubernetes, Docker, AWS, Terraform, Helm, Vault',
    },
    { label: 'CI/CD & GitOps', items: 'GitHub Actions, Jenkins, Argo CD, Renovate' },
    { label: 'Observability', items: 'OpenTelemetry, Prometheus, Grafana, Loki, Langfuse' },
  ],

  headings: { work: 'In production', projects: 'Out of curiosity' },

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
      awesomeList: 'awesome-claude-code',
    },
    {
      title: 'murmur',
      description:
        'Reads selected text, web articles, PDFs and your coding agent’s replies aloud, lighting up each phrase as it goes. Skim or save long reads and sync them to your own S3 bucket. The voice runs on your CPU.',
      image: '/images/murmur.png',
      imageLight: '/images/murmur-light.png',
      tech: ['Python', 'Qt', 'Kokoro TTS', 'S3', 'Linux', 'macOS', 'Windows'],
      github: 'https://github.com/backstabslash/murmur',
      liveStars: true,
    },
    {
      title: 'eb-spending-tracker',
      description:
        'Personal finance tracker pulling multi-bank transactions via a PSD2 bank API. Self-hosted on my k3s cluster with Terraform, Vault, Grafana monitoring, and daily S3 backups.',
      image: '/images/spending-tracker.png',
      imageLight: '/images/spending-tracker-light.png',
      tech: ['TypeScript', 'k3s', 'Terraform', 'Vault', 'Helm', 'GitHub Actions'],
      github: 'https://github.com/backstabslash/eb-spending-tracker',
    },
  ],

  work: [
    {
      title: 'Automating pull request approvals in production',
      description:
        'Built the pipeline that decides when an AI-reviewed PR can skip human review. Deterministic checks map the change’s risk, blast radius and past incidents, then an LLM investigates the diff and approves or escalates. Hundreds of PRs a month pass, merging about 60% faster on average.',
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
        'Built Voice of Customer’s pipeline to extract 200,000+ feedback items and group them into 2,000+ clusters. PMs and engineers use them to prioritize fixes that protect recurring revenue.',
      tag: 'Applied AI',
    },
    {
      title: 'Bringing AI-assisted development to over 300 engineers',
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
    heading: 'Let’s work together',
    description:
      'Open to AI Platform, Developer Productivity, and DevOps roles. Based in Tallinn, open to relocating within the EU.',
  },

  notFound: {
    heading: 'There is no page here',
    text: 'The penguin says there never was. It would say that.',
    button: 'Back to the homepage',
    image: '/images/not-found.png',
    imageLight: '/images/not-found-light.png',
    imageAlt: 'An invisible penguin: only its eyes, its feet and the stone on its head show',
  },

  penguin: {
    button: {
      closed: 'Don’t touch the penguin',
      open: 'Leave it like this',
      touched: 'What have you done',
    },
    opened: 'These are the only things it is sure of.',
    reset: 'The same penguin, as far as you can tell.',
    changes: {
      replicas: 'Both of them remember being alone.',
      stones: 'It stands as if there had always been three.',
      eyes: 'The new eye was already open.',
      visible: 'It comes back when it thinks you’ve gone.',
      gravity: 'It is still careful not to drop anything.',
      upright: 'From where it stands, you are upside down.',
    },
    undone: {
      replicas: 'The one that stayed doesn’t remember a second.',
      stones: 'There was only ever one. Ask it.',
      eyes: 'It has stopped seeing whatever that was.',
      visible: 'It doesn’t know it was gone.',
      gravity: 'The weight is back. It never felt it leave.',
      upright: 'You are the right way up again.',
    },
    status: {
      untouched: 'It stops existing when you look away. It thinks the same about you.',
      changed: [
        'You changed one thing. It remembers always being this way.',
        'You changed two things. Ask it, and it will say nothing happened.',
        'Half of it is your doing now. It can’t tell which half.',
        'It asked what it used to be like. You are the only one who knows.',
        'One piece is still original. It is starting to feel like the mistake.',
        'Nothing is left of the first one. It still remembers you arriving.',
      ],
      restored: 'Everything is where it was. It keeps checking.',
    },
  },

  theme: {
    dark: {
      bg: '#0e1011',
      bgSecondary: '#141617',
      card: '#1a1c1d',
      cardHover: '#222525',
      border: '#3a3d3e',
      borderHover: '#5f6263',
      text: '#d8dddd',
      textSecondary: '#a8acac',
      textTertiary: '#979b9c',
      accent: '#7fc552',
      accentFill: '#7fc552',
      onAccentFill: '#0e1011',
      moss: '#7fc552',
    },
    light: {
      bg: '#e8eaea',
      bgSecondary: '#e2e4e4',
      card: '#f2f3f3',
      cardHover: '#f7f8f8',
      border: '#babcbc',
      borderHover: '#949697',
      text: '#15191b',
      textSecondary: '#484b4d',
      textTertiary: '#595c5d',
      accent: '#336b14',
      accentFill: '#5fb531',
      onAccentFill: '#15191b',
      moss: '#4b9422',
    },
  },
});
