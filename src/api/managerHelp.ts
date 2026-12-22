import { API_BASE_URL } from 'constants/endpoints';

export interface ManagerHelpCategory {
  id: number;
  name: string;
  slug: string;
}

export interface ManagerHelpItem {
  id: number;
  title: string;
  slug: string;
  category_id: number;
  description?: string | null;
  excerpt?: string;
  reading_minutes?: number;
  file_path: string | null;
  file_name: string | null;
  youtube_url: string | null;
  is_active: boolean;
  category?: ManagerHelpCategory;
  created_at: string;
  updated_at: string;
}

export interface ManagerHelpPage {
  data: ManagerHelpItem[];
  current_page: number;
  last_page: number;
  total: number;
}

export interface ManagerHelpQuery {
  page?: number;
  per_page?: number;
  exclude?: number;
  category_id?: number;
  search?: string;
}

export const managerHelpAPI = {
  async getHelps(query: ManagerHelpQuery = {}): Promise<ManagerHelpPage> {
    const url = new URL(`${API_BASE_URL}/manager-help`);
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== null) url.searchParams.set(key, String(value));
    });
    const response = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Не удалось загрузить материалы');
    return response.json();
  },

  async getHelp(id: number | string): Promise<ManagerHelpItem> {
    const response = await fetch(`${API_BASE_URL}/manager-help/${id}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Материал не найден');
    return response.json();
  },

  async getCategories(): Promise<ManagerHelpCategory[]> {
    const response = await fetch(`${API_BASE_URL}/manager-help-categories`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Не удалось загрузить разделы');
    return response.json();
  },
};
