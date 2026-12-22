import { type FC } from 'react';
import { Link } from 'react-router-dom';

export interface Breadcrumb {
  label: string;
  to?: string;
}

const Breadcrumbs: FC<{ items: Breadcrumb[] }> = ({ items }) => (
  <div className="border-b border-slate-200 bg-white">
    <nav
      aria-label="Хлебные крошки"
      className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-hidden px-4 py-3 text-sm text-slate-500 sm:px-6 lg:px-8"
    >
      <Link to="/" className="flex shrink-0 items-center gap-1 transition-colors hover:text-brand-700">
        <span className="material-symbols-outlined text-[18px]">home</span>
        <span>Главная</span>
      </Link>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className={`flex items-center gap-1.5 ${isLast ? 'min-w-0' : 'shrink-0'}`}>
            <span className="material-symbols-outlined text-[16px] text-slate-300">chevron_right</span>
            {item.to && !isLast ? (
              <Link to={item.to} className="transition-colors hover:text-brand-700">
                {item.label}
              </Link>
            ) : (
              <span className="truncate font-medium text-slate-800">{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  </div>
);

export default Breadcrumbs;
