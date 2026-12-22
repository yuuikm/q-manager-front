import { DOCUMENT_ENDPOINTS } from 'constants/endpoints';

export interface DocumentCategory {
  id: number;
  name: string;
  slug?: string;
}

export interface DocumentSubcategory {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  category_id?: number;
  documents_count?: number;
  category?: DocumentCategory | null;
}

export interface PublicDocument {
  id: number;
  title: string;
  description: string | null;
  price: number;
  preview_pages?: number | null;
  file_name: string;
  file_type: string;
  file_size: number;
  has_preview?: boolean;
  buy_number: number;
  document_type?: string | null;
  created_at: string;
  updated_at?: string;
  category: DocumentCategory | null;
  category_id?: number | null;
  subcategory_id?: number | null;
  subcategory?: DocumentSubcategory | null;
}

export interface DocumentsPage {
  data: PublicDocument[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export type DocumentsSort = 'new' | 'popular' | 'price_asc' | 'price_desc' | 'title' | 'type';

export interface DocumentsQuery {
  page?: number;
  per_page?: number;
  category?: string;
  category_id?: number;
  subcategory_id?: number;
  document_type?: string;
  search?: string;
  sort?: DocumentsSort;
}

export interface CatalogDocument {
  id: number;
  title: string;
  price: number;
}

export interface CatalogGroup {
  documents_count: number;
  documents: CatalogDocument[];
}

export interface CatalogSubcategory extends CatalogGroup {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface CatalogCategory {
  id: number;
  name: string;
  documents_count: number;
  subcategories: CatalogSubcategory[];
  other: CatalogGroup | null;
}

export interface DocumentsCatalog {
  documents_total: number;
  categories: CatalogCategory[];
}

export interface DocumentTypeCount {
  document_type: string;
  documents_count: number;
}

export const documentsAPI = {
  async getDocuments(query: DocumentsQuery = {}): Promise<DocumentsPage> {
    const url = new URL(DOCUMENT_ENDPOINTS.GET_DOCUMENTS);
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== null) url.searchParams.set(key, String(value));
    });
    const response = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Не удалось загрузить документы');
    return response.json();
  },

  async getCatalog(): Promise<DocumentsCatalog> {
    const response = await fetch(DOCUMENT_ENDPOINTS.GET_CATALOG, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Не удалось загрузить каталог');
    return response.json();
  },

  async getDocumentTypes(subcategoryId: number): Promise<DocumentTypeCount[]> {
    const url = new URL(DOCUMENT_ENDPOINTS.GET_TYPES);
    url.searchParams.set('subcategory_id', String(subcategoryId));
    const response = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Не удалось загрузить типы документов');
    return response.json();
  },

  async getDocument(id: number | string): Promise<PublicDocument> {
    const response = await fetch(`${DOCUMENT_ENDPOINTS.GET_DOCUMENT}/${id}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Документ не найден');
    return response.json();
  },

  async getCategories(): Promise<DocumentCategory[]> {
    const response = await fetch(DOCUMENT_ENDPOINTS.GET_CATEGORIES, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Не удалось загрузить категории');
    return response.json();
  },

  async getSubcategories(): Promise<DocumentSubcategory[]> {
    const response = await fetch(DOCUMENT_ENDPOINTS.GET_SUBCATEGORIES, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Не удалось загрузить разделы');
    return response.json();
  },

  async getSubcategoryBySlug(slug: string): Promise<DocumentSubcategory> {
    const response = await fetch(`${DOCUMENT_ENDPOINTS.GET_SUBCATEGORY_BY_SLUG}/${slug}`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error('Раздел не найден');
    return response.json();
  },

  async getPreviewBlob(id: number): Promise<Blob> {
    const response = await fetch(`${DOCUMENT_ENDPOINTS.PREVIEW_DOCUMENT}/${id}/preview`);
    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || contentType.includes('application/json')) {
      throw new Error('Образец для этого документа пока недоступен');
    }
    return response.blob();
  },

  async download(document: PublicDocument): Promise<void> {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${DOCUMENT_ENDPOINTS.DOWNLOAD_DOCUMENT}/${document.id}/download`, {
      headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.message || 'Не удалось скачать документ');
    }
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = document.file_name;
    window.document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
