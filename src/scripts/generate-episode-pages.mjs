import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { resolve } from 'path';

const BASE_URL = 'https://suspenselibrary.netlify.app';
const DATA_FILE = resolve(process.cwd(), 'src/data/playlist.json');
const DIST_DIR = resolve(process.cwd(), 'dist');
const TEMPLATE_FILE = resolve(DIST_DIR, 'index.html');

function isPrivateVideo(v) {
  if (!v || !v.title) return true;
  const t = (v.title || '').toLowerCase().trim();
  const d = (v.description || '').toLowerCase().trim();
  return (
    t === 'private video' ||
    t.includes('private video') ||
    t.includes('deleted video') ||
    d.includes('this video is private') ||
    Boolean(v.removedFromPlaylist)
  );
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCleanSynopsis(desc) {
  if (!desc) return '';
  const clean = desc
    .split('\n')
    .map((line) => line.trim())
    .filter(
      (line) =>
        line &&
        !line.startsWith('http') &&
        !line.startsWith('00:') &&
        !line.startsWith('#') &&
        !line.startsWith('---') &&
        !line.startsWith('***')
    )
    .join(' ');
  return clean.slice(0, 180).trim();
}

export function generateEpisodePages() {
  if (!existsSync(TEMPLATE_FILE)) {
    console.error(`Error: dist/index.html not found. Run vite build first.`);
    process.exit(1);
  }
  if (!existsSync(DATA_FILE)) {
    console.error(`Error: Data file not found at ${DATA_FILE}`);
    process.exit(1);
  }

  const template = readFileSync(TEMPLATE_FILE, 'utf-8');
  const data = JSON.parse(readFileSync(DATA_FILE, 'utf-8'));
  const activeVideos = (data.videos || []).filter(
    (v) => v && v.videoId && !isPrivateVideo(v)
  );

  const t0 = performance.now();
  let count = 0;

  for (const video of activeVideos) {
    const videoId = video.videoId;
    const fullTitle = `${video.title} - Suspense Library`;
    const escapedTitle = escapeHtml(fullTitle);
    const synopsis =
      getCleanSynopsis(video.description) ||
      `Listen to "${video.title}" on Sunday Suspense Library.`;
    const escapedDesc = escapeHtml(synopsis);
    const episodeUrl = `${BASE_URL}/${videoId}`;
    const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;

    let html = template;

    // Update <title>
    html = html.replace(/<title>.*?<\/title>/i, `<title>${escapedTitle}</title>`);

    // Update Open Graph tags
    html = html.replace(
      /<meta property="og:title" content=".*?" \/>/i,
      `<meta property="og:title" content="${escapedTitle}" />`
    );
    html = html.replace(
      /<meta property="og:description" content=".*?" \/>/i,
      `<meta property="og:description" content="${escapedDesc}" />`
    );
    html = html.replace(
      /<meta property="og:url" content=".*?" \/>/i,
      `<meta property="og:url" content="${escapeHtml(episodeUrl)}" />`
    );
    html = html.replace(
      /<meta property="og:image" content=".*?" \/>/i,
      `<meta property="og:image" content="${thumbnailUrl}" />`
    );
    html = html.replace(
      /<meta property="og:image:width" content=".*?" \/>/i,
      `<meta property="og:image:width" content="1280" />`
    );
    html = html.replace(
      /<meta property="og:image:height" content=".*?" \/>/i,
      `<meta property="og:image:height" content="720" />`
    );

    // Update Twitter card tags
    html = html.replace(
      /<meta name="twitter:image" content=".*?" \/>/i,
      `<meta name="twitter:image" content="${thumbnailUrl}" />`
    );

    // Add twitter:title and twitter:description if not already present
    if (!html.includes('name="twitter:title"')) {
      html = html.replace(
        '</head>',
        `  <meta name="twitter:title" content="${escapedTitle}" />\n  <meta name="twitter:description" content="${escapedDesc}" />\n</head>`
      );
    } else {
      html = html.replace(
        /<meta name="twitter:title" content=".*?" \/>/i,
        `<meta name="twitter:title" content="${escapedTitle}" />`
      );
      html = html.replace(
        /<meta name="twitter:description" content=".*?" \/>/i,
        `<meta name="twitter:description" content="${escapedDesc}" />`
      );
    }

    const outDir = resolve(DIST_DIR, videoId);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(resolve(outDir, 'index.html'), html, 'utf-8');
    count++;
  }

  const t1 = performance.now();
  console.log(
    `✅ Successfully generated ${count} episode pages with custom OG tags in dist/ (${(
      t1 - t0
    ).toFixed(2)}ms)`
  );
}

generateEpisodePages();
