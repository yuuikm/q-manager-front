import { BASE_URL } from 'constants/endpoints';

export const formatPrice = (price: number | string | null | undefined): string => {
  const value = Number(price);
  if (!value) return 'Бесплатно';
  return `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(value)} ₸`;
};

export const formatFileSize = (bytes: number | null | undefined): string => {
  if (!bytes) return '';
  const units = ['Б', 'КБ', 'МБ', 'ГБ'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, index);
  return `${value >= 10 || index === 0 ? Math.round(value) : value.toFixed(1)} ${units[index]}`;
};

export const formatDate = (value: string | null | undefined, options?: Intl.DateTimeFormatOptions): string => {
  if (!value) return '';
  return new Date(value).toLocaleDateString(
    'ru-RU',
    options ?? { day: 'numeric', month: 'long', year: 'numeric' },
  );
};

export const storageUrl = (path: string | null | undefined): string | undefined =>
  path ? `${BASE_URL}/storage/${path}` : undefined;

const FILE_FORMATS: Record<string, string> = {
  'application/pdf': 'PDF',
  'application/msword': 'DOC',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'application/vnd.ms-excel': 'XLS',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLSX',
  'application/vnd.ms-powerpoint': 'PPT',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PPTX',
};

export const fileFormatLabel = (mime?: string | null, fileName?: string | null): string => {
  if (mime && FILE_FORMATS[mime]) return FILE_FORMATS[mime];
  const extension = fileName?.split('.').pop();
  return extension ? extension.toUpperCase() : 'Файл';
};

export const fileFormatIcon = (format: string): { icon: string; className: string } => {
  if (format === 'PDF') return { icon: 'picture_as_pdf', className: 'bg-red-50 text-red-600' };
  if (format.startsWith('XLS')) return { icon: 'table_chart', className: 'bg-emerald-50 text-emerald-600' };
  if (format.startsWith('PPT')) return { icon: 'slideshow', className: 'bg-orange-50 text-orange-600' };
  if (format.startsWith('DOC')) return { icon: 'article', className: 'bg-brand-50 text-brand-700' };
  return { icon: 'draft', className: 'bg-slate-100 text-slate-600' };
};

export const pluralize = (count: number, forms: [string, string, string]): string => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
};

export const stripHtml = (html: string | null | undefined): string =>
  html ? html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() : '';

export const youtubeEmbedUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
};

const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const textToHtml = (value: string | null | undefined): string => {
  if (!value) return '';
  if (/<(p|div|br|ul|ol|h[1-6]|strong|em|table|a)\b/i.test(value)) return value;
  return value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br />')}</p>`)
    .join('');
};

export const readingMinutes = (value: string | null | undefined): number =>
  Math.max(1, Math.round(stripHtml(value).split(' ').filter(Boolean).length / 180));
