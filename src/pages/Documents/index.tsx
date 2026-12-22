import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { documentsAPI, type CatalogCategory, type CatalogDocument, type DocumentsPage, type PublicDocument } from 'api/documents';
import DarkHero, { ActiveFilterChip, HeroSearch, HeroStatCard } from 'components/ui/DarkHero';
import { CardSkeletonGrid, EmptyState, ErrorState } from 'components/ui/StateBlocks';
import Pagination from 'components/ui/Pagination';
import DocumentCard, { categoryTone } from 'components/cards/DocumentCard';
import DocumentPreviewModal from 'components/shared/DocumentPreviewModal';
import LeadRequestSection from 'components/shared/LeadRequestSection';
import Toast from 'components/shared/Toast';
import { useDocumentActions } from 'hooks/useDocumentActions';
import { useOrders } from 'hooks/useOrders';
import { routeHelpers } from 'constants/routes';
import { formatPrice, pluralize } from 'utils/format';
import { DOCUMENTS_LEAD, DOCUMENTS_PAGE } from './config';

const SEARCH_PER_PAGE = 12;

interface CatalogGroupView {
  key: string;
  slug: string | null;
  name: string;
  description: string | null;
  total: number;
  documents: CatalogDocument[];
}

const documentWord = (count: number) => pluralize(count, ['документ', 'документа', 'документов']);

const groupsOf = (category: CatalogCategory): CatalogGroupView[] => [
  ...category.subcategories.map((item) => ({
    key: `sub-${item.id}`,
    slug: item.slug,
    name: item.name,
    description: item.description,
    total: item.documents_count,
    documents: item.documents,
  })),
  ...(category.other
    ? [{
        key: `other-${category.id}`,
        slug: null,
        name: 'Общие документы стандарта',
        description: null,
        total: category.other.documents_count,
        documents: category.other.documents,
      }]
    : []),
];

const Documents = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('q') || '';
  const page = Number(searchParams.get('page') || 1);
  const categoryParam = searchParams.get('category') || '';

  const [searchInput, setSearchInput] = useState(search);
  const [catalog, setCatalog] = useState<CatalogCategory[]>([]);
  const [documentsTotal, setDocumentsTotal] = useState(0);
  const [results, setResults] = useState<DocumentsPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const actions = useDocumentActions();
  const { documentStatus } = useOrders();

  useEffect(() => setSearchInput(search), [search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    documentsAPI
      .getCatalog()
      .then((data) => {
        if (cancelled) return;
        setCatalog(data.categories);
        setDocumentsTotal(data.documents_total);
      })
      .catch((err: Error) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!search) {
      setResults(null);
      return;
    }
    let cancelled = false;
    setSearching(true);
    documentsAPI
      .getDocuments({ search, page, per_page: SEARCH_PER_PAGE })
      .then((data) => !cancelled && setResults(data))
      .catch((err: Error) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setSearching(false));
    return () => {
      cancelled = true;
    };
  }, [search, page, reloadKey]);

  useEffect(() => {
    if (!categoryParam || loading) return;
    const target = catalog.find((item) => item.name === categoryParam);
    if (target) window.document.getElementById(`category-${target.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [categoryParam, catalog, loading]);

  const updateParams = (next: { q?: string; page?: number }) => {
    const params = new URLSearchParams(searchParams);
    if (next.q !== undefined) {
      if (next.q) params.set('q', next.q);
      else params.delete('q');
      params.delete('category');
    }
    const nextPage = next.page ?? 1;
    if (nextPage > 1) params.set('page', String(nextPage));
    else params.delete('page');
    setSearchParams(params);
    if (next.page) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateSearch = (value: string) => updateParams({ q: value, page: 1 });
  const searchResults: PublicDocument[] = results?.data ?? [];

  const scrollToCategory = (id: number) =>
    window.document.getElementById(`category-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const kitsCount = catalog.reduce((sum, category) => sum + category.subcategories.length, 0);

  return (
    <div className="bg-[#F8FAFC]">
      <DarkHero
        breadcrumbs={[{ label: DOCUMENTS_PAGE.breadcrumb }]}
        tag={DOCUMENTS_PAGE.tag}
        title={DOCUMENTS_PAGE.title}
        subtitle={DOCUMENTS_PAGE.subtitle}
        aside={
          <div className="space-y-3">
            <HeroStatCard
              icon="folder_copy"
              title={`${documentsTotal} ${pluralize(documentsTotal, ['регламент', 'регламента', 'регламентов'])}`}
              caption={`${kitsCount} ${pluralize(kitsCount, ['отраслевой комплект', 'отраслевых комплекта', 'отраслевых комплектов'])}`}
            />
            <HeroStatCard
              icon="verified"
              tone="emerald"
              title={`${catalog.length} ${pluralize(catalog.length, ['стандарт', 'стандарта', 'стандартов'])}`}
              caption="Образец перед покупкой"
            />
          </div>
        }
      >
        <HeroSearch
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={() => updateSearch(searchInput.trim())}
          placeholder={DOCUMENTS_PAGE.searchPlaceholder}
          buttonLabel="Найти регламент"
        />
      </DarkHero>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <CardSkeletonGrid itemClassName="h-72" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        ) : search ? (
          searching && !results ? (
            <CardSkeletonGrid itemClassName="h-72" />
          ) : (
          <>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Результаты поиска
                  <span className="ml-2 text-base font-medium text-slate-400">{results?.total ?? 0}</span>
                </h2>
                <p className="mt-1 text-sm text-slate-500">По запросу «{search}»</p>
              </div>
              <ActiveFilterChip label={`«${search}»`} onClear={() => updateSearch('')} />
            </div>
            {searchResults.length === 0 ? (
              <EmptyState
                icon="search_off"
                title="Документы не найдены"
                description="Попробуйте изменить запрос или закажите разработку документа под ваше предприятие."
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {searchResults.map((document) => (
                  <DocumentCard
                    key={document.id}
                    document={document}
                    status={actions.orderStatus(document)}
                    onPreview={actions.openPreview}
                    onBuy={actions.buy}
                  />
                ))}
              </div>
            )}
            <Pagination currentPage={page} totalPages={results?.last_page ?? 1} onPageChange={(next) => updateParams({ page: next })} />
          </>
          )
        ) : catalog.length === 0 ? (
          <EmptyState icon="folder_off" title="Документы пока не добавлены" description="Загляните позже или оставьте заявку на разработку." />
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
            <aside className="hidden lg:block">
              <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-4">
                <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Стандарты</p>
                <nav className="space-y-0.5">
                  {catalog.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => scrollToCategory(category.id)}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-brand-700"
                    >
                      <span className={`h-2 w-2 shrink-0 rounded-full ${categoryTone(category.id).dot}`} />
                      <span className="flex-1 truncate">{category.name}</span>
                      <span className="text-xs font-semibold text-slate-400">{category.documents_count}</span>
                    </button>
                  ))}
                </nav>
              </div>
            </aside>

            <div className="min-w-0 space-y-14">
              {catalog.map((category) => (
                <section key={category.id} id={`category-${category.id}`} className="scroll-mt-24">
                  <div className="mb-5 flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
                    <div className="flex items-center gap-3">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${categoryTone(category.id).badge}`}>
                        <span className="material-symbols-outlined">verified_user</span>
                      </span>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Стандарт</p>
                        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">{category.name}</h2>
                      </div>
                    </div>
                    <span className="whitespace-nowrap text-sm font-semibold text-slate-500">
                      {category.documents_count} {documentWord(category.documents_count)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    {groupsOf(category).map((group) => {
                      const more = group.total - group.documents.length;
                      return (
                        <article key={group.key} className="flex flex-col rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-md">
                          <div className="flex items-start gap-3 border-b border-slate-100 p-5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                              <span className="material-symbols-outlined">folder_open</span>
                            </span>
                            <div className="min-w-0 flex-1">
                              {group.slug ? (
                                <Link
                                  to={routeHelpers.subcategoryDetail(group.slug)}
                                  className="block text-base font-bold leading-snug text-slate-900 hover:text-brand-700"
                                >
                                  {group.name}
                                </Link>
                              ) : (
                                <p className="text-base font-bold leading-snug text-slate-900">{group.name}</p>
                              )}
                              <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                                {group.description || `${group.total} ${documentWord(group.total)} в комплекте`}
                              </p>
                            </div>
                          </div>
                          <ul className="flex-1 divide-y divide-slate-100 px-5">
                            {group.documents.map((document) => {
                              const status = documentStatus(document.id);
                              return (
                                <li key={document.id} className="flex items-center gap-3 py-3">
                                  <span className="material-symbols-outlined text-[18px] text-slate-400">description</span>
                                  <Link
                                    to={routeHelpers.documentDetail(document.id)}
                                    className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700 hover:text-brand-700"
                                    title={document.title}
                                  >
                                    {document.title}
                                  </Link>
                                  <span
                                    className={`shrink-0 whitespace-nowrap text-xs font-bold ${
                                      status === 'paid' ? 'text-emerald-600' : status ? 'text-amber-700' : 'text-slate-900'
                                    }`}
                                  >
                                    {status === 'paid' ? 'Куплено' : status ? 'Заказан' : formatPrice(document.price)}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                          {group.slug && (
                            <Link
                              to={routeHelpers.subcategoryDetail(group.slug)}
                              className="flex items-center justify-between gap-2 rounded-b-2xl border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                            >
                              {more > 0 ? `Ещё ${more} ${documentWord(more)}` : 'Открыть комплект'}
                              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                            </Link>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}
      </section>

      <LeadRequestSection {...DOCUMENTS_LEAD} />

      <DocumentPreviewModal
        document={actions.previewDocument}
        status={actions.previewDocument ? actions.orderStatus(actions.previewDocument) : null}
        onClose={actions.closePreview}
        onBuy={(document) => {
          actions.closePreview();
          actions.buy(document);
        }}
      />
      <Toast message={actions.message} onClose={actions.clearMessage} />
    </div>
  );
};

export default Documents;
