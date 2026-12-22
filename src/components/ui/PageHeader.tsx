import { type FC, type ReactNode } from 'react';
import Breadcrumbs, { type Breadcrumb } from './Breadcrumbs';

export type { Breadcrumb };

interface PageHeaderProps {
  title: string;
  tag?: string;
  subtitle?: ReactNode;
  breadcrumbs?: Breadcrumb[];
  actions?: ReactNode;
  children?: ReactNode;
}

const PageHeader: FC<PageHeaderProps> = ({ title, tag, subtitle, breadcrumbs, actions, children }) => (
  <>
  {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
  <section className="relative overflow-hidden border-b border-slate-200 bg-white">
    <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl" />
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,#e2e8f0_1px,transparent_0)] [background-size:24px_24px] opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
    <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          {tag && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
              {tag}
            </span>
          )}
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
          {subtitle && <div className="mt-3 text-base leading-relaxed text-slate-600">{subtitle}</div>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  </section>
  </>
);

export default PageHeader;
