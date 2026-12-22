import { type FC } from 'react';
import LeadForm from 'components/shared/LeadForm';

export interface LeadFeature {
  icon: string;
  title: string;
  text?: string;
}

interface LeadRequestSectionProps {
  tag: string;
  tagIcon?: string;
  title: string;
  description: string;
  features?: LeadFeature[];
  formTitle: string;
  formSubtitle: string;
  source: string;
  context?: string;
  variant?: 'brand' | 'dark';
  featureLayout?: 'grid' | 'list';
}

const LeadRequestSection: FC<LeadRequestSectionProps> = ({
  tag,
  tagIcon = 'edit_document',
  title,
  description,
  features = [],
  formTitle,
  formSubtitle,
  source,
  context,
  variant = 'brand',
  featureLayout = 'grid',
}) => {
  const backgroundClass =
    variant === 'brand'
      ? 'bg-gradient-to-br from-brand-800 via-brand-900 to-slate-950'
      : 'bg-gradient-to-br from-slate-900 via-slate-950 to-brand-950';

  return (
    <section className="bg-[#F8FAFC] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className={`relative overflow-hidden rounded-3xl ${backgroundClass} px-6 py-10 shadow-2xl sm:px-10 lg:px-14 lg:py-14`}>
          <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
            <div className="text-white">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-100">
                <span className="material-symbols-outlined text-[15px]">{tagIcon}</span>
                {tag}
              </span>
              <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-brand-100/80">{description}</p>
              {features.length > 0 &&
                (featureLayout === 'grid' ? (
                  <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {features.map((feature) => (
                      <div key={feature.title} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-4">
                        <span className="material-symbols-outlined text-[22px] text-brand-200">{feature.icon}</span>
                        <div>
                          <p className="text-sm font-bold text-white">{feature.title}</p>
                          {feature.text && <p className="mt-0.5 text-xs leading-relaxed text-brand-100/70">{feature.text}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <ul className="mt-8 space-y-3">
                    {features.map((feature) => (
                      <li key={feature.title} className="flex items-start gap-3 text-sm text-slate-200">
                        <span className="material-symbols-outlined text-[20px] text-emerald-400">{feature.icon}</span>
                        <span>{feature.title}</span>
                      </li>
                    ))}
                  </ul>
                ))}
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-xl sm:p-8">
              <h3 className="text-xl font-bold text-slate-900">{formTitle}</h3>
              <p className="mb-6 mt-1 text-sm text-slate-500">{formSubtitle}</p>
              <LeadForm source={source} context={context} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LeadRequestSection;
