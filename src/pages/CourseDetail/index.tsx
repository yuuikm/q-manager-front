import { type FC, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { coursesAPI, type Course, type CourseFormat, type CourseMaterial, type Test } from 'api/courses';
import { ROUTES, generateRoute, routeHelpers } from 'constants/routes';
import { COURSE_FORMATS, getCourseFormats } from 'constants/courseFormats';
import CourseCard from 'components/cards/CourseCard';
import { useLeadModal } from 'components/shared/LeadModal';
import { ORDER_STATUS, useOrders } from 'hooks/useOrders';
import LeadRequestSection from 'components/shared/LeadRequestSection';
import { EmptyState, PageLoader } from 'components/ui/StateBlocks';
import { formatPrice, pluralize, storageUrl, stripHtml, textToHtml } from 'utils/format';
import Breadcrumbs from 'components/ui/Breadcrumbs';
import { COURSE_FORMAT_DETAILS, COURSE_LEAD, MATERIAL_TYPES } from './config';

type TabKey = 'program' | 'about' | 'outcomes' | 'requirements';

const CourseDetail: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [related, setRelated] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const orderStatus = useOrders().courseStatus(Number(id));
  const enrolled = orderStatus === 'paid';
  const [selectedFormat, setSelectedFormat] = useState<CourseFormat | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('program');
  const [openModules, setOpenModules] = useState<number[]>([]);
  const { openLeadModal } = useLeadModal();

  useEffect(() => {
    if (!id) return;
    const courseId = Number(id);
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([
      coursesAPI.getCourse(courseId),
      coursesAPI.getCourseMaterials(courseId).catch(() => []),
      coursesAPI.getCourseTests(courseId).catch(() => []),
    ])
      .then(([courseData, materialsData, testsData]) => {
        if (cancelled) return;
        setCourse(courseData);
        setMaterials([...materialsData].filter((item) => item.is_active !== false).sort((a, b) => a.sort_order - b.sort_order));
        setTests(testsData.filter((item) => item.is_active !== false));
        setSelectedFormat(getCourseFormats(courseData)[0] ?? null);
        setActiveTab('program');
        coursesAPI
          .getCourses({ per_page: 3, exclude: courseData.id })
          .then((page) => !cancelled && setRelated(page.data.filter((item) => item.id !== courseData.id).slice(0, 3)))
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

  if (error || !course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon="school"
          title="Курс не найден"
          description={error ?? 'Возможно, он снят с публикации.'}
          action={
            <Link to={ROUTES.COURSES} className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800">
              Все курсы
            </Link>
          }
        />
      </div>
    );
  }

  const formats = getCourseFormats(course);
  const image = storageUrl(course.featured_image);
  const price = Number(course.price);
  const authorName =
    course.author && (course.author.first_name || course.author.last_name)
      ? `${course.author.first_name ?? ''} ${course.author.last_name ?? ''}`.trim()
      : course.author?.username;
  const students = course.enrollments_count ?? course.current_students ?? 0;
  const contentHtml = textToHtml(course.content);
  const outcomesHtml = textToHtml(course.learning_outcomes);
  const requirementsHtml = textToHtml(course.requirements);

  const tabs: { key: TabKey; label: string; icon: string; visible: boolean }[] = [
    { key: 'program', label: 'Программа курса', icon: 'menu_book', visible: true },
    { key: 'about', label: 'О курсе', icon: 'info', visible: Boolean(stripHtml(course.content)) },
    { key: 'outcomes', label: 'Результаты обучения', icon: 'workspace_premium', visible: Boolean(outcomesHtml) },
    { key: 'requirements', label: 'Требования', icon: 'checklist', visible: Boolean(requirementsHtml) },
  ];

  const stats = [
    { value: String(materials.length), label: pluralize(materials.length, ['модуль программы', 'модуля программы', 'модулей программы']) },
    { value: tests.length ? 'Есть' : '—', label: 'Итоговое тестирование' },
    { value: String(formats.length || 1), label: pluralize(formats.length || 1, ['формат обучения', 'формата обучения', 'форматов обучения']) },
    { value: 'QR-код', label: 'Проверка сертификата', accent: true },
  ];

  const toggleModule = (moduleId: number) =>
    setOpenModules((current) => (current.includes(moduleId) ? current.filter((item) => item !== moduleId) : [...current, moduleId]));

  const allOpen = materials.length > 0 && openModules.length === materials.length;

  const handleEnroll = () => {
    if (enrolled) {
      navigate(generateRoute(ROUTES.LEARN_COURSE, { id: course.id }));
      return;
    }
    if (orderStatus) {
      navigate(`${ROUTES.PROFILE}?tab=courses`);
      return;
    }
    navigate(`${routeHelpers.checkout('course', course.id)}${selectedFormat ? `&format=${selectedFormat}` : ''}`);
  };

  const enrollLabel = enrolled ? 'Перейти к обучению' : orderStatus ? 'Посмотреть мою заявку' : 'Записаться на курс';
  const enrollIcon = enrolled ? 'play_circle' : orderStatus ? 'pending_actions' : 'how_to_reg';

  return (
    <div className="bg-[#F8FAFC]">
      <Breadcrumbs items={[{ label: 'Обучение', to: ROUTES.COURSES }, { label: course.title }]} />

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:px-8">
        <div className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {course.category && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-brand-700 px-2.5 py-1 text-xs font-bold text-white">
                <span className="material-symbols-outlined icon-filled text-[16px]">verified_user</span>
                {course.category.name}
              </span>
            )}
            {formats.map((format) => (
              <span
                key={format}
                className="inline-flex items-center gap-1 rounded-md border border-brand-100 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700"
              >
                <span className="material-symbols-outlined text-[16px]">{COURSE_FORMATS[format].icon}</span>
                {COURSE_FORMATS[format].short}
              </span>
            ))}
            <span className="inline-flex items-center gap-1 px-1 text-xs font-semibold text-slate-700">
              <span className="material-symbols-outlined text-[16px]">qr_code_2</span>
              Именной сертификат с QR-проверкой
            </span>
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">{course.title}</h1>
          {course.description && <p className="text-lg leading-relaxed text-slate-600">{stripHtml(course.description)}</p>}

          {image && (
            <img src={image} alt={course.title} className="max-h-[360px] w-full rounded-2xl border border-slate-200 object-cover" />
          )}

          {authorName && (
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-900 text-lg font-bold text-white">
                {authorName[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{authorName}</p>
                <span className="mt-1 inline-block rounded border border-brand-100 bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-700">
                  Автор и преподаватель курса
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white px-4 py-5 text-center">
                <p className={`whitespace-nowrap text-xl font-extrabold sm:text-2xl ${stat.accent ? 'text-emerald-600' : 'text-brand-700'}`}>{stat.value}</p>
                <p className="mt-1 text-xs text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Стоимость обучения</p>
                <p className={`mt-1 text-4xl font-extrabold tracking-tight ${price ? 'text-brand-700' : 'text-emerald-600'}`}>
                  {formatPrice(course.price)}
                </p>
              </div>
              {students > 0 && (
                <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                  {students} {pluralize(students, ['слушатель', 'слушателя', 'слушателей'])}
                </span>
              )}
            </div>

            {formats.length > 0 && (
              <div className="mt-5">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">Выберите удобный формат</p>
                <div className="space-y-2.5">
                  {formats.map((format) => {
                    const active = selectedFormat === format;
                    return (
                      <button
                        key={format}
                        type="button"
                        onClick={() => setSelectedFormat(format)}
                        className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                          active ? 'border-brand-600 bg-brand-50/60 ring-1 ring-brand-600' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                            active ? 'border-brand-700' : 'border-slate-300'
                          }`}
                        >
                          {active && <span className="h-1.5 w-1.5 rounded-full bg-brand-700" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-sm font-bold ${active ? 'text-brand-800' : 'text-slate-900'}`}>
                            {COURSE_FORMATS[format].label}
                          </span>
                          <span className="block text-xs text-slate-500">{COURSE_FORMAT_DETAILS[format]}</span>
                        </span>
                        <span className={`material-symbols-outlined text-[22px] ${active ? 'text-brand-700' : 'text-slate-400'}`}>
                          {COURSE_FORMATS[format].icon}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {course.schedule && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <span className="material-symbols-outlined text-[20px] text-brand-700">calendar_month</span>
                <div className="text-sm">
                  <p className="text-xs text-slate-500">Ближайший поток</p>
                  <p className="font-semibold text-slate-900">{course.schedule}</p>
                </div>
              </div>
            )}

            {orderStatus && (
              <div className={`mt-5 flex items-start gap-3 rounded-xl border p-3.5 ${ORDER_STATUS[orderStatus].badge}`}>
                <span className="material-symbols-outlined text-[20px]">{ORDER_STATUS[orderStatus].icon}</span>
                <div className="text-sm">
                  <p className="font-bold">{enrolled ? 'Вы записаны на курс' : ORDER_STATUS[orderStatus].label}</p>
                  <p className="text-xs opacity-80">{ORDER_STATUS[orderStatus].hint}</p>
                </div>
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={handleEnroll}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-base font-semibold shadow-md transition-colors ${
                  orderStatus && !enrolled
                    ? 'border border-slate-200 bg-white text-slate-800 shadow-none hover:bg-slate-50'
                    : enrolled
                      ? 'bg-emerald-600 text-white shadow-emerald-600/20 hover:bg-emerald-700'
                      : 'bg-brand-700 text-white shadow-brand-700/20 hover:bg-brand-800'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{enrollIcon}</span>
                {enrollLabel}
              </button>
              {!enrolled && (
                <button
                  type="button"
                  onClick={() => openLeadModal({ title: 'Вопрос по курсу', subtitle: course.title, context: `Курс: ${course.title}`, source: 'course_detail_question' })}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <span className="material-symbols-outlined text-[18px]">support_agent</span>
                  Задать вопрос менеджеру
                </button>
              )}
            </div>

            <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-600">
              <li className="flex gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-slate-400">description</span>
                Для юридических лиц: договор и счёт на оплату
              </li>
              <li className="flex gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-slate-400">credit_card</span>
                Онлайн-оплата картой или безналичный расчёт
              </li>
              <li className="flex gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-emerald-600">verified</span>
                ТОО «ИнтерСерт Консалтинг ЦентрАзия»
              </li>
            </ul>
          </div>
        </aside>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5">
          {tabs
            .filter((tab) => tab.visible)
            .map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  activeTab === tab.key ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
        </div>

        <div className="mt-8">
          {activeTab === 'program' && (
            <>
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Тематический план обучения ({materials.length}{' '}
                    {pluralize(materials.length, ['модуль', 'модуля', 'модулей'])})
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Каждый модуль включает теоретическую базу и практические материалы для самостоятельной работы.
                  </p>
                </div>
                {materials.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setOpenModules(allOpen ? [] : materials.map((item) => item.id))}
                    className="text-sm font-semibold text-brand-700 hover:text-brand-800"
                  >
                    {allOpen ? 'Свернуть все модули' : 'Развернуть все модули'}
                  </button>
                )}
              </div>
              {materials.length === 0 ? (
                <EmptyState icon="menu_book" title="Программа курса скоро появится" />
              ) : (
                <div className="space-y-4">
                  {materials.map((material, index) => {
                    const open = openModules.includes(material.id);
                    const type = MATERIAL_TYPES[material.type] ?? MATERIAL_TYPES.text;
                    const details = stripHtml(material.description);
                    return (
                      <div key={material.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        <button
                          type="button"
                          onClick={() => toggleModule(material.id)}
                          className="flex w-full items-center gap-4 px-5 py-4 text-left"
                        >
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-base font-bold text-white">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              Модуль {index + 1}
                              <span>·</span>
                              <span className="material-symbols-outlined text-[14px]">{type.icon}</span>
                              {type.label}
                              {material.is_required ? null : <span className="normal-case">· дополнительно</span>}
                            </span>
                            <span className="mt-0.5 block text-base font-bold text-slate-900">{material.title}</span>
                          </span>
                          <span
                            className={`material-symbols-outlined text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
                          >
                            expand_more
                          </span>
                        </button>
                        {open && (
                          <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 pl-20 text-sm leading-relaxed text-slate-600">
                            {details || 'Материал модуля откроется в личном кабинете после записи на курс.'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {tests.length > 0 && (
                    <div className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 px-5 py-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                        <span className="material-symbols-outlined">quiz</span>
                      </span>
                      <span className="text-base font-bold text-slate-900">Итоговое тестирование</span>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
          {activeTab === 'about' && (
            <div className="rich-content rounded-2xl border border-slate-200 bg-white p-6 sm:p-8" dangerouslySetInnerHTML={{ __html: contentHtml }} />
          )}
          {activeTab === 'outcomes' && (
            <div className="rich-content rounded-2xl border border-slate-200 bg-white p-6 sm:p-8" dangerouslySetInnerHTML={{ __html: outcomesHtml }} />
          )}
          {activeTab === 'requirements' && (
            <div className="rich-content rounded-2xl border border-slate-200 bg-white p-6 sm:p-8" dangerouslySetInnerHTML={{ __html: requirementsHtml }} />
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Смежные направления квалификации</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">Рекомендуемые курсы</h2>
            </div>
            <Link to={ROUTES.COURSES} className="flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-brand-700">
              Все курсы
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <CourseCard key={item.id} course={item} />
            ))}
          </div>
        </section>
      )}

      <LeadRequestSection {...COURSE_LEAD} context={`Курс: ${course.title}`} />

    </div>
  );
};

export default CourseDetail;
