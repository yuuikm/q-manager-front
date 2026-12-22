import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ROUTES } from 'constants/routes';
import { PageLoader } from 'components/ui/StateBlocks';
import Home from 'pages/Home';

const Login = lazy(() => import('pages/Login'));
const Register = lazy(() => import('pages/Register'));
const Profile = lazy(() => import('pages/Profile'));
const Documents = lazy(() => import('pages/Documents'));
const DocumentDetail = lazy(() => import('pages/DocumentDetail'));
const News = lazy(() => import('pages/News'));
const NewsDetail = lazy(() => import('pages/NewsDetail'));
const Courses = lazy(() => import('pages/Courses'));
const CourseDetail = lazy(() => import('pages/CourseDetail'));
const LearnCourse = lazy(() => import('pages/LearnCourse'));
const Checkout = lazy(() => import('pages/Checkout'));
const About = lazy(() => import('pages/About'));
const Contact = lazy(() => import('pages/Contact'));
const DevelopmentConsultation = lazy(() => import('pages/Consultation/Development'));
const EFQMConsultation = lazy(() => import('pages/Consultation/EFQM'));
const ImprovementConsultation = lazy(() => import('pages/Consultation/Improvement'));
const AuditConsultation = lazy(() => import('pages/Consultation/Audit'));
const ManagerHelp = lazy(() => import('pages/ManagerHelp'));
const ManagerHelpDetail = lazy(() => import('pages/ManagerHelpDetail'));
const SubcategoryDetail = lazy(() => import('pages/SubcategoryDetail'));
const CertificatePage = lazy(() => import('pages/Certificate'));
const LegalPage = lazy(() => import('pages/Legal'));
const NotFound = lazy(() => import('pages/NotFound'));

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route path={ROUTES.HOME} element={<Home />} />
      <Route path={ROUTES.LOGIN} element={<Login />} />
      <Route path={ROUTES.REGISTER} element={<Register />} />
      <Route path={ROUTES.PROFILE} element={<Profile />} />
      <Route path={ROUTES.DOCUMENTS} element={<Documents />} />
      <Route path={ROUTES.SUBCATEGORY_DETAIL} element={<SubcategoryDetail />} />
      <Route path={ROUTES.DOCUMENT_DETAIL} element={<DocumentDetail />} />
      <Route path={ROUTES.NEWS} element={<News />} />
      <Route path={ROUTES.NEWS_DETAIL} element={<NewsDetail />} />
      <Route path={ROUTES.COURSES} element={<Courses />} />
      <Route path={ROUTES.COURSES_ONLINE} element={<Courses type="online" />} />
      <Route path={ROUTES.COURSES_OFFLINE} element={<Courses type="offline" />} />
      <Route path={ROUTES.COURSES_SELF} element={<Courses type="self_learning" />} />
      <Route path={ROUTES.COURSE_DETAIL} element={<CourseDetail />} />
      <Route path={ROUTES.LEARN_COURSE} element={<LearnCourse />} />
      <Route path={ROUTES.CHECKOUT} element={<Checkout />} />
      <Route path={ROUTES.ABOUT_US} element={<About />} />
      <Route path={ROUTES.CONTACT} element={<Contact />} />
      <Route path={ROUTES.CONSULTATION_DEVELOPMENT} element={<DevelopmentConsultation />} />
      <Route path={ROUTES.CONSULTATION_EFQM} element={<EFQMConsultation />} />
      <Route path={ROUTES.CONSULTATION_IMPROVEMENT} element={<ImprovementConsultation />} />
      <Route path={ROUTES.CONSULTATION_AUDIT} element={<AuditConsultation />} />
      <Route path={ROUTES.MANAGER_HELP} element={<ManagerHelp />} />
      <Route path={ROUTES.MANAGER_HELP_DETAIL} element={<ManagerHelpDetail />} />
      <Route path={ROUTES.CERTIFICATE} element={<CertificatePage />} />
      <Route path={ROUTES.PRIVACY_POLICY} element={<LegalPage documentKey="privacy" />} />
      <Route path={ROUTES.PUBLIC_OFFER} element={<LegalPage documentKey="offer" />} />
      <Route path={ROUTES.PERSONAL_DATA} element={<LegalPage documentKey="personalData" />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
  );
}

export default App;
