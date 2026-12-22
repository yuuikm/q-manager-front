import { type FC } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from 'components/ui/PageHeader';
import { formatDate } from 'utils/format';
import { LEGAL_DOCUMENTS, LEGAL_LINKS, type LegalDocumentKey } from './content';

const LegalPage: FC<{ documentKey: LegalDocumentKey }> = ({ documentKey }) => {
  const doc = LEGAL_DOCUMENTS[documentKey];

  return (
    <div className="bg-[#F8FAFC]">
      <PageHeader
        breadcrumbs={[{ label: doc.title }]}
        tag="Правовая информация"
        title={doc.title}
        subtitle={doc.subtitle}
      />
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:col-span-8">
          <p className="mb-8 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="material-symbols-outlined text-[16px]">update</span>
            Редакция от {formatDate(doc.updatedAt)}
          </p>
          <div className="space-y-8">
            {doc.sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-bold text-slate-900">{section.title}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                    {paragraph}
                  </p>
                ))}
                {section.items && (
                  <ul className="mt-3 space-y-2">
                    {section.items.map((item) => (
                      <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>

        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">Документы</h2>
            <nav className="space-y-1">
              {LEGAL_LINKS.map((link) => {
                const active = link.key === documentKey;
                return (
                  <Link
                    key={link.key}
                    to={link.path}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[20px] ${active ? 'icon-filled' : 'text-slate-400'}`}>
                      {LEGAL_DOCUMENTS[link.key].icon}
                    </span>
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default LegalPage;
