export type Story = {
  title: string
  subtitle?: string
  paragraphs: (string | (string | { text: string; href: string })[])[]
  bullets?: string[]
  logo?: string
  repository?: string
  website?: string
  interview?: string
}

const github = 'https://github.com/maibrandon'
const tmu =
  'https://www.torontomu.ca/news-events/news/2025/09/part-2--tmu-students-score-cool-summer-jobs/'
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
      subtitle: 'React · TypeScript · Tailwind CSS · Cloudflare Workers',
      paragraphs: [
        'I kept running into the same problem before heading to the gym at TMU. Is the RAC packed? Should I go to the MAC instead? Or should I just wait an hour?',
        'I built MAC or RAC so I could check all six campus gym spaces in one place before leaving home.',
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
      subtitle: 'Python · pytest',
      paragraphs: [
        'I wanted to go from a set of class notes to a deck I could actually study without copying every question and answer into Anki.',
        'I built a local MCP server that lets Codex and Claude Code work with Anki while it’s running on my computer.',
      ],
      bullets: [
        'Create, edit, and organize flashcards directly from study notes.',
        'Add diagrams to existing cards without losing their review history.',
      ],
      repository: repo('anki-agent'),
    },
  ],
  [
    {
      title: 'Specter',
      subtitle: 'Python · FastAPI · OpenClaw',
      paragraphs: [
        'What if you could text a case description to Harvey Specter?',
        'For the hackathon, we built a WhatsApp agent for paralegals working on personal injury cases. Send it a fact pattern and it pulls up relevant statutes and court decisions for review.',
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
      subtitle: 'React · Three.js · GSAP',
      paragraphs: [
        'You’re in it right now! I wanted to build a portfolio you could explore like a little Toronto neighbourhood. Try tapping the guy playing darts, or head outside and see who’s sitting on the stairs.',
      ],
      repository: repo('portfolio'),
    },
  ],
  [
    {
      title: 'mai-sleep',
      subtitle: 'React · Vite',
      paragraphs: [
        'If I go to bed right now, what time should I set my alarm for? I built a little calculator that works in both directions, using 90-minute cycles and a buffer for falling asleep.',
      ],
      repository: repo('mai-sleep'),
    },
  ],
]

export const interests: Story[][] = [
  [
    {
      title: 'Varsity badminton',
      paragraphs: [
        'I spent four years on TMU’s varsity badminton team and competed nationally against players from 20+ universities across Canada!',
        'A lot of the work happened between tournaments. My teammates and I planned training sessions together ahead of the Ontario University Athletics championships. I’d take feedback from my coaches into practice and work on how I approached each rally.',
        'As one of the more experienced players, I got to help set the tone at practice and support my teammates off the court, too.',
      ],
    },
  ],
  [
    {
      title: 'From the court to theScore',
      paragraphs: [
        'Playing varsity badminton is a big part of why I wanted to work in sports. Getting to work on ESPN livestreams at theScore felt like a pretty great way to bring sports and computer science together!',
      ],
    },
  ],
  [
    {
      title: 'Finding my own way',
      paragraphs: [
        'I didn’t get into co-op after first year, so I had to find my own way into the industry. I landed an eight-month QA internship at theScore, got to know other teams, and moved into software development that fall.',
      ],
      interview: tmu,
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
        'TMUCSA is the university’s largest culture club with over 300 members — we’re a dynamic community that brings together Chinese students from various backgrounds to foster cultural exchange, academic growth, and social connections. We provide a welcoming space for students to explore their cultural identity, engage in meaningful activities, and build lifelong friendships.',
        'I was privileged to serve TMUCSA as the President during the 2024-2025 school year, leading over 50 executives across six different departments. My vision was to create a strong bonded team full of friends and lifelong memories, and I’m both thankful and grateful to have done that!',
        'I handed off the torch the year after to focus more on my career, before returning in my last year to advise the club and act as the Vice President of Corporate Relations.',
         'TMUCSA deeply contributed to the amazing university experience that I’ve had throughout my degree, and it has shaped who I am now :)',
      ],
    },
  ],
]

export const connect: Story[][] = [
  [
    {
      title: 'Let’s connect!',
      paragraphs: [
        'Want to chat about a project, an opportunity, or where to play badminton in Toronto? I’d love to hear from you!',
      ],
    },
  ],
]
