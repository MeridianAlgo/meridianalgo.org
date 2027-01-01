import { useEffect, useState } from 'react';
import { fetchIssues, formatDate, issueName, parseDate, type Issue } from '../newsletters';

const ITEMS_PER_PAGE = 12;

const Newsletters = () => {
  const [newsletters, setNewsletters] = useState<Issue[]>([]);
  const [selectedPdf, setSelectedPdf] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    document.title = 'Newsletter | MeridianAlgo';
  }, []);

  useEffect(() => {
    fetchIssues()
      .then(setNewsletters, () => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  // Escape closes the reader.
  useEffect(() => {
    if (!selectedPdf) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPdf(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPdf]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
  };

  const categories = Array.from(
    new Set(newsletters.map((n) => n.category).filter(Boolean))
  ).sort() as string[];

  const filteredNewsletters = newsletters.filter((newsletter) => {
    const matchesSearch =
      searchQuery === '' ||
      `${issueName(newsletter)} ${newsletter.headline ?? ''}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      newsletter.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === '' || newsletter.category === selectedCategory;

    const ts = parseDate(newsletter.publishedDate).getTime();
    const afterStart = startDate ? ts >= new Date(startDate + 'T00:00:00').getTime() : true;
    const beforeEnd = endDate ? ts <= new Date(endDate + 'T23:59:59').getTime() : true;

    return matchesSearch && matchesCategory && afterStart && beforeEnd;
  });

  const totalPages = Math.ceil(filteredNewsletters.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginated = filteredNewsletters.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const filtersActive = Boolean(searchQuery || selectedCategory || startDate || endDate);

  return (
    <div className="page pb-16 pt-10 sm:pt-14">
      <h1>Newsletter</h1>
      <div className="mt-6 grid max-w-[84rem] gap-x-16 gap-y-4 lg:grid-cols-2">
        <p>
          Most of these are Smart Cents Weekly, which covers markets and personal
          finance. You'll also find some Corporate Compass, about how companies make
          their money, and Meridian Brief, about the economy. They're all PDFs.
        </p>
        <p>
          We stopped publishing in March 2024 and came back in July 2026, so yes,
          there's a big hole in the middle.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="nl-search" className="lbl">Search</label>
          <input
            id="nl-search"
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="field mt-1"
          />
        </div>
        <div>
          <label htmlFor="nl-topic" className="lbl">Topic</label>
          <select
            id="nl-topic"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="field mt-1"
          >
            <option value="">Any topic</option>
            {categories.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="nl-start" className="lbl">Published after</label>
          <input
            id="nl-start"
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setCurrentPage(1);
            }}
            className="field mt-1"
          />
        </div>
        <div>
          <label htmlFor="nl-end" className="lbl">Published before</label>
          <input
            id="nl-end"
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setCurrentPage(1);
            }}
            className="field mt-1"
          />
        </div>
      </div>

      {filtersActive && filteredNewsletters.length > 0 && (
        <p className="mt-4">
          {filteredNewsletters.length} of {newsletters.length} issues match.{' '}
          <button type="button" onClick={clearFilters} className="link">
            Clear filters
          </button>
        </p>
      )}

      <div className="mt-10">
        {loading ? (
          <p className="text-quiet" role="status">Loading the issues…</p>
        ) : loadError ? (
          <p className="max-w-text">
            The list didn't load. The issues are stored on GitHub, and you can read all
            of them at{' '}
            <a
              href="https://github.com/MeridianAlgo/newsletters"
              target="_blank"
              rel="noopener noreferrer"
              className="link"
            >
              github.com/MeridianAlgo/newsletters
            </a>
            .
          </p>
        ) : filteredNewsletters.length === 0 ? (
          <>
            <p>No issues match that.</p>
            <button type="button" onClick={clearFilters} className="btn mt-4">
              Clear filters
            </button>
          </>
        ) : (
          <>
            <ul className="grid gap-x-16 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
              {paginated.map((issue) => (
                <li key={issue.id}>
                  <p className="text-quiet">{formatDate(issue.publishedDate)}</p>
                  <div className="max-w-text">
                    <h2 className="text-[1.0625rem]">{issue.headline ?? issueName(issue)}</h2>
                    <p>
                      {issue.headline && <>{issueName(issue)}. </>}
                      {issue.description}
                    </p>
                    <p className="mt-1 flex gap-5">
                      {issue.fileName.toLowerCase().endsWith('.pdf') ? (
                        <button
                          type="button"
                          onClick={() => setSelectedPdf(issue)}
                          className="link"
                          aria-label={`Read ${issueName(issue)}`}
                        >
                          Read
                        </button>
                      ) : (
                        <a href={issue.readUrl} target="_blank" rel="noopener noreferrer" className="link">
                          Open
                        </a>
                      )}
                      <a
                        href={issue.downloadUrl}
                        download={issue.fileName}
                        className="link"
                        aria-label={`Download ${issueName(issue)}`}
                      >
                        Download
                      </a>
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="btn"
                >
                  Newer
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="btn"
                >
                  Older
                </button>
                <span className="text-quiet">
                  Page {currentPage} of {totalPages}
                </span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Reader: takes over the whole window */}
      {selectedPdf && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-white"
          role="dialog"
          aria-modal="true"
          aria-label={issueName(selectedPdf)}
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
            <button type="button" autoFocus onClick={() => setSelectedPdf(null)} className="btn">
              Close
            </button>
            <h2 className="text-[1.0625rem]">{issueName(selectedPdf)}</h2>
            <a href={selectedPdf.downloadUrl} download={selectedPdf.fileName} className="link">
              Download
            </a>
          </div>
          <iframe src={selectedPdf.readUrl} className="w-full flex-1 border-0" title={issueName(selectedPdf)} />
        </div>
      )}
    </div>
  );
};

export default Newsletters;
