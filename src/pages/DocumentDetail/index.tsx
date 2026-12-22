import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { documentsAPI, type PublicDocument } from 'api/documents';
import { CardSkeletonGrid, ErrorState, PageLoader } from 'components/ui/StateBlocks';
import DocumentCard, { categoryTone, hasDocumentPreview } from 'components/cards/DocumentCard';
import DocumentPreviewModal from 'components/shared/DocumentPreviewModal';
import Toast from 'components/shared/Toast';
import { useDocumentActions } from 'hooks/useDocumentActions';
import { ROUTES, routeHelpers } from 'constants/routes';
import Breadcrumbs from 'components/ui/Breadcrumbs';
import { ORDER_STATUS } from 'hooks/useOrders';
import { fileFormatIcon, fileFormatLabel, formatDate, formatFileSize, formatPrice } from 'utils/format';

const DocumentDetail = () => {
  const { id } = useParams();
  const [document, setDocument] = useState<PublicDocument | null>(null);
  const [related, setRelated] = useState<PublicDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [relatedLoading, setRelatedLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const actions = useDocumentActions();

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    documentsAPI
      .getDocument(id)
      .then((data) => {
        if (cancelled) return;
        setDocument(data);
        setRelatedLoading(true);
        const query = data.subcategory?.id
          ? { subcategory_id: data.subcategory.id, per_page: 4 }
          : { category: data.category?.name, per_page: 4 };
        documentsAPI
          .getDocuments(query)
          .then((page) => !cancelled && setRelated(page.data.filter((item) => item.id !== data.id).slice(0, 3)))
          .catch(() => !cancelled && setRelated([]))
          .finally(() => !cancelled && setRelatedLoading(false));
      })
      .catch((err: Error) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    window.scrollTo({ top: 0 });
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  if (loading) return <PageLoader />;

  if (error || !document) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <ErrorState message={error || 'Документ не найден'} onRetry={() => setReloadKey((key) => key + 1)} />
        <div className="mt-6 text-center">
          <Link to={ROUTES.DOCUMENTS} className="text-sm font-semibold text-brand-700 hover:text-brand-800">
            Вернуться в базу документов
          </Link>
        </div>
      </div>
    );
  }

  const tone = categoryTone(document.category?.id);
  const format = fileFormatLabel(document.file_type, document.file_name);
  const formatIcon = fileFormatIcon(format);
  const orderStatus = actions.orderStatus(document);
  const purchased = orderStatus === 'paid';
  const pending = Boolean(orderStatus) && !purchased;
  const isFree = !Number(document.price);
  const canPreview = hasDocumentPreview(document);

  const facts = [
    { icon: formatIcon.icon, label: 'Формат файла', value: format },
    { icon: 'hard_drive', label: 'Размер', value: formatFileSize(document.file_size) || '—' },
    { icon: 'category', label: 'Тип документа', value: document.document_type || 'Регламент' },
    { icon: 'update', label: 'Обновлён', value: formatDate(document.updated_at || document.created_at) },
  ];

  return (
    <div className="bg-[#F8FAFC]">
      <Breadcrumbs
        items={[
          { label: 'База документов', to: ROUTES.DOCUMENTS },
          ...(document.subcategory
            ? [{ label: document.subcategory.name, to: routeHelpers.subcategoryDetail(document.subcategory.slug) }]
            : []),
          { label: document.title },
        ]}
      />

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-8">
        <div className="min-w-0 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {document.category && (
                <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-bold ${tone.badge}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
                  {document.category.name}
                </span>
              )}
              {document.document_type && (
                <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600">
                  {document.document_type}
                </span>
              )}
            </div>
            <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">
              {document.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {document.description ||
                'Готовый документ для внедрения и поддержания системы менеджмента. Содержит требования, порядок действий, ответственность и формы записей, необходимые для прохождения сертификационного аудита.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-xl border border-slate-200 bg-white p-4">
                <span className="material-symbols-outlined text-[22px] text-brand-700">{fact.icon}</span>
                <p className="mt-2 text-xs text-slate-500">{fact.label}</p>
                <p className="mt-0.5 line-clamp-2 text-sm font-bold text-slate-900">{fact.value}</p>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-brand-700">preview</span>
                <h2 className="text-base font-bold text-slate-900">Образец документа</h2>
              </div>
              {document.preview_pages ? (
                <span className="text-xs text-slate-500">Первые {document.preview_pages} стр.</span>
              ) : null}
            </div>
            <div className="relative flex flex-col items-center gap-4 bg-slate-50 px-6 py-10 text-center">
              <div className="relative h-40 w-32 rounded-md border border-slate-200 bg-white p-3 shadow-sm">
                <div className="h-2 w-16 rounded bg-slate-200" />
                <div className="mt-3 space-y-1.5">
                  {[100, 90, 95, 70, 85, 60].map((width, idx) => (
                    <div key={idx} className="h-1.5 rounded bg-slate-100" style={{ width: `${width}%` }} />
                  ))}
                </div>
                <span className="absolute inset-0 flex -rotate-[30deg] items-center justify-center text-[10px] font-black uppercase tracking-widest text-slate-300">
                  Образец
                </span>
              </div>
              {canPreview ? (
                <>
                  <p className="max-w-md text-sm text-slate-600">
                    Откройте фрагмент документа, чтобы оценить структуру, оформление и содержание до покупки.
                  </p>
                  <button
                    type="button"
                    onClick={() => actions.openPreview(document)}
                    className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-50"
                  >
                    <span className="material-symbols-outlined text-[18px]">visibility</span>
                    Открыть образец
                  </button>
                </>
              ) : (
                <p className="max-w-md text-sm text-slate-600">
                  Для этого формата предпросмотр недоступен. Полная версия скачивается сразу после оплаты.
                </p>
              )}
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Стоимость комплекта</p>
                <p className={`mt-1 text-4xl font-extrabold tracking-tight ${isFree ? 'text-emerald-600' : 'text-brand-700'}`}>
                  {formatPrice(document.price)}
                </p>
              </div>
              {orderStatus && (
                <span className={`flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-bold ${ORDER_STATUS[orderStatus].badge}`}>
                  <span className="material-symbols-outlined text-[16px]">{ORDER_STATUS[orderStatus].icon}</span>
                  {purchased ? 'Куплено' : ORDER_STATUS[orderStatus].label}
                </span>
              )}
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${formatIcon.className}`}>
                <span className="material-symbols-outlined">{formatIcon.icon}</span>
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">{document.file_name}</p>
                <p className="text-xs text-slate-500">
                  {format}
                  {document.file_size ? ` · ${formatFileSize(document.file_size)}` : ''}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => actions.buy(document)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3.5 text-base font-semibold text-white shadow-md shadow-brand-700/20 transition-colors hover:bg-brand-800"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {pending ? 'pending_actions' : purchased || isFree ? 'download' : 'shopping_cart'}
                </span>
                {pending ? 'Перейти к заказу' : purchased ? 'Скачать документ' : isFree ? 'Скачать бесплатно' : 'Купить документ'}
              </button>
              {pending && <p className="text-center text-xs text-slate-500">{ORDER_STATUS[orderStatus!].hint}</p>}
              {canPreview && (
                <button
                  type="button"
                  onClick={() => actions.openPreview(document)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <span className="material-symbols-outlined text-[18px]">visibility</span>
                  Посмотреть образец
                </button>
              )}
            </div>

            <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-600">
              <li className="flex gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-brand-700">bolt</span>
                Мгновенный доступ после оплаты
              </li>
              <li className="flex gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-brand-700">folder_shared</span>
                Документ сохраняется в личном кабинете
              </li>
              <li className="flex gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-emerald-600">verified</span>
                Разработано аудиторами ТОО «ИнтерСерт Консалтинг ЦентрАзия»
              </li>
            </ul>
          </div>
        </aside>
      </section>

      {(relatedLoading || related.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Другие документы раздела</h2>
              <p className="mt-1 text-sm text-slate-500">{document.subcategory?.name || document.category?.name}</p>
            </div>
            {document.subcategory && (
              <Link
                to={routeHelpers.subcategoryDetail(document.subcategory.slug)}
                className="flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
              >
                Весь раздел
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            )}
          </div>
          {relatedLoading ? (
            <CardSkeletonGrid count={3} itemClassName="h-[26rem]" />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <DocumentCard
                  key={item.id}
                  document={item}
                  status={actions.orderStatus(item)}
                  onPreview={actions.openPreview}
                  onBuy={actions.buy}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <DocumentPreviewModal
        document={actions.previewDocument}
        status={actions.previewDocument ? actions.orderStatus(actions.previewDocument) : null}
        onClose={actions.closePreview}
        onBuy={(item) => {
          actions.closePreview();
          actions.buy(item);
        }}
      />
      <Toast message={actions.message} onClose={actions.clearMessage} />
    </div>
  );
};

export default DocumentDetail;
