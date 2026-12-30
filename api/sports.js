// Vercel Serverless Function: Secure proxy to API-Football (api-sports.io)
// Matches STRICTLY Real Madrid and Maccabi Netanya by verified team name.

const API_BASE = 'https://v3.football.api-sports.io';

function isTargetTeam(name = '') {
  const n = name.toLowerCase();
  return n.includes('real madrid') || n.includes('maccabi netanya') || n === 'netanya';
}

function isRealMadrid(name = '') {
  return name.toLowerCase().includes('real madrid');
}

export default async function handler(req, res) {
  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) {
    return res.status(200).json({
      configured: false,
      message: 'Missing API_FOOTBALL_KEY in environment variables.'
    });
  }

  const season = process.env.SEASON || '2026';
  const type = req.query.type || 'live';
  const headers = { 'x-apisports-key': apiKey };

  try {
    let endpoint = '';
    if (type === 'live') {
      endpoint = `/fixtures?live=all&timezone=Asia/Jerusalem`;
    } else if (type === 'fixtures') {
      const teamId = req.query.team === 'mn'
        ? (process.env.MACCABI_NETANYA_ID || '')
        : (process.env.REAL_MADRID_ID || '541');
      if (!teamId) {
        return res.status(200).json({ configured: true, data: [] });
      }
      endpoint = `/fixtures?team=${teamId}&season=${season}&next=10&timezone=Asia/Jerusalem`;
    } else if (type === 'standings') {
      const leagueId = req.query.league === 'ligat' ? '383' : '140';
      endpoint = `/standings?league=${leagueId}&season=${season}`;
    } else {
      return res.status(400).json({ error: 'Unsupported type parameter' });
    }

    const response = await fetch(`${API_BASE}${endpoint}`, { headers });
    if (!response.ok) {
      throw new Error(`API-Football HTTP ${response.status}`);
    }
    const data = await response.json();

    if (type === 'live') {
      const fixtures = data.response || [];
      const match = fixtures.find(f =>
        isTargetTeam(f.teams?.home?.name) || isTargetTeam(f.teams?.away?.name)
      );
      const nowTime = new Intl.DateTimeFormat('he-IL', {
        timeZone: 'Asia/Jerusalem',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date());

      res.setHeader('Cache-Control', 's-maxage=45, stale-while-revalidate=90');
      return res.status(200).json({
        configured: true,
        updatedAt: nowTime,
        liveMatch: match ? {
          id: `live-${match.fixture.id}`,
          team: isRealMadrid(match.teams.home.name) || isRealMadrid(match.teams.away.name) ? 'rm' : 'mn',
          home: match.teams.home.name,
          away: match.teams.away.name,
          homeScore: match.goals.home ?? 0,
          awayScore: match.goals.away ?? 0,
          minute: `${match.fixture.status.elapsed ?? 0}'`,
          minuteNum: match.fixture.status.elapsed ?? 0,
          period: match.fixture.status.long || 'Live',
          venue: match.fixture.venue?.name || '',
          isLive: true
        } : null
      });
    }

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ configured: true, data: data.response || [] });
  } catch (err) {
    return res.status(502).json({ error: 'Failed to fetch sports data', details: err.message });
  }
}
