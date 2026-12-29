export type Role = {
  company: string
  logo: string
  title: string
  dates: string
  body: string
  bullets: readonly string[]
  editions?: readonly { season: string; feature: string; url: string }[]
}

export const experience: readonly (readonly Role[])[] = [
  [
    {
      company: 'Shopify',
      logo: 'shopify',
      title: 'Software Engineer Intern',
      dates: 'Jan 2026 – Aug 2026',
      body: 'I worked on the Retail Payments Features team during my 8 month internship at Shopify!',
      bullets: [
        'Independently shipped a feature to seamlessly switch stores, cutting store switch time from 60s → 3s across 19 retail teams',
        'Engineered foundational services for a new EMV payments gateway, powering all future card transactions in retail',
        'Built out crash recovery and persistence for interrupted card payments, preventing duplicate charges and tracking recovery checkpoints',
        'Developed agentic AI workflows for implementation, testing, and code review, accelerating feature delivery',
      ],
      editions: [
        {
          season: 'spring',
          feature: 'Verifone Victa Mobile',
          url: 'https://www.shopify.com/editions/spring2026',
        },
        {
          season: 'winter',
          feature: 'Tap to Pay',
          url: 'https://www.shopify.com/editions/winter2026',
        },
      ],
    },
  ],
  [
    {
      company: 'theScore',
      logo: 'thescore',
      title: 'Software Developer Intern',
      dates: 'Sep 2025 – Dec 2025',
      body: 'Contributed to the livestreaming team at theScore on ESPN BET and theScore Bet!',
      bullets: [
        'Built a real-time player stats and game-log feature, increasing betting handle per user by 3x (~$200 → ~$600)',
        'Implemented event-driven livestream refetching, eliminating manual reloads for 500K+ users on all platforms',
        'Reduced perceived livestream latency by 27%+ through Apollo Client prefetching and cache optimization',
      ],
    },
  ],
  [
    {
      company: 'theScore',
      logo: 'thescore',
      title: 'QA Analyst Intern',
      dates: 'Jan 2025 – Aug 2025',
      body: 'Started out as QA at theScore, testing everything!',
      bullets: [
        'Ensured quality releases to millions of users by leading testing for 3 features across ESPN BET and theScore Bet',
        'Built an internal tool to automate manual QA workflows, reducing unit and integration testing time by 32%',
      ],
    },
  ],
  [
    {
      company: 'Nike',
      logo: 'nike',
      title: 'Athlete · Part-time',
      dates: 'Apr 2024 – Sep 2024',
      body: 'I worked part-time at Nike in Toronto for six months!',
      bullets: ['Ranked #1 in sales in Canada'],
    },
  ],
]
