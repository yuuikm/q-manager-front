import { type FC } from 'react';
import { Link } from 'react-router-dom';
import type { NewsItem } from 'api/news';
import { routeHelpers } from 'constants/routes';
import { formatDate, storageUrl, stripHtml } from 'utils/format';

interface NewsCardProps {
  item: NewsItem;
  featured?: boolean;
}

const NewsCard: FC<NewsCardProps> = ({ item, featured = false }) => {
  const image = storageUrl(item.image_path);
  const excerpt = stripHtml(item.description || item.content);

  return (
    <Link
      to={routeHelpers.newsDetail(item.id)}
      className={`group flex h-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md ${
        featured ? 'flex-col lg:flex-row' : 'flex-col'
      }`}
    >
      <div
        className={`relative shrink-0 overflow-hidden bg-slate-100 ${
          featured ? 'h-56 lg:h-auto lg:w-1/2' : 'h-48'
        }`}
      >
        {image ? (
          <img
            src={image}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-brand-50">
            <span className="material-symbols-outlined text-[48px] text-brand-200">newspaper</span>
          </div>
        )}
        {item.category?.name && (
          <span className="absolute left-3 top-3 rounded bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm">
            {item.category.name}
          </span>
        )}
      </div>
      <div className={`flex flex-1 flex-col ${featured ? 'p-6 lg:p-8' : 'p-5'}`}>
        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <span className="material-symbols-outlined text-[16px]">calendar_today</span>
          {formatDate(item.published_at || item.created_at)}
        </span>
        <h3
          className={`mt-2 font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand-700 ${
            featured ? 'text-2xl line-clamp-3' : 'text-base line-clamp-2'
          }`}
        >
          {item.title}
        </h3>
        {excerpt && (
          <p className={`mt-2 leading-relaxed text-slate-600 ${featured ? 'line-clamp-4 text-sm' : 'line-clamp-3 text-sm'}`}>
            {excerpt}
          </p>
        )}
        <span className="mt-auto flex items-center gap-1 pt-4 text-xs font-semibold text-brand-700">
          Читать полностью
          <span className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-0.5">
            arrow_forward
          </span>
        </span>
      </div>
    </Link>
  );
};

export default NewsCard;
