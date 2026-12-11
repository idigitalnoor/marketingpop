import { ServicesShowcase } from '../components/home/ServicesShowcase';
import { ServiceFinder } from '../components/home/ServiceFinder';

/** Services overview: the same five interactive worlds as the homepage, plus the finder. */
export default function Services() {
  return (
    <div className="pt-16">
      <h1 className="sr-only">MarketingPop services</h1>
      <ServicesShowcase />
      <ServiceFinder />
    </div>
  );
}
