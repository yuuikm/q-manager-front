import { type FC, type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import LeadForm from 'components/shared/LeadForm';

export interface LeadModalOptions {
  title?: string;
  subtitle?: string;
  context?: string;
  source?: string;
}

interface LeadModalContextValue {
  openLeadModal: (options?: LeadModalOptions) => void;
}

const LeadModalContext = createContext<LeadModalContextValue>({ openLeadModal: () => undefined });

export const useLeadModal = () => useContext(LeadModalContext);

const DEFAULT_TITLE = 'Оставить заявку';
const DEFAULT_SUBTITLE = 'Оставьте контакты, и специалист свяжется с вами, ответит на вопросы и подберёт решение.';

export const LeadModalProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [options, setOptions] = useState<LeadModalOptions | null>(null);

  const openLeadModal = useCallback((next: LeadModalOptions = {}) => setOptions(next), []);
  const close = useCallback(() => setOptions(null), []);

  useEffect(() => {
    if (!options) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [options, close]);

  const value = useMemo(() => ({ openLeadModal }), [openLeadModal]);

  return (
    <LeadModalContext.Provider value={value}>
      {children}
      {options && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm animate-fade-in"
          onClick={(event) => event.target === event.currentTarget && close()}
        >
          <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl animate-scale-in">
            <div className="flex items-start gap-3 border-b border-slate-100 px-6 py-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <span className="material-symbols-outlined">support_agent</span>
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold text-slate-900">{options.title || DEFAULT_TITLE}</h2>
                <p className="mt-0.5 text-sm text-slate-500">{options.subtitle || DEFAULT_SUBTITLE}</p>
                {options.context && (
                  <p className="mt-2 inline-flex max-w-full items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                    <span className="material-symbols-outlined text-[15px]">link</span>
                    <span className="truncate">{options.context}</span>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Закрыть"
                className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="px-6 py-5">
              <LeadForm source={options.source || 'site_modal'} context={options.context} />
            </div>
          </div>
        </div>
      )}
    </LeadModalContext.Provider>
  );
};
