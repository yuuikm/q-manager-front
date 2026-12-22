import { type FC } from 'react';
import LeadForm from 'components/shared/LeadForm';
import { CALLBACK_FEATURES, CALLBACK_HEADER } from './config';

const CallbackBlock: FC = () => (
  <section className="bg-gradient-to-r from-brand-900 via-brand-800 to-brand-950 py-14 text-white" id="callback-block">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <span className="self-start rounded border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">
            {CALLBACK_HEADER.discountBadge}
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{CALLBACK_HEADER.title}</h2>
          <p className="max-w-xl text-sm leading-relaxed text-brand-100">{CALLBACK_HEADER.subtitle}</p>
          <div className="grid grid-cols-1 gap-3 pt-2 text-xs font-medium text-brand-100 sm:grid-cols-3 sm:text-sm">
            {CALLBACK_FEATURES.map((feature) => (
              <div key={feature.id} className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-emerald-400">check_circle</span>
                <span>{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 text-slate-800 shadow-2xl lg:col-span-5">
          <h3 className="mb-1 text-xl font-bold text-slate-900">Свяжитесь с нами</h3>
          <p className="mb-5 text-xs text-slate-500">Опишите задачу в свободной форме, мы перезвоним в рабочее время</p>
          <LeadForm source="main_callback_block" />
        </div>
      </div>
    </div>
  </section>
);

export default CallbackBlock;
