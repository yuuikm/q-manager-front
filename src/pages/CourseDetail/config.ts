import type { CourseFormat, CourseMaterial } from 'api/courses';

export const COURSE_FORMAT_DETAILS: Record<CourseFormat, string> = {
  online: 'Живые вебинары и разбор вопросов с преподавателем',
  offline: 'Занятия в учебном классе в Алматы',
  self_learning: 'Свободный график на платформе обучения',
};

export const MATERIAL_TYPES: Record<CourseMaterial['type'], { label: string; icon: string }> = {
  video: { label: 'Видеоурок', icon: 'smart_display' },
  pdf: { label: 'PDF-материал', icon: 'picture_as_pdf' },
  doc: { label: 'Документ', icon: 'article' },
  link: { label: 'Внешний ресурс', icon: 'link' },
  text: { label: 'Лекция', icon: 'menu_book' },
};

export const COURSE_LEAD = {
  tag: 'Корпоративное обучение и аудит',
  tagIcon: 'groups',
  title: 'Обучите группу сотрудников или закажите предсертификационный аудит',
  description:
    'Разработаем программу обучения под специфику вашей отрасли, регламенты холдинга и структуру закупочных процедур в Казахстане.',
  features: [
    { icon: 'apartment', title: 'Выездные занятия', text: 'Обучение на площадке заказчика' },
    { icon: 'receipt_long', title: 'Договор и закрывающие документы', text: 'Работаем с юридическими лицами' },
  ],
  formTitle: 'Получить расчёт стоимости и программу',
  formSubtitle: 'Специалист учебного центра свяжется с вами',
  source: 'course_detail_page',
};
