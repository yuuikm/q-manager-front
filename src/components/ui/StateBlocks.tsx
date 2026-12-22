import { type FC, type ReactNode } from 'react';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export const EmptyState: FC<EmptyStateProps> = ({ icon = 'inbox', title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
      <span className="material-symbols-outlined">{icon}</span>
    </div>
    <p className="text-base font-semibold text-slate-900">{title}</p>
    {description && <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorState: FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-red-50/60 px-6 py-14 text-center">
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
      <span className="material-symbols-outlined">error</span>
    </div>
    <p className="text-base font-semibold text-slate-900">Не удалось загрузить данные</p>
    <p className="mt-1 text-sm text-slate-600">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
      >
        <span className="material-symbols-outlined text-[18px]">refresh</span>
        Повторить
      </button>
    )}
  </div>
);

export const PageLoader: FC = () => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-brand-100 border-t-brand-700" />
  </div>
);

export const CardSkeletonGrid: FC<{ count?: number; className?: string; itemClassName?: string }> = ({
  count = 6,
  className = 'grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3',
  itemClassName = 'h-64',
}) => (
  <div className={className}>
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className={`animate-pulse rounded-2xl border border-slate-200 bg-white ${itemClassName}`} />
    ))}
  </div>
);
