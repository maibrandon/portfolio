export type Story = {
  title: string
  subtitle?: string
  paragraphs: string[]
  bullets?: string[]
  terms?: readonly (readonly [string, string])[]
  links?: [label: string, url: string][]
}

const github = 'https://github.com/maibrandon'
const tmu =
  'https://www.torontomu.ca/news-events/news/2025/09/part-2--tmu-students-score-cool-summer-jobs/'
const linkedin = 'https://www.linkedin.com/in/brandon-mai'
const repo = (name: string): [string, string] => [
  'View on GitHub',
  github + '/' + name,
]

export const about: Story[][] = [
  [
    {
      title: 'Hey, I’m Brandon! 👋',
      paragraphs: [
        'I’m in my last year of computer science at Toronto Metropolitan University!',
        'I recently spent eight months on Shopify’s Retail Payments Features team, where I led the Tap to Pay settings redesign for Shopify POS. Before that, I spent a year at theScore, first in QA and then working on ESPN livestreams.',
        'Outside of code, I spent four years playing varsity badminton at TMU and served as president of our Chinese Student Association.',
      ],
      links: [
        ['GitHub', github],
        ['LinkedIn', linkedin],
      ],
    },
  ],
  [
    {
      title: 'How I like to work',
      paragraphs: [
        'I do my best work on fast-paced teams where I can own a feature, ship often (like, really often), and see how people use what I’ve built.',
        'Most of my work has been on the client side. I love seeing a change come to life on screen. Now I want to get deeper into the backend, especially distributed systems and infrastructure.',
        'Lately, I’ve been experimenting with Pi to see where coding agents fit into my own workflow. I’ve also been building tools that let them help me study!',
      ],
      links: [
        ['Pi', 'https://pi.dev/'],
        ['Anki Agent', github + '/anki-agent'],
      ],
    },
  ],
]

export const projects: Story[][] = [
  [
    {
      title: 'MAC or RAC?',
      subtitle: 'Toronto Metropolitan University',
      paragraphs: [
        'I kept running into the same problem before heading to the gym at TMU. Is the RAC packed? Should I go to the MAC instead? Or should I just wait an hour?',
        'I built MAC or RAC so I could check all six campus gym spaces in one place before leaving home.',
      ],
      bullets: [
        'Collected occupancy readings over time so students can compare the current crowd with typical traffic.',
        'Built a mobile view with caching and scheduled updates to handle 100+ concurrent users.',
      ],
      links: [['Check the gyms', 'https://macorrac.com/'], repo('MAC-or-RAC')],
    },
  ],
  [
    {
      title: 'Anki Agent',
      subtitle: 'Python · Model Context Protocol',
      paragraphs: [
        'I wanted to go from a set of class notes to a deck I could actually study without copying every question and answer into Anki.',
        'I built a local MCP server that lets Codex and Claude Code work with Anki while it’s running on my computer.',
      ],
      bullets: [
        'Create, edit, and organize flashcards directly from study notes.',
        'Add diagrams to existing cards without losing their review history.',
      ],
      links: [repo('anki-agent')],
    },
  ],
  [
    {
      title: 'Specter',
      subtitle: 'EvenUp × OpenClaw Hackathon · May 2026',
      paragraphs: [
        'What if you could text a case description to Harvey Specter?',
        'For the hackathon, we built a WhatsApp agent for paralegals working on personal injury cases. Send it a fact pattern and it pulls up relevant statutes and court decisions for review.',
      ],
      bullets: [
        'Searches 384 tagged statutes across six U.S. states.',
        'Organizes potential defenses, evidence to gather, and supporting sources in a case workspace.',
      ],
      links: [repo('specter')],
    },
  ],
  [
    {
      title: 'Brandon’s Pub',
      subtitle: 'React · Three.js · GSAP',
      paragraphs: [
        'You’re in it right now! I wanted to build a portfolio you could explore like a little Toronto neighbourhood. Try tapping the guy playing darts, or head outside and see who’s sitting on the stairs.',
      ],
      links: [repo('portfolio')],
    },
    {
      title: 'mai-sleep',
      subtitle: 'React · Vite',
      paragraphs: [
        'If I go to bed right now, what time should I set my alarm for? I built a little calculator that works in both directions, using 90-minute cycles and a buffer for falling asleep.',
      ],
      links: [repo('mai-sleep')],
    },
  ],
]

export const interests: Story[][] = [
  [
    {
      title: 'Varsity badminton',
      subtitle: 'Toronto Metropolitan University · Four seasons',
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
        'I didn’t get into co-op after first year, so I had to find my own way into the industry. I landed an eight-month QA internship at theScore, got to know other teams, and moved into software development that fall.',
        'TMU interviewed me about balancing my internship with classes, badminton, and student leadership.',
      ],
      links: [['Read my TMU interview', tmu]],
    },
  ],
]

export const leadership: Story[][] = [
  [
    {
      title: 'TMUCSA',
      subtitle: 'Toronto Metropolitan University Chinese Student Association',
      paragraphs: [
        'I joined CSA as a Marketing Associate at TMU. Five months later, I became President!',
        'We bring students together to celebrate Chinese culture and meet people outside their programs. That can mean anything from a cultural celebration to a night out with friends.',
        'After my term as President, I came back to work with our community partners as VP of Corporate Relations.',
      ],
    },
  ],
  [
    {
      title: 'Leading CSA',
      terms: [
        ['Vice President, Corporate Relations', 'Sep 2026 – Present'],
        ['President', 'Feb 2024 – May 2025'],
        ['Marketing Associate', 'Sep 2023 – Feb 2024'],
      ] as const,
      paragraphs: [
        'As President, I led a club of 300+ members. Here’s what our team worked on together.',
      ],
      bullets: [
        'Recruited six executives and led 50+ students across six departments to plan and run events.',
        'Ran events and marketing campaigns that generated 500K+ impressions and $100K+ in revenue for local businesses.',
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
      links: [
        ['LinkedIn', linkedin],
        ['GitHub', github],
        ['X', 'https://x.com/brandonmai_'],
      ],
    },
  ],
]
