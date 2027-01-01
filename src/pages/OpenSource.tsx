import { useEffect } from 'react';

const GITHUB = 'https://github.com/MeridianAlgo';

// `url` only where the repo isn't under the MeridianAlgo org.
const GROUPS: {
  title: string;
  repos: { name: string; about: string; language: string; url?: string }[];
}[] = [
  {
    title: 'For learning',
    repos: [
      {
        name: 'Learn-Quant',
        about:
          'The utilities behind our programs, commented so a beginner can follow along. If you only look at one of these, look at this one.',
        language: 'Python',
      },
    ],
  },
  {
    title: 'Packages',
    repos: [
      { name: 'Python-Packages', about: 'What you get from pip install meridianalgo.', language: 'Python' },
      { name: 'Javascript-Packages', about: 'Quantitative finance for Node, on npm.', language: 'TypeScript' },
    ],
  },
  {
    title: 'Models',
    repos: [
      { name: 'AraAI', about: 'Stock volatility, market trends and portfolio optimization.', language: 'Python' },
      { name: 'FinAI', about: 'Our attempt at a language model for finance questions. Still research.', language: 'Python' },
      {
        name: 'Basic-Sentiment-Analysis',
        about: 'Uses FinBERT to sort financial news into positive, negative and neutral.',
        language: 'Python',
      },
    ],
  },
  {
    title: 'Market data and analysis',
    repos: [
      { name: 'FinDB', about: 'Scrapes financial data from several sources into one database, daily.', language: 'Python' },
      { name: 'TickerAtlas', about: 'Stock tickers from around the world, refreshed regularly.', language: 'Python' },
      { name: 'Cryptvault', about: 'Crypto analysis, with pattern recognition and charts in the terminal.', language: 'Python' },
      { name: 'Apex-Analysis', about: 'Stock research for beginners.', language: 'Python' },
      {
        name: 'Pine-A-Script',
        about: 'Turns TradingView Pine Script (v5 and early v6) into JavaScript you can run in Node.',
        language: 'JavaScript',
      },
    ],
  },
  {
    title: 'Not really finance',
    repos: [
      { name: 'Interlink', about: 'A protocol for passing messages between blockchains using zero-knowledge proofs.', language: 'Rust' },
      { name: 'UniGroth', about: 'The Groth16 zkSNARK in Rust. Apache 2.0.', language: 'Rust' },
      {
        name: 'LiteLayer',
        about: "Storage layer for a NAS you host yourself. It doesn't have a license yet.",
        language: 'Python',
        url: 'https://github.com/MeridianAlgo-Developer/LiteLayer',
      },
      { name: 'meridianalgo.org', about: 'This website.', language: 'TypeScript' },
      { name: 'newsletters', about: 'Every newsletter issue as a PDF.', language: 'JavaScript' },
    ],
  },
];

const OpenSource = () => {
  useEffect(() => {
    document.title = 'Code | MeridianAlgo';
  }, []);

  return (
    <div className="page pb-16 pt-10 sm:pt-14">
      <h1>Our code</h1>
      <p className="mt-4 max-w-text">
        It's all on{' '}
        <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="link">
          GitHub
        </a>
        , MIT licensed unless it says otherwise below, so copy what you like.
      </p>

      <div className="mt-12 space-y-12">
        {GROUPS.map((group) => (
          <section key={group.title} className="row">
            <h2>{group.title}</h2>
            <ul className="grid gap-x-12 gap-y-6 md:grid-cols-2 2xl:grid-cols-3">
              {group.repos.map((repo) => (
                <li key={repo.name}>
                  <a
                    href={repo.url ?? `${GITHUB}/${repo.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link font-semibold"
                  >
                    {repo.name}
                  </a>{' '}
                  <span className="text-quiet">{repo.language}</span>
                  <p>{repo.about}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};

export default OpenSource;
