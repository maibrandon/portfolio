export type Role = {
  company: string
  logo: string
  title: string
  dates: string
  body: string
  editions?: readonly { season: string; feature: string; url: string }[]
}

export const experience: readonly (readonly Role[])[] = [
  [
    {
      company: 'Shopify',
      logo: 'shopify',
      title: 'Software Engineer Intern',
      dates: 'Jan 2026 – Aug 2026',
      body: 'What happens if checkout crashes halfway through a payment? I built a way to recover it without charging shoppers twice. I also led the Tap to Pay settings redesign for Shopify POS.',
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
    {
      company: 'theScore',
      logo: 'thescore',
      title: 'Software Developer Intern',
      dates: 'Sep 2025 – Dec 2025',
      body: 'Nobody wants to hit refresh mid-game. I made ESPN livestreams update automatically and built live player stats and game logs for fans following every play.',
    },
  ],
  [
    {
      company: 'theScore',
      logo: 'thescore',
      title: 'QA Analyst Intern',
      dates: 'Jan 2025 – Aug 2025',
      body: 'My first eight months at theScore were in QA. I led testing for three features across ESPN BET and theScore Bet, then built a tool that cut testing time by 32%.',
    },
    {
      company: 'Nike',
      logo: 'nike',
      title: 'Athlete · Part-time',
      dates: 'Apr 2024 – Sep 2024',
      body: 'Before I worked on checkout software, I was on the other side of the counter. I spent six months helping people find the right pair of shoes at Nike and finished #1 in sales in Canada.',
    },
  ],
]

export const singleRoles = experience.flat().map((role) => [role])
