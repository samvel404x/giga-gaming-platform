import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const curatedAppIds = {
  'counter-strike-2': 730,
  'dota-2': 570,
  'elden-ring': 1245620,
  'cyberpunk-2077': 1091500,
  'baldurs-gate-3': 1086940,
  'red-dead-redemption-2': 1174180,
  'apex-legends': 1172470,
  'pubg-battlegrounds': 578080,
  'the-witcher-3': 292030,
  'hogwarts-legacy': 990080,
  'forza-horizon-5': 1551360,
  'gta-v': 271590,
  'helldivers-2': 553850,
  starfield: 1716740,
};

const outputDir = path.resolve('src/data/generated');
const outputFile = path.join(outputDir, 'steam-media.json');
const catalogFile = path.resolve('src/data/catalog.js');

const safeReadCache = async () => {
  try {
    return JSON.parse(await readFile(outputFile, 'utf8'));
  } catch {
    return {};
  }
};

const compactRequirements = (value) =>
  String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const trailerTimestamp = (thumbnail) => {
  const match = String(thumbnail || '').match(/[?&]t=([^&]+)/);
  return match ? `?t=${match[1]}` : '';
};

const trailerAsset = (movie, filename) =>
  movie?.id ? `https://cdn.akamai.steamstatic.com/steam/apps/${movie.id}/${filename}${trailerTimestamp(movie.thumbnail)}` : undefined;

const extractTopGameAppIds = async () => {
  try {
    const source = await readFile(catalogFile, 'utf8');
    const start = source.indexOf('const topGameSeeds = [');
    const end = source.indexOf('];', start);
    if (start === -1 || end === -1) return {};

    return source
      .slice(start, end)
      .split('\n')
      .reduce((acc, line) => {
        const slug = line.match(/^\s*\[['"]([^'"]+)['"]/);
        const appId = line.match(/,\s*(\d+)\],?\s*$/);
        if (slug?.[1] && appId?.[1]) acc[slug[1]] = Number(appId[1]);
        return acc;
      }, {});
  } catch {
    return {};
  }
};

const fetchApp = async (slug, appId) => {
  const url = `https://store.steampowered.com/api/appdetails?appids=${appId}&cc=us&l=en`;
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'GIGA media cache builder/1.0',
    },
  });
  if (!response.ok) throw new Error(`${slug}: Steam returned ${response.status}`);
  const json = await response.json();
  const data = json?.[appId]?.data;
  if (!data) throw new Error(`${slug}: missing Steam app data`);

  return {
    appId,
    title: data.name,
    shortDescription: data.short_description || '',
    about: compactRequirements(data.about_the_game).slice(0, 1200),
    header: data.header_image,
    capsule: `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/capsule_616x353.jpg`,
    hero: `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/library_hero.jpg`,
    cover: `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/library_600x900_2x.jpg`,
    screenshots: (data.screenshots || []).slice(0, 8).map((item) => item.path_full),
    movies: (data.movies || []).slice(0, 3).map((movie) => ({
      id: movie.id,
      name: movie.name,
      thumbnail: movie.thumbnail,
      webm: movie.webm?.max || movie.webm?.['480'] || trailerAsset(movie, 'movie480_vp9.webm'),
      mp4: movie.mp4?.max || movie.mp4?.['480'] || trailerAsset(movie, 'movie_max.mp4'),
    })),
    developers: data.developers || [],
    publishers: data.publishers || [],
    genres: (data.genres || []).map((genre) => genre.description),
    categories: (data.categories || []).map((category) => category.description),
    releaseDate: data.release_date?.date || '',
    price: data.price_overview || null,
    recommendations: data.recommendations?.total || 0,
    pcRequirements: {
      minimum: compactRequirements(data.pc_requirements?.minimum),
      recommended: compactRequirements(data.pc_requirements?.recommended),
    },
    fetchedAt: new Date().toISOString(),
  };
};

const main = async () => {
  const cache = await safeReadCache();
  const next = { ...cache };
  const appIds = { ...curatedAppIds, ...(await extractTopGameAppIds()) };

  for (const [slug, appId] of Object.entries(appIds)) {
    try {
      next[slug] = await fetchApp(slug, appId);
      console.log(`cached ${slug}`);
    } catch (error) {
      console.warn(`fallback kept for ${slug}: ${error.message}`);
    }
  }

  await mkdir(outputDir, { recursive: true });
  await writeFile(outputFile, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`wrote ${outputFile}`);
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
