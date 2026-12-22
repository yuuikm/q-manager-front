import { type FC } from 'react';
import { Link } from 'react-router-dom';
import type { ManagerHelpItem } from 'api/managerHelp';
import { routeHelpers } from 'constants/routes';
import { fileFormatIcon, fileFormatLabel, formatDate, readingMinutes, storageUrl, stripHtml } from 'utils/format';

export type MaterialKind = 'file' | 'video' | 'article';

export const materialKind = (item: ManagerHelpItem): MaterialKind =>
  item.file_path ? 'file' : item.youtube_url ? 'video' : 'article';

export const materialMeta = (item: ManagerHelpItem) => {
  const kind = materialKind(item);
  if (kind === 'file') {
    const format = fileFormatLabel(null, item.file_name || item.file_path);
    const icon = fileFormatIcon(format);
    return {
      kind,
      label: format,
      icon: icon.icon,
      chipClass: icon.className,
      note: item.file_name || 'Файл для скачивания',
      noteIcon: 'attach_file',
    };
  }
  if (kind === 'video') {
    return {
      kind,
      label: 'Видео',
      icon: 'smart_display',
      chipClass: 'bg-rose-50 text-rose-600',
      note: 'Видеоразбор с комментариями аудитора',
      noteIcon: 'play_circle',
    };
  }
  return {
    kind,
    label: 'Статья',
    icon: 'menu_book',
    chipClass: 'bg-violet-50 text-violet-600',
    note: `Материал на ${item.reading_minutes ?? readingMinutes(item.description)} мин чтения`,
    noteIcon: 'schedule',
  };
};

const ManagerHelpCard: FC<{ item: ManagerHelpItem }> = ({ item }) => {
  const meta = materialMeta(item);
  const detailUrl = routeHelpers.managerHelpDetail(item.id);
  const fileUrl = storageUrl(item.file_path);
  const excerpt = item.excerpt ?? stripHtml(item.description);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
        <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-bold ${meta.chipClass}`}>
          <span className="material-symbols-outlined text-[16px]">{meta.icon}</span>
          {meta.label}
        </span>
        {item.category && (
          <span className="truncate rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-[10px] font-semibold uppercase text-slate-600">
            {item.category.name}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <Link to={detailUrl}>
          <h3 className="line-clamp-3 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand-700">
            {item.title}
          </h3>
        </Link>
        {excerpt && excerpt !== item.title && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{excerpt}</p>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-3">
            <span className="material-symbols-outlined text-[20px] text-brand-700">{meta.noteIcon}</span>
            <span className="line-clamp-2 text-xs font-medium text-slate-700">{meta.note}</span>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px]">calendar_today</span>
              {formatDate(item.created_at)}
            </span>
            <span className="flex items-center gap-1 font-semibold text-emerald-600">
              <span className="material-symbols-outlined text-[15px]">lock_open</span>
              Бесплатно
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 border-t border-slate-100 px-5 py-4">
        {meta.kind === 'article' ? (
          <Link
            to={detailUrl}
            className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
          >
            <span className="material-symbols-outlined text-[18px]">menu_book</span>
            Читать материал
          </Link>
        ) : (
          <>
            <Link
              to={detailUrl}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              <span className="material-symbols-outlined text-[18px]">visibility</span>
              Открыть
            </Link>
            {meta.kind === 'file' && fileUrl ? (
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
              >
                <span className="material-symbols-outlined text-[18px]">download</span>
                Скачать {meta.label}
              </a>
            ) : (
              <Link
                to={detailUrl}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
              >
                <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                Смотреть
              </Link>
            )}
          </>
        )}
      </div>
    </article>
  );
};

export default ManagerHelpCard;
