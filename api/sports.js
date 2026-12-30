// Vercel Serverless Function: Secure proxy to API-Football (api-sports.io)
// Matches STRICTLY Real Madrid and Maccabi Netanya by verified team name.
// Translates team names, stadiums, periods & events into clean Hebrew!

const API_BASE = 'https://v3.football.api-sports.io';

const TEAM_HE = {
  // Israeli Premier League (ליגת העל) & Cup
  'maccabi netanya': 'מכבי נתניה',
  'netanya': 'מכבי נתניה',
  'hapoel haifa': 'הפועל חיפה',
  'maccabi haifa': 'מכבי חיפה',
  'maccabi tel aviv': 'מכבי תל אביב',
  'hapoel tel aviv': 'הפועל תל אביב',
  'hapoel beer sheva': 'הפועל באר שבע',
  'hapoel be\'er sheva': 'הפועל באר שבע',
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
  'ashdod': 'מ.ס. אשדוד',
  'fc ashdod': 'מ.ס. אשדוד',
  'hapoel hadera': 'הפועל חדרה',
  'maccabi bnei raina': 'מכבי בני ריינה',
  'bnei yehuda': 'בני יהודה',

  // La Liga (לה ליגה)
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
  'europa': 'קלוב אספורטיו אירופה',
  'ce europa': 'קלוב אספורטיו אירופה',

  // Champions League / Europe
  'arsenal': 'ארסנל',
  'lask': 'ל.א.ס.ק. לינץ',
  'lask linz': 'ל.א.ס.ק. לינץ',
  'shakhtar donetsk': 'שחטאר דונצק',
  'bayern munich': 'באיירן מינכן',
  'liverpool': 'ליברפול',
  'manchester city': 'מנצ׳סטר סיטי',
  'manchester united': 'מנצ׳סטר יונייטד',
  'chelsea': 'צ׳לסי',
  'paris saint germain': 'פריז סן ז׳רמן',
  'juventus': 'יובנטוס',
  'inter': 'אינטר',
  'ac milan': 'מילאן',
  'borussia dortmund': 'בורוסיה דורטמונד'
};

const VENUE_HE = {
  'sammy ofer stadium': 'אצטדיון סמי עופר, חיפה',
  'miriam stadium': 'אצטדיון מרים, נתניה',
  'netanya stadium': 'אצטדיון נתניה',
  'bloomfield stadium': 'אצטדיון בלומפילד, ת״א',
  'teddy stadium': 'אצטדיון טדי, ירושלים',
  'turner stadium': 'אצטדיון טרנר, ב״ש',
  'santiago bernabeu': 'אצטדיון סנטיאגו ברנבאו, מדריד',
  'estadio santiago bernabeu': 'אצטדיון סנטיאגו ברנבאו, מדריד',
  'estadio santiago bernabéu': 'אצטדיון סנטיאגו ברנבאו, מדריד',
  'stamford bridge': 'אצטדיון סטמפורד ברידג׳, לונדון',
  'emirates stadium': 'אצטדיון האמירויות, לונדון'
};

const PERIOD_HE = {
  'First Half': 'מחצית ראשונה',
  'Second Half': 'מחצית שנייה',
  'Halftime': 'מחצית',
  'Extra Time': 'הארכה',
  'Break Time': 'הפסקה',
  'Penalty In Progress': 'דו-קרב פנדלים',
  'Match Finished': 'הסתיים',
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
  return name;
}

function toHebrewPeriod(status = '') {
  return PERIOD_HE[status] || status || 'שידור חי';
}

function isTargetTeam(name = '') {
  const n = name.toLowerCase();
  return n.includes('real madrid') || n.includes('maccabi netanya') || n === 'netanya';
}

function isRealMadrid(name = '') {
  return name.toLowerCase().includes('real madrid');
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
          home: toHebrewTeam(match.teams.home.name),
          away: toHebrewTeam(match.teams.away.name),
          homeScore: match.goals.home ?? 0,
          awayScore: match.goals.away ?? 0,
          minute: `${match.fixture.status.elapsed ?? 0}'`,
          minuteNum: match.fixture.status.elapsed ?? 0,
          period: toHebrewPeriod(match.fixture.status.long || 'Live'),
          venue: toHebrewVenue(match.fixture.venue?.name || ''),
          events: normalizeEvents(match.events || [], match.fixture.id),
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
