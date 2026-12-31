import { Link } from 'react-router-dom';
import DownArrow from './DownArrow';

/*
 * What the work is, in three columns, under the prose that says who.
 *
 * A list, set like the record further down (a rule, a title, a line of
 * evidence) rather than as cards, because that is what it is: three kinds of
 * work and where each is written up.
 *
 * Each carries a number rather than a capability. "Creating responsive,
 * performant user interfaces" is something anyone can write; "95 days → 5
 * years of history" is not. Every number is one that was measured, and is
 * repeated in the experience block the column links to.
 *
 * The three are what the role has been made of. The machine learning course
 * is under Education, where a course belongs.
 */
const SERVICES = [
  {
    title: 'Frontend Engineering',
    description:
      'React and TypeScript in production at Razorpay — an embedded-analytics product, the reporting UI across two dashboards, and the admin tooling that onboards a new report.',
    proof: 'Exports: 95 days → 5 years of history',
    linkLabel: 'The role, in full',
  },
  {
    title: 'Data Platform & Pipelines',
    description:
      'Razorpay’s legacy CDC sink replaced and cut over under live traffic, 90 reporting ETL DAGs moved to Airflow 3, and the parity checks that prove the new one agrees with the old.',
    proof: '90 DAGs migrated · zero data gaps',
    linkLabel: 'The migrations, in full',
  },
  {
    title: 'Testing & Reliability',
    description:
      'The end-to-end suite that gates both dashboards’ deploys, taken from mostly failing to trusted, then used to gate a zero-incident redeploy across three regions.',
    proof: 'E2E pass rate: 36% → 90%+, on 443 tests',
    linkLabel: 'How the suite was rescued',
  },
];

const ServiceCards = () => (
  <ul className="grid grid-cols-1 gap-8 text-left md:grid-cols-3 md:gap-10">
    {SERVICES.map((service) => (
      <li key={service.title} className="border-t border-white/15 pt-5">
        <h3 className="text-lg font-bold text-white">{service.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-white/70 md:text-[15px]">{service.description}</p>
        <p className="mt-4 text-sm font-semibold text-white">{service.proof}</p>
        {/* All three are written up in the same place, the experience block
            directly below; the label says which part of it. */}
        <Link
          to="/#experience"
          className="group mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-blue-300 transition-colors hover:text-blue-200"
        >
          {service.linkLabel}
          <DownArrow className="h-3.5 w-3.5" />
        </Link>
      </li>
    ))}
  </ul>
);

export default ServiceCards;
