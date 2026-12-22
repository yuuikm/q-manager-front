import { type FC } from 'react';
import { Link } from 'react-router-dom';
import type { PublicDocument } from 'api/documents';
import { routeHelpers } from 'constants/routes';
import { ORDER_STATUS, type PaymentStatus } from 'hooks/useOrders';
import { fileFormatIcon, fileFormatLabel, formatDate, formatFileSize, formatPrice } from 'utils/format';

const CATEGORY_TONES = [
  { dot: 'bg-amber-500', badge: 'border-amber-200 bg-amber-50 text-amber-800' },
  { dot: 'bg-brand-600', badge: 'border-brand-200 bg-brand-50 text-brand-800' },
  { dot: 'bg-sky-500', badge: 'border-sky-200 bg-sky-50 text-sky-800' },
  { dot: 'bg-rose-500', badge: 'border-rose-200 bg-rose-50 text-rose-800' },
  { dot: 'bg-emerald-500', badge: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  { dot: 'bg-indigo-500', badge: 'border-indigo-200 bg-indigo-50 text-indigo-800' },
];

export const categoryTone = (id?: number | null) => CATEGORY_TONES[(id ?? 0) % CATEGORY_TONES.length];

export const hasDocumentPreview = (document: PublicDocument) =>
  Boolean(document.has_preview) || fileFormatLabel(document.file_type, document.file_name) === 'PDF';

interface DocumentCardProps {
  document: PublicDocument;
  status?: PaymentStatus | null;
  onPreview?: (document: PublicDocument) => void;
  onBuy?: (document: PublicDocument) => void;
}

const DocumentCard: FC<DocumentCardProps> = ({ document, status = null, onPreview, onBuy }) => {
  const purchased = status === 'paid';
  const pending = Boolean(status) && !purchased;
  const tone = categoryTone(document.category?.id);
  const format = fileFormatLabel(document.file_type, document.file_name);
  const formatIcon = fileFormatIcon(format);
  const isFree = !Number(document.price);
  const canPreview = hasDocumentPreview(document);
  const detailUrl = routeHelpers.documentDetail(document.id);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg">
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <span className="flex min-w-0 items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${tone.dot}`} />
            <span className={`truncate rounded-md border px-2 py-0.5 text-[11px] font-bold ${tone.badge}`}>
              {document.category?.name || 'Без стандарта'}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1 text-xs text-slate-400">
            <span className="material-symbols-outlined text-[15px]">history</span>
            {formatDate(document.updated_at || document.created_at, { day: '2-digit', month: '2-digit', year: 'numeric' })}
          </span>
        </div>

        <p className="mt-4 truncate text-[11px] font-bold uppercase tracking-wide text-brand-700">
          {document.subcategory?.name || 'Регламент'}
        </p>

        <Link to={detailUrl} className="mt-2">
          <h3 className="line-clamp-3 text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand-700">
            {document.title}
          </h3>
        </Link>

        {document.description && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">{document.description}</p>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            <span className={`material-symbols-outlined text-[16px] ${formatIcon.className}`}>
              {formatIcon.icon}
            </span>
            {format}
            {document.file_size ? ` (${formatFileSize(document.file_size)})` : ''}
          </span>
          {document.document_type && (
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              <span className="material-symbols-outlined text-[16px] text-slate-500">topic</span>
              <span className="truncate">{document.document_type}</span>
            </span>
          )}
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="whitespace-nowrap text-[11px] text-slate-500">Стоимость комплекта</p>
            <p className={`text-2xl font-extrabold tracking-tight ${isFree ? 'text-emerald-600' : 'text-brand-700'}`}>
              {formatPrice(document.price)}
            </p>
          </div>
          {status ? (
            <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-bold ${ORDER_STATUS[status].badge}`}>
              <span className="material-symbols-outlined text-[14px]">{ORDER_STATUS[status].icon}</span>
              {purchased ? 'Куплено' : ORDER_STATUS[status].label}
            </span>
          ) : (
            <span className="whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700">
              Мгновенный доступ
            </span>
          )}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {canPreview ? (
            <button
              type="button"
              onClick={() => onPreview?.(document)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
            >
              <span className="material-symbols-outlined text-[18px]">visibility</span>
              Образец
            </button>
          ) : (
            <Link
              to={detailUrl}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
            >
              <span className="material-symbols-outlined text-[18px]">info</span>
              Подробнее
            </Link>
          )}
          <button
            type="button"
            onClick={() => onBuy?.(document)}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-semibold shadow-sm transition-colors ${
              pending ? 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100' : 'bg-brand-700 text-white hover:bg-brand-800'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {pending ? 'pending_actions' : purchased || isFree ? 'download' : 'shopping_cart'}
            </span>
            {pending ? 'Заказ' : purchased || isFree ? 'Скачать' : 'Купить'}
          </button>
        </div>
      </div>
    </article>
  );
};

export default DocumentCard;
