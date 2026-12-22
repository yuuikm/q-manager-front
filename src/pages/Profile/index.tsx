import { type FC, type FormEvent, type ReactNode, useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { useAppDispatch, useAppSelector } from 'store/hooks';
import { checkAuth, getCurrentUser, logout } from 'store/authSlice';
import { COURSE_ENDPOINTS, DOCUMENT_ENDPOINTS } from 'constants/endpoints';
import { authAPI } from 'api/auth';
import { coursesAPI, type Certificate } from 'api/courses';
import { documentsAPI, type PublicDocument } from 'api/documents';
import { leadInputClass } from 'components/shared/LeadForm';
import { ORDER_STATUS as PAYMENT_STATUS, type PaymentStatus } from 'hooks/useOrders';
import Toast from 'components/shared/Toast';
import Breadcrumbs from 'components/ui/Breadcrumbs';
import { EmptyState } from 'components/ui/StateBlocks';
import { COURSE_FORMATS, getCourseFormats } from 'constants/courseFormats';
import { ROUTES, generateRoute, routeHelpers } from 'constants/routes';
import { formatDate, formatPrice, pluralize } from 'utils/format';

type TabKey = 'courses' | 'documents' | 'certificates' | 'settings';

interface Purchase {
  id: number;
  document: PublicDocument & { category?: { id: number; name: string } | null };
  price_paid: number;
  payment_status: PaymentStatus;
  purchased_at: string;
}

interface Enrollment {
  id: number;
  course: {
    id: number;
    title: string;
    type: string[] | string;
    price: number;
    category: { id: number; name: string } | null;
  };
  payment_status: PaymentStatus;
  enrolled_at: string;
}

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'courses', label: 'Мои курсы', icon: 'school' },
  { key: 'documents', label: 'Мои документы', icon: 'description' },
  { key: 'certificates', label: 'Сертификаты', icon: 'workspace_premium' },
  { key: 'settings', label: 'Личные данные', icon: 'manage_accounts' },
];

const authorizedJson = async <T,>(url: string): Promise<T | null> => {
  const token = localStorage.getItem('auth_token');
  if (!token) return null;
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
  return response.ok ? response.json() : null;
};

const StatusBadge: FC<{ status: PaymentStatus }> = ({ status }) => {
  const meta = PAYMENT_STATUS[status] ?? PAYMENT_STATUS.created;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-bold ${meta.badge}`}>
      <span className="material-symbols-outlined text-[14px]">{meta.icon}</span>
      {meta.label}
    </span>
  );
};

const Panel: FC<{ title: string; subtitle?: string; action?: ReactNode; children: ReactNode }> = ({ title, subtitle, action, children }) => (
  <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
    <div className="p-6">{children}</div>
  </section>
);

const ListSkeleton: FC = () => (
  <div className="space-y-3">
    {[1, 2, 3].map((item) => (
      <div key={item} className="h-24 animate-pulse rounded-xl bg-slate-100" />
    ))}
  </div>
);

const Profile: FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
  const requestedTab = searchParams.get('tab') as TabKey | null;
  const activeTab: TabKey = requestedTab && TABS.some((tab) => tab.key === requestedTab) ? requestedTab : 'courses';

  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState({ courses: true, documents: true, certificates: true });
  const [toast, setToast] = useState<string | null>(null);

  const [form, setForm] = useState({ first_name: '', last_name: '', phone: '', email: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setForm({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      phone: user.phone || '',
      email: user.email || '',
    });
  }, [user]);

  const loadData = useCallback(() => {
    authorizedJson<{ enrollments?: Enrollment[] }>(COURSE_ENDPOINTS.USER_ENROLLED_COURSES)
      .then((data) => setEnrollments(data?.enrollments ?? []))
      .finally(() => setLoading((state) => ({ ...state, courses: false })));
    authorizedJson<{ purchases?: Purchase[] }>(DOCUMENT_ENDPOINTS.USER_PURCHASED_DOCUMENTS)
      .then((data) => setPurchases(data?.purchases ?? []))
      .finally(() => setLoading((state) => ({ ...state, documents: false })));
    coursesAPI
      .getCertificates()
      .then(async (list) => {
        setCertificates(list);
        const entries = await Promise.all(
          list.map(async (item) => [
            item.certificate_number,
            await QRCode.toDataURL(`${window.location.origin}${routeHelpers.certificate(item.certificate_number)}`, { width: 160, margin: 1 }),
          ]),
        );
        setQrCodes(Object.fromEntries(entries));
      })
      .catch(() => setCertificates([]))
      .finally(() => setLoading((state) => ({ ...state, certificates: false })));
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('auth_token')) {
      navigate(ROUTES.LOGIN);
      return;
    }
    dispatch(checkAuth());
    dispatch(getCurrentUser());
    loadData();
  }, [dispatch, navigate, loadData]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) navigate(ROUTES.LOGIN);
  }, [isAuthenticated, isLoading, navigate]);

  const selectTab = (tab: TabKey) => setSearchParams(tab === 'courses' ? {} : { tab });

  const handleDownload = async (document: PublicDocument) => {
    try {
      await documentsAPI.download(document);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Не удалось скачать документ');
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await authAPI.updateProfile({
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      });
      dispatch(getCurrentUser());
      setToast('Данные профиля сохранены');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Не удалось сохранить данные');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await dispatch(logout());
    navigate(ROUTES.HOME);
  };

  const copyLink = async (number: string) => {
    await navigator.clipboard.writeText(`${window.location.origin}${routeHelpers.certificate(number)}`);
    setToast('Ссылка на сертификат скопирована');
  };

  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.username || 'Пользователь';
  const initials =
    ((user?.first_name?.[0] ?? '') + (user?.last_name?.[0] ?? '')).toUpperCase() || (user?.username?.[0] ?? 'U').toUpperCase();
  const paidCourses = enrollments.filter((item) => item.payment_status === 'paid').length;
  const paidDocuments = purchases.filter((item) => item.payment_status === 'paid').length;

  const counters: Record<TabKey, number | null> = {
    courses: enrollments.length,
    documents: purchases.length,
    certificates: certificates.length,
    settings: null,
  };

  const stats = [
    { icon: 'school', value: enrollments.length, label: pluralize(enrollments.length, ['курс', 'курса', 'курсов']), caption: `${paidCourses} с открытым доступом` },
    { icon: 'description', value: purchases.length, label: pluralize(purchases.length, ['документ', 'документа', 'документов']), caption: `${paidDocuments} доступно для скачивания` },
    { icon: 'workspace_premium', value: certificates.length, label: pluralize(certificates.length, ['сертификат', 'сертификата', 'сертификатов']), caption: 'С QR-проверкой подлинности' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Breadcrumbs items={[{ label: 'Личный кабинет' }]} />

      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand-700/30 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(148,163,184,0.12)_1px,transparent_0)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-5">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-extrabold shadow-lg shadow-brand-900/40">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-200">Личный кабинет</p>
                <h1 className="mt-1 truncate text-2xl font-extrabold tracking-tight sm:text-3xl">{fullName}</h1>
                <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400">
                  {user?.email && (
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">mail</span>
                      {user.email}
                    </span>
                  )}
                  {user?.phone && (
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">call</span>
                      {user.phone}
                    </span>
                  )}
                  {user?.created_at && (
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">event</span>С нами с {formatDate(user.created_at)}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10 md:self-auto"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              Выйти
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.icon} className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-500/15 text-brand-200">
                  <span className="material-symbols-outlined">{stat.icon}</span>
                </span>
                <div>
                  <p className="text-lg font-extrabold">
                    {stat.value} <span className="text-sm font-semibold text-slate-300">{stat.label}</span>
                  </p>
                  <p className="text-xs text-slate-400">{stat.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
        <nav className="no-scrollbar flex gap-2 overflow-x-auto lg:sticky lg:top-24 lg:flex-col lg:self-start lg:overflow-visible">
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => selectTab(tab.key)}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                  active ? 'bg-brand-700 text-white shadow-sm' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className={`material-symbols-outlined text-[20px] ${active ? '' : 'text-slate-400'}`}>{tab.icon}</span>
                <span className="flex-1 text-left">{tab.label}</span>
                {counters[tab.key] !== null && (
                  <span className={`rounded-full px-2 text-xs font-bold ${active ? 'bg-white/20' : 'bg-slate-100 text-slate-600'}`}>
                    {counters[tab.key]}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0 animate-fade-in" key={activeTab}>
          {activeTab === 'courses' && (
            <Panel
              title="Мои курсы"
              subtitle="Заявки на обучение и курсы с открытым доступом"
              action={
                <Link to={ROUTES.COURSES} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800">
                  Каталог курсов
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
              }
            >
              {loading.courses ? (
                <ListSkeleton />
              ) : enrollments.length === 0 ? (
                <EmptyState
                  icon="school"
                  title="Вы ещё не записаны на курсы"
                  description="Выберите программу в каталоге: после записи и оплаты курс появится здесь."
                  action={
                    <Link to={ROUTES.COURSES} className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800">
                      Выбрать курс
                    </Link>
                  }
                />
              ) : (
                <ul className="space-y-3">
                  {enrollments.map((item) => {
                    const paid = item.payment_status === 'paid';
                    const formats = getCourseFormats({ type: item.course.type as never });
                    return (
                      <li key={item.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 p-5 transition-colors hover:border-brand-200 md:flex-row md:items-center">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                          <span className="material-symbols-outlined">school</span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={item.payment_status} />
                            {item.course.category?.name && <span className="text-xs font-semibold text-slate-500">{item.course.category.name}</span>}
                          </div>
                          <Link to={routeHelpers.courseDetail(item.course.id)} className="mt-1.5 block font-bold leading-snug text-slate-900 hover:text-brand-700">
                            {item.course.title}
                          </Link>
                          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span>Заявка от {formatDate(item.enrolled_at)}</span>
                            {formats.length > 0 && <span>{formats.map((format) => COURSE_FORMATS[format].short).join(' · ')}</span>}
                            {!paid && <span>{PAYMENT_STATUS[item.payment_status]?.hint}</span>}
                          </p>
                        </div>
                        {paid ? (
                          <Link
                            to={generateRoute(ROUTES.LEARN_COURSE, { id: item.course.id })}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-800"
                          >
                            <span className="material-symbols-outlined text-[18px]">play_circle</span>
                            Перейти к обучению
                          </Link>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-500">
                            <span className="material-symbols-outlined text-[18px]">lock</span>
                            Доступ после оплаты
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          )}

          {activeTab === 'documents' && (
            <Panel
              title="Мои документы"
              subtitle="Купленные регламенты и шаблоны"
              action={
                <Link to={ROUTES.DOCUMENTS} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800">
                  База документов
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
              }
            >
              {loading.documents ? (
                <ListSkeleton />
              ) : purchases.length === 0 ? (
                <EmptyState
                  icon="description"
                  title="Купленных документов пока нет"
                  description="Регламенты и шаблоны из базы документов после оплаты будут доступны для скачивания здесь."
                  action={
                    <Link to={ROUTES.DOCUMENTS} className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800">
                      Открыть базу документов
                    </Link>
                  }
                />
              ) : (
                <ul className="space-y-3">
                  {purchases.map((item) => {
                    const paid = item.payment_status === 'paid';
                    return (
                      <li key={item.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 p-5 transition-colors hover:border-brand-200 md:flex-row md:items-center">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                          <span className="material-symbols-outlined">description</span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={item.payment_status} />
                            {item.document.category?.name && <span className="text-xs font-semibold text-slate-500">{item.document.category.name}</span>}
                          </div>
                          <Link to={routeHelpers.documentDetail(item.document.id)} className="mt-1.5 block font-bold leading-snug text-slate-900 hover:text-brand-700">
                            {item.document.title}
                          </Link>
                          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span>Заказ от {formatDate(item.purchased_at)}</span>
                            <span>{formatPrice(item.price_paid)}</span>
                            {!paid && <span>{PAYMENT_STATUS[item.payment_status]?.hint}</span>}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={!paid}
                          onClick={() => handleDownload(item.document)}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 disabled:shadow-none"
                        >
                          <span className="material-symbols-outlined text-[18px]">{paid ? 'download' : 'lock'}</span>
                          {paid ? 'Скачать' : 'Доступ после оплаты'}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          )}

          {activeTab === 'certificates' && (
            <Panel title="Сертификаты" subtitle="Подлинность проверяется по QR-коду или номеру сертификата">
              {loading.certificates ? (
                <ListSkeleton />
              ) : certificates.length === 0 ? (
                <EmptyState
                  icon="workspace_premium"
                  title="Сертификатов пока нет"
                  description="Сертификат выдаётся автоматически после успешного прохождения итогового тестирования."
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  {certificates.map((item) => {
                    const link = routeHelpers.certificate(item.certificate_number);
                    return (
                      <article key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200">
                        <div className="flex gap-4 bg-gradient-to-br from-brand-800 to-slate-950 p-5 text-white">
                          <div className="min-w-0 flex-1">
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-100">
                              <span className="material-symbols-outlined text-[13px]">verified</span>
                              {item.is_valid ? 'Действителен' : 'Аннулирован'}
                            </span>
                            <h3 className="mt-3 line-clamp-3 font-bold leading-snug">{item.course.title}</h3>
                            <p className="mt-3 font-mono text-xs text-brand-100/70">{item.certificate_number}</p>
                          </div>
                          {qrCodes[item.certificate_number] && (
                            <img src={qrCodes[item.certificate_number]} alt="QR-код сертификата" className="h-24 w-24 shrink-0 rounded-lg bg-white p-1" />
                          )}
                        </div>
                        <div className="flex flex-1 flex-col gap-4 p-5">
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-xs text-slate-500">Итоговый балл</p>
                              <p className="font-bold text-emerald-600">{item.final_score}%</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500">Дата выдачи</p>
                              <p className="font-bold text-slate-900">{formatDate(item.issued_at)}</p>
                            </div>
                          </div>
                          <div className="mt-auto grid grid-cols-3 gap-2">
                            <Link
                              to={link}
                              target="_blank"
                              className="flex items-center justify-center gap-1 rounded-lg bg-brand-700 px-2 py-2 text-xs font-semibold text-white hover:bg-brand-800"
                            >
                              <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                              Открыть
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                const popup = window.open(link, '_blank');
                                if (popup) popup.addEventListener('load', () => popup.print());
                              }}
                              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <span className="material-symbols-outlined text-[16px]">print</span>
                              Печать
                            </button>
                            <button
                              type="button"
                              onClick={() => copyLink(item.certificate_number)}
                              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <span className="material-symbols-outlined text-[16px]">link</span>
                              Ссылка
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </Panel>
          )}

          {activeTab === 'settings' && (
            <Panel title="Личные данные" subtitle="Используются для договоров, заявок и в именных сертификатах">
              <form onSubmit={handleSave} className="max-w-2xl space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-slate-700">Имя</span>
                    <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className={leadInputClass} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-slate-700">Фамилия</span>
                    <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className={leadInputClass} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-slate-700">Телефон</span>
                    <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={leadInputClass} placeholder="+7 (700) 000-00-00" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-slate-700">Email</span>
                    <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={leadInputClass} />
                  </label>
                </div>
                <p className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-600">
                  <span className="material-symbols-outlined text-[18px] text-slate-400">info</span>
                  Имя и фамилия печатаются в сертификате так, как указаны здесь. Логин: {user?.username}
                </p>
                {formError && (
                  <p className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    <span className="material-symbols-outlined text-[18px]">error</span>
                    {formError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-800 disabled:bg-slate-300"
                >
                  <span className="material-symbols-outlined text-[18px]">{saving ? 'progress_activity' : 'save'}</span>
                  {saving ? 'Сохраняем...' : 'Сохранить изменения'}
                </button>
              </form>
            </Panel>
          )}
        </div>
      </div>

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Profile;
