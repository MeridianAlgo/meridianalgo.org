// Issues live in github.com/MeridianAlgo/newsletters — publishing is a push
// there, not a redeploy here. raw serves the manifest fresh (5 min cache);
// jsDelivr serves PDFs as application/pdf so they render in the reader, while
// raw serves them as octet-stream so the download link actually downloads.
const MANIFEST_URL =
  'https://raw.githubusercontent.com/MeridianAlgo/newsletters/main/manifest.json';
const READ_BASE = 'https://cdn.jsdelivr.net/gh/MeridianAlgo/newsletters@main/';
const DOWNLOAD_BASE = 'https://raw.githubusercontent.com/MeridianAlgo/newsletters/main/';

interface ManifestEntry {
  id: string;
  title: string;
  headline?: string;
  description: string;
  series: string;
  seriesName?: string;
  week?: number;
  category?: string;
  publishedDate: string;
  file: string;
}

export interface Issue extends ManifestEntry {
  fileName: string;
  readUrl: string;
  downloadUrl: string;
}

/** Newest first. Throws if the manifest can't be fetched. */
export async function fetchIssues(): Promise<Issue[]> {
  const response = await fetch(MANIFEST_URL);
  if (!response.ok) throw new Error(`manifest ${response.status}`);
  const manifest = await response.json();
  const readBase = manifest.readBase ?? READ_BASE;
  const downloadBase = manifest.downloadBase ?? DOWNLOAD_BASE;
  return manifest.newsletters
    .map((item: ManifestEntry) => ({
      ...item,
      fileName: item.file.split('/').pop() as string,
      readUrl: readBase + item.file,
      downloadUrl: downloadBase + item.file,
    }))
    .sort((a: Issue, b: Issue) => b.publishedDate.localeCompare(a.publishedDate));
}

/** "Smart Cents Weekly, week 19" */
export const issueName = (issue: Issue) =>
  issue.seriesName && issue.week ? `${issue.seriesName}, week ${issue.week}` : issue.title;

// Parse as local midnight. Bare "2024-03-20" is parsed as UTC, which renders
// as the 19th anywhere west of Greenwich.
export const parseDate = (date: string) => new Date(date + 'T00:00:00');

export const formatDate = (date: string) =>
  parseDate(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
