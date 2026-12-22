import Slider from 'pages/Home/Slider';
import LearningFormats from 'pages/Home/LearningFormats';
import Courses from 'pages/Home/Courses';
import Documents from 'pages/Home/Documents';
import ManagerHelp from 'pages/Home/ManagerHelp';
import Partners from 'pages/Home/Partners';
import About from 'pages/Home/About';
import Testimonials from 'pages/Home/Testimonials';
import News from 'pages/Home/News';
import Faq from 'pages/Home/Faq';
import CallbackBlock from 'pages/Home/CallbackBlock';

function Home() {
  return (
    <div className="flex flex-col w-full">
      <Slider />
      <LearningFormats />
      <Courses />
      <Documents />
      <ManagerHelp />
      <Partners />
      <About />
      <Testimonials />
      <News />
      <Faq />
      <CallbackBlock />
    </div>
  );
}

export default Home;
