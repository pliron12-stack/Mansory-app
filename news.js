// Vercel Serverless Function: RSS Aggregator & Strict Filter
// Returns ONLY articles mentioning Real Madrid or Maccabi Netanya.

const FEEDS = [
  { url: 'https://www.marca.com/en/rss/football/real-madrid.xml', source: 'Marca', defaultTeam: 'rm' },
  { url: 'https://feeds.bbci.co.uk/sport/football/rss.xml', source: 'BBC Sport', defaultTeam: null },
  { url: 'https://www.sport5.co.il/RssFeeds/RssFeed.aspx?FolderID=64', source: 'Sport5', defaultTeam: null },
  { url: 'https://www.one.co.il/cat/coop/xml/rss/newsfeed.aspx', source: 'ONE', defaultTeam: null }
];

const RM_KEYWORDS = ['real madrid', 'ריאל מדריד', 'los blancos', 'בלאנקוס', 'ברנבאו'];
const MN_KEYWORDS = ['maccabi netanya', 'מכבי נתניה', 'היהלומים', 'אצטדיון מרים'];

function decodeXml(str = '') {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, '')
    .trim();
}

function parseItems(xml, source, defaultTeam) {
  const blocks = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  const results = [];
  for (const block of blocks) {
    const title = decodeXml((block.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const link = decodeXml((block.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || '');
    const desc = decodeXml((block.match(/<description>([\s\S]*?)<\/description>/i) || [])[1] || '');
    const pubDate = decodeXml((block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
    if (!title || !link) continue;

    const hay = `${title} ${desc}`.toLowerCase();
    const isRM = defaultTeam === 'rm' || RM_KEYWORDS.some(k => hay.includes(k));
    const isMN = defaultTeam === 'mn' || MN_KEYWORDS.some(k => hay.includes(k));
    if (!isRM && !isMN) continue;

    const d = pubDate ? new Date(pubDate) : new Date();
    const dateStr = isNaN(d.getTime())
      ? ''
      : `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;

    results.push({
      id: `rss-${Buffer.from(link).toString('base64').slice(0, 12)}`,
      team: isMN ? 'mn' : 'rm',
      category: 'חדשות',
      date: dateStr,
      source,
      title,
      summary: desc.slice(0, 180) + (desc.length > 180 ? '...' : ''),
      url: link
    });
  }
  return results;
}

export default async function handler(req, res) {
  try {
    const fetched = await Promise.allSettled(
      FEEDS.map(async (f) => {
        const r = await fetch(f.url, { headers: { 'User-Agent': 'MansoryMatchday/1.0' } });
        if (!r.ok) return [];
        const xml = await r.text();
        return parseItems(xml, f.source, f.defaultTeam);
      })
    );

    const items = fetched
      .flatMap(r => (r.status === 'fulfilled' ? r.value : []))
      .slice(0, 24);

    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200');
    return res.status(200).json({ count: items.length, items });
  } catch (err) {
    return res.status(502).json({ error: 'Failed to aggregate RSS feeds', details: err.message });
  }
}
