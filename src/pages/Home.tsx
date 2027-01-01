import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SavingsSentence from '../components/SavingsSentence';
import { TOOL_SECTIONS, toolId } from '../tools';
import { fetchIssues, formatDate, type Issue } from '../newsletters';

const Home = () => {
  const [latest, setLatest] = useState<Issue | null>(null);

  useEffect(() => {
    document.title = 'MeridianAlgo: free financial calculators';
    // If this fails the page just leaves the latest issue out.
    fetchIssues().then((issues) => setLatest(issues[0] ?? null), () => {});
  }, []);

  return (
    <div className="page space-y-14 pb-16 pt-10 sm:pt-14">
      <section>
        <h1 className="max-w-[60rem]">
          MeridianAlgo is a student-run nonprofit that makes free financial calculators.
        </h1>
        <div className="mt-8">
          <SavingsSentence />
        </div>
      </section>

      <section>
        <h2>All the calculators</h2>
        <p className="mt-2 max-w-text">
          No account needed. What you type stays in your browser.
        </p>
        <div className="mt-6 gap-x-10 sm:columns-2 lg:columns-3 xl:columns-4">
          {TOOL_SECTIONS.map((section) => (
            <div key={section.id} className="mb-6 break-inside-avoid">
              <h3>{section.title}</h3>
              <ul>
                {section.tools.map((tool) => (
                  <li key={tool}>
                    <Link to={`/tools#${toolId(tool)}`} className="link inline-block py-0.5">
                      {tool}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
        <section className="max-w-text">
          <h2>Newsletter</h2>
          <p className="mt-2">
            Smart Cents Weekly is about markets and personal finance, for people who
            have never bought a share.{' '}
            {latest && (
              <>
                The latest issue came out on {formatDate(latest.publishedDate)}
                {latest.headline && <>: “{latest.headline}”</>}.{' '}
              </>
            )}
            <Link to="/newsletters" className="link">
              Read it or any of the back issues
            </Link>
            .
          </p>
        </section>

        <section className="max-w-text">
          <h2>Who's behind this</h2>
          <p className="mt-2">
            About 35 volunteers in four countries, led by students. Some of us write, some of us
            code, and <Link to="/opensource" className="link">the code is public</Link>,
            including this site and a pile of market-data and machine learning projects
            that have nothing to do with the calculators. There's more{' '}
            <Link to="/about" className="link">about us here</Link>, and we could use{' '}
            <Link to="/contact" className="link">more people</Link>.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Home;
