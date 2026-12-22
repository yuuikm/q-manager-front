import { type FC, type FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { Course, CourseFormat } from 'api/courses';
import { ConsentCheckbox, leadInputClass } from 'components/shared/LeadForm';
import Breadcrumbs from 'components/ui/Breadcrumbs';
import { EmptyState, PageLoader } from 'components/ui/StateBlocks';
import { API_BASE_URL } from 'constants/endpoints';
import { COURSE_FORMATS, getCourseFormats } from 'constants/courseFormats';
import { ROUTES, routeHelpers } from 'constants/routes';
import { useAppSelector } from 'store/hooks';
import { ORDER_STATUS, type PaymentStatus, notifyOrdersChanged, useOrders } from 'hooks/useOrders';
import { formatPrice, stripHtml } from 'utils/format';

type ItemType = 'course' | 'document';

interface CheckoutItem {
  id: number;
  title: string;
  type: ItemType;
  price: number | string;
  description?: string;
  category?: string;
  formats: CourseFormat[];
}

const STEPS = [
  { icon: 'edit_note', title: 'Заявка', text: 'Вы оставляете контактные данные' },
  { icon: 'contract', title: 'Договор и счёт', text: 'Менеджер связывается и оформляет документы' },
  { icon: 'lock_open', title: 'Доступ', text: 'После оплаты материалы открываются в личном кабинете' },
];

const Checkout: FC = () => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') as ItemType | null;
  const id = Number(searchParams.get('id'));
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const [item, setItem] = useState<CheckoutItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');
  const [format, setFormat] = useState<CourseFormat | null>(null);
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [conflictStatus, setConflictStatus] = useState<PaymentStatus | null>(null);
  const orders = useOrders();
  const knownStatus = type === 'course' ? orders.courseStatus(id) : type === 'document' ? orders.documentStatus(id) : null;
  const existingStatus = submitted ? null : conflictStatus ?? knownStatus;

  useEffect(() => {
    if (!user) return;
    setFirstName((value) => value || user.first_name || '');
    setLastName((value) => value || user.last_name || '');
    setEmail((value) => value || user.email || '');
    setPhone((value) => value || user.phone || '');
  }, [user]);

  useEffect(() => {
    if ((type !== 'course' && type !== 'document') || !id) {
      setLoadError('Неверные параметры заявки');
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`${API_BASE_URL}/${type === 'course' ? 'courses' : 'documents'}/${id}`, { headers: { Accept: 'application/json' } })
      .then((response) => {
        if (!response.ok) throw new Error(type === 'course' ? 'Курс не найден' : 'Документ не найден');
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        const formats = type === 'course' ? getCourseFormats(data as Course) : [];
        const requested = searchParams.get('format') as CourseFormat | null;
        setFormat(requested && formats.includes(requested) ? requested : formats[0] ?? null);
        setItem({
          id: data.id,
          title: data.title,
          type,
          price: data.price ?? 0,
          description: stripHtml(data.description),
          category: data.category?.name,
          formats,
        });
      })
      .catch((err: Error) => !cancelled && setLoadError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [type, id, searchParams]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!item || !consent) return;
    if (item.type === 'document' && !isAuthenticated) {
      window.dispatchEvent(new CustomEvent('showAuthModal', { detail: { type: 'login' } }));
      return;
    }
    setSubmitting(true);
    setError(null);
    const token = localStorage.getItem('auth_token');
    const noteParts = [format ? `Формат: ${COURSE_FORMATS[format].label}` : '', notes.trim()].filter(Boolean);
    try {
      const response = await fetch(
        `${API_BASE_URL}/${item.type === 'course' ? `courses/${item.id}/enroll` : `documents/${item.id}/purchase`}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            phone: phone.trim(),
            email: email.trim(),
            company: company.trim() || null,
            notes: noteParts.join('\n') || null,
          }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (response.status === 409) {
        setConflictStatus((data.payment_status as PaymentStatus) || 'created');
        setError(data.message || null);
        return;
      }
      if (!response.ok) {
        const firstError = data.errors ? (Object.values(data.errors)[0] as string[])[0] : null;
        throw new Error(firstError || data.message || 'Не удалось отправить заявку');
      }
      setSubmitted(true);
      notifyOrdersChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось отправить заявку');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;

  if (loadError || !item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon="error"
          title={loadError ?? 'Заявка недоступна'}
          description="Вернитесь в каталог и выберите курс или документ."
          action={
            <Link to={ROUTES.COURSES} className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800">
              Каталог курсов
            </Link>
          }
        />
      </div>
    );
  }

  const isCourse = item.type === 'course';
  const parent = isCourse
    ? { label: 'Обучение', to: ROUTES.COURSES, detail: routeHelpers.courseDetail(item.id) }
    : { label: 'База документов', to: ROUTES.DOCUMENTS, detail: routeHelpers.documentDetail(item.id) };
  const canSubmit = consent && firstName.trim() && lastName.trim() && phone.trim() && email.trim() && !submitting;

  return (
    <div className="bg-[#F8FAFC]">
      <Breadcrumbs
        items={[
          { label: parent.label, to: parent.to },
          { label: item.title, to: parent.detail },
          { label: isCourse ? 'Запись на курс' : 'Оформление заказа' },
        ]}
      />

      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand-700/30 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(148,163,184,0.12)_1px,transparent_0)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-200">
            <span className="material-symbols-outlined text-[15px]">{isCourse ? 'how_to_reg' : 'shopping_bag'}</span>
            {isCourse ? 'Запись на обучение' : 'Оформление заказа'}
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            {isCourse ? 'Заявка на курс' : 'Заказ документа'}
          </h1>
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <div key={step.title} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    index === 0 || submitted ? 'bg-brand-600 text-white' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{step.icon}</span>
                </span>
                <span>
                  <span className="block text-sm font-bold">
                    {index + 1}. {step.title}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-400">{step.text}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {existingStatus ? (
            <div className="animate-fade-in py-6 text-center">
              <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full border ${ORDER_STATUS[existingStatus].badge}`}>
                <span className="material-symbols-outlined text-[34px]">{ORDER_STATUS[existingStatus].icon}</span>
              </div>
              <h2 className="mt-5 text-2xl font-bold text-slate-900">
                {existingStatus === 'paid'
                  ? isCourse
                    ? 'Вы уже записаны на этот курс'
                    : 'Документ уже куплен'
                  : isCourse
                    ? 'Заявка на этот курс уже оформлена'
                    : 'Заказ на этот документ уже оформлен'}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                Статус: <span className="font-semibold">{ORDER_STATUS[existingStatus].label}</span>. {error && conflictStatus ? error : ORDER_STATUS[existingStatus].hint}
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                {existingStatus === 'paid' && isCourse ? (
                  <Link
                    to={`/learn/${item.id}`}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <span className="material-symbols-outlined text-[18px]">play_circle</span>
                    Перейти к обучению
                  </Link>
                ) : isAuthenticated ? (
                  <Link
                    to={`${ROUTES.PROFILE}?tab=${isCourse ? 'courses' : 'documents'}`}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800"
                  >
                    <span className="material-symbols-outlined text-[18px]">account_circle</span>
                    Открыть в личном кабинете
                  </Link>
                ) : null}
                <Link
                  to={parent.to}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Вернуться в каталог
                </Link>
              </div>
            </div>
          ) : submitted ? (
            <div className="animate-fade-in py-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <span className="material-symbols-outlined icon-filled text-[36px]">check_circle</span>
              </div>
              <h2 className="mt-5 text-2xl font-bold text-slate-900">Заявка отправлена</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                Менеджер свяжется с вами, чтобы подтвердить детали и оформить договор. Статус заявки
                {isAuthenticated ? ' отображается в личном кабинете.' : ' можно отслеживать в личном кабинете после входа.'}
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                {isAuthenticated ? (
                  <Link
                    to={`${ROUTES.PROFILE}?tab=${isCourse ? 'courses' : 'documents'}`}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800"
                  >
                    <span className="material-symbols-outlined text-[18px]">account_circle</span>
                    Личный кабинет
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('showAuthModal', { detail: { type: 'register' } }))}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800"
                  >
                    <span className="material-symbols-outlined text-[18px]">person_add</span>
                    Создать кабинет
                  </button>
                )}
                <Link
                  to={parent.to}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Вернуться в каталог
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Контактные данные</h2>
                <p className="mt-1 text-sm text-slate-500">Поля со звёздочкой обязательны для заполнения</p>
              </div>

              {isCourse && item.formats.length > 1 && (
                <div>
                  <p className="mb-2 text-sm font-semibold text-slate-700">Формат обучения</p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {item.formats.map((option) => {
                      const active = option === format;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setFormat(option)}
                          className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm font-semibold transition-colors ${
                            active ? 'border-brand-600 bg-brand-50 text-brand-800 ring-1 ring-brand-600' : 'border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <span className={`material-symbols-outlined text-[20px] ${active ? 'text-brand-700' : 'text-slate-400'}`}>
                            {COURSE_FORMATS[option].icon}
                          </span>
                          {COURSE_FORMATS[option].short}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Имя *</span>
                  <input value={firstName} onChange={(e) => setFirstName(e.target.value)} required className={leadInputClass} placeholder="Иван" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Фамилия *</span>
                  <input value={lastName} onChange={(e) => setLastName(e.target.value)} required className={leadInputClass} placeholder="Иванов" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Телефон *</span>
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required className={leadInputClass} placeholder="+7 (700) 000-00-00" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Email *</span>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={leadInputClass} placeholder="name@company.kz" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Компания</span>
                  <input value={company} onChange={(e) => setCompany(e.target.value)} className={leadInputClass} placeholder="Для оформления договора с юридическим лицом" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Комментарий</span>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className={`${leadInputClass} resize-none`}
                    placeholder={isCourse ? 'Количество слушателей, удобные даты' : 'Пожелания к документу'}
                  />
                </label>
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-6">
                <ConsentCheckbox checked={consent} onChange={setConsent} />
                {!isCourse && !isAuthenticated && (
                  <p className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                    <span className="material-symbols-outlined text-[18px]">info</span>
                    Для покупки документа войдите в личный кабинет: файл станет доступен для скачивания там.
                  </p>
                )}
                {error && (
                  <p className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    <span className="material-symbols-outlined text-[18px]">error</span>
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3.5 text-base font-semibold text-white shadow-md shadow-brand-700/20 transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                >
                  <span className="material-symbols-outlined text-[20px]">{submitting ? 'progress_activity' : 'send'}</span>
                  {submitting ? 'Отправляем...' : isCourse ? 'Записаться на курс' : 'Оформить заказ'}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{isCourse ? 'Курс' : 'Документ'}</p>
            {item.category && (
              <span className="mt-3 inline-block rounded-md border border-brand-100 bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                {item.category}
              </span>
            )}
            <Link to={parent.detail} className="mt-2 block text-lg font-bold leading-snug text-slate-900 hover:text-brand-700">
              {item.title}
            </Link>
            {item.description && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{item.description}</p>}
            {format && (
              <p className="mt-4 flex items-center gap-2 text-sm text-slate-700">
                <span className="material-symbols-outlined text-[18px] text-brand-700">{COURSE_FORMATS[format].icon}</span>
                {COURSE_FORMATS[format].label}
              </p>
            )}
            <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-5">
              <span className="text-sm text-slate-500">Стоимость</span>
              <span className="whitespace-nowrap text-2xl font-extrabold tracking-tight text-brand-700">{formatPrice(item.price)}</span>
            </div>
            <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-600">
              <li className="flex gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-slate-400">description</span>
                Договор и счёт для юридических лиц
              </li>
              <li className="flex gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-slate-400">gavel</span>
                <span>
                  Условия —{' '}
                  <Link to={ROUTES.PUBLIC_OFFER} target="_blank" className="font-semibold text-brand-700 hover:underline">
                    публичная оферта
                  </Link>
                </span>
              </li>
              {isCourse && (
                <li className="flex gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-emerald-600">workspace_premium</span>
                  Именной сертификат с QR-проверкой
                </li>
              )}
            </ul>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default Checkout;
