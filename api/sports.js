// Vercel Serverless Function: Live proxy to API-Football (api-sports.io)
// Covers ALL matches, standings & events for:
//   - Israeli Premier League (ליגת העל): league ID 383
//   - La Liga (לה ליגה): league ID 140
//   - UEFA Champions League (ליגת האלופות): league ID 2

const API_BASE = 'https://v3.football.api-sports.io';
const LEAGUE_IDS = { ligat: 383, laliga: 140, ucl: 2 };
const LEAGUE_HE = {
  383: 'ליגת העל',
  140: 'לה ליגה',
  2: 'ליגת האלופות'
};
const LEAGUE_KEY_BY_ID = {
  383: 'ligat',
  140: 'laliga',
  2: 'ucl'
};

const TEAM_HE = {
  // Israeli Premier League & Cup
  'maccabi netanya': 'מכבי נתניה',
  'netanya': 'מכבי נתניה',
  'hapoel haifa': 'הפועל חיפה',
  'maccabi haifa': 'מכבי חיפה',
  'maccabi tel aviv': 'מכבי תל אביב',
  'hapoel tel aviv': 'הפועל תל אביב',
  'hapoel beer sheva': 'הפועל באר שבע',
  "hapoel be'er sheva": 'הפועל באר שבע',
  'beitar jerusalem': 'בית״ר ירושלים',
  'bnei sakhnin': 'בני סכנין',
  'maccabi petah tikva': 'מכבי פתח תקווה',
  'hapoel petah tikva': 'הפועל פתח תקווה',
  'hapoel jerusalem': 'הפועל ירושלים',
  'hapoel ramat gan': 'הפועל רמת גן',
  'ironi kiryat shmona': 'עירוני קריית שמונה',
  'hapoel kiryat shmona': 'עירוני קריית שמונה',
  'ironi tiberias': 'עירוני טבריה',
  'hapoel kfar saba': 'הפועל כפר סבא',
  'fc ashdod': 'מ.ס. אשדוד',
  'ashdod': 'מ.ס. אשדוד',
  'hapoel hadera': 'הפועל חדרה',
  'maccabi bnei raina': 'מכבי בני ריינה',
  'bnei yehuda': 'בני יהודה',

  // La Liga
  'real madrid': 'ריאל מדריד',
  'barcelona': 'ברצלונה',
  'atletico madrid': 'אתלטיקו מדריד',
  'real betis': 'ריאל בטיס',
  'sevilla': 'סביליה',
  'athletic club': 'אתלטיק בילבאו',
  'athletic bilbao': 'אתלטיק בילבאו',
  'villarreal': 'ויאריאל',
  'real sociedad': 'ריאל סוסיאדד',
  'alaves': 'דפורטיבו אלאבס',
  'deportivo alaves': 'דפורטיבו אלאבס',
  'espanyol': 'אספניול',
  'rayo vallecano': 'ראיו ואייקאנו',
  'racing santander': 'ראסינג סנטנדר',
  'deportivo la coruna': 'דפורטיבו לה קורוניה',
  'deportivo': 'דפורטיבו לה קורוניה',
  'osasuna': 'אוססונה',
  'valencia': 'ולנסיה',
  'getafe': 'חטאפה',
  'celta vigo': 'סלטה ויגו',
  'levante': 'לבאנטה',
  'elche': 'אלצ׳ה',
  'malaga': 'מלאגה',
  'girona': 'ג׳ירונה',
  'mallorca': 'מיורקה',
  'las palmas': 'לאס פאלמאס',
  'leganes': 'לגאנס',
  'valladolid': 'ויאדוליד',
  'ce europa': 'קלוב אספורטיו אירופה',
  'europa': 'קלוב אספורטיו אירופה',

  // Champions League / Europe
  'arsenal': 'ארסנל',
  'lask linz': 'ל.א.ס.ק. לינץ',
  'lask': 'ל.א.ס.ק. לינץ',
  'shakhtar donetsk': 'שחטאר דונצק',
  'bayern munich': 'באיירן מינכן',
  'liverpool': 'ליברפול',
  'manchester city': 'מנצ׳סטר סיטי',
  'manchester united': 'מנצ׳סטר יונייטד',
  'chelsea': 'צ׳לסי',
  'tottenham': 'טוטנהאם',
  'paris saint germain': 'פריז סן ז׳רמן',
  'psg': 'פריז סן ז׳רמן',
  'juventus': 'יובנטוס',
  'inter': 'אינטר',
  'ac milan': 'מילאן',
  'napoli': 'נאפולי',
  'atalanta': 'אטאלנטה',
  'as roma': 'רומא',
  'roma': 'רומא',
  'borussia dortmund': 'בורוסיה דורטמונד',
  'bayer leverkusen': 'באייר לברקוזן',
  'rb leipzig': 'ר.ב. לייפציג',
  'benfica': 'בנפיקה',
  'porto': 'פורטו',
  'sporting cp': 'ספורטינג ליסבון',
  'ajax': 'אייאקס',
  'psv eindhoven': 'פ.ס.וו איינדהובן',
  'feyenoord': 'פיינורד',
  'monaco': 'מונאקו',
  'celtic': 'סלטיק',
  'aston villa': 'אסטון וילה'
};

const VENUE_HE = {
  'sammy ofer stadium': 'אצטדיון סמי עופר, חיפה',
  'miriam stadium': 'אצטדיון מרים, נתניה',
  'netanya stadium': 'אצטדיון נתניה',
  'bloomfield stadium': 'אצטדיון בלומפילד, ת״א',
  'teddy stadium': 'אצטדיון טדי, ירושלים',
  'turner stadium': 'אצטדיון טרנר, ב״ש',
  'rehovot stadium': 'אצטדיון רחובות',
  'santiago bernabeu': 'סנטיאגו ברנבאו, מדריד',
  'estadio santiago bernabeu': 'סנטיאגו ברנבאו, מדריד',
  'estadio santiago bernabéu': 'סנטיאגו ברנבאו, מדריד',
  'camp nou': 'קאמפ נואו, ברצלונה',
  'metropolitano': 'מטרופוליטנו, מדריד',
  'stamford bridge': 'סטמפורד ברידג׳, לונדון',
  'emirates stadium': 'אצטדיון האמירויות, לונדון'
};

const PERIOD_HE = {
  'First Half': 'מחצית ראשונה',
  'Second Half': 'מחצית שנייה',
  'Halftime': 'מחצית',
  'Extra Time': 'הארכה',
  'Break Time': 'הפסקה',
  'Penalty In Progress': 'פנדלים',
  'Match Finished': 'הסתיים',
  'Not Started': 'טרם התחיל',
  'Time to be defined': 'שעה תקבע בהמשך',
  'Live': 'שידור חי'
};

function toHebrewTeam(name = '') {
  const key = name.toLowerCase().trim();
  if (TEAM_HE[key]) return TEAM_HE[key];
  for (const [en, he] of Object.entries(TEAM_HE)) {
    if (key.includes(en)) return he;
  }
  return name;
}

function toHebrewVenue(name = '') {
  const key = name.toLowerCase().trim();
  if (VENUE_HE[key]) return VENUE_HE[key];
  for (const [en, he] of Object.entries(VENUE_HE)) {
    if (key.includes(en)) return he;
  }
  return name || '';
}

function toHebrewPeriod(status = '') {
  return PERIOD_HE[status] || status || 'שידור חי';
}

function isFavoriteTeam(name = '') {
  const n = name.toLowerCase();
  return n.includes('real madrid') || n.includes('maccabi netanya') || n === 'netanya';
}

function normalizeEvents(rawEvents = [], fixtureId = '') {
  return rawEvents
    .map((ev, idx) => {
      const t = (ev.type || '').toLowerCase();
      const d = (ev.detail || '').toLowerCase();
      let kind = null;
      if (t === 'goal') {
        if (d.includes('missed penalty')) kind = 'penalty_miss';
        else if (d.includes('penalty')) kind = 'penalty_goal';
        else kind = 'goal';
      } else if (t === 'card') {
        if (d.includes('red')) kind = 'red';
        else if (d.includes('yellow')) kind = 'yellow';
      }
      if (!kind) return null;
      const elapsed = ev.time?.elapsed ?? 0;
      const extra = ev.time?.extra ? `+${ev.time.extra}` : '';
      return {
        id: `${fixtureId}-${idx}-${kind}-${elapsed}`,
        kind,
        minute: `${elapsed}${extra}'`,
        elapsed,
        team: toHebrewTeam(ev.team?.name || ''),
        player: ev.player?.name || '',
        assist: ev.assist?.name || '',
        detail: ev.detail || ''
      };
    })
    .filter(Boolean);
}

function formatDateIsrael(iso) {
  try {
    const dt = new Date(iso);
    const date = new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', day: '2-digit', month: '2-digit', year: 'numeric' }).format(dt);
    const day = new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', weekday: 'long' }).format(dt).replace('יום ', '');
    const time = new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', hour: '2-digit', minute: '2-digit' }).format(dt);
    return { date, day, time };
  } catch (e) {
    return { date: '', day: '', time: '' };
  }
}


// TheSportsDB free endpoint for the Israeli Premier League. API-Football's
// free tier does not provide the current 2026/27 season for this competition.
const THESPORTSDB_BASE = 'https://www.thesportsdb.com/api/v1/json/123';

function mapTheSportsDbFixture(ev) {
  const homeEn = ev.strHomeTeam || '';
  const awayEn = ev.strAwayTeam || '';
  const statusText = (ev.strStatus || '').toLowerCase();
  const isFinished = ['ft', 'aet', 'pen', 'match finished', 'finished'].includes(statusText);
  const isLive = ['1h', 'ht', '2h', 'et', 'live', 'in progress'].includes(statusText);
  const date = ev.dateEventLocal || ev.dateEvent || '';
  const localTime = (ev.strTimeLocal || ev.strTime || '').slice(0, 5);
  let day = '';
  let dateFormatted = '';
  if (date) {
    const d = new Date(`${date}T12:00:00Z`);
    day = new Intl.DateTimeFormat('he-IL', { timeZone: 'UTC', weekday: 'long' }).format(d).replace('יום ', '');
    const [y, m, dd] = date.split('-');
    dateFormatted = `${dd}.${m}.${y}`;
  }
  const homeScore = ev.intHomeScore === null || ev.intHomeScore === undefined || ev.intHomeScore === '' ? null : Number(ev.intHomeScore);
  const awayScore = ev.intAwayScore === null || ev.intAwayScore === undefined || ev.intAwayScore === '' ? null : Number(ev.intAwayScore);
  const hasScore = homeScore !== null && awayScore !== null;
  return {
    id: `fx-tsdb-${ev.idEvent}`,
    fixtureId: ev.idEvent,
    leagueId: 383,
    leagueKey: 'ligat',
    comp: 'ליגת העל',
    compType: 'ליגה',
    round: ev.intRound ? `מחזור ${ev.intRound}` : '',
    home: toHebrewTeam(homeEn),
    away: toHebrewTeam(awayEn),
    homeScore: homeScore ?? 0,
    awayScore: awayScore ?? 0,
    score: (isLive || isFinished) && hasScore ? `${homeScore} : ${awayScore}` : '',
    minute: '',
    minuteNum: 0,
    period: isFinished ? 'הסתיים' : isLive ? 'שידור חי' : 'טרם התחיל',
    venue: toHebrewVenue(ev.strVenue || ''),
    dateISO: ev.strTimestamp || (date ? `${date}T${localTime || '00:00'}:00` : ''),
    date: dateFormatted,
    day,
    time: localTime,
    isLive,
    isFinished,
    isFavorite: isFavoriteTeam(homeEn) || isFavoriteTeam(awayEn),
    events: []
  };
}

function mapFixture(f) {
  const lid = f.league?.id;
  const leagueKey = LEAGUE_KEY_BY_ID[lid] || 'other';
  const homeEn = f.teams?.home?.name || '';
  const awayEn = f.teams?.away?.name || '';
  const fav = isFavoriteTeam(homeEn) || isFavoriteTeam(awayEn);
  const statusShort = f.fixture?.status?.short || '';
  const isLive = ['1H', 'HT', '2H', 'ET', 'BT', 'P', 'LIVE'].includes(statusShort);
  const isFinished = ['FT', 'AET', 'PEN'].includes(statusShort);
  const dt = formatDateIsrael(f.fixture?.date);
  return {
    id: `fx-${f.fixture.id}`,
    fixtureId: f.fixture.id,
    leagueId: lid,
    leagueKey,
    comp: LEAGUE_HE[lid] || f.league?.name || '',
    compType: lid === 2 ? 'אלופות' : 'ליגה',
    round: f.league?.round || '',
    home: toHebrewTeam(homeEn),
    away: toHebrewTeam(awayEn),
    homeScore: f.goals?.home ?? 0,
    awayScore: f.goals?.away ?? 0,
    score: (isLive || isFinished) ? `${f.goals?.home ?? 0} : ${f.goals?.away ?? 0}` : '',
    minute: `${f.fixture?.status?.elapsed ?? 0}'`,
    minuteNum: f.fixture?.status?.elapsed ?? 0,
    period: toHebrewPeriod(f.fixture?.status?.long || ''),
    venue: toHebrewVenue(f.fixture?.venue?.name || ''),
    dateISO: f.fixture?.date || '',
    date: dt.date,
    day: dt.day,
    time: dt.time,
    isLive,
    isFinished,
    isFavorite: fav,
    events: isLive || isFinished ? normalizeEvents(f.events || [], f.fixture.id) : []
  };
}

export default async function handler(req, res) {
  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) {
    return res.status(200).json({ configured: false, message: 'Missing API_FOOTBALL_KEY' });
  }

  const season = process.env.SEASON || '2026';
  const type = req.query.type || 'live';
  const headers = { 'x-apisports-key': apiKey };
  const nowTime = new Intl.DateTimeFormat('he-IL', {
    timeZone: 'Asia/Jerusalem', hour: '2-digit', minute: '2-digit'
  }).format(new Date());

  try {
    if (type === 'live') {
      const r = await fetch(`${API_BASE}/fixtures?live=all&timezone=Asia/Jerusalem`, { headers });
      if (!r.ok) throw new Error(`API-Football HTTP ${r.status}`);
      const json = await r.json();
      const targetIds = new Set([383, 140, 2]);
      const matches = (json.response || [])
        .filter(f => targetIds.has(f.league?.id) || isFavoriteTeam(f.teams?.home?.name) || isFavoriteTeam(f.teams?.away?.name))
        .map(mapFixture)
        .sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite));

      res.setHeader('Cache-Control', 's-maxage=45, stale-while-revalidate=90');
      return res.status(200).json({
        configured: true,
        updatedAt: nowTime,
        liveMatches: matches,
        liveMatch: matches[0] || null
      });
    }

    if (type === 'fixtures') {
      const leagueParam = req.query.league || 'all';
      const mode = req.query.mode === 'results' ? 'results' : 'upcoming';
      const leaguesToFetch = leagueParam === 'all'
        ? [383, 140, 2]
        : [LEAGUE_IDS[leagueParam] || 140];

      // Fetch every page separately for each competition. Keep league-level
      // diagnostics so a failed API request cannot silently look like a
      // successful list containing only the two hard-coded favorite teams.
      async function fetchAllLeagueFixtures(lid) {
        if (lid === 383) {
          const url = `${THESPORTSDB_BASE}/eventsseason.php?id=4644&s=${season}-${Number(season) + 1}`;
          const r = await fetch(url);
          const j = await r.json().catch(() => ({}));
          if (!r.ok || !Array.isArray(j.events)) {
            throw new Error(`TheSportsDB Israeli Premier League: ${JSON.stringify(j.message || `HTTP ${r.status}; events missing`)}`);
          }
          return { lid, fixtures: j.events.map(mapTheSportsDbFixture), pages: 1 };
        }
        const base = `${API_BASE}/fixtures?league=${lid}&season=${season}&timezone=Asia/Jerusalem`;
        const firstResponse = await fetch(`${base}&page=1`, { headers });
        const firstJson = await firstResponse.json().catch(() => ({}));
        if (!firstResponse.ok || (firstJson.errors && Object.keys(firstJson.errors).length)) {
          throw new Error(`League ${lid}: ${JSON.stringify(firstJson.errors || firstJson.message || `HTTP ${firstResponse.status}`)}`);
        }
        const all = [...(firstJson.response || [])];
        const totalPages = Math.max(1, Number(firstJson.paging?.total || 1));

        for (let start = 2; start <= totalPages; start += 5) {
          const pages = [];
          for (let page = start; page < Math.min(start + 5, totalPages + 1); page++) pages.push(page);
          const batch = await Promise.all(pages.map(async page => {
            const r = await fetch(`${base}&page=${page}`, { headers });
            const j = await r.json().catch(() => ({}));
            if (!r.ok || (j.errors && Object.keys(j.errors).length)) {
              throw new Error(`League ${lid}, page ${page}: ${JSON.stringify(j.errors || j.message || `HTTP ${r.status}`)}`);
            }
            return j.response || [];
          }));
          all.push(...batch.flat());
        }
        return { lid, fixtures: all, pages: totalPages };
      }

      const fetched = await Promise.allSettled(leaguesToFetch.map(fetchAllLeagueFixtures));
      const diagnostics = fetched.map((result, index) => ({
        leagueId: leaguesToFetch[index],
        ok: result.status === 'fulfilled',
        count: result.status === 'fulfilled' ? result.value.fixtures.length : 0,
        pages: result.status === 'fulfilled' ? result.value.pages : 0,
        error: result.status === 'rejected' ? String(result.reason?.message || result.reason) : null
      }));

      const rawFixtures = fetched.flatMap(x => x.status === 'fulfilled' ? x.value.fixtures : []);
      const finishedStatuses = new Set(['FT', 'AET', 'PEN']);
      const fixtures = rawFixtures
        .filter(f => mode === 'results'
          ? finishedStatuses.has(f.fixture?.status?.short)
          : !finishedStatuses.has(f.fixture?.status?.short)
            && !['CANC', 'ABD', 'AWD', 'WO'].includes(f.fixture?.status?.short))
        .map(mapFixture)
        .sort((a, b) => {
          const da = new Date(a.dateISO).getTime() || 0;
          const db = new Date(b.dateISO).getTime() || 0;
          return mode === 'results' ? db - da : da - db;
        });

      const hasFailures = diagnostics.some(d => !d.ok);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        configured: true,
        updatedAt: nowTime,
        season: Number(season),
        mode,
        fixtures,
        diagnostics,
        warning: hasFailures ? 'Some leagues could not be loaded. Check diagnostics.' : null
      });
    }

    if (type === 'standings') {
      const leagueParam = req.query.league || 'laliga';
      const lid = LEAGUE_IDS[leagueParam] || 140;
      const r = await fetch(`${API_BASE}/standings?league=${lid}&season=${season}`, { headers });
      if (!r.ok) throw new Error(`API-Football HTTP ${r.status}`);
      const json = await r.json();
      const rawTable = json.response?.[0]?.league?.standings?.[0] || [];
      const table = rawTable.map(row => ({
        pos: row.rank,
        name: toHebrewTeam(row.team?.name || ''),
        mp: row.all?.played ?? 0,
        w: row.all?.win ?? 0,
        d: row.all?.draw ?? 0,
        l: row.all?.lose ?? 0,
        gf: row.all?.goals?.for ?? 0,
        ga: row.all?.goals?.against ?? 0,
        gd: row.goalsDiff ?? 0,
        pts: row.points ?? 0,
        highlight: isFavoriteTeam(row.team?.name || '')
      }));

      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
      return res.status(200).json({ configured: true, updatedAt: nowTime, league: leagueParam, table });
    }

    if (type === 'stats') {
      const leagueParam = req.query.league || 'laliga';
      const lid = LEAGUE_IDS[leagueParam] || 140;
      const [scorersRes, assistsRes] = await Promise.allSettled([
        fetch(`${API_BASE}/players/topscorers?league=${lid}&season=${season}`, { headers }).then(r => r.ok ? r.json() : { response: [] }),
        fetch(`${API_BASE}/players/topassists?league=${lid}&season=${season}`, { headers }).then(r => r.ok ? r.json() : { response: [] })
      ]);

      const mapPlayerStat = (arr, field) => (arr || []).slice(0, 12).map((item, idx) => {
        const p = item.player || {};
        const st = item.statistics?.[0] || {};
        const teamName = st.team?.name || '';
        return {
          rank: idx + 1,
          name: p.name || '',
          photo: p.photo || '',
          team: toHebrewTeam(teamName),
          highlight: isFavoriteTeam(teamName),
          played: st.games?.appearences ?? 0,
          goals: st.goals?.total ?? 0,
          assists: st.goals?.assists ?? 0,
          value: field === 'goals' ? (st.goals?.total ?? 0) : (st.goals?.assists ?? 0)
        };
      });

      const scorers = scorersRes.status === 'fulfilled' ? mapPlayerStat(scorersRes.value.response, 'goals') : [];
      const assists = assistsRes.status === 'fulfilled' ? mapPlayerStat(assistsRes.value.response, 'assists') : [];

      res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200');
      return res.status(200).json({ configured: true, updatedAt: nowTime, league: leagueParam, scorers, assists });
    }

    return res.status(400).json({ error: 'Unsupported type parameter' });
  } catch (err) {
    return res.status(502).json({ error: 'Failed to fetch sports data', details: err.message });
  }
}
