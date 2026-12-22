import { type FC } from 'react';
import Breadcrumbs from 'components/ui/Breadcrumbs';
import { useLeadModal } from 'components/shared/LeadModal';
import { HEADER_COMPANY_INFO, HEADER_PHONE } from 'pages/layout/Header/config';

interface ContentSection {
  id: string;
  title?: string;
  subtitle?: string;
  content?: string;
  type: 'paragraph' | 'mission' | 'values' | 'activities' | 'contact';
}

interface ActivityItem {
  title: string;
  description: string;
}

interface ValueItem {
  title: string;
  description: string;
  points?: string[];
}

interface ContactInfo {
  phone?: string;
  email?: string;
  address?: string;
}

interface ContentPageProps {
  heroTitle: string;
  heroSubtitle?: string;
  heroImage?: string;
  sections: ContentSection[];
  activities?: ActivityItem[];
  values?: ValueItem[];
  contactInfo?: ContactInfo;
  backgroundColor?: string;
}

const ACTIVITY_ICONS = ['fact_check', 'description', 'groups', 'search_check', 'verified', 'trending_up', 'school', 'handshake', 'insights'];

const SectionTitle: FC<{ title?: string }> = ({ title }) =>
  title ? <h2 className="mb-5 text-2xl font-bold tracking-tight text-slate-900">{title}</h2> : null;

const ContentPage: FC<ContentPageProps> = ({
  heroTitle,
  heroSubtitle,
  heroImage,
  sections,
  activities,
  values,
  contactInfo,
}) => {
  const { openLeadModal } = useLeadModal();
  const contactSection = sections.find((section) => section.type === 'contact');
  const bodySections = sections.filter((section) => section.type !== 'contact');

  const renderSection = (section: ContentSection) => {
    switch (section.type) {
      case 'mission':
        return (
          <section key={section.id}>
            <SectionTitle title={section.title} />
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {section.content
                ?.split('\n')
                .filter((point) => point.trim())
                .map((point) => (
                  <li key={point} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 shadow-sm">
                    <span className="material-symbols-outlined shrink-0 text-[20px] text-brand-700">check_circle</span>
                    {point.trim()}
                  </li>
                ))}
            </ul>
          </section>
        );

      case 'values':
        return (
          <section key={section.id}>
            <SectionTitle title={section.title} />
            {values && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {values.map((value) => (
                  <div key={value.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-base font-bold text-slate-900">{value.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{value.description}</p>
                    {value.points && (
                      <ul className="mt-4 space-y-2">
                        {value.points.map((point) => (
                          <li key={point} className="flex gap-2 text-sm text-slate-600">
                            <span className="material-symbols-outlined shrink-0 text-[18px] text-brand-600">check</span>
                            {point}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        );

      case 'activities':
        return (
          <section key={section.id}>
            <SectionTitle title={section.title} />
            {activities && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {activities.map((activity, index) => (
                  <div
                    key={activity.title}
                    className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-brand-200 hover:shadow-md"
                  >
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                      <span className="material-symbols-outlined text-[22px]">
                        {ACTIVITY_ICONS[index % ACTIVITY_ICONS.length]}
                      </span>
                    </div>
                    <h3 className="text-base font-bold leading-snug text-slate-900">{activity.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{activity.description}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        );

      default:
        return (
          <section key={section.id}>
            <SectionTitle title={section.title} />
            {section.subtitle && <h3 className="mb-3 text-lg font-semibold text-slate-800">{section.subtitle}</h3>}
            {section.content && <p className="text-base leading-relaxed text-slate-600">{section.content}</p>}
          </section>
        );
    }
  };

  const phone = contactInfo?.phone ?? HEADER_COMPANY_INFO.phone;
  const address = contactInfo?.address ?? HEADER_COMPANY_INFO.address;

  return (
    <div className="bg-[#F8FAFC]">
      <Breadcrumbs items={[{ label: heroTitle }]} />
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-14">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
              ТОО «ИнтерСерт Консалтинг ЦентрАзия»
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              {heroTitle}
            </h1>
            {heroSubtitle && <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">{heroSubtitle}</p>}
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openLeadModal({ title: 'Получить консультацию', context: heroTitle, source: 'content_page' })}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
              >
                Получить консультацию
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
              <a
                href={`tel:${HEADER_PHONE.raw}`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
              >
                <span className="material-symbols-outlined text-[18px] text-brand-600">call</span>
                {HEADER_PHONE.display}
              </a>
            </div>
          </div>
          {heroImage && (
            <div className="relative hidden h-80 overflow-hidden rounded-2xl shadow-xl shadow-slate-200 lg:col-span-5 lg:block">
              <img src={heroImage} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-12 lg:col-span-8">{bodySections.map(renderSection)}</div>

        <aside className="lg:col-span-4">
          <div className="space-y-5 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 p-6 text-white shadow-lg">
              <span className="material-symbols-outlined text-[28px] text-brand-300">support_agent</span>
              <h3 className="mt-3 text-lg font-bold">{contactSection?.subtitle || contactSection?.title || 'Нужна консультация?'}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {contactSection?.content || 'Расскажите о задаче — подберём программу обучения или формат консалтинга под ваше предприятие.'}
              </p>
              <button
                type="button"
                onClick={() => openLeadModal({ context: heroTitle, source: 'content_page' })}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-white py-2.5 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50"
              >
                Оставить заявку
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Контакты</h3>
              <ul className="mt-4 space-y-4 text-sm">
                <li className="flex gap-3">
                  <span className="material-symbols-outlined text-[20px] text-brand-700">call</span>
                  <a href={`tel:${HEADER_PHONE.raw}`} className="font-semibold text-slate-900 hover:text-brand-700">
                    {phone}
                  </a>
                </li>
                {contactInfo?.email && (
                  <li className="flex gap-3">
                    <span className="material-symbols-outlined text-[20px] text-brand-700">mail</span>
                    <a href={`mailto:${contactInfo.email}`} className="font-semibold text-slate-900 hover:text-brand-700">
                      {contactInfo.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-3">
                  <span className="material-symbols-outlined text-[20px] text-brand-700">location_on</span>
                  <span className="text-slate-700">{address}</span>
                </li>
                <li className="flex gap-3">
                  <span className="material-symbols-outlined text-[20px] text-brand-700">schedule</span>
                  <span className="text-slate-700">{HEADER_COMPANY_INFO.schedule}</span>
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ContentPage;
