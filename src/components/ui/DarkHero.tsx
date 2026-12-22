import { type FC, type ReactNode } from 'react';
import Breadcrumbs, { type Breadcrumb } from './Breadcrumbs';

interface DarkHeroProps {
  title: ReactNode;
  tag?: string;
  tagIcon?: string;
  subtitle?: ReactNode;
  breadcrumbs?: Breadcrumb[];
  aside?: ReactNode;
  children?: ReactNode;
}

const DarkHero: FC<DarkHeroProps> = ({ title, tag, tagIcon = 'verified_user', subtitle, breadcrumbs, aside, children }) => (
  <>
  {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
  <section className="relative overflow-hidden bg-slate-950 text-white">
    <div className="pointer-events-none absolute -right-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand-700/30 blur-3xl" />
    <div className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-brand-900/40 blur-3xl" />
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(148,163,184,0.12)_1px,transparent_0)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
    <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl">
          {tag && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-200">
              <span className="material-symbols-outlined text-[15px]">{tagIcon}</span>
              {tag}
            </span>
          )}
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">{title}</h1>
          {subtitle && <div className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">{subtitle}</div>}
        </div>
        {aside && <div className="w-full shrink-0 lg:w-80">{aside}</div>}
      </div>
      {children}
    </div>
  </section>
  </>
);

export const HeroStatCard: FC<{ icon: string; title: string; caption: string; tone?: 'brand' | 'emerald' }> = ({
  icon,
  title,
  caption,
  tone = 'brand',
}) => (
  <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
        tone === 'brand' ? 'bg-brand-600 text-white' : 'bg-emerald-500/15 text-emerald-400'
      }`}
    >
      <span className="material-symbols-outlined text-[22px]">{icon}</span>
    </div>
    <div className="min-w-0">
      <p className="text-base font-bold text-white">{title}</p>
      <p className="text-xs text-slate-400">{caption}</p>
    </div>
  </div>
);

export default DarkHero;

interface HeroSearchProps {
  value: string;
  placeholder: string;
  buttonLabel: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export const HeroSearch: FC<HeroSearchProps> = ({ value, placeholder, buttonLabel, onChange, onSubmit }) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      onSubmit();
    }}
    className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur sm:flex-row"
  >
    <label className="relative flex-1">
      <span className="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-300">
        search
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-xl border border-white/10 bg-slate-950/60 pl-12 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
      />
    </label>
    <button
      type="submit"
      className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
    >
      {buttonLabel}
      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
    </button>
  </form>
);

export const ActiveFilterChip: FC<{ label: string; onClear: () => void }> = ({ label, onClear }) => (
  <button
    type="button"
    onClick={onClear}
    className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100"
  >
    {label}
    <span className="material-symbols-outlined text-[18px]">close</span>
  </button>
);
