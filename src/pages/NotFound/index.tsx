import { Link } from 'react-router-dom';
import { ROUTES } from 'constants/routes';

const LINKS = [
  { label: 'Курсы и обучение', to: ROUTES.COURSES, icon: 'school' },
  { label: 'База документов', to: ROUTES.DOCUMENTS, icon: 'folder_copy' },
  { label: 'Внедрение ISO', to: ROUTES.CONSULTATION_DEVELOPMENT, icon: 'verified' },
  { label: 'Контакты', to: ROUTES.CONTACT, icon: 'call' },
];

const NotFound = () => (
  <section className="bg-[#F8FAFC] px-4 py-24">
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-bold uppercase tracking-wider text-brand-700">Ошибка 404</p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Страница не найдена</h1>
      <p className="mt-4 text-base text-slate-600">
        Возможно, страница была удалена или адрес указан с ошибкой. Перейдите в нужный раздел:
      </p>
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {LINKS.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-semibold text-slate-800 transition-colors hover:border-brand-200 hover:text-brand-700"
          >
            <span className="material-symbols-outlined text-brand-700">{link.icon}</span>
            {link.label}
          </Link>
        ))}
      </div>
      <Link to={ROUTES.HOME} className="mt-8 inline-flex rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800">
        На главную
      </Link>
    </div>
  </section>
);

export default NotFound;
