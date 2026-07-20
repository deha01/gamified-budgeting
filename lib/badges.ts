export interface BadgeDef { key: string; name: string; description: string; gradient: [string, string] }

export const BADGES: BadgeDef[] = [
  { key: 'first_week',  name: 'First week',   description: '7-day check-in streak',     gradient: ['#34D399', '#0E9E6E'] },
  { key: 'under_budget',name: 'Under budget', description: 'Finished a month under budget', gradient: ['#FBBF24', '#F5870A'] },
  { key: 'no_spend',    name: 'No-spend day', description: 'A whole day at $0 spend',    gradient: ['#A78BFA', '#7C5CE0'] },
  { key: 'level_5',     name: 'Level 5',      description: 'Reached level 5',            gradient: ['#60A5FA', '#2563EB'] },
  { key: 'level_10',    name: 'Level 10',     description: 'Reached level 10',           gradient: ['#F472B6', '#DB2777'] },
]

export const BADGE_ORDER = BADGES.map(b => b.key)
