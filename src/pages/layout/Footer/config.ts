import { ROUTES } from 'constants/routes';

export interface FooterLinkItem {
  label: string;
  path: string;
}

export interface FooterSection {
  title: string;
  links: FooterLinkItem[];
}

export const FOOTER_COMPANY = {
  name: 'Q-Manager',
  description:
    'ТОО «ИнтерСерт Консалтинг ЦентрАзия» — официальный аккредитованный центр сертификации и обучения систем менеджмента.',
  contacts: {
    address: 'г. Алматы, ул. Байзакова 299',
    phone: '+7 (727) 274-93-92',
    phoneRaw: '+77272749392',
    email: 'info@standard.kz',
  },
};

export const FOOTER_FORMATS_SERVICES: FooterLinkItem[] = [
  { label: 'Онлайн-курсы (Zoom / Teams)', path: ROUTES.COURSES_ONLINE },
  { label: 'Очные классы в Алматы', path: ROUTES.COURSES_OFFLINE },
  { label: 'Дистанционно (LMS 24/7)', path: ROUTES.COURSES_SELF },
  { label: 'База шаблонов регламентов СТО', path: ROUTES.DOCUMENTS },
  { label: 'В помощь менеджеру (Чек-листы)', path: ROUTES.MANAGER_HELP },
];

export const FOOTER_LEGAL_LINKS: FooterLinkItem[] = [
  { label: 'Политика конфиденциальности', path: ROUTES.PRIVACY_POLICY },
  { label: 'Публичная оферта', path: ROUTES.PUBLIC_OFFER },
  { label: 'Обработка персональных данных', path: ROUTES.PERSONAL_DATA },
];
