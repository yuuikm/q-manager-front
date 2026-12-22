import { type FC, type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from 'store/hooks';
import { FAQ_ENDPOINTS } from 'constants/endpoints';
import { ROUTES } from 'constants/routes';

interface LeadFormProps {
  source: string;
  context?: string;
  submitLabel?: string;
  onSuccess?: () => void;
}

export const leadInputClass =
  'w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100';

export const ConsentCheckbox: FC<{ checked: boolean; onChange: (value: boolean) => void }> = ({ checked, onChange }) => (
  <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
    <input
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-brand-700"
    />
    <span>
      Согласен на{' '}
      <Link to={ROUTES.PERSONAL_DATA} target="_blank" className="font-semibold text-brand-700 hover:underline">
        сбор и обработку персональных данных
      </Link>{' '}
      в соответствии с{' '}
      <Link to={ROUTES.PRIVACY_POLICY} target="_blank" className="font-semibold text-brand-700 hover:underline">
        политикой конфиденциальности
      </Link>
    </span>
  </label>
);

const LeadForm: FC<LeadFormProps> = ({ source, context, submitLabel = 'Отправить заявку', onSuccess }) => {
  const user = useAppSelector((state) => state.auth.user);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setEmail((value) => value || user.email || '');
    setPhone((value) => value || user.phone || '');
  }, [user]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!consent) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(FAQ_ENDPOINTS.LEADS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          type: 'request',
          name: name.trim() || undefined,
          phone: phone.trim(),
          email: email.trim() || undefined,
          question: message.trim() || undefined,
          context,
          source,
          consent: true,
        }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || 'Не удалось отправить заявку');
      }
      setSent(true);
      setName('');
      setMessage('');
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось отправить заявку');
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-emerald-100 bg-emerald-50 px-6 py-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <span className="material-symbols-outlined">check_circle</span>
        </div>
        <p className="mt-4 text-base font-bold text-slate-900">Заявка отправлена</p>
        <p className="mt-1 text-sm text-slate-600">Специалист свяжется с вами в рабочее время.</p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setConsent(false);
          }}
          className="mt-5 text-sm font-semibold text-brand-700 hover:text-brand-800"
        >
          Отправить ещё одну заявку
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">Ваше имя</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Как к вам обращаться" className={leadInputClass} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Телефон <span className="text-red-500">*</span>
          </span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+7 (___) ___-__-__"
            type="tel"
            required
            className={leadInputClass}
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-slate-700">Email</span>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.kz"
          type="email"
          className={leadInputClass}
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-slate-700">
          Сообщение <span className="font-normal text-slate-400">(необязательно)</span>
        </span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          placeholder="Опишите ваш вопрос или задачу"
          className={`${leadInputClass} resize-none`}
        />
      </label>
      <ConsentCheckbox checked={consent} onChange={setConsent} />
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          <span className="material-symbols-outlined text-[18px]">error</span>
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={!consent || submitting}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
      >
        <span className="material-symbols-outlined text-[18px]">{submitting ? 'progress_activity' : 'send'}</span>
        {submitting ? 'Отправляем...' : submitLabel}
      </button>
    </form>
  );
};

export default LeadForm;
