import { type FC } from 'react';
import { Link } from 'react-router-dom';
import type { Course } from 'api/courses';
import { ROUTES, generateRoute, routeHelpers } from 'constants/routes';
import { ORDER_STATUS, useOrders } from 'hooks/useOrders';
import { COURSE_FORMATS, getCourseFormats } from 'constants/courseFormats';
import { categoryTone } from 'components/cards/DocumentCard';
import { formatPrice, pluralize, stripHtml } from 'utils/format';

const CourseCard: FC<{ course: Course }> = ({ course }) => {
  const status = useOrders().courseStatus(course.id);
  const formats = getCourseFormats(course);
  const tone = categoryTone(course.category?.id);
  const detailsPath = routeHelpers.courseDetail(course.id);
  const isFree = !Number(course.price);
  const modules = course.materials_count ?? course.materials?.length ?? 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg">
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <span className="flex min-w-0 items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${tone.dot}`} />
            <span className={`truncate rounded-md border px-2 py-0.5 text-[11px] font-bold ${tone.badge}`}>
              {course.category?.name || 'Программа обучения'}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1 text-xs text-slate-400">
            <span className="material-symbols-outlined text-[15px]">workspace_premium</span>
            Сертификат
          </span>
        </div>

        <p className="mt-4 text-[11px] font-bold uppercase tracking-wide text-brand-700">Курс повышения квалификации</p>

        <Link to={detailsPath} className="mt-2">
          <h3 className="line-clamp-3 text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand-700">
            {course.title}
          </h3>
        </Link>

        {course.description && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">{stripHtml(course.description)}</p>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {formats.map((format) => (
            <span
              key={format}
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
            >
              <span className="material-symbols-outlined text-[16px] text-brand-700">{COURSE_FORMATS[format].icon}</span>
              {COURSE_FORMATS[format].short}
            </span>
          ))}
          {modules > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              <span className="material-symbols-outlined text-[16px] text-slate-500">menu_book</span>
              {modules} {pluralize(modules, ['модуль', 'модуля', 'модулей'])}
            </span>
          )}
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
        {status && (
          <p className={`mb-3 flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-bold ${ORDER_STATUS[status].badge}`}>
            <span className="material-symbols-outlined text-[16px]">{ORDER_STATUS[status].icon}</span>
            {status === 'paid' ? 'Вы записаны на курс' : ORDER_STATUS[status].label}
          </p>
        )}
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="whitespace-nowrap text-[11px] text-slate-500">Стоимость обучения</p>
            <p className={`whitespace-nowrap text-2xl font-extrabold tracking-tight ${isFree ? 'text-emerald-600' : 'text-brand-700'}`}>
              {formatPrice(course.price)}
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            to={detailsPath}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
          >
            <span className="material-symbols-outlined text-[18px]">info</span>
            Подробнее
          </Link>
          {status === 'paid' ? (
            <Link
              to={generateRoute(ROUTES.LEARN_COURSE, { id: course.id })}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              <span className="material-symbols-outlined text-[18px]">play_circle</span>
              Учиться
            </Link>
          ) : status ? (
            <Link
              to={`${ROUTES.PROFILE}?tab=courses`}
              className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-100"
            >
              <span className="material-symbols-outlined text-[18px]">pending_actions</span>
              Заявка
            </Link>
          ) : (
            <Link
              to={routeHelpers.checkout('course', course.id)}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
            >
              <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
              Записаться
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};

export default CourseCard;
