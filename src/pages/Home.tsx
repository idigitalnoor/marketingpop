import { FAQ } from '../components/home/FAQ';
import { FinalCTA } from '../components/home/FinalCTA';
import { Hero } from '../components/home/Hero';
import { Philosophy } from '../components/home/Philosophy';
import { ServiceFinder } from '../components/home/ServiceFinder';
import { ServicesShowcase } from '../components/home/ServicesShowcase';

export default function Home() {
  return (
    <>
      <Hero />
      <ServicesShowcase />
      <ServiceFinder />
      <Philosophy />
      <FAQ />
      <FinalCTA />
    </>
  );
}
