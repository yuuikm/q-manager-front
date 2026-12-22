import { type FC, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { coursesAPI, type Course, type CourseCategory } from 'api/courses';
import CourseCard from 'components/cards/CourseCard';
import LeadRequestSection from 'components/shared/LeadRequestSection';
import DarkHero, { ActiveFilterChip, HeroSearch, HeroStatCard } from 'components/ui/DarkHero';
import Pagination from 'components/ui/Pagination';
import { CardSkeletonGrid, EmptyState, ErrorState } from 'components/ui/StateBlocks';
import { COURSE_DESCRIPTIONS, COURSE_TITLES } from 'constants/courses';
import { ROUTES } from 'constants/routes';
import { pluralize } from 'utils/format';
import { COURSES_LEAD } from './config';

interface CoursesProps {
  type?: 'online' | 'offline' | 'self_learning';
}

const Courses: FC<CoursesProps> = ({ type }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const search = searchParams.get('q') || '';
  const page = Number(searchParams.get('page') || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [total, setTotal] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    coursesAPI.getCourseCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => setSearchInput(search), [search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    coursesAPI
      .getCourses({ page, category: category || undefined, search: search || undefined, ...(type ? { type } : {}) })
      .then((response) => {
        if (cancelled) return;
        setCourses(response.data ?? []);
        setLastPage(response.last_page || 1);
        setTotal(response.total ?? 0);
      })
      .catch((err: Error) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [page, category, search, type, reloadKey]);

  const updateParams = (next: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (!value || (key === 'page' && value === 1)) params.delete(key);
      else params.set(key, String(value));
    });
    setSearchParams(params);
  };

  const title = type ? COURSE_TITLES[type] : 'Каталог курсов и программ обучения';
  const description = type ? COURSE_DESCRIPTIONS[type] : COURSE_DESCRIPTIONS.default;

  return (
    <div className="bg-[#F8FAFC]">
      <DarkHero
        breadcrumbs={type ? [{ label: 'Обучение', to: ROUTES.COURSES }, { label: title }] : [{ label: 'Обучение' }]}
        tag="Обучение и сертификация специалистов"
        tagIcon="school"
        title={title}
        subtitle={description?.subtitle}
        aside={
          <div className="space-y-3">
            <HeroStatCard
              icon="school"
              title={`${total} ${pluralize(total, ['программа', 'программы', 'программ'])}`}
              caption="Онлайн, очно и дистанционно"
            />
            <HeroStatCard
              icon="qr_code_2"
              tone="emerald"
              title={`${categories.length} ${pluralize(categories.length, ['направление', 'направления', 'направлений'])}`}
              caption="Именной сертификат с QR-проверкой"
            />
          </div>
        }
      >
        <HeroSearch
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={() => updateParams({ q: searchInput.trim(), page: 1 })}
          placeholder="Поиск курса по названию или стандарту (например: ISO 22000, внутренний аудитор)"
          buttonLabel="Найти курс"
        />
      </DarkHero>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Программы обучения
              {!loading && <span className="ml-2 text-base font-medium text-slate-400">{total}</span>}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {search ? `Результаты поиска по запросу «${search}»` : 'По итогам обучения выдаётся именной сертификат'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {category && <ActiveFilterChip label={category} onClear={() => updateParams({ category: undefined, page: 1 })} />}
            {search && <ActiveFilterChip label={`«${search}»`} onClear={() => updateParams({ q: undefined, page: 1 })} />}
          </div>
        </div>

        {loading ? (
          <CardSkeletonGrid itemClassName="h-[26rem]" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        ) : courses.length === 0 ? (
          <EmptyState
            icon="school"
            title="Курсы не найдены"
            description="Измените запрос или оставьте заявку, и мы подберём программу под ваши задачи."
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
            <Pagination currentPage={page} totalPages={lastPage} onPageChange={(next) => updateParams({ page: next })} />
          </>
        )}

        {description?.sections && description.sections.length > 0 && (
          <div className="mt-16 border-t border-slate-200 pt-12">
            <div className="mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700">О формате</span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Как проходит обучение</h2>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {description.sections.map((section) => (
                <div key={section.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h3 className="mb-3 text-lg font-bold text-slate-900">{section.title}</h3>
                  {section.content && <p className="text-sm leading-relaxed text-slate-600">{section.content}</p>}
                  {section.list && (
                    <ul className="space-y-3">
                      {section.list.map((item) => (
                        <li key={item.text} className="flex gap-3 text-sm leading-relaxed text-slate-600">
                          <span className="material-symbols-outlined mt-0.5 shrink-0 text-[18px] text-brand-600">
                            {item.icon || 'check'}
                          </span>
                          <span>
                            {item.label && <strong className="mr-1 font-semibold text-slate-900">{item.label}:</strong>}
                            {item.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <LeadRequestSection {...COURSES_LEAD} />
    </div>
  );
};

export default Courses;
