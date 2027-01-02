export type Story = {
  title?: string
  subtitle?: string
  emojiHeading?: boolean
  stickers?: ('badminton' | 'matcha' | 'coffee')[][]
  paragraphs: (string | (string | { text: string; href: string })[])[]
  bullets?: string[]
  logo?: string
  repository?: string
  website?: string
  interview?: string
  demo?: 'gyms' | 'anki' | 'specter' | 'pub' | 'sleep'
}

const github = 'https://github.com/maibrandon'
const linkedin = 'https://www.linkedin.com/in/brandon-mai'
export const profiles = { github, linkedin, x: 'https://x.com/brandonmai_' }
const repo = (name: string) => github + '/' + name

export const about: Story[][] = [
  [
    {
      title: 'Hey, I’m Brandon! 👋',
      paragraphs: [
        'I’m currently in my last year of computer science at Toronto Metropolitan University!',
        'I recently spent eight months at Shopify on the Retail Payments Features 🛍️ team, where I owned and led the Tap to Pay settings redesign for Shopify POS and built agentic workflows and AI-powered solutions. Previously, I interned at theScore on the Sportsbook Features team working on livestreaming ESPN :)',
        'I’m ambitious, goal-driven, and I do my best work in fast-paced teams where I can take ownership, ship often (like, really often), and see the impact of what I build.',
        'Most of my work has been on the client side, and I really enjoy seeing what I build come to life and how it shapes the experience for real users. I’m looking to broaden my experience across the stack, especially in backend development, distributed systems, and infrastructure.',
        [
          'Lately, I’ve been exploring agentic workflows with ',
          { text: 'Pi', href: 'https://pi.dev' },
          ', learning new ways to make agents part of my own development setup.',
        ],
        'Outside of software engineering, I spent four years playing varsity badminton at TMU! 🏸',
      ],
    },
  ],
]

export const projects: Story[][] = [
  [
    {
      title: 'MAC or RAC?',
      demo: 'gyms',
      subtitle: 'React · TypeScript · Tailwind CSS · Cloudflare Workers',
      paragraphs: [
        'I built MAC or RAC to check all six TMU gym spaces before leaving home. Should I head to the MAC, try the RAC, or wait an hour?',
      ],
      bullets: [
        'Collected occupancy readings over time so students can compare the current crowd with typical traffic.',
        'Built a mobile view with caching and scheduled updates to handle 100+ concurrent users.',
      ],
      website: 'https://macorrac.com/',
      repository: repo('MAC-or-RAC'),
    },
  ],
  [
    {
      title: 'Anki Agent',
      demo: 'anki',
      subtitle: 'Python · pytest',
      paragraphs: [
        'I built a local MCP server so Codex and Claude Code can turn my class notes into flashcards in Anki. Here’s a two-card deck you can edit and review.',
      ],
      bullets: [
        'I can add diagrams to existing cards without losing their review history.',
      ],
      repository: repo('anki-agent'),
    },
  ],
  [
    {
      title: 'Specter',
      demo: 'specter',
      subtitle: 'Python · FastAPI · OpenClaw',
      paragraphs: [
        'At a hackathon, we built a messaging agent that helps paralegals turn a client’s message into a case workspace. Send the prepared replies to see how Specter asks follow-up questions and finds relevant statutes.',
      ],
      bullets: [
        'Searches 384 tagged statutes across six U.S. states.',
        'Organizes potential defenses, evidence to gather, and supporting sources in a case workspace.',
      ],
      repository: repo('specter'),
    },
  ],
  [
    {
      title: 'Brandon’s Pub',
      demo: 'pub',
      subtitle: 'React · Three.js · GSAP',
      paragraphs: [
        'In the website you’re on now, I built a world that you can explore! Can you find all the easter eggs? Here’s a few to start:',
      ],
      bullets: [
        'Simplified mode: located at the bottom left, here’s a no-frills way to learn more about me!',
        'Outside: drag neighbours and strollers around the street, promenade, or park and drop them somewhere new. Tap someone and they’ll wave back!',
        'In the pub: pick a guest to open their playbook, spin them around beside it, and throw a round of darts at the board!',
      ],
      repository: repo('portfolio'),
    },
  ],
  [
    {
      title: 'Mai Sleep',
      website: 'https://maibrandon.github.io/mai-sleep/',
      demo: 'sleep',
      subtitle: 'React · Vite',
      paragraphs: [
        'I built a calculator that works backwards from my alarm or forwards from bedtime, using 90-minute cycles.',
      ],
      repository: repo('mai-sleep'),
    },
  ],
]

export const interests: Story[][] = [
  [
    {
      title: '🏸 🍵 ☕ 🏋️',
      emojiHeading: true,
      stickers: [['badminton'], ['matcha', 'coffee']],
      paragraphs: [
        'Outside of computer science, I competed on TMU’s varsity badminton team for over four years! From provincial (OUA Championships) to national (YONEX University Championships) competitions, I had the opportunity to compete against over 20 universities across Canada. Between badminton and my leadership experience @ TMUCSA, I really got to make the most of my university experience :)',
        'I’m also really into making matcha (my favourite is Ippodo’s Sayaka), and have recently started nerding out over the art of brewing a good cup of pour-over coffee!',
        'Hopefully, by the time you’re reading this, I’ve managed to build a more consistent gym routine! Staying active and healthy is something I value deeply — after all, what is life without good health?',
        'Let’s chat about all things career, badminton, caffeine, and lifting!',
      ],
    },
  ],
]

export const leadership: Story[][] = [
  [
    {
      title: 'TMUCSA',
      subtitle: 'Toronto Metropolitan University Chinese Student Association',
      logo: '/tmucsa.png',
      paragraphs: [
        'TMUCSA is the university’s largest cultural club with over 300 members — we’re a dynamic community that brings together Chinese students from various backgrounds to foster cultural exchange, academic growth, and social connections. We provide a welcoming space for students to explore their cultural identity, engage in meaningful activities, and build lifelong friendships.',
        'I had the privilege of serving as TMUCSA’s President during the 2024–2025 school year, leading over 50 executives across six different departments. My vision was to build a close-knit team where genuine friendships and lifelong memories could be made, and I’m incredibly grateful to have been able to do just that!',
        'I passed the torch the following year to focus more on my career, before returning in my final year to advise the club and serve as the Vice President of Corporate Relations.',
        'TMUCSA has played a huge role in making my university experience as memorable as it has been, and has undoubtedly shaped who I am today :)',
      ],
    },
  ],
]
