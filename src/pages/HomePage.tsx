import { usePageTitle } from '../hooks/usePageTitle';
import Hero from '../components/home/Hero';
import StagesSection from '../components/home/StagesSection';
import Journey from '../components/home/Journey';
import LessonDemo from '../components/home/lesson/LessonDemo';
import Features from '../components/home/Features';
import Exams from '../components/home/Exams';
import ResourcesAndTeachers from '../components/home/ResourcesAndTeachers';
import Faq from '../components/home/Faq';

export default function HomePage() {
  usePageTitle();
  return (
    <>
      <Hero />
      <StagesSection />
      <Journey />
      <LessonDemo />
      <Features />
      <Exams />
      <ResourcesAndTeachers />
      <section className="section">
        <div className="wrap max-w-[820px]">
          <Faq />
        </div>
      </section>
    </>
  );
}
