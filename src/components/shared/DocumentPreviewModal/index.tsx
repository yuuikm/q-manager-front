import { type FC, useEffect, useState } from 'react';
import { documentsAPI, type PublicDocument } from 'api/documents';
import { ORDER_STATUS, type PaymentStatus } from 'hooks/useOrders';
import { fileFormatLabel, formatFileSize, formatPrice } from 'utils/format';

interface DocumentPreviewModalProps {
  document: PublicDocument | null;
  status?: PaymentStatus | null;
  onClose: () => void;
  onBuy: (document: PublicDocument) => void;
}

const DocumentPreviewModal: FC<DocumentPreviewModalProps> = ({ document, status = null, onClose, onBuy }) => {
  const purchased = status === 'paid';
  const pending = Boolean(status) && !purchased;
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!document) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setPreviewUrl(null);
    documentsAPI
      .getPreviewBlob(document.id)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = window.URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      })
      .catch((err: Error) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
      if (objectUrl) window.URL.revokeObjectURL(objectUrl);
    };
  }, [document]);

  useEffect(() => {
    if (!document) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    const previousOverflow = window.document.body.style.overflow;
    window.document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [document, onClose]);

  if (!document) return null;

  const format = fileFormatLabel(document.file_type, document.file_name);
  const isFree = !Number(document.price);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-2 backdrop-blur-sm animate-fade-in sm:p-6"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="flex h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-scale-in">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <span className="material-symbols-outlined">description</span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {document.category && (
                  <span className="rounded bg-brand-100 px-2 py-0.5 text-[11px] font-bold text-brand-800">
                    {document.category.name}
                  </span>
                )}
                {document.subcategory && (
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    {document.subcategory.name}
                  </span>
                )}
              </div>
              <h3 className="mt-1 line-clamp-2 text-sm font-bold text-slate-900 sm:text-base">
                Образец документа: {document.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>

        <div className="relative flex-1 overflow-hidden bg-slate-100 p-3 sm:p-6">
          <div className="relative mx-auto h-full w-full max-w-3xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-md">
            {loading && (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-sm text-slate-500">
                <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-brand-100 border-t-brand-700" />
                Загружаем образец...
              </div>
            )}
            {error && !loading && (
              <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <span className="material-symbols-outlined">visibility_off</span>
                </div>
                <p className="text-sm font-semibold text-slate-800">{error}</p>
                <p className="max-w-sm text-xs text-slate-500">
                  Полная версия будет доступна для скачивания сразу после оформления.
                </p>
              </div>
            )}
            {previewUrl && !loading && (
              <iframe
                src={`${previewUrl}#toolbar=0&navpanes=0&view=FitH`}
                title="Образец документа"
                className="h-full w-full border-0"
              />
            )}
            {previewUrl && !loading && (
              <div className="pointer-events-none absolute inset-0 flex select-none flex-col items-center justify-center gap-24 overflow-hidden">
                <span className="-rotate-[30deg] whitespace-nowrap text-4xl font-black uppercase tracking-[0.2em] text-slate-900/[0.06] sm:text-6xl">
                  Образец Q-Manager
                </span>
                <span className="-rotate-[30deg] whitespace-nowrap text-2xl font-black uppercase tracking-[0.3em] text-slate-900/[0.05] sm:text-4xl">
                  Не для копирования
                </span>
              </div>
            )}
          </div>
        </div>

        <footer className="flex flex-col gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">draft</span>
              {format}
              {document.file_size ? `, ${formatFileSize(document.file_size)}` : ''}
            </span>
            {document.preview_pages ? (
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">visibility</span>
                Показаны первые {document.preview_pages} стр.
              </span>
            ) : null}
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">bolt</span>
              Мгновенный доступ после оплаты
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xl font-extrabold text-brand-700">{formatPrice(document.price)}</span>
            <button
              type="button"
              onClick={() => onBuy(document)}
              className="flex items-center gap-1.5 rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
            >
              <span className="material-symbols-outlined text-[18px]">
                {pending ? 'pending_actions' : purchased || isFree ? 'download' : 'shopping_cart'}
              </span>
              {pending ? `${ORDER_STATUS[status!].label}: открыть заказ` : purchased || isFree ? 'Скачать полную версию' : 'Купить полную версию'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default DocumentPreviewModal;
