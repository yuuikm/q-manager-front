import type { Course, CourseFormat } from 'api/courses';

export const COURSE_FORMATS: Record<CourseFormat, { label: string; short: string; icon: string }> = {
  online: { label: 'Онлайн в Zoom', short: 'Онлайн', icon: 'videocam' },
  offline: { label: 'Очно в Алматы', short: 'Очно', icon: 'location_on' },
  self_learning: { label: 'Дистанционно 24/7', short: 'Дистанционно', icon: 'devices' },
};

export const getCourseFormats = (course: Pick<Course, 'type'>): CourseFormat[] => {
  const raw = course.type;
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return list.filter((format): format is CourseFormat => format in COURSE_FORMATS);
};
