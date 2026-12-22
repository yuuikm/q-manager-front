export interface CallbackFeature {
  id: string;
  text: string;
}

export const CALLBACK_HEADER = {
  discountBadge: 'Корпоративным группам от 3 человек скидка 15%',
  title: 'Готовы повысить стандарты вашего предприятия?',
  subtitle:
    'Оставьте заявку на бесплатную консультацию ведущего аудитора. Мы поможем подобрать программу обучения персонала или разработать пакет документов под ключ.',
};

export const CALLBACK_FEATURES: CallbackFeature[] = [
  { id: 'gap', text: 'Бесплатный GAP-анализ' },
  { id: 'contract', text: 'Официальный договор' },
  { id: 'trips', text: 'Выезд по всему Казахстану' },
];
