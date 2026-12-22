export const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:8000'
    : 'https://back.q-manager.kz');

export const API_BASE_URL = `${BASE_URL}/api`;

export const AUTH_ENDPOINTS = {
  LOGIN: `${API_BASE_URL}/auth/login`,
  REGISTER: `${API_BASE_URL}/auth/register`,
  LOGOUT: `${API_BASE_URL}/auth/logout`,
  USER: `${API_BASE_URL}/auth/user`,
  REFRESH: `${API_BASE_URL}/auth/refresh`,
  PROFILE: `${API_BASE_URL}/auth/profile`,
} as const;

export const USER_ENDPOINTS = {
  PROFILE: `${API_BASE_URL}/users/profile`,
  UPDATE: `${API_BASE_URL}/users/update`,
} as const;

export const DOCUMENT_ENDPOINTS = {
  GET_DOCUMENTS: `${API_BASE_URL}/documents`,
  GET_CATALOG: `${API_BASE_URL}/documents/catalog`,
  GET_TYPES: `${API_BASE_URL}/documents/types`,
  GET_DOCUMENT: `${API_BASE_URL}/documents`,
  GET_CATEGORIES: `${API_BASE_URL}/categories`,
  GET_SUBCATEGORIES: `${API_BASE_URL}/subcategories`,
  GET_SUBCATEGORY_BY_SLUG: `${API_BASE_URL}/subcategories/slug`,
  DOWNLOAD_DOCUMENT: `${API_BASE_URL}/documents`,
  PREVIEW_DOCUMENT: `${API_BASE_URL}/documents`,
  PURCHASE_DOCUMENT: `${API_BASE_URL}/documents`,
  USER_PURCHASED_DOCUMENTS: `${API_BASE_URL}/user/purchased-documents`,
} as const;

export const NEWS_ENDPOINTS = {
  GET_NEWS: `${API_BASE_URL}/news`,
  GET_NEWS_ITEM: `${API_BASE_URL}/news`,
  GET_NEWS_CATEGORIES: `${API_BASE_URL}/news-categories`,
} as const;

export const COURSE_ENDPOINTS = {
  GET_COURSES: `${API_BASE_URL}/courses`,
  GET_COURSE: `${API_BASE_URL}/courses`,
  GET_COURSE_CATEGORIES: `${API_BASE_URL}/course-categories`,
  GET_COURSE_MATERIALS: `${API_BASE_URL}/courses`,
  USER_ENROLLED_COURSES: `${API_BASE_URL}/user/enrolled-courses`,
  USER_CERTIFICATES: `${API_BASE_URL}/user/certificates`,
  VERIFY_CERTIFICATE: `${API_BASE_URL}/certificates`,
} as const;

export const SLIDER_ENDPOINTS = {
  GET_SLIDERS: `${API_BASE_URL}/sliders`,
} as const;

export const FAQ_ENDPOINTS = {
  GET_FAQS: `${API_BASE_URL}/faqs`,
  GET_FAQ_ITEM: `${API_BASE_URL}/faqs`,
  LEADS: `${API_BASE_URL}/leads`,
} as const;

export const API_ENDPOINTS = {
  PING: `${API_BASE_URL}/ping`,
  USERS: `${API_BASE_URL}/users`,
  ...DOCUMENT_ENDPOINTS,
  ...NEWS_ENDPOINTS,
  ...COURSE_ENDPOINTS,
  ...SLIDER_ENDPOINTS,
  ...FAQ_ENDPOINTS,
} as const;
