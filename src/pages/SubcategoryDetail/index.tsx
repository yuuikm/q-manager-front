import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { documentsAPI, type DocumentSubcategory, type DocumentTypeCount, type DocumentsPage, type PublicDocument } from 'api/documents';
import DarkHero, { HeroStatCard } from 'components/ui/DarkHero';
import { CardSkeletonGrid, EmptyState, ErrorState } from 'components/ui/StateBlocks';
import Pagination from 'components/ui/Pagination';
import DocumentCard from 'components/cards/DocumentCard';
import DocumentPreviewModal from 'components/shared/DocumentPreviewModal';
import LeadRequestSection from 'components/shared/LeadRequestSection';
import Toast from 'components/shared/Toast';
import { useDocumentActions } from 'hooks/useDocumentActions';
import { ROUTES } from 'constants/routes';
import { pluralize } from 'utils/format';
import { DOCUMENTS_LEAD } from 'pages/Documents/config';

const DOCUMENT_TYPES_ORDER = [
  'Руководство по качеству',
  'Документированные процедуры',
  'Карты основных процессов',
  'Карты поддерживающих процессов',
  'Карты управляющих процессов',
  'Производственные инструкции',
  'Руководство по надлежащей производственной практике',
];

const OTHER_TYPE = 'Другие документы';
const PER_PAGE = 24;

const typeOrder = (type: string) => {
  const index = DOCUMENT_TYPES_ORDER.indexOf(type);
  return index === -1 ? (type === OTHER_TYPE ? 999 : 500) : index;
};

const SubcategoryDetail = () => {
  const { subcategorySlug } = useParams<{ subcategorySlug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeType = searchParams.get('type') || '';
  const page = Number(searchParams.get('page') || 1);

  const [subcategory, setSubcategory] = useState<DocumentSubcategory | null>(null);
  const [types, setTypes] = useState<DocumentTypeCount[]>([]);
  const [result, setResult] = useState<DocumentsPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const actions = useDocumentActions();

  useEffect(() => {
    if (!subcategorySlug) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    documentsAPI
      .getSubcategoryBySlug(subcategorySlug)
      .then(async (data) => {
        if (cancelled) return;
        setSubcategory(data);
        const typeList = await documentsAPI.getDocumentTypes(data.id);
        if (!cancelled) setTypes(typeList);
      })
      .catch((err: Error) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [subcategorySlug, reloadKey]);

  useEffect(() => {
    if (!subcategory) return;
    let cancelled = false;
    setPageLoading(true);
    documentsAPI
      .getDocuments({
        subcategory_id: subcategory.id,
        document_type: activeType || undefined,
        sort: 'type',
        page,
        per_page: PER_PAGE,
      })
      .then((data) => !cancelled && setResult(data))
      .catch((err: Error) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setPageLoading(false));
    return () => {
      cancelled = true;
    };
  }, [subcategory, activeType, page]);

  const updateParams = (next: { type?: string; page?: number }) => {
    const params = new URLSearchParams(searchParams);
    if (next.type !== undefined) {
      if (next.type) params.set('type', next.type);
      else params.delete('type');
    }
    const nextPage = next.page ?? 1;
    if (nextPage > 1) params.set('page', String(nextPage));
    else params.delete('page');
    setSearchParams(params);
    if (next.page) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const documents: PublicDocument[] = result?.data ?? [];
  const total = subcategory?.documents_count ?? types.reduce((sum, item) => sum + item.documents_count, 0);
  const sortedTypes = useMemo(
    () => [...types].sort((a, b) => typeOrder(a.document_type) - typeOrder(b.document_type)),
    [types],
  );

  const groups = useMemo(() => {
    const map = new Map<string, PublicDocument[]>();
    documents.forEach((doc) => {
      const type = doc.document_type || OTHER_TYPE;
      map.set(type, [...(map.get(type) || []), doc]);
    });
    return Array.from(map.entries()).sort(([a], [b]) => typeOrder(a) - typeOrder(b));
  }, [documents]);

  const typeCount = (type: string) => types.find((item) => item.document_type === type)?.documents_count;

  if (!loading && (error || !subcategory)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <ErrorState message={error || 'Раздел не найден'} onRetry={() => setReloadKey((key) => key + 1)} />
        <div className="mt-6 text-center">
          <Link to={ROUTES.DOCUMENTS} className="text-sm font-semibold text-brand-700 hover:text-brand-800">
            Вернуться в базу документов
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC]">
      <DarkHero
        breadcrumbs={[
          { label: 'База документов', to: ROUTES.DOCUMENTS },
          { label: subcategory?.name || 'Раздел' },
        ]}
        tag={subcategory?.category?.name || 'Отраслевой комплект'}
        tagIcon="folder_open"
        title={subcategory?.name || ' '}
        subtitle={
          subcategory?.description ||
          'Комплект регламентов, карт процессов и инструкций для внедрения системы менеджмента в организации отрасли.'
        }
        aside={
          <div className="space-y-3">
            <HeroStatCard
              icon="description"
              title={`${total} ${pluralize(total, ['документ', 'документа', 'документов'])}`}
              caption={`${types.length} ${pluralize(types.length, ['тип документации', 'типа документации', 'типов документации'])}`}
            />
            <HeroStatCard icon="bolt" tone="emerald" title="Мгновенный доступ" caption="Скачивание сразу после оплаты" />
          </div>
        }
      >
        {sortedTypes.length > 1 && (
          <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            {[['', total] as const, ...sortedTypes.map((item) => [item.document_type, item.documents_count] as const)].map(
              ([type, count]) => (
                <button
                  key={type || 'all'}
                  type="button"
                  onClick={() => updateParams({ type, page: 1 })}
                  className={`shrink-0 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                    activeType === type
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {type || 'Все документы'} <span className="opacity-70">({count})</span>
                </button>
              ),
            )}
          </div>
        )}
      </DarkHero>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading || (pageLoading && !result) ? (
          <CardSkeletonGrid itemClassName="h-[26rem]" />
        ) : documents.length === 0 ? (
          <EmptyState
            icon="folder_off"
            title="В этом разделе пока нет документов"
            description="Загляните в общую базу или оставьте заявку на разработку регламента."
            action={
              <Link
                to={ROUTES.DOCUMENTS}
                className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
              >
                Вся база документов
              </Link>
            }
          />
        ) : (
          <div className="space-y-14">
            {groups.map(([type, items]) => (
              <div key={type}>
                <div className="mb-6 flex items-center gap-3 border-b border-slate-200 pb-3">
                  <span className="material-symbols-outlined text-brand-700">topic</span>
                  <h2 className="text-xl font-bold text-slate-900">{type}</h2>
                  <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-xs font-semibold text-slate-600">
                    {typeCount(type) ?? items.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {items.map((document) => (
                    <DocumentCard
                      key={document.id}
                      document={document}
                      status={actions.orderStatus(document)}
                      onPreview={actions.openPreview}
                      onBuy={actions.buy}
                    />
                  ))}
                </div>
              </div>
            ))}
            <Pagination currentPage={page} totalPages={result?.last_page ?? 1} onPageChange={(next) => updateParams({ page: next })} />
          </div>
        )}
      </section>

      <LeadRequestSection {...DOCUMENTS_LEAD} context={subcategory ? `Раздел: ${subcategory.name}` : undefined} />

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

export default SubcategoryDetail;
