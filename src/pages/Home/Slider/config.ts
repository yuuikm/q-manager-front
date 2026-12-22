export interface HeroStatItem {
  id: string;
  value: string;
  label: string;
  icon: string;
}

export const HERO_STATS: HeroStatItem[] = [
  {
    id: 'experience',
    value: '15+ лет',
    label: 'Экспертного опыта в РК',
    icon: 'history_edu',
  },
  {
    id: 'students',
    value: '4 500+',
    label: 'Обученных специалистов',
    icon: 'school',
  },
  {
    id: 'audits',
    value: '98%',
    label: 'Успешных внешних аудитов',
    icon: 'verified',
  },
  {
    id: 'regulations',
    value: '120+',
    label: 'Регламентов и СТО',
    icon: 'assignment',
  },
];
