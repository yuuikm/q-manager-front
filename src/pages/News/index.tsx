import { type FC, useState, useEffect, useCallback } from 'react';
import { newsAPI, type NewsItem, type NewsCategory } from 'api/news';
import NewsCard from 'components/cards/NewsCard';
import PageHeader from 'components/ui/PageHeader';
import Pagination from 'components/ui/Pagination';
import { CardSkeletonGrid, EmptyState, ErrorState } from 'components/ui/StateBlocks';

const News: FC = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [categories, setCategories] = useState<NewsCategory[]>([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    newsAPI.getNewsCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  const fetchNews = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await newsAPI.getNews({
        page: currentPage,
        ...(category ? { category } : {}),
      });
      setNews(response.data ?? []);
      setTotalPages(response.last_page || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки новостей');
    } finally {
      setLoading(false);
    }
  }, [currentPage, category]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const handleCategory = (value: string) => {
    setCategory(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [lead, ...rest] = news;
  const showLead = currentPage === 1 && !category && lead;

  return (
    <div className="bg-[#F8FAFC]">
      <PageHeader
        tag="События и стандартизация"
        title="Новости и изменения стандартов"
        subtitle="Обновления международных стандартов ISO, события учебного центра и практические материалы для специалистов по качеству."
        breadcrumbs={[{ label: 'Новости' }]}
      >
        {categories.length > 0 && (
          <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto">
            {[{ id: 0, name: 'Все новости', value: '' }, ...categories.map((c) => ({ id: c.id, name: c.name, value: c.name }))].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleCategory(item.value)}
                className={`shrink-0 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${
                  category === item.value
                    ? 'border-brand-700 bg-brand-700 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:text-brand-700'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>
        )}
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <CardSkeletonGrid count={6} itemClassName="h-80" />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchNews} />
        ) : news.length === 0 ? (
          <EmptyState icon="newspaper" title="Новостей пока нет" description="Загляните позже — мы регулярно публикуем обновления." />
        ) : (
          <div className="space-y-6">
            {showLead && <NewsCard item={lead} featured />}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {(showLead ? rest : news).map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
      </div>
    </div>
  );
};

export default News;
