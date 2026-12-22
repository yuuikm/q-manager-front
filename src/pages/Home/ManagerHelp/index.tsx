import { type FC, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { managerHelpAPI, type ManagerHelpItem } from 'api/managerHelp';
import ManagerHelpCard from 'components/cards/ManagerHelpCard';
import { CardSkeletonGrid } from 'components/ui/StateBlocks';
import { MANAGER_HELP_HEADER } from './config';

const ManagerHelp: FC = () => {
  const [items, setItems] = useState<ManagerHelpItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    managerHelpAPI
      .getHelps({ per_page: 3 })
      .then((page) => {
        setItems(page.data.slice(0, 3));
        setTotal(page.total);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && items.length === 0) return null;

  return (
    <section className="border-b border-slate-200 bg-white py-16" id="manager-help">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700">{MANAGER_HELP_HEADER.tag}</span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{MANAGER_HELP_HEADER.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{MANAGER_HELP_HEADER.subtitle}</p>
          </div>
          <Link
            to={MANAGER_HELP_HEADER.allLinkPath}
            className="group flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            {MANAGER_HELP_HEADER.allLinkText}
            {total ? ` (${total})` : ''}
            <span className="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-0.5">
              arrow_forward
            </span>
          </Link>
        </div>

        {loading ? (
          <CardSkeletonGrid count={3} itemClassName="h-96" />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ManagerHelpCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ManagerHelp;
