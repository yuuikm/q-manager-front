import { type FC, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { managerHelpAPI, type ManagerHelpItem } from 'api/managerHelp';
import { EmptyState, PageLoader } from 'components/ui/StateBlocks';
import { materialMeta } from 'components/cards/ManagerHelpCard';
import { ROUTES, routeHelpers } from 'constants/routes';
import Breadcrumbs from 'components/ui/Breadcrumbs';
import { useLeadModal } from 'components/shared/LeadModal';
import { formatDate, readingMinutes, storageUrl, textToHtml, youtubeEmbedUrl } from 'utils/format';

const ManagerHelpDetail: FC = () => {
  const { id } = useParams<{ id: string }>();
  const { openLeadModal } = useLeadModal();
  const [help, setHelp] = useState<ManagerHelpItem | null>(null);
  const [related, setRelated] = useState<ManagerHelpItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    managerHelpAPI
      .getHelp(id)
      .then((data) => {
        if (cancelled) return;
        setHelp(data);
        managerHelpAPI
          .getHelps({ category_id: data.category_id, per_page: 5, exclude: data.id })
          .then((page) => !cancelled && setRelated(page.data.filter((item) => item.id !== data.id).slice(0, 5)))
          .catch(() => !cancelled && setRelated([]));
      })
      .catch((err: Error) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    window.scrollTo({ top: 0 });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <PageLoader />;

  if (error || !help || !help.is_active) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon="menu_book"
          title="Материал не найден"
          description={error ?? 'Возможно, он был удалён или ещё не опубликован.'}
          action={
            <Link
              to={ROUTES.MANAGER_HELP}
              className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
            >
              Все материалы
            </Link>
          }
        />
      </div>
    );
  }

  const meta = materialMeta(help);
  const video = youtubeEmbedUrl(help.youtube_url);
  const fileUrl = storageUrl(help.file_path);
  const content = textToHtml(help.description);

  return (
    <div className="bg-[#F8FAFC]">
      <Breadcrumbs items={[{ label: 'В помощь менеджеру', to: ROUTES.MANAGER_HELP }, { label: help.title }]} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-8">
            <header className="border-b border-slate-100 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
                <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-bold ${meta.chipClass}`}>
                  <span className="material-symbols-outlined text-[16px]">{meta.icon}</span>
                  {meta.label}
                </span>
                {help.category && (
                  <Link
                    to={`${ROUTES.MANAGER_HELP}?category=${help.category.id}`}
                    className="rounded-full border border-brand-100 bg-brand-50 px-2.5 py-1 font-semibold text-brand-700 hover:bg-brand-100"
                  >
                    {help.category.name}
                  </Link>
                )}
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                  {formatDate(help.created_at)}
                </span>
                {content && (
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                    {readingMinutes(help.description)} мин чтения
                  </span>
                )}
              </div>
              <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">{help.title}</h1>
            </header>

            {video && (
              <div className="relative aspect-video bg-slate-900">
                <iframe
                  src={video}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={help.title}
                />
              </div>
            )}

            {content ? (
              <div className="rich-content p-6 sm:p-8" dangerouslySetInnerHTML={{ __html: content }} />
            ) : (
              !video &&
              !fileUrl && <p className="p-6 text-sm text-slate-500 sm:p-8">Описание материала пока не добавлено.</p>
            )}
          </article>

          <aside className="space-y-6 lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-24">
              {fileUrl && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Файл материала</h2>
                  <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${meta.chipClass}`}>
                      <span className="material-symbols-outlined">{meta.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{help.file_name}</p>
                      <p className="text-xs text-slate-500">{meta.label}, бесплатно</p>
                    </div>
                  </div>
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-800"
                  >
                    <span className="material-symbols-outlined text-[18px]">download</span>
                    Скачать {meta.label}
                  </a>
                </div>
              )}

              <div className="rounded-2xl bg-gradient-to-br from-brand-800 to-slate-950 p-6 text-white shadow-lg">
                <span className="material-symbols-outlined text-[28px] text-brand-200">support_agent</span>
                <h2 className="mt-3 text-lg font-bold">Нужна помощь с внедрением?</h2>
                <p className="mt-2 text-sm leading-relaxed text-brand-100/80">
                  Аудиторы помогут адаптировать требования стандарта под процессы вашей организации.
                </p>
                <button
                  type="button"
                  onClick={() => openLeadModal({ title: 'Получить консультацию', context: `Материал: ${help.title}`, source: 'manager_help_detail' })}
                  className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-brand-800 hover:bg-brand-50"
                >
                  Получить консультацию
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>

              {related.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">Ещё в разделе</h2>
                  <ul className="divide-y divide-slate-100">
                    {related.map((item) => (
                      <li key={item.id}>
                        <Link to={routeHelpers.managerHelpDetail(item.id)} className="group flex gap-3 py-3 first:pt-0 last:pb-0">
                          <span className="material-symbols-outlined mt-0.5 text-[18px] text-slate-400 group-hover:text-brand-700">
                            {materialMeta(item).icon}
                          </span>
                          <span className="line-clamp-2 text-sm font-semibold leading-snug text-slate-800 group-hover:text-brand-700">
                            {item.title}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={ROUTES.MANAGER_HELP}
                    className="mt-5 flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Все материалы
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ManagerHelpDetail;
