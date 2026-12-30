// Vercel Serverless Function: Secure proxy to API-Football (api-sports.io)
// Set API_FOOTBALL_KEY in Vercel Environment Variables.

const API_BASE = 'https://v3.football.api-sports.io';

export default async function handler(req, res) {
  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) {
    return res.status(200).json({
      configured: false,
      message: 'Missing API_FOOTBALL_KEY in environment variables. Using client snapshot.'
    });
  }

  const season = process.env.SEASON || '2026';
  const rmTeamId = process.env.REAL_MADRID_ID || '541';
  const mnTeamId = process.env.MACCABI_NETANYA_ID || '4501';
  const type = req.query.type || 'live';

  const headers = { 'x-apisports-key': apiKey };

  try {
    let endpoint = '';
    if (type === 'live') {
      endpoint = `/fixtures?live=all&timezone=Asia/Jerusalem`;
    } else if (type === 'fixtures') {
      const teamId = req.query.team === 'mn' ? mnTeamId : rmTeamId;
      endpoint = `/fixtures?team=${teamId}&season=${season}&next=10&timezone=Asia/Jerusalem`;
    } else if (type === 'standings') {
      const leagueId = req.query.league === 'ligat' ? '383' : '140';
      endpoint = `/standings?league=${leagueId}&season=${season}`;
    } else if (type === 'lineups' && req.query.fixture) {
      endpoint = `/fixtures/lineups?fixture=${encodeURIComponent(req.query.fixture)}`;
    } else {
      return res.status(400).json({ error: 'Unsupported type parameter' });
    }

    const response = await fetch(`${API_BASE}${endpoint}`, { headers });
    if (!response.ok) {
      throw new Error(`API-Football HTTP ${response.status}`);
    }
    const data = await response.json();

    if (type === 'live') {
      const match = (data.response || []).find(f =>
        [String(f.teams?.home?.id), String(f.teams?.away?.id)].some(id => id === rmTeamId || id === mnTeamId)
      );
      res.setHeader('Cache-Control', 's-maxage=45, stale-while-revalidate=90');
      return res.status(200).json({
        configured: true,
        liveMatch: match ? {
          id: `live-${match.fixture.id}`,
          team: String(match.teams.home.id) === rmTeamId || String(match.teams.away.id) === rmTeamId ? 'rm' : 'mn',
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
