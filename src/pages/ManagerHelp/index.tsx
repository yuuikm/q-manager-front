import { type FC, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { managerHelpAPI, type ManagerHelpCategory, type ManagerHelpPage } from 'api/managerHelp';
import DarkHero, { ActiveFilterChip, HeroSearch, HeroStatCard } from 'components/ui/DarkHero';
import Pagination from 'components/ui/Pagination';
import { CardSkeletonGrid, EmptyState, ErrorState } from 'components/ui/StateBlocks';
import ManagerHelpCard from 'components/cards/ManagerHelpCard';
import LeadRequestSection from 'components/shared/LeadRequestSection';
import { pluralize } from 'utils/format';
import { MANAGER_HELP_LEAD, MANAGER_HELP_PAGE } from './config';

const ManagerHelp: FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryId = Number(searchParams.get('category')) || undefined;
  const search = searchParams.get('q') || '';
  const page = Number(searchParams.get('page') || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [categories, setCategories] = useState<ManagerHelpCategory[]>([]);
  const [result, setResult] = useState<ManagerHelpPage | null>(null);
  const [overallTotal, setOverallTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    managerHelpAPI.getCategories().then(setCategories).catch(() => setCategories([]));
    managerHelpAPI
      .getHelps({ per_page: 1 })
      .then((data) => setOverallTotal(data.total))
      .catch(() => setOverallTotal(0));
  }, []);

  useEffect(() => setSearchInput(search), [search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    managerHelpAPI
      .getHelps({ page, category_id: categoryId, search })
      .then((data) => !cancelled && setResult(data))
      .catch((err: Error) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [page, categoryId, search, reloadKey]);

  const updateParams = (next: { category?: number; q?: string; page?: number }) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (!value || (key === 'page' && value === 1)) params.delete(key);
      else params.set(key, String(value));
    });
    setSearchParams(params);
  };

  const activeCategory = categories.find((item) => item.id === categoryId);

  return (
    <div className="bg-[#F8FAFC]">
      <DarkHero
        breadcrumbs={[{ label: MANAGER_HELP_PAGE.breadcrumb }]}
        tag={MANAGER_HELP_PAGE.tag}
        tagIcon="lightbulb"
        title={MANAGER_HELP_PAGE.title}
        subtitle={
          <>
            <p>{MANAGER_HELP_PAGE.subtitle}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {MANAGER_HELP_PAGE.badges.map((badge) => (
                <span
                  key={badge.label}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-200"
                >
                  <span className="material-symbols-outlined text-[18px] text-emerald-400">{badge.icon}</span>
                  {badge.label}
                </span>
              ))}
            </div>
          </>
        }
        aside={
          <div className="space-y-3">
            <HeroStatCard
              icon="folder_special"
              title={`${overallTotal} ${pluralize(overallTotal, ['материал', 'материала', 'материалов'])}`}
              caption={`${categories.length} ${pluralize(categories.length, ['раздел', 'раздела', 'разделов'])}`}
            />
            <HeroStatCard icon="shield" tone="emerald" title="Проверено аудиторами" caption="Методики, шаблоны и видеоразборы" />
          </div>
        }
      >
        <HeroSearch
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={() => updateParams({ q: searchInput.trim(), page: 1 })}
          placeholder={MANAGER_HELP_PAGE.searchPlaceholder}
          buttonLabel="Найти материал"
        />
      </DarkHero>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {activeCategory?.name || MANAGER_HELP_PAGE.catalogTitle}
              {result ? <span className="ml-2 text-base font-medium text-slate-400">{result.total}</span> : null}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {search ? `Результаты поиска по запросу «${search}»` : MANAGER_HELP_PAGE.catalogSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeCategory && <ActiveFilterChip label={activeCategory.name} onClear={() => updateParams({ category: 0, page: 1 })} />}
            {search && <ActiveFilterChip label={`«${search}»`} onClear={() => updateParams({ q: '', page: 1 })} />}
          </div>
        </div>

        {loading ? (
          <CardSkeletonGrid itemClassName="h-[26rem]" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        ) : !result || result.data.length === 0 ? (
          <EmptyState
            icon="search_off"
            title="Материалы не найдены"
            description="Попробуйте изменить поисковый запрос."
            action={
              <button
                type="button"
                onClick={() => setSearchParams(new URLSearchParams())}
                className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
              >
                Показать все материалы
              </button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {result.data.map((item) => (
                <ManagerHelpCard key={item.id} item={item} />
              ))}
            </div>
            <Pagination
              currentPage={result.current_page}
              totalPages={result.last_page}
              onPageChange={(next) => {
                updateParams({ page: next });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </section>

      <LeadRequestSection {...MANAGER_HELP_LEAD} />
    </div>
  );
};

export default ManagerHelp;
