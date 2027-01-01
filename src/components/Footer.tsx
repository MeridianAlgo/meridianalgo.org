import { Link } from 'react-router-dom';
import { toolId, type ToolName } from '../tools';

const LINKEDIN =
  'https://www.linkedin.com/search/results/all/?fetchDeterministicClustersOnly=true&heroEntityKey=urn%3Ali%3Aorganization%3A107717373&keywords=meridianalgo&origin=RICH_QUERY_SUGGESTION&position=0&searchId=78e6a6ae-9729-449e-8747-3931ace9b150&sid=M2v&spellCorrectionEnabled=false';

const CALCULATORS: ToolName[] = [
  'Compound interest',
  'Take-home pay',
  'Rent vs buy',
  'Credit card payoff',
  'Federal income tax',
];

const ext = { target: '_blank', rel: 'noopener noreferrer' };
const item = 'inline-block py-1 underline-offset-[3px] hover:underline';

const Footer = () => (
  <footer className="page pb-10 text-[0.9375rem]">
    <div className="grid grid-cols-2 gap-x-10 gap-y-10 border-t border-ink pt-10 md:grid-cols-4 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
      <div className="col-span-2 md:col-span-4 lg:col-span-1">
        <Link to="/" className="inline-flex items-center gap-2.5 text-xl font-bold">
          <img src="/meridianalgo.png" alt="" className="h-8 w-8 rounded-full" />
          MeridianAlgo
        </Link>
        <p className="mt-4 max-w-[24rem]">
          A student-run nonprofit, fiscally sponsored by{' '}
          <a href="https://the.hackfoundation.org/" {...ext} className="link">The Hack Foundation</a>,
          a 501(c)(3).
        </p>
        <a href="mailto:meridianalgo@gmail.com" className="link mt-3 inline-block">
          meridianalgo@gmail.com
        </a>
      </div>

      <nav aria-label="Calculators">
        <h2 className="text-base">Calculators</h2>
        <ul className="mt-2">
          {CALCULATORS.map((name) => (
            <li key={name}><Link to={`/tools#${toolId(name)}`} className={item}>{name}</Link></li>
          ))}
          <li><Link to="/tools" className={item}>See all of them</Link></li>
        </ul>
      </nav>

      <nav aria-label="MeridianAlgo">
        <h2 className="text-base">MeridianAlgo</h2>
        <ul className="mt-2">
          <li><Link to="/about" className={item}>About us</Link></li>
          <li><Link to="/newsletters" className={item}>Newsletter</Link></li>
          <li><Link to="/partnerships" className={item}>Who helps us</Link></li>
          <li><Link to="/contact" className={item}>Contact</Link></li>
        </ul>
      </nav>

      <nav aria-label="Code and social">
        <h2 className="text-base">Elsewhere</h2>
        <ul className="mt-2">
          <li><Link to="/opensource" className={item}>Our code</Link></li>
          <li><a href="https://github.com/MeridianAlgo" {...ext} className={item}>GitHub</a></li>
          <li><a href={LINKEDIN} {...ext} className={item}>LinkedIn</a></li>
        </ul>
      </nav>

      <nav aria-label="Legal">
        <h2 className="text-base">Legal</h2>
        <ul className="mt-2">
          <li><a href="/legal/Privacy Policy for MeridianAlgo.pdf" {...ext} className={item}>Privacy policy</a></li>
          <li><a href="/legal/Terms of Service for MeridianAlgo.pdf" {...ext} className={item}>Terms of service</a></li>
        </ul>
      </nav>
    </div>

    <div className="mt-12 flex flex-wrap justify-between gap-x-10 gap-y-2 text-quiet">
      <p>© {new Date().getFullYear()} MeridianAlgo. For learning, not financial advice.</p>
      <a href="https://github.com/MeridianAlgo/meridianalgo.org/blob/main/CHANGELOG.md" {...ext} className="underline-offset-[3px] hover:underline">
        What's changed on this site
      </a>
    </div>
  </footer>
);

export default Footer;
