import { type FC, useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { newsAPI, type NewsItem } from 'api/news';
import { ROUTES, routeHelpers } from 'constants/routes';
import { PageLoader, EmptyState } from 'components/ui/StateBlocks';
import Breadcrumbs from 'components/ui/Breadcrumbs';
import { formatDate, storageUrl, youtubeEmbedUrl } from 'utils/format';

const NewsDetail: FC = () => {
  const { id } = useParams<{ id: string }>();
  const [news, setNews] = useState<NewsItem | null>(null);
  const [latest, setLatest] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    newsAPI
      .getNewsItem(Number(id))
      .then(setNews)
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки новости'))
      .finally(() => setLoading(false));
    newsAPI
      .getNews({ per_page: 4, exclude: Number(id) })
      .then((response) => setLatest((response.data ?? []).filter((item) => item.id !== Number(id)).slice(0, 4)))
      .catch(() => setLatest([]));
    window.scrollTo({ top: 0 });
  }, [id]);

  if (loading) return <PageLoader />;

  if (error || !news) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon="newspaper"
          title="Новость не найдена"
          description={error ?? 'Возможно, она была удалена или ещё не опубликована.'}
          action={
            <Link to={ROUTES.NEWS} className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800">
              Все новости
            </Link>
          }
        />
      </div>
    );
  }

  const video = youtubeEmbedUrl(news.video_link);
  const image = storageUrl(news.image_path);
  const authorName =
    news.author && (news.author.first_name || news.author.last_name)
      ? `${news.author.first_name ?? ''} ${news.author.last_name ?? ''}`.trim()
      : news.author?.username;

  return (
    <div className="bg-[#F8FAFC]">
      <Breadcrumbs items={[{ label: 'Новости', to: ROUTES.NEWS }, { label: news.title }]} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-8">
            <header className="border-b border-slate-100 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
                {news.category?.name && (
                  <span className="rounded-full border border-brand-100 bg-brand-50 px-2.5 py-1 font-semibold text-brand-700">
                    {news.category.name}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                  {formatDate(news.published_at || news.created_at)}
                </span>
              </div>
              <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                {news.title}
              </h1>
              {news.description && (
                <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">{news.description}</p>
              )}
            </header>

            {video ? (
              <div className="relative aspect-video bg-slate-900">
                <iframe
                  src={video}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={news.title}
                />
              </div>
            ) : (
              image && <img src={image} alt={news.title} className="max-h-[480px] w-full object-cover" />
            )}

            <div className="rich-content p-6 sm:p-8" dangerouslySetInnerHTML={{ __html: news.content }} />

            {authorName && (
              <footer className="flex items-center gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:px-8">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
                  {authorName[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{authorName}</p>
                  <p className="text-xs text-slate-500">Автор публикации</p>
                </div>
              </footer>
            )}
          </article>

          <aside className="space-y-6 lg:col-span-4">
            {latest.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
                <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">Другие новости</h2>
                <ul className="divide-y divide-slate-100">
                  {latest.map((item) => (
                    <li key={item.id}>
                      <Link to={routeHelpers.newsDetail(item.id)} className="group block py-3 first:pt-0 last:pb-0">
                        <span className="text-xs text-slate-500">{formatDate(item.published_at || item.created_at)}</span>
                        <p className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-slate-900 group-hover:text-brand-700">
                          {item.title}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  to={ROUTES.NEWS}
                  className="mt-5 flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Все новости
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default NewsDetail;
