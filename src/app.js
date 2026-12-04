/* Aquinas U11 player development app
   Static PWA: all data lives in this phone's localStorage. Use Settings > Export backup regularly. */
(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Content: questions, corners, focus areas, pop-up text
  // ---------------------------------------------------------------------------
  const STORE_KEY = 'aquinas-u11-grading-v1';
  // Five-point descriptive scale. The description is what the coach picks; the level (1 to 5) is stored behind it.
  const SCALE = 5;
  const LEVELS = ['Rarely', 'Occasionally', 'Sometimes', 'Usually', 'Consistently'];

  // Match questions, in the order they appear: on the ball first, then reactions, then the team.
  const QUESTIONS = [
    {
      id: 'conf', short: 'Conf.', corner: 'Technical', title: 'Confidence on the ball',
      info: 'Reward the attempt, not the outcome. A boy who tries a turn and loses it is braver than one who never asks for the ball.',
      anchors: [
        'Hides from the ball and doesn’t want it',
        'Takes it when it comes, but gets rid of it as quickly as he can',
        'Happy to receive in space, but avoids the ball when he’s pressed',
        'Wants the ball and keeps it, but plays safe under pressure',
        'Demands the ball and tries things, even when he’s pressed'
      ]
    },
    {
      id: 'dec', short: 'Decis.', corner: 'Technical', title: 'Decisions',
      info: 'Score the choice, not the execution. A good pass idea that is mis-hit is still a good decision.',
      anchors: [
        'Head down. Doesn’t see the options around him',
        'Does the same thing whatever is on: always dribbles, or always kicks it long',
        'Sees the obvious option, but misses better ones',
        'Chooses well with time on the ball, but rushes under pressure',
        'Scans before receiving and usually picks the best option'
      ]
    },
    {
      id: 'exec', short: 'Exec.', corner: 'Technical', title: 'Execution',
      info: 'How well he carried out what he chose to do, not whether it was the right choice: first touch, striking, passing, body shape.',
      anchors: [
        'Rarely comes off. Touches bounce away and passes go astray',
        'Simple things come off, but anything harder breaks down',
        'About half of what he tries works. Good body shape some of the time',
        'Most of what he tries comes off: clean touches and good body shape',
        'Crisp and controlled. Sets himself well and strikes, passes and controls cleanly, even under pressure'
      ]
    },
    {
      id: 'own', short: 'Own\nloss', corner: 'Psychological', title: 'Lost the ball himself',
      info: 'The first five seconds after losing the ball show resilience and game understanding. Watch the reaction, not the mistake.',
      anchors: [
        'Stops or drops his head. Leaves it to others, or complains to the referee',
        'Jogs back and arrives too late to help',
        'Gets back eventually, but only once he sees the danger',
        'Gets back behind the ball quickly, though not straight away',
        'Reacts instantly: presses to win it back or sprints to get goal-side'
      ]
    },
    {
      id: 'mate', short: 'Mate\nloss', corner: 'Social', title: 'A teammate lost the ball',
      info: 'Look for the response, not the error. Does he help put it right, or leave it to someone else?',
      anchors: [
        'Stands and watches, or points and blames his teammate',
        'Slow to respond. Drifts back once the danger is obvious',
        'Gets back into position, but doesn’t press or cover',
        'Covers the space or tracks a runner, but says nothing',
        'Presses or covers straight away and lifts his teammate with a word'
      ]
    },
    {
      id: 'team', short: 'Team\nmate', corner: 'Social', title: 'Good teammate',
      info: 'Watch him when the ball is away from him, and after goals for and against.',
      anchors: [
        'Sulks, criticises others or plays only for himself',
        'In his own world. Neither helps nor hinders',
        'Positive, but quiet. Encourages now and then',
        'Supportive, and talks when prompted',
        'Talks, encourages and celebrates his teammates’ good moments without being asked'
      ]
    }
  ];

  // Goalkeeper versions of the same questions (same ids, so long-term scores still line up)
  const GK_Q = {
    conf: {
      title: 'Confidence with hands and feet',
      info: 'Reward the keeper who wants the ball: comes for it, catches it and plays it, even if it sometimes goes wrong.',
      anchors: [
        'Avoids the ball at his feet. Hesitant to come for it or catch it',
        'Kicks it away whenever it comes. Handles only the easy ones',
        'Handles routine ones cleanly, but avoids the ball at his feet under pressure',
        'Comfortable with hands and feet, but plays safe under pressure',
        'Wants the ball at his feet, comes for it and catches with confidence'
      ]
    },
    dec: {
      info: 'Score the choice, not the outcome: when to come or stay, and what to do with the ball once he has it.',
      anchors: [
        'Stays rooted. Doesn’t read when to come or what to do with the ball',
        'Same choice every time: always kicks long, or always stays on his line',
        'Gets the obvious calls right, but is late on anything else',
        'Good choices when it’s clear, but hesitates under pressure',
        'Reads danger early, knows when to come, and picks the right restart'
      ]
    },
    exec: {
      info: 'How cleanly he carries out the technique: set position, handling, footwork, kicking and throwing.',
      anchors: [
        'Rarely clean. Spills catches, mis-kicks, and throws go astray',
        'Routine catches stick, but kicks and throws often go wrong',
        'About half is clean. Good set position some of the time',
        'Most handling and distribution is clean, from a good set position',
        'Clean hands, balanced set position, and kicks and throws that find their target'
      ]
    },
    own: {
      title: 'Conceded or made a mistake',
      info: 'Every keeper concedes. Watch what happens next: does he reset and organise, or stay rattled?',
      anchors: [
        'Head drops after a goal or mistake. Stays rattled for the rest of the game',
        'Goes quiet or hesitant for a long spell',
        'Recovers after a while, but stays cautious',
        'Shakes it off and gets set for the next one',
        'Resets straight away: organises his defence and wants the next ball'
      ]
    },
    mate: {
      info: 'When his team loses the ball, a keeper’s job starts: adjusting his position and talking his defenders into place.',
      anchors: [
        'Watches it happen. Blames defenders when it goes wrong',
        'Reacts late. Caught off his line or out of position',
        'Gets into position, but only once the danger is clear',
        'Gets set in a good position early, but stays quiet',
        'Adjusts early, talks his defenders into place and encourages them'
      ]
    },
    team: {
      info: 'The keeper sees everything. Does he use his voice to help the team?',
      anchors: [
        'Sulks or criticises his defenders when things go wrong',
        'Quiet in goal. Leaves the defence to sort itself out',
        'Talks now and then, mostly when the ball is near',
        'Supportive, and talks when prompted',
        'The voice at the back: organises, encourages and celebrates others'
      ]
    }
  };
  function qFor(q, keeper) { return keeper ? Object.assign({}, q, GK_Q[q.id]) : q; }
  function keepersOf(m) { return m.keepers || []; }
  function isKeeper(m, pid) { return keepersOf(m).indexOf(pid) > -1; }
  function defaultKeepers(ids) { return ids.filter((id) => { const p = playerById(id); return p && p.position === 'GK'; }); }

  const CORNERS = [
    { id: 'tech', tag: 'Choices, not tricks', name: 'Technical', short: 'Tech.', from: ['conf', 'dec', 'exec'], areas: 'Confidence · Decisions · Execution · Getting available',
      anchors: [
        'Avoids the ball. First touch and passing often let him down',
        'Fine without pressure, but under pressure gets rid of it or loses it',
        'Comfortable on the ball in space. Choices and technique are hit and miss',
        'Wants the ball and makes sensible choices. Execution sometimes slips under pressure',
        'Gets available, scans, chooses well and carries it out under pressure'
      ] },
    { id: 'phys', tag: 'Effort, not size', name: 'Physical', short: 'Phys.', from: [], areas: 'Work rate · Reacting to turnovers · Balance and agility',
      info: 'Judge effort and movement, not size or speed. Boys born early in the year or growing early will look stronger now, and that won’t last.',
      anchors: [
        'Switches off for spells. Slow to react when the ball changes hands',
        'Works in bursts. Effort drops when tired or when play is away from him',
        'Steady effort, but rarely the first to react',
        'Works hard for most of the game and usually reacts quickly',
        'Full effort throughout. First to react when possession changes, moves well in tight spaces'
      ] },
    { id: 'psych', tag: 'Reaction, not mistakes', name: 'Psychological', short: 'Psych.', from: ['own'], areas: 'Own ball loss · Bravery · Focus',
      anchors: [
        'Mistakes knock him out of the game. Drifts when the ball is away from him',
        'Slow to recover from mistakes. Hides for a while after a bad moment',
        'Recovers from mistakes, but plays it safe for a while afterwards',
        'Bounces back from most mistakes, keeps trying and is mostly switched on',
        'Mistakes don’t change him. Keeps wanting the ball and concentrates throughout'
      ] },
    { id: 'soc', tag: 'Team, not me', name: 'Social', short: 'Social', from: ['mate', 'team'], areas: 'Teammate’s ball loss · Communication · Attitude',
      anchors: [
        'Blames or criticises others. Plays for himself',
        'Quiet. Gets on with his own game',
        'Gets on with others. Encourages now and then',
        'Positive and supportive. Talks when prompted',
        'Organises, encourages and celebrates others. Takes on coaching'
      ] }
  ];

  const FOCUS_OPTIONS = [
    'Scan before receiving',
    'React within five seconds',
    'Talk when a teammate loses it',
    'Get available at an angle',
    'First touch away from pressure',
    'Keep trying after mistakes',
    'Encourage teammates',
    'Work rate when out of possession'
  ];

  const POSITIONS = [['GK', 'Goalkeeper'], ['DEF', 'Defence'], ['MID', 'Midfield'], ['ATT', 'Attack']];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const INFO = {
    header: 'Pick the description that best fits his <strong>typical</strong> behaviour across the match, not his best or worst moment. The bars show the level, lowest to highest.',
    bias: 'Quick bias check: is one big moment colouring every score? Are you only remembering the last ten minutes? Would you score him the same if you didn’t know him off the pitch?',
    suggested: 'Suggested scores come from his match grades. They’re evidence, not the answer. Add what you’ve seen in training.',
    focus: 'Pick two or three at most. Coach them for four to six weeks, then review.',
    radar: 'Compare him against himself, not his teammates.',
    trend: 'One match is noise. Look for patterns across four to six games.',
    falling: 'A dip can come from tiredness, a growth spurt or something outside football. Start with a conversation, not a conclusion.',
    tracker: 'Sorted by shirt number, never by score. Read each row on its own: is he moving up or down against himself?',
    privacy: 'For the coaching group only. Data stays on this phone and isn’t shared with players or parents.',
    second: 'Every few weeks, ask another coach to grade the same match and compare scores. It’s especially useful for players you know well off the pitch.',
    birth: 'Helps you spot when early or late birthdays are colouring your scores.',
    reviews: 'A review is due after six graded matches. Use it to set two or three focus areas for the next block.',
    gk: 'Goalkeeper versions of the same five questions, so his long-term scores still line up with his outfield games. If he split the match, grade the role he played most.',
    keepers: 'Tap GK for anyone who went in nets, even for one half. Keepers are graded on goalkeeper versions of the questions.',
    confirm: 'Tick everyone who got on the pitch, even for a few minutes. Untick anyone who was out, injured or didn\u2019t come on.',
    report: 'Above or below is against each boy\u2019s own usual level, never against his teammates. One match is noise: use it to start a conversation, not to judge.'
  };

  // ---------------------------------------------------------------------------
  // Icons (inline stroke SVG)
  // ---------------------------------------------------------------------------
  const svg = (p, sw) => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
  const I = {
    back: svg('<path d="M15 18l-6-6 6-6"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>'),
    plus: svg('<path d="M12 5v14"/><path d="M5 12h14"/>', 2.4),
    chev: svg('<path d="M9 6l6 6-6 6"/>'),
    home: svg('<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'),
    squad: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18.5 14.8c1.6.8 2.6 2.6 3 5.2"/>'),
    tracker: svg('<path d="M4 19h16"/><path d="M5 15l4-4 4 3 6-7"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', 1.8),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 3),
    edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>')
  };

  // ---------------------------------------------------------------------------
  // Storage
  // ---------------------------------------------------------------------------
  function blank() {
    return { version: 1, scale: SCALE, players: [], matches: [], reviews: [], settings: { teamName: 'Aquinas U11' } };
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return blank();
      return normalise(JSON.parse(raw));
    } catch (e) {
      return blank();
    }
  }
  function normalise(d) {
    const b = blank();
    if (!d || typeof d !== 'object') return b;
    b.players = Array.isArray(d.players) ? d.players : [];
    b.matches = Array.isArray(d.matches) ? d.matches : [];
    b.reviews = Array.isArray(d.reviews) ? d.reviews : [];
    b.settings = Object.assign(b.settings, d.settings || {});
    b.matches.forEach((m) => { m.playerIds = m.playerIds || []; m.grades = m.grades || {}; m.keepers = m.keepers || []; });
    b.reviews.forEach((r) => { r.scores = r.scores || {}; r.focus = r.focus || []; });
    if (d.scale !== SCALE) {
      // Data from the four-point version: 1 and 2 stay, 3 becomes 4, 4 becomes 5
      const up = { 1: 1, 2: 2, 3: 4, 4: 5 };
      b.matches.forEach((m) => Object.keys(m.grades).forEach((pid) => {
        const g = m.grades[pid];
        QUESTIONS.forEach((q) => { if (g[q.id]) g[q.id] = up[g[q.id]] || g[q.id]; });
      }));
      b.reviews.forEach((r) => Object.keys(r.scores).forEach((k) => { if (r.scores[k]) r.scores[k] = up[r.scores[k]] || r.scores[k]; }));
    }
    return b;
  }
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(db));
    } catch (e) {
      toast('Couldn’t save. Phone storage may be full.');
    }
  }
  let db = load();
  save();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  const ui = {};
  const $app = document.getElementById('app');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function isoOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayISO() { return isoOf(new Date()); }
  function nextSaturdayISO() {
    const d = new Date();
    d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7));
    return isoOf(d);
  }
  function fmtDate(iso) {
    if (!iso) return '';
    const d = new Date(iso + 'T12:00:00');
    const opts = { weekday: 'short', day: 'numeric', month: 'short' };
    if (d.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
    return d.toLocaleDateString('en-GB', opts);
  }
  function avg(a) { return a.length ? a.reduce((s, v) => s + v, 0) / a.length : null; }
  function f1(v) { return v == null ? '–' : v.toFixed(1); }
  function binClass(v) { return v == null ? 'cn' : v < 1.5 ? 'c0' : v < 2.5 ? 'c1' : v < 3.5 ? 'c2' : v < 4.5 ? 'c3' : 'c4'; }
  function heatLegend(numbers) {
    return '<div class="heat-legend">' + LEVELS.map((l, i) => '<span><i class="c' + i + '"' + (i === 0 ? ' style="border:1px solid var(--line)"' : '') + '></i>' + (numbers ? (i + 1) + ' ' : '') + l + '</span>').join('') + '</div>';
  }
  function posName(code) { const p = POSITIONS.find((x) => x[0] === code); return p ? p[1] : ''; }

  function playerById(id) { return db.players.find((p) => p.id === id); }
  function matchById(id) { return db.matches.find((m) => m.id === id); }
  function byNumber(a, b) {
    const na = parseInt(a.number, 10), nb = parseInt(b.number, 10);
    const ha = !isNaN(na), hb = !isNaN(nb);
    if (ha && hb && na !== nb) return na - nb;
    if (ha !== hb) return ha ? -1 : 1;
    return String(a.name).localeCompare(String(b.name));
  }
  function activePlayers() { return db.players.filter((p) => p.active !== false).sort(byNumber); }
  function displayName(p) { return p ? p.name : 'Unknown player'; }

  function gradeOf(m, pid) { return (m.grades && m.grades[pid]) || {}; }
  function answered(g) { return QUESTIONS.filter((q) => g[q.id]).length; }
  function isComplete(g) { return answered(g) === QUESTIONS.length; }
  function gradedCount(m) { return m.playerIds.filter((pid) => isComplete(gradeOf(m, pid))).length; }
  function matchesDesc() { return db.matches.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)); }

  // Graded matches for a player, oldest first, each with his grade
  function playerGrades(pid) {
    return db.matches
      .filter((m) => m.playerIds.indexOf(pid) > -1 && answered(gradeOf(m, pid)) > 0)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
      .map((m) => ({ match: m, g: gradeOf(m, pid) }));
  }
  function matchAvg(g) { return avg(QUESTIONS.map((q) => g[q.id]).filter(Boolean)); }
  function qAvg(list, qid) { return avg(list.map((x) => x.g[qid]).filter(Boolean)); }
  function reviewsFor(pid) {
    return db.reviews.filter((r) => r.playerId === pid)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.created || 0) - (b.created || 0)));
  }
  function lastReview(pid) { const r = reviewsFor(pid); return r[r.length - 1] || null; }
  function gradesSince(pid, fromDate, toDate) {
    return playerGrades(pid).filter((x) => (!fromDate || x.match.date > fromDate) && (!toDate || x.match.date <= toDate));
  }
  function sinceLastReview(pid) { const r = lastReview(pid); return gradesSince(pid, r ? r.date : null, null); }
  function cornerSuggestion(list, corner) {
    if (!corner.from.length) return null;
    const vals = [];
    list.forEach((x) => corner.from.forEach((q) => { if (x.g[q]) vals.push(x.g[q]); }));
    return avg(vals);
  }

  // ---------------------------------------------------------------------------
  // Shared UI pieces
  // ---------------------------------------------------------------------------
  function header(o) {
    const back = o.back != null ? '<a class="icon-btn" href="#/' + o.back + '" aria-label="Back">' + I.back + '</a>' : '<span class="icon-spacer"></span>';
    const right = o.right || '<span class="icon-spacer"></span>';
    const meta = o.meta ? '<div class="meta"><div class="meta-main">' + o.meta + '</div><div class="meta-sub">' + (o.metaSub || '') + '</div></div>' : '';
    return '<header class="topbar"><div class="topbar-row">' + back + '<h1 class="title">' + o.title + '</h1>' + right + '</div>' + meta + '</header><div class="stripes" aria-hidden="true"></div>';
  }
  function infoBtn(id, label) {
    return '<button class="info-btn" data-act="info" data-target="' + id + '" aria-expanded="false" aria-controls="' + id + '" aria-label="' + (label || 'More information') + '">' + I.info + '</button>';
  }
  function infoCard(id, text, open, cls) {
    return '<div class="info-card ' + (cls || '') + '" id="' + id + '"' + (open ? '' : ' hidden') + '>' + text + '</div>';
  }
  function badge(n, lg) {
    return '<span class="num-badge' + (lg ? ' lg' : '') + '" aria-hidden="true"><span>' + (n !== '' && n != null ? esc(n) : '–') + '</span></span>';
  }
  function tabbar(active) {
    const t = (k, href, icon, label) => '<a href="#/' + href + '" class="' + (active === k ? 'on' : '') + '"' + (active === k ? ' aria-current="page"' : '') + '>' + icon + label + '</a>';
    return '<nav class="tabbar" aria-label="Main">' + t('home', 'home', I.home, 'Matches') + t('squad', 'squad', I.squad, 'Squad') + t('tracker', 'tracker', I.tracker, 'Tracker') + '</nav>';
  }
  function seg(attrs, current, labels) {
    return '<div class="seg">' + [1, 2, 3, 4].map((n, i) =>
      '<button type="button" class="' + (current === n ? 'on' : '') + '" aria-pressed="' + (current === n) + '" ' + attrs + ' data-v="' + n + '" aria-label="' + (labels ? labels[i] : 'Score ' + n) + '">' + n + '</button>'
    ).join('') + '</div>';
  }
  function meter(n) {
    return '<span class="meter" aria-hidden="true">' + LEVELS.map((x, i) => i + 1).map((k) => '<i class="' + (k <= n ? 'f' : '') + '"></i>').join('') + '</span>';
  }
  // Four written standards, lowest to highest. The description is what you pick; the level is stored behind it.
  function options(attrs, anchors, current, groupLabel) {
    return '<div class="opts" role="group" aria-label="' + groupLabel + '">' + anchors.map((a, i) => {
      const n = i + 1, on = current === n;
      return '<button type="button" class="opt' + (on ? ' on' : '') + '" aria-pressed="' + on + '" aria-label="Level ' + n + ' of ' + SCALE + ': ' + esc(a) + '" ' + attrs + ' data-v="' + n + '">' +
        meter(n) + '<span class="opt-txt">' + a + '</span></button>';
    }).join('') + '</div>';
  }
  function pickRow(p, on, gk, act, gkAct, extra) {
    return '<div class="pick-row' + (on ? '' : ' off') + '">' +
      '<button type="button" class="pick-main" aria-pressed="' + on + '" data-act="' + act + '" data-id="' + p.id + '"><span class="tick' + (on ? ' on' : '') + '" style="color:#fff">' + I.check + '</span>' +
      '<span class="num-plain">' + (p.number !== '' ? esc(p.number) : '\u2013') + '</span><span class="grow"><span class="name">' + esc(p.name) + '</span>' + (extra || '') + '</span></button>' +
      '<button type="button" class="gk-btn' + (gk ? ' on' : '') + '" aria-pressed="' + gk + '" aria-label="' + esc(p.name) + ' went in goal" data-act="' + gkAct + '" data-id="' + p.id + '">GK</button></div>';
  }
  function notFound(what) {
    return header({ title: 'Not found', back: 'home' }) + '<main class="content"><div class="card empty"><p>That ' + what + ' doesn’t exist any more.</p><a class="btn btn-primary" href="#/home">Back to matches</a></div></main>';
  }

  // ---------------------------------------------------------------------------
  // Charts
  // ---------------------------------------------------------------------------
  function radarSVG(cur, prev) {
    const cx = 130, cy = 120, R = 100;
    const pts = (s) => {
      const v = (k) => (s && s[k] ? s[k] : 0) / SCALE * R;
      return [cx + ',' + (cy - v('tech')), (cx + v('phys')) + ',' + cy, cx + ',' + (cy + v('psych')), (cx - v('soc')) + ',' + cy].join(' ');
    };
    const ring = (k) => { const r = R * k / SCALE; return '<polygon points="' + cx + ',' + (cy - r) + ' ' + (cx + r) + ',' + cy + ' ' + cx + ',' + (cy + r) + ' ' + (cx - r) + ',' + cy + '"/>'; };
    const lab = (k) => (cur && cur[k] ? cur[k] : '–');
    const desc = 'Four corner scores. Now: technical ' + lab('tech') + ', physical ' + lab('phys') + ', psychological ' + lab('psych') + ', social ' + lab('soc') + '.' +
      (prev ? ' Last review: technical ' + (prev.tech || '–') + ', physical ' + (prev.phys || '–') + ', psychological ' + (prev.psych || '–') + ', social ' + (prev.soc || '–') + '.' : '');
    return '<svg class="chart" role="img" aria-label="' + desc + '" viewBox="-38 -8 340 256" style="max-width:360px;margin:0 auto">' +
      '<g fill="none" stroke="#E1E6ED" stroke-width="1">' + ring(1) + ring(2) + ring(3) + ring(4) + ring(5) +
      '<line x1="' + cx + '" y1="' + (cy - R) + '" x2="' + cx + '" y2="' + (cy + R) + '"/><line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '"/></g>' +
      (prev ? '<polygon points="' + pts(prev) + '" fill="none" stroke="#7D8796" stroke-width="2" stroke-dasharray="5 4"/>' : '') +
      '<polygon points="' + pts(cur) + '" fill="rgba(11,85,196,0.18)" stroke="#0B55C4" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<g font-family="Inter,system-ui,sans-serif" font-size="11" font-weight="600" fill="#0B0E14">' +
      '<text x="' + cx + '" y="6" text-anchor="middle">Technical ' + lab('tech') + '</text>' +
      '<text x="' + (cx + R + 8) + '" y="' + (cy + 4) + '" text-anchor="start">Physical ' + lab('phys') + '</text>' +
      '<text x="' + cx + '" y="' + (cy + R + 18) + '" text-anchor="middle">Psychological ' + lab('psych') + '</text>' +
      '<text x="' + (cx - R - 8) + '" y="' + (cy + 4) + '" text-anchor="end">Social ' + lab('soc') + '</text></g></svg>';
  }
  function trendSVG(vals) {
    const x0 = 22, x1 = 316, y = (v) => 96 - (v - 1) * (88 / (SCALE - 1));
    const step = vals.length > 1 ? (x1 - x0) / (vals.length - 1) : 0;
    const pts = vals.map((v, i) => [x0 + i * step, y(v)]);
    const grid = [5, 4, 3, 2, 1].map((v) => '<line x1="' + x0 + '" y1="' + y(v) + '" x2="' + (x1 + 4) + '" y2="' + y(v) + '"/>').join('');
    const labels = [5, 4, 3, 2, 1].map((v) => '<text x="4" y="' + (y(v) + 4) + '">' + v + '</text>').join('');
    return '<svg class="chart" role="img" aria-label="Average match grade over the last ' + vals.length + ' matches: ' + vals.map((v) => v.toFixed(1)).join(', ') + '" viewBox="0 0 326 108">' +
      '<g stroke="#E1E6ED" stroke-width="1">' + grid + '</g><g font-family="Inter,system-ui,sans-serif" font-size="11" fill="#586172">' + labels + '</g>' +
      '<polyline points="' + pts.map((p) => p.join(',')).join(' ') + '" fill="none" stroke="#0B55C4" stroke-width="2.5" stroke-linejoin="round"/>' +
      pts.map((p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="' + (i === pts.length - 1 ? '#0B55C4' : '#FFFFFF') + '" stroke="#0B55C4" stroke-width="2"/>').join('') + '</svg>';
  }

  // ---------------------------------------------------------------------------
  // Views
  // ---------------------------------------------------------------------------
  function viewHome() {
    const today = todayISO();
    const players = activePlayers();
    const upcoming = db.matches.filter((m) => m.date > today).sort((a, b) => (a.date < b.date ? -1 : 1))[0];
    const toGrade = matchesDesc().find((m) => m.date <= today && m.playerIds.length && gradedCount(m) < m.playerIds.length);
    const all = matchesDesc();
    const due = players.filter((p) => sinceLastReview(p.id).length >= 6).length;

    let h = '<header class="topbar"><div class="topbar-row"><div class="brand"><img class="crest-img" src="logo.png" alt="Aquinas FC crest"><div><div class="brand-name">AQUINAS FC</div><div class="brand-sub">' + esc(db.settings.teamName) + ' · Player development</div></div></div>' +
      '<a class="icon-btn" href="#/settings" aria-label="Settings">' + I.gear + '</a></div></header><div class="stripes" aria-hidden="true"></div>';
    h += '<main class="content with-tabs">';

    if (!players.length) {
      h += '<section class="card empty"><div class="section-title">Welcome</div><p>Start by adding the boys in your squad. Then create a match and pick who played.</p><a class="btn btn-primary" href="#/squad/new">Add your squad</a></section>';
    }

    if (upcoming) {
      const n = upcoming.playerIds.length;
      h += '<section class="card"><div class="row-between"><span class="label-sm">Next match</span><span class="pill ' + (n ? 'pill-blue' : 'pill-warn') + '">' + (n ? n + ' playing' : 'Squad not picked') + '</span></div>' +
        '<div><div class="display-lg">v ' + esc(upcoming.opponent) + '</div><div class="muted">' + fmtDate(upcoming.date) + ' · ' + esc(upcoming.venue) + '</div></div>' +
        '<a class="btn btn-dark" href="#/match/' + upcoming.id + '/setup">' + (n ? 'Edit who’s playing' : 'Pick who’s playing') + '</a></section>';
    }

    if (toGrade) {
      const done = gradedCount(toGrade), tot = toGrade.playerIds.length;
      h += '<section class="card"><div class="row-between"><span class="label-sm">To grade</span><span class="accent">' + done + ' of ' + tot + ' done</span></div>' +
        '<div><div class="display-lg">v ' + esc(toGrade.opponent) + '</div><div class="muted">' + fmtDate(toGrade.date) + ' · ' + esc(toGrade.venue) + '</div></div>' +
        '<div class="progress" aria-hidden="true"><div style="width:' + Math.round(done / tot * 100) + '%"></div></div>' +
        '<a class="btn btn-primary" href="#/grade/' + toGrade.id + '">' + (done ? 'Continue grading' : 'Start grading') + '</a></section>';
    }

    if (players.length) {
      h += '<section style="display:flex;flex-direction:column;gap:8px"><div class="row-between" style="align-items:center"><h2 class="section-title">Matches</h2><a class="link-btn" href="#/match/new">' + I.plus + 'New match</a></div>';
      if (!all.length) {
        h += '<div class="card empty"><p>No matches yet. Create one before kick-off, or straight after the game.</p><a class="btn btn-primary" href="#/match/new">Create a match</a></div>';
      } else {
        h += '<div class="list">' + all.map((m) => {
          const future = m.date > today;
          const done = gradedCount(m), tot = m.playerIds.length;
          let pill;
          if (future) pill = '<span class="pill pill-grey">Upcoming</span>';
          else if (!tot) pill = '<span class="pill pill-warn">No squad</span>';
          else if (done === tot) pill = '<span class="pill pill-grey">Graded</span>';
          else if (done === 0) pill = '<span class="pill pill-warn">To grade</span>';
          else pill = '<span class="pill pill-blue">' + done + ' of ' + tot + '</span>';
          const href = future || !tot ? '#/match/' + m.id + '/setup' : done === tot ? '#/report/' + m.id : '#/grade/' + m.id;
          return '<a class="list-row" href="' + href + '"><span class="grow"><span class="name">v ' + esc(m.opponent) + '</span><span class="muted">' + fmtDate(m.date) + ' · ' + esc(m.venue) + '</span></span>' + pill + '<span class="chev">' + I.chev + '</span></a>';
        }).join('') + '</div>';
      }
      h += '</section>';
      h += '<a class="card dark" href="#/reviews" style="flex-direction:row;align-items:center;gap:12px;color:#fff"><span style="flex:1;display:flex;flex-direction:column;gap:2px"><span style="font-weight:600">Six-week reviews</span><span class="small" style="color:var(--on-dark-muted)">' +
        (due ? due + ' player' + (due > 1 ? 's' : '') + ' due' : 'None due yet') + '</span></span><span class="chev" style="width:18px;height:18px">' + I.chev + '</span></a>';
    }
    h += '</main>' + tabbar('home');
    return h;
  }

  // ----- Match setup -----
  function viewSetup(matchId) {
    const existing = matchId ? matchById(matchId) : null;
    if (matchId && !existing) return notFound('match');
    const key = matchId || 'new';
    const players = activePlayers();
    if (!ui.setup || ui.setup.key !== key) {
      ui.setup = existing
        ? { key: key, opponent: existing.opponent, date: existing.date, venue: existing.venue, playerIds: existing.playerIds.slice(), keepers: keepersOf(existing).slice() }
        : { key: key, opponent: '', date: nextSaturdayISO(), venue: 'Home', playerIds: players.map((p) => p.id), keepers: defaultKeepers(players.map((p) => p.id)) };
    }
    const s = ui.setup;
    // Include archived players already in an existing match so they can be removed
    const listPlayers = players.slice();
    s.playerIds.forEach((pid) => { const p = playerById(pid); if (p && listPlayers.indexOf(p) === -1) listPlayers.push(p); });

    let h = header({ title: existing ? 'Edit match' : 'New match', back: 'home' });
    h += '<main class="content">';
    h += '<section class="card"><div class="field"><label for="f-opp">Opponent</label><input id="f-opp" type="text" autocomplete="off" placeholder="Club name" value="' + esc(s.opponent) + '" data-bind="setup.opponent"></div>' +
      '<div class="field-row"><div class="field"><label for="f-date">Date</label><input id="f-date" type="date" value="' + esc(s.date) + '" data-bind="setup.date"></div>' +
      '<div class="field"><span class="label">Venue</span><div class="toggle" role="group" aria-label="Venue">' +
      ['Home', 'Away'].map((v) => '<button type="button" class="' + (s.venue === v ? 'on' : '') + '" aria-pressed="' + (s.venue === v) + '" data-act="venue" data-v="' + v + '">' + v + '</button>').join('') +
      '</div></div></div></section>';

    h += '<section style="display:flex;flex-direction:column;gap:8px"><div class="row-between" style="align-items:center"><h2 class="section-title">Who’s playing</h2><span class="accent">' + s.playerIds.length + ' of ' + listPlayers.length + ' selected</span></div>';
    if (!listPlayers.length) {
      h += '<div class="card empty"><p>No players in the squad yet.</p><a class="btn btn-primary" href="#/squad/new">Add players</a></div>';
    } else {
      h += '<div class="row-center" style="gap:16px"><button class="link-btn" data-act="select-all">Select all</button><button class="link-btn" data-act="select-none">Clear</button></div>';
      h += '<span class="muted">' + INFO.keepers + '</span>';
      h += '<div class="list">' + listPlayers.map((p) => pickRow(p, s.playerIds.indexOf(p.id) > -1, s.keepers.indexOf(p.id) > -1, 'toggle-player', 'setup-gk',
        p.active === false ? '<span class="muted">Archived</span>' : '')).join('') + '</div>';
    }
    h += '</section>';
    h += '<div style="display:flex;flex-direction:column;gap:6px;padding-top:4px"><button class="btn btn-primary lg" data-act="save-match">' + (existing ? 'Save changes' : 'Save match') + '</button>' +
      '<a class="btn btn-ghost" href="#/squad/new">Someone missing? Add a player</a>' +
      (existing ? '<button class="btn btn-danger" data-act="delete-match">Delete match</button>' : '') + '</div>';
    h += '</main>';
    return h;
  }

  // ----- Grading -----
  function viewGrade(matchId, pid) {
    const m = matchById(matchId);
    if (!m) return notFound('match');
    const anyGrades = m.playerIds.some((id) => answered(gradeOf(m, id)) > 0);
    if (!m.confirmed && !anyGrades) return viewConfirm(m);
    const players = m.playerIds.map(playerById).filter(Boolean).sort(byNumber);
    const hdr = header({
      title: 'Match grading', back: 'home',
      right: infoBtn('info-header', 'How to score'),
      meta: 'v ' + esc(m.opponent), metaSub: fmtDate(m.date)
    });
    if (!players.length) {
      return hdr + '<main class="content"><div class="card empty"><p>No players picked for this match yet.</p><a class="btn btn-primary" href="#/match/' + m.id + '/setup">Pick who played</a></div></main>';
    }
    const cur = (pid && players.find((p) => p.id === pid)) || players.find((p) => !isComplete(gradeOf(m, p.id))) || players[0];
    // Pin the player in the address so finishing his scores doesn't jump to the next boy
    if (!pid || pid !== cur.id) history.replaceState(null, '', '#/grade/' + m.id + '/' + cur.id);
    const g = gradeOf(m, cur.id);
    ui.gradeCtx = { matchId: m.id, playerId: cur.id };
    if (ui.openFor !== m.id + '|' + cur.id) { ui.openFor = m.id + '|' + cur.id; ui.open = {}; }
    const done = gradedCount(m);

    let h = hdr + '<main class="content">';
    h += infoCard('info-header', INFO.header, false, 'dark');
    h += '<section style="display:flex;flex-direction:column;gap:8px"><div class="row-between label-sm" style="align-items:center"><span>' + done + ' of ' + players.length + ' graded</span><a class="link-btn" style="min-height:32px;font-size:13px;letter-spacing:0;text-transform:none" href="#/match/' + m.id + '/setup">Change who played</a></div><div class="strip">' +
      players.map((p) => {
        const cls = (p.id === cur.id ? 'current' : isComplete(gradeOf(m, p.id)) ? 'done' : '') + (isKeeper(m, p.id) ? ' gk' : '');
        return '<button type="button" class="' + cls + '" data-act="goto-player" data-id="' + p.id + '" aria-label="' + esc(p.name) + (cls === 'done' ? ', graded' : '') + '"' + (p.id === cur.id ? ' aria-current="true"' : '') + '>' + (p.number !== '' ? esc(p.number) : esc(p.name.charAt(0))) + '</button>';
      }).join('') + '</div></section>';

    h += '<section class="card" style="flex-direction:row;align-items:center;gap:14px;padding:14px 16px">' + badge(cur.number, true) +
      '<div style="flex:1;display:flex;flex-direction:column;gap:2px;min-width:0"><div class="display-lg" style="font-size:24px">' + esc(cur.name) + '</div><div class="muted">' + esc(posName(cur.position)) + '</div></div>' +
      '<div class="accent" style="text-align:right">' + answered(g) + ' of ' + QUESTIONS.length + '</div></section>';
    const keeper = isKeeper(m, cur.id);
    h += '<button type="button" class="gk-switch' + (keeper ? ' on' : '') + '" role="switch" aria-checked="' + keeper + '" data-act="grade-gk"><span class="sw" aria-hidden="true"><span></span></span>' +
      '<span class="grow"><span class="name">In nets this match</span><span class="muted">' + (keeper ? 'Using goalkeeper criteria' : 'Using outfield criteria') + '</span></span></button>';
    if (keeper) h += '<div class="info-card">' + INFO.gk + '</div>';

    QUESTIONS.map((q0) => qFor(q0, keeper)).forEach((q) => {
      const s = g[q.id] || null;
      h += '<section class="card tight"><div class="q-head"><div class="grow"><span class="label-sm">' + q.corner + '</span><h2 class="q-title">' + q.title + '</h2></div>' + infoBtn('info-' + q.id, 'Why this matters') + '</div>' +
        infoCard('info-' + q.id, q.info) +
        (s && !ui.open[q.id]
          ? '<button type="button" class="opt on chosen" data-act="reopen" data-q="' + q.id + '" aria-label="Chosen: ' + esc(q.anchors[s - 1]) + '. Tap to change">' + meter(s) + '<span class="opt-txt">' + q.anchors[s - 1] + '</span><span class="change">Change</span></button>'
          : options('data-act="score" data-q="' + q.id + '"', q.anchors, s, q.title)) + '</section>';
    });

    h += '<section class="card tight"><div class="field"><label for="g-note">Note (optional)</label><textarea id="g-note" data-gnote="1" placeholder="Anything worth remembering from this match">' + esc(g.note || '') + '</textarea></div></section>';

    const idx = players.indexOf(cur);
    const isLast = players.slice(idx + 1).concat(players.slice(0, idx)).every((p) => isComplete(gradeOf(m, p.id)));
    h += '<div style="display:flex;flex-direction:column;gap:6px;padding-top:4px">' +
      '<div class="row-center" style="justify-content:center;gap:2px"><span class="muted">Before you move on</span>' + infoBtn('info-bias', 'Bias check') + '</div>' + infoCard('info-bias', INFO.bias) +
      '<button class="btn btn-primary lg" data-act="next-player">' + (isLast ? 'Finish grading' : 'Save and next player') + '</button>' +
      '<button class="btn btn-ghost" data-act="not-played">Didn’t play this match</button>' +
      (done ? '<a class="btn btn-ghost" href="#/report/' + m.id + '">Match report so far</a>' : '') + '</div>';
    h += '</main>';
    return h;
  }

  // ----- Confirm who played -----
  function viewConfirm(m) {
    if (!ui.confirm || ui.confirm.key !== m.id) {
      const ids = m.playerIds.length ? m.playerIds.slice() : activePlayers().map((p) => p.id);
      ui.confirm = { key: m.id, playerIds: ids, keepers: keepersOf(m).length ? keepersOf(m).slice() : defaultKeepers(ids) };
    }
    const c = ui.confirm;
    const list = activePlayers();
    c.playerIds.forEach((id) => { const p = playerById(id); if (p && list.indexOf(p) === -1) list.push(p); });
    let h = header({ title: 'Who played?', back: 'home', meta: 'v ' + esc(m.opponent), metaSub: fmtDate(m.date) });
    h += '<main class="content"><div class="info-card" style="border-radius:14px;padding:12px 14px">' + INFO.confirm + '</div>';
    if (!list.length) {
      h += '<div class="card empty"><p>No players in the squad yet.</p><a class="btn btn-primary" href="#/squad/new">Add players</a></div></main>';
      return h;
    }
    h += '<div class="row-between" style="align-items:center"><div class="row-center" style="gap:16px"><button class="link-btn" data-act="confirm-all">Select all</button><button class="link-btn" data-act="confirm-none">Clear</button></div><span class="accent">' + c.playerIds.length + ' played</span></div>';
    h += '<span class="muted">' + INFO.keepers + '</span>';
    h += '<div class="list">' + list.map((p) => pickRow(p, c.playerIds.indexOf(p.id) > -1, c.keepers.indexOf(p.id) > -1, 'confirm-toggle', 'confirm-gk')).join('') + '</div>';
    h += '<div style="display:flex;flex-direction:column;gap:6px;padding-top:4px"><button class="btn btn-primary lg" data-act="confirm-start"' + (c.playerIds.length ? '' : ' disabled') + '>Start grading ' + c.playerIds.length + ' player' + (c.playerIds.length === 1 ? '' : 's') + '</button>' +
      '<a class="btn btn-ghost" href="#/match/' + m.id + '/setup">Edit match details</a></div></main>';
    return h;
  }

  // ----- Match report -----
  function reportData(m) {
    const players = m.playerIds.map(playerById).filter(Boolean).sort(byNumber);
    const graded = players.filter((p) => answered(gradeOf(m, p.id)) > 0);
    const pending = players.filter((p) => answered(gradeOf(m, p.id)) === 0);
    const earlierMatch = (x) => x !== m && (x.date < m.date || (x.date === m.date && (x.created || 0) < (m.created || 0)));
    const squadQ = QUESTIONS.map((q) => {
      const now = avg(graded.map((p) => gradeOf(m, p.id)[q.id]).filter(Boolean));
      const prev = [];
      db.matches.filter(earlierMatch).forEach((x) => x.playerIds.forEach((id) => { const v = gradeOf(x, id)[q.id]; if (v) prev.push(v); }));
      return { q: q, now: now, usual: avg(prev) };
    });
    const rows = graded.map((p) => {
      const g = gradeOf(m, p.id);
      const prior = playerGrades(p.id).filter((x) => earlierMatch(x.match)).slice(-6);
      const thisAvg = matchAvg(g);
      const usual = prior.length >= 2 ? matchAvgList(prior) : null;
      return { p: p, g: g, gk: isKeeper(m, p.id), thisAvg: thisAvg, usual: usual, diff: usual != null && thisAvg != null ? thisAvg - usual : null };
    });
    const above = rows.filter((r) => r.diff != null && r.diff >= 0.5).sort((a, b) => b.diff - a.diff);
    const below = rows.filter((r) => r.diff != null && r.diff <= -0.5).sort((a, b) => a.diff - b.diff);
    return { players: players, graded: graded, pending: pending, squadQ: squadQ, rows: rows, above: above, below: below };
  }
  function signed(v) { return (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1); }
  function viewReport(matchId) {
    const m = matchById(matchId);
    if (!m) return notFound('match');
    const d = reportData(m);
    const label = (p) => (p.number !== '' ? '#' + esc(p.number) + ' ' : '') + esc(p.name);
    let h = header({ title: 'Match report', back: 'home', meta: 'v ' + esc(m.opponent), metaSub: fmtDate(m.date) + ' · ' + esc(m.venue) });
    h += '<main class="content">';
    h += '<div class="print-only print-title">' + esc(db.settings.teamName) + ' v ' + esc(m.opponent) + ' · ' + fmtDate(m.date) + ' · ' + esc(m.venue) + '</div>';
    if (!d.graded.length) {
      h += '<div class="card empty"><p>No one has been graded for this match yet.</p><a class="btn btn-primary" href="#/grade/' + m.id + '">Start grading</a></div></main>';
      return h;
    }
    h += '<div class="info-card" style="border-radius:14px;padding:12px 14px">' + INFO.report + '</div>';

    h += '<section class="card"><div class="row-between"><h2 class="q-title">Squad</h2><span class="muted">' + d.graded.length + ' of ' + d.players.length + ' graded</span></div>' +
      d.squadQ.map((x) => '<div class="bar-row"><div class="row-between"><span>' + x.q.title + '</span><span><span class="val">' + f1(x.now) + '</span>' +
        (x.usual != null ? '<span class="muted"> · usual ' + f1(x.usual) + '</span>' : '') + '</span></div><div class="progress"><div style="width:' + (x.now ? x.now / SCALE * 100 : 0) + '%"></div></div></div>').join('') + '</section>';

    const moveList = (list) => list.map((r) => '<div class="row-between" style="font-size:15px"><span>' + label(r.p) + '</span><span style="font-weight:700">' + signed(r.diff) + '</span></div>').join('');
    if (d.above.length || d.below.length) {
      h += '<section class="card"><h2 class="q-title">Against their own usual</h2>' +
        (d.above.length ? '<div class="label-sm" style="color:var(--blue)">Above usual</div>' + moveList(d.above) : '') +
        (d.above.length && d.below.length ? '<div class="divider"></div>' : '') +
        (d.below.length ? '<div class="label-sm" style="color:var(--down)">Below usual</div>' + moveList(d.below) : '') +
        '<span class="muted">Shows a change of half a point or more, once a boy has two earlier graded matches.</span></section>';
    }

    const cellsGrid = 'grid-template-columns:repeat(' + QUESTIONS.length + ', minmax(0, 1fr))';
    h += '<div class="heat"><div class="hcells head" style="' + cellsGrid + '">' + QUESTIONS.map((q) => '<span class="heat-col">' + q.short + '</span>').join('') + '</div>' +
      d.rows.map((r) => '<a class="hrow" href="#/grade/' + m.id + '/' + r.p.id + '"><span class="hrow-top"><span class="heat-name"><span class="n">' + (r.p.number !== '' ? esc(r.p.number) : '–') + '</span><span class="t">' + esc(r.p.name) + (r.gk ? ' <span class="gk-tag">GK</span>' : '') + '</span></span></span>' +
        '<span class="hcells" style="' + cellsGrid + '">' + QUESTIONS.map((q) => { const v = r.g[q.id] || null; return '<span class="cell ' + binClass(v) + '">' + (v || '–') + '</span>'; }).join('') + '</span></a>').join('') + '</div>';
    h += heatLegend(true);

    const notes = d.rows.filter((r) => r.g.note);
    if (notes.length) {
      h += '<section class="card"><h2 class="q-title">Notes</h2>' + notes.map((r) => '<div><div class="muted" style="font-weight:600">' + label(r.p) + '</div><div class="note-text">' + esc(r.g.note) + '</div></div>').join('<div class="divider"></div>') + '</section>';
    }
    if (d.pending.length) {
      h += '<section class="card tight"><span class="label-sm">Not graded yet</span><span class="small">' + d.pending.map(label).join(', ') + '</span><a class="btn btn-outline no-print" href="#/grade/' + m.id + '">Grade them now</a></section>';
    }
    h += '<div class="no-print" style="display:flex;flex-direction:column;gap:6px;padding-top:4px"><button class="btn btn-primary lg" data-act="share-report">Share with coaches</button>' +
      '<button class="btn btn-outline" data-act="print-report">Save as PDF</button>' +
      '<a class="btn btn-ghost" href="#/grade/' + m.id + '">Edit grades</a></div>';
    h += '<p class="print-only small">For the coaching group only.</p></main>';
    return h;
  }
  function reportText(m) {
    const d = reportData(m);
    const label = (p) => (p.number !== '' ? '#' + p.number + ' ' : '') + p.name;
    const plain = (v) => signed(v).replace('−', '-');
    const lines = [db.settings.teamName + ' v ' + m.opponent + ', ' + fmtDate(m.date) + ' (' + m.venue + ')', 'Graded ' + d.graded.length + ' of ' + d.players.length, '', 'Squad averages (1 to ' + SCALE + '):'];
    d.squadQ.forEach((x) => lines.push(x.q.title + ': ' + f1(x.now) + (x.usual != null ? ' (usual ' + f1(x.usual) + ')' : '')));
    if (d.above.length) { lines.push('', 'Above their own usual:'); d.above.forEach((r) => lines.push(label(r.p) + ' ' + plain(r.diff))); }
    if (d.below.length) { lines.push('', 'Below their own usual:'); d.below.forEach((r) => lines.push(label(r.p) + ' ' + plain(r.diff))); }
    lines.push('', 'Scores (' + QUESTIONS.map((q) => q.title.toLowerCase()).join(', ') + '):');
    d.rows.forEach((r) => lines.push(label(r.p) + (r.gk ? ' (GK)' : '') + ': ' + QUESTIONS.map((q) => r.g[q.id] || '-').join(' ')));
    const notes = d.rows.filter((r) => r.g.note);
    if (notes.length) { lines.push('', 'Notes:'); notes.forEach((r) => lines.push(label(r.p) + ': ' + r.g.note)); }
    if (d.pending.length) lines.push('', 'Not graded yet: ' + d.pending.map(label).join(', '));
    lines.push('', 'For the coaching group only.');
    return lines.join('\n');
  }

  // ----- Squad -----
  function playerForm(f, editing) {
    return '<section class="card outlined"><h2 class="q-title">' + (editing ? 'Edit player' : 'New player') + '</h2>' +
      '<div class="field-row"><div class="field"><label for="p-name">Name</label><input id="p-name" type="text" autocomplete="off" placeholder="Full name" value="' + esc(f.name) + '" data-bind="pform.name"></div>' +
      '<div class="field narrow"><label for="p-num">Number</label><input id="p-num" type="number" inputmode="numeric" min="0" max="99" placeholder="#" value="' + esc(f.number) + '" data-bind="pform.number"></div></div>' +
      '<div class="field"><span class="label">Usual position</span><div class="seg pos" role="group" aria-label="Usual position">' +
      POSITIONS.map((p) => '<button type="button" class="' + (f.position === p[0] ? 'on' : '') + '" aria-pressed="' + (f.position === p[0]) + '" data-act="pos" data-v="' + p[0] + '" aria-label="' + p[1] + '">' + p[0] + '</button>').join('') + '</div></div>' +
      '<div class="field"><label for="p-born">Birth month</label><select id="p-born" data-bind="pform.birthMonth"><option value="">Not set</option>' +
      MONTHS.map((mo) => '<option' + (f.birthMonth === mo ? ' selected' : '') + '>' + mo + '</option>').join('') + '</select><span class="hint">' + INFO.birth + '</span></div>' +
      '<div class="row-center" style="gap:8px"><button class="btn btn-outline" style="flex:1" data-act="cancel-player">Cancel</button><button class="btn btn-primary" style="flex:2" data-act="save-player">' + (editing ? 'Save' : 'Add to squad') + '</button></div>' +
      (editing ? '<button class="btn btn-danger" data-act="archive-player">' + (f.active === false ? 'Restore to squad' : 'Archive player') + '</button>' : '') +
      '</section>';
  }
  function viewSquad(openForm) {
    if (openForm && !ui.pform) ui.pform = { id: null, name: '', number: '', position: 'MID', birthMonth: '' };
    const players = activePlayers();
    const archived = db.players.filter((p) => p.active === false).sort(byNumber);
    let h = '<header class="topbar"><div class="topbar-row" style="padding:4px 4px 0 12px"><h1 class="title" style="text-align:left">Squad</h1>' +
      '<button class="btn-pill" data-act="new-player">' + I.plus + 'Add player</button></div></header><div class="stripes" aria-hidden="true"></div>';
    h += '<main class="content with-tabs">';
    if (ui.pform && !ui.pform.id) h += playerForm(ui.pform, false);
    if (!players.length && !ui.pform) {
      h += '<div class="card empty"><p>No players yet. Add the boys one at a time; it takes about a minute for a whole squad.</p><button class="btn btn-primary" data-act="new-player">Add a player</button></div>';
    }
    if (players.length) {
      h += '<div class="row-between label-sm" style="padding-top:4px"><span>' + players.length + ' players</span><span style="text-transform:none;letter-spacing:0">Matches graded</span></div>';
      h += '<div class="list">' + players.map((p) => playerRow(p)).join('') + '</div>';
    }
    if (archived.length) {
      h += '<div class="label-sm" style="padding-top:8px">Archived</div><div class="list">' + archived.map((p) => playerRow(p)).join('') + '</div>';
    }
    h += '</main>' + tabbar('squad');
    return h;
  }
  function playerRow(p) {
    const n = playerGrades(p.id).length;
    return '<a class="list-row' + (p.active === false ? ' off' : '') + '" href="#/player/' + p.id + '">' + badge(p.number) +
      '<span class="grow"><span class="name">' + esc(p.name) + '</span><span class="muted">' + esc(posName(p.position)) + '</span></span>' +
      '<span style="font-weight:600">' + n + '</span><span class="chev">' + I.chev + '</span></a>';
  }
  function viewPlayerEdit(id) {
    const p = playerById(id);
    if (!p) return notFound('player');
    if (!ui.pform || ui.pform.id !== id) ui.pform = { id: p.id, name: p.name, number: p.number, position: p.position, birthMonth: p.birthMonth || '', active: p.active };
    return header({ title: 'Edit player', back: 'player/' + id }) + '<main class="content">' + playerForm(ui.pform, true) + '</main>';
  }

  // ----- Player profile -----
  function viewPlayer(id) {
    const p = playerById(id);
    if (!p) return notFound('player');
    const grades = playerGrades(id);
    const reviews = reviewsFor(id);
    const latest = reviews[reviews.length - 1] || null;
    const prev = reviews[reviews.length - 2] || null;
    const since = sinceLastReview(id).length;

    let h = header({ title: 'Player', back: 'squad', right: '<a class="icon-btn" href="#/player/' + id + '/edit" aria-label="Edit player">' + I.edit + '</a>' });
    h += '<main class="content">';
    h += '<section class="card" style="flex-direction:row;align-items:center;gap:14px;padding:14px 16px">' + badge(p.number, true) +
      '<div style="flex:1;display:flex;flex-direction:column;gap:2px;min-width:0"><div class="display-lg" style="font-size:24px">' + esc(p.name) + '</div><div class="muted">' +
      [posName(p.position), p.birthMonth ? 'Born ' + esc(p.birthMonth) : '', grades.length + ' match' + (grades.length === 1 ? '' : 'es') + ' graded',
        (function () { const n = db.matches.filter((x) => isKeeper(x, id) && x.playerIds.indexOf(id) > -1).length; return n ? n + ' in nets' : ''; })()].filter(Boolean).join(' · ') + '</div></div></section>';

    // Four corners
    h += '<section class="card"><div class="row-between" style="align-items:center"><h2 class="q-title">Four corners</h2>' + infoBtn('info-radar', 'About this chart') + '</div>' + infoCard('info-radar', INFO.radar);
    if (latest) {
      h += radarSVG(latest.scores, prev ? prev.scores : null) +
        '<div class="legend"><span><span class="ln"></span>Review ' + fmtDate(latest.date) + '</span>' + (prev ? '<span><span class="ln dash"></span>Review ' + fmtDate(prev.date) + '</span>' : '') + '</div>';
    } else {
      h += '<p class="muted" style="margin:0">No review yet. The chart appears after his first six-week review.</p>';
    }
    h += '<a class="btn ' + (since >= 6 ? 'btn-primary' : 'btn-outline') + '" href="#/review/' + id + '">' + (since >= 6 ? 'Six-week review due' : 'Start a review') + ' <span class="small" style="font-weight:500;opacity:0.85">(' + since + ' match' + (since === 1 ? '' : 'es') + ' since last)</span></a></section>';

    // Trend
    const last8 = grades.slice(-8).map((x) => matchAvg(x.g));
    h += '<section class="card"><div class="row-between" style="align-items:center"><h2 class="q-title">Match grade trend</h2>' + infoBtn('info-trend', 'About this chart') + '</div>' + infoCard('info-trend', INFO.trend);
    if (last8.length >= 2) {
      h += '<span class="muted" style="margin-top:-6px">Average of the five questions, last ' + last8.length + ' matches</span>' + trendSVG(last8);
    } else {
      h += '<p class="muted" style="margin:0">The trend line appears after two graded matches.</p>';
    }
    h += '</section>';

    // Question averages
    if (grades.length) {
      const last6 = grades.slice(-6);
      const before = grades.slice(-12, -6);
      const falling = before.length >= 3 && matchAvgList(last6) < matchAvgList(before) - 0.25;
      h += '<section class="card"><div class="row-between"><h2 class="q-title">Match questions</h2><span class="muted">Last ' + last6.length + ' match' + (last6.length === 1 ? '' : 'es') + '</span></div>' +
        QUESTIONS.map((q) => {
          const v = qAvg(last6, q.id);
          return '<div class="bar-row"><div class="row-between"><span>' + q.title + '</span><span class="val">' + f1(v) + '</span></div><div class="progress"><div style="width:' + (v ? v / SCALE * 100 : 0) + '%;background:' + (v != null && v < 3 ? 'var(--ink)' : 'var(--blue)') + '"></div></div></div>';
        }).join('') +
        (falling ? '<div class="info-card">' + INFO.falling + '</div>' : '') + '</section>';
    }

    // Focus
    if (latest && latest.focus.length) {
      h += '<section class="card dark"><div class="row-between"><h2 class="section-title" style="font-size:20px">Current focus</h2><span class="small" style="color:var(--on-dark-muted)">Since ' + fmtDate(latest.date) + '</span></div>' +
        latest.focus.map((f) => '<div class="focus-item">' + esc(f) + '</div>').join('') + '</section>';
    }

    // Notes from matches
    const notes = grades.filter((x) => x.g.note).slice(-5).reverse();
    if (notes.length) {
      h += '<section class="card"><h2 class="q-title">Match notes</h2>' + notes.map((x) => '<div><div class="muted">' + fmtDate(x.match.date) + ' v ' + esc(x.match.opponent) + '</div><div class="note-text">' + esc(x.g.note) + '</div></div>').join('<div class="divider"></div>') + '</section>';
    }

    // Review history
    if (reviews.length) {
      h += '<section style="display:flex;flex-direction:column;gap:8px"><h2 class="section-title">Reviews</h2><div class="list">' +
        reviews.slice().reverse().map((r) => '<a class="list-row" href="#/review/' + id + '/' + r.id + '"><span class="grow"><span class="name">' + fmtDate(r.date) + '</span><span class="muted">' +
          CORNERS.map((c) => c.short + ' ' + (r.scores[c.id] || '–')).join(' · ') + '</span></span><span class="chev">' + I.chev + '</span></a>').join('') + '</div></section>';
    }
    h += '</main>';
    return h;
  }
  function matchAvgList(list) { return avg(list.map((x) => matchAvg(x.g)).filter((v) => v != null)) || 0; }

  // ----- Six-week review -----
  function viewReview(pid, rid) {
    const p = playerById(pid);
    if (!p) return notFound('player');
    const all = reviewsFor(pid);
    const existing = rid ? all.find((r) => r.id === rid) : null;
    if (rid && !existing) return notFound('review');
    const key = pid + '|' + (rid || 'new');
    if (!ui.review || ui.review.key !== key) {
      ui.review = existing
        ? { key: key, scores: Object.assign({}, existing.scores), focus: existing.focus.slice(), notes: existing.notes || '', custom: '' }
        : { key: key, scores: { tech: null, phys: null, psych: null, soc: null }, focus: [], notes: '', custom: '' };
    }
    const r = ui.review;
    const idx = existing ? all.indexOf(existing) : all.length;
    const prevReview = idx > 0 ? all[idx - 1] : null;
    const evidence = gradesSince(pid, prevReview ? prevReview.date : null, existing ? existing.date : null);

    let h = header({ title: existing ? 'Edit review' : 'Six-week review', back: 'player/' + pid, meta: (p.number !== '' ? '#' + esc(p.number) + ' ' : '') + esc(p.name), metaSub: 'Based on ' + evidence.length + ' match' + (evidence.length === 1 ? '' : 'es') });
    h += '<main class="content"><div class="info-card" style="border-radius:14px;padding:12px 14px">' + INFO.suggested + '</div>';
    if (prevReview && prevReview.focus.length) {
      h += '<div class="card tight" style="gap:6px"><span class="label-sm">Last block’s focus</span><span class="small">' + prevReview.focus.map(esc).join(' · ') + '</span></div>';
    }
    CORNERS.forEach((c) => {
      const sug = cornerSuggestion(evidence, c);
      const pill = c.from.length ? (sug != null ? '<span class="pill pill-blue">Suggested ' + sug.toFixed(1) + '</span>' : '<span class="pill pill-grey">No match data</span>') : '<span class="pill pill-grey">No match feed</span>';
      h += '<section class="card tight"><div class="q-head"><div class="grow"><h2 class="section-title">' + c.name + '</h2><span class="corner-tag">' + c.tag + '</span><span class="muted">' + c.areas + '</span></div>' +
        '<span style="margin-top:6px">' + pill + '</span>' + (c.info ? infoBtn('info-c-' + c.id, 'About this corner') : '') + '</div>' +
        (c.info ? infoCard('info-c-' + c.id, c.info, !existing) : '') +
        options('data-act="corner" data-c="' + c.id + '"', c.anchors, r.scores[c.id] || null, c.name) + '</section>';
    });
    h += '<section class="card tight"><div class="field"><label for="r-notes">Notes</label><textarea id="r-notes" data-bind="review.notes" placeholder="Training, attitude, anything the match grades don’t show">' + esc(r.notes) + '</textarea></div></section>';

    const opts = FOCUS_OPTIONS.concat(r.focus.filter((f) => FOCUS_OPTIONS.indexOf(f) === -1));
    h += '<section class="card"><div class="row-between"><h2 class="section-title">Next block focus</h2><span class="accent">' + r.focus.length + ' of 3 chosen</span></div><span class="muted">' + INFO.focus + '</span>' +
      '<div class="chips">' + opts.map((f) => { const on = r.focus.indexOf(f) > -1; return '<button type="button" class="chip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-act="focus" data-v="' + esc(f) + '">' + esc(f) + '</button>'; }).join('') + '</div>' +
      '<div class="field-row" style="align-items:flex-end"><div class="field"><label for="r-custom">Your own</label><input id="r-custom" type="text" autocomplete="off" placeholder="e.g. Call for the ball" value="' + esc(r.custom) + '" data-bind="review.custom"></div>' +
      '<button class="btn btn-outline" style="width:auto;flex:0 0 auto" data-act="add-focus">Add</button></div></section>';

    h += '<div style="display:flex;flex-direction:column;gap:6px;padding-top:4px"><button class="btn btn-primary lg" data-act="save-review">Save review</button>' +
      (existing ? '<button class="btn btn-danger" data-act="delete-review" data-id="' + existing.id + '">Delete review</button>' : '') + '</div></main>';
    return h;
  }

  function viewReviews() {
    const players = activePlayers();
    let h = header({ title: 'Reviews', back: 'home' }) + '<main class="content"><div class="info-card" style="border-radius:14px;padding:12px 14px">' + INFO.reviews + '</div>';
    if (!players.length) {
      h += '<div class="card empty"><p>No players yet.</p><a class="btn btn-primary" href="#/squad/new">Add players</a></div>';
    } else {
      h += '<div class="list">' + players.map((p) => {
        const n = sinceLastReview(p.id).length;
        const last = lastReview(p.id);
        return '<a class="list-row" href="#/review/' + p.id + '">' + badge(p.number) + '<span class="grow"><span class="name">' + esc(p.name) + '</span><span class="muted">' +
          (last ? 'Last review ' + fmtDate(last.date) : 'No review yet') + ' · ' + n + ' since</span></span>' +
          (n >= 6 ? '<span class="pill pill-warn">Due</span>' : '') + '<span class="chev">' + I.chev + '</span></a>';
      }).join('') + '</div>';
    }
    return h + '</main>';
  }

  // ----- Tracker -----
  function viewTracker() {
    const mode = ui.trackMode || 'match';
    const isMatch = mode === 'match';
    const players = activePlayers();
    const cols = isMatch ? QUESTIONS.map((q) => q.short) : CORNERS.map((c) => c.short);
    const cellsGrid = 'grid-template-columns:repeat(' + cols.length + ', minmax(0, 1fr))';

    const rowData = players.map((p) => {
      let vals, trend = 0;
      if (isMatch) {
        const g = playerGrades(p.id);
        const last6 = g.slice(-6);
        vals = QUESTIONS.map((q) => qAvg(last6, q.id));
        if (g.length >= 4) {
          const a = matchAvgList(g.slice(-3)), b = matchAvgList(g.slice(-6, -3));
          trend = a - b >= 0.25 ? 1 : b - a >= 0.25 ? -1 : 0;
        } else trend = null;
      } else {
        const rs = reviewsFor(p.id);
        const l = rs[rs.length - 1], pr = rs[rs.length - 2];
        vals = CORNERS.map((c) => (l && l.scores[c.id]) || null);
        if (l && pr) {
          const a = avg(CORNERS.map((c) => l.scores[c.id]).filter(Boolean)) || 0;
          const b = avg(CORNERS.map((c) => pr.scores[c.id]).filter(Boolean)) || 0;
          trend = a - b >= 0.25 ? 1 : b - a >= 0.25 ? -1 : 0;
        } else trend = null;
      }
      return { p: p, vals: vals, trend: trend };
    });

    let h = '<header class="topbar"><div class="topbar-row" style="padding:4px 0 0 12px"><div style="flex:1"><h1 class="title" style="text-align:left">Season tracker</h1><div class="meta-sub">' +
      (isMatch ? 'Average of each player’s last 6 matches' : 'Latest six-week review') + '</div></div>' + infoBtn('info-tracker', 'How to read this') + '</div></header><div class="stripes" aria-hidden="true"></div>';
    h += '<main class="content with-tabs">';
    h += '<div class="toggle" role="group" aria-label="View"><button type="button" class="' + (isMatch ? 'on' : '') + '" aria-pressed="' + isMatch + '" data-act="track-mode" data-v="match">Match questions</button>' +
      '<button type="button" class="' + (!isMatch ? 'on' : '') + '" aria-pressed="' + !isMatch + '" data-act="track-mode" data-v="corners">Four corners</button></div>';
    h += infoCard('info-tracker', INFO.tracker, !ui.trackerInfoSeen);
    ui.trackerInfoSeen = true;

    if (!players.length) {
      h += '<div class="card empty"><p>Add players and grade a few matches to fill the tracker.</p><a class="btn btn-primary" href="#/squad/new">Add players</a></div>';
    } else {
      h += '<div class="heat"><div class="hcells head" style="' + cellsGrid + '">' + cols.map((c) => '<span class="heat-col">' + c + '</span>').join('') + '</div>';
      h += rowData.map((r) => '<a class="hrow" href="#/player/' + r.p.id + '"><span class="hrow-top"><span class="heat-name"><span class="n">' + (r.p.number !== '' ? esc(r.p.number) : '–') + '</span><span class="t">' + esc(r.p.name) + '</span></span>' +
        '<span class="trend' + (r.trend === 1 ? ' up' : r.trend === -1 ? ' down' : '') + '" title="Trend" aria-label="Trend: ' + (r.trend === 1 ? 'rising' : r.trend === -1 ? 'falling' : r.trend === 0 ? 'steady' : 'not enough data') + '">' +
        (r.trend === 1 ? '↑ Rising' : r.trend === -1 ? '↓ Falling' : r.trend === 0 ? 'Steady' : '') + '</span></span>' +
        '<span class="hcells" style="' + cellsGrid + '">' + r.vals.map((v) => '<span class="cell ' + binClass(v) + '">' + (v == null ? '–' : isMatch ? v.toFixed(1) : v) + '</span>').join('') + '</span></a>').join('');
      const totals = cols.map((c, i) => avg(rowData.map((r) => r.vals[i]).filter((v) => v != null)));
      h += '<div class="hrow total"><span class="hrow-top"><span class="tot-label">Squad average</span></span><span class="hcells" style="' + cellsGrid + '">' + totals.map((v) => '<span>' + f1(v) + '</span>').join('') + '</span></div></div>';
      h += heatLegend(false);
    }
    h += '</main>' + tabbar('tracker');
    return h;
  }

  // ----- Settings -----
  function viewSettings() {
    const graded = db.matches.reduce((s, m) => s + gradedCount(m), 0);
    let h = header({ title: 'Settings', back: 'home' }) + '<main class="content">';
    h += '<section class="card"><div class="field"><label for="s-team">Team name</label><input id="s-team" type="text" value="' + esc(db.settings.teamName) + '" data-setting="teamName"></div></section>';
    h += '<section class="card"><h2 class="q-title">Backup</h2><p class="muted" style="margin:0">Everything is stored on this phone only. Export a backup every few weeks and keep it somewhere safe, such as your email or cloud storage.</p>' +
      '<p class="small" style="margin:0">' + db.players.length + ' players · ' + db.matches.length + ' matches · ' + graded + ' player grades · ' + db.reviews.length + ' reviews</p>' +
      '<button class="btn btn-primary" data-act="export">Export backup</button>' +
      '<label class="btn btn-outline" for="s-import" style="cursor:pointer">Import backup</label><input id="s-import" type="file" accept="application/json,.json" hidden data-import="1"></section>';
    h += '<section class="card"><h2 class="q-title">Good practice</h2>' + '<div class="info-card">' + INFO.privacy + '</div><div class="info-card">' + INFO.second + '</div></section>';
    h += '<section class="card"><h2 class="q-title">Start again</h2><p class="muted" style="margin:0">Deletes every player, match and review on this phone. Export a backup first.</p><button class="btn btn-danger" data-act="wipe">Delete all data</button></section>';
    return h + '</main>';
  }

  // ---------------------------------------------------------------------------
  // Router
  // ---------------------------------------------------------------------------
  function parse() {
    const parts = (location.hash.replace(/^#\/?/, '') || 'home').split('/').filter(Boolean);
    return parts.length ? parts : ['home'];
  }
  function viewFor(parts) {
    const [a, b, c] = parts;
    switch (a) {
      case 'home': return viewHome();
      case 'match': return b === 'new' ? viewSetup(null) : viewSetup(b);
      case 'grade': return viewGrade(b, c);
      case 'squad': return viewSquad(b === 'new');
      case 'player': return c === 'edit' ? viewPlayerEdit(b) : viewPlayer(b);
      case 'review': return viewReview(b, c);
      case 'reviews': return viewReviews();
      case 'tracker': return viewTracker();
      case 'settings': return viewSettings();
      case 'report': return viewReport(b);
      default: return viewHome();
    }
  }
  let lastRoute = '';
  function render(keepScroll) {
    const route = location.hash;
    if (route !== lastRoute) {
      // Leaving a form route clears its draft
      if (!/^#\/match\//.test(route)) ui.setup = null;
      if (!/^#\/review\//.test(route)) ui.review = null;
      if (!/^#\/grade\//.test(route)) ui.confirm = null;
      if (!/^#\/squad/.test(route) && !/\/edit$/.test(route)) ui.pform = null;
    }
    const y = window.scrollY;
    $app.innerHTML = viewFor(parse());
    if (keepScroll && route === lastRoute) window.scrollTo(0, y);
    else window.scrollTo(0, 0);
    lastRoute = location.hash;
  }
  function go(path) {
    if (location.hash === '#/' + path) render();
    else location.hash = '#/' + path;
  }
  window.addEventListener('hashchange', () => render(false));

  // ---------------------------------------------------------------------------
  // Events
  // ---------------------------------------------------------------------------
  let toastTimer = null;
  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2400);
  }
  function setGrade(fields) {
    const ctx = ui.gradeCtx;
    const m = ctx && matchById(ctx.matchId);
    if (!m) return;
    const g = Object.assign({}, gradeOf(m, ctx.playerId), fields);
    Object.keys(g).forEach((k) => { if (g[k] == null || g[k] === '') delete g[k]; });
    m.grades[ctx.playerId] = g;
    save();
  }

  function toggleKeeper(draft, id) {
    const k = draft.keepers, i = k.indexOf(id);
    if (i > -1) k.splice(i, 1);
    else { k.push(id); if (draft.playerIds.indexOf(id) === -1) draft.playerIds.push(id); }
  }

  const actions = {
    info(el) {
      const card = document.getElementById(el.dataset.target);
      if (!card) return;
      card.hidden = !card.hidden;
      document.querySelectorAll('[data-target="' + el.dataset.target + '"]').forEach((b) => b.setAttribute('aria-expanded', String(!card.hidden)));
    },
    // Match setup
    venue(el) { ui.setup.venue = el.dataset.v; render(true); },
    'toggle-player'(el) {
      const ids = ui.setup.playerIds, id = el.dataset.id, i = ids.indexOf(id);
      if (i > -1) { ids.splice(i, 1); ui.setup.keepers = ui.setup.keepers.filter((k) => k !== id); } else ids.push(id);
      render(true);
    },
    'setup-gk'(el) { toggleKeeper(ui.setup, el.dataset.id); render(true); },
    'select-all'() {
      const ids = ui.setup.playerIds;
      activePlayers().forEach((p) => { if (ids.indexOf(p.id) === -1) ids.push(p.id); });
      render(true);
    },
    'select-none'() { ui.setup.playerIds = []; ui.setup.keepers = []; render(true); },
    'save-match'() {
      const s = ui.setup;
      const opponent = s.opponent.trim();
      if (!opponent) { toast('Add the opponent’s name'); document.getElementById('f-opp').focus(); return; }
      if (!s.date) { toast('Pick a date'); return; }
      const parts = parse();
      let m = parts[1] !== 'new' ? matchById(parts[1]) : null;
      if (m) {
        m.opponent = opponent; m.date = s.date; m.venue = s.venue; m.playerIds = s.playerIds.slice();
        m.keepers = s.keepers.filter((id) => s.playerIds.indexOf(id) > -1);
        if (m.date <= todayISO()) m.confirmed = true;
      } else {
        m = { id: uid(), opponent: opponent, date: s.date, venue: s.venue, playerIds: s.playerIds.slice(), keepers: s.keepers.filter((id) => s.playerIds.indexOf(id) > -1), grades: {}, created: Date.now(), confirmed: s.date <= todayISO() };
        db.matches.push(m);
      }
      save();
      toast('Match saved');
      go(m.date <= todayISO() && m.playerIds.length ? 'grade/' + m.id : 'home');
    },
    'delete-match'() {
      const m = matchById(parse()[1]);
      if (!m) return;
      const n = Object.keys(m.grades).length;
      if (!confirm('Delete the match v ' + m.opponent + (n ? ' and its ' + n + ' player grades' : '') + '? This can’t be undone.')) return;
      db.matches = db.matches.filter((x) => x !== m);
      save();
      toast('Match deleted');
      go('home');
    },
    // Grading
    'goto-player'(el) { go('grade/' + ui.gradeCtx.matchId + '/' + el.dataset.id); },
    score(el) {
      const q = el.dataset.q, v = parseInt(el.dataset.v, 10);
      setGrade({ [q]: v });
      ui.open[q] = false;
      render(true);
    },
    reopen(el) { ui.open[el.dataset.q] = true; render(true); },
    'next-player'() {
      const ctx = ui.gradeCtx, m = matchById(ctx.matchId);
      const players = m.playerIds.map(playerById).filter(Boolean).sort(byNumber);
      const idx = players.findIndex((p) => p.id === ctx.playerId);
      const order = players.slice(idx + 1).concat(players.slice(0, idx));
      const next = order.find((p) => !isComplete(gradeOf(m, p.id)));
      if (!isComplete(gradeOf(m, ctx.playerId)) && answered(gradeOf(m, ctx.playerId)) > 0) toast('Saved. Some questions still blank');
      if (next) go('grade/' + m.id + '/' + next.id);
      else { toast('All players graded'); go('report/' + m.id); }
    },
    'not-played'() {
      const ctx = ui.gradeCtx, m = matchById(ctx.matchId), p = playerById(ctx.playerId);
      if (!confirm('Take ' + displayName(p) + ' out of this match? Any scores for him in this match will be removed.')) return;
      m.playerIds = m.playerIds.filter((id) => id !== ctx.playerId);
      m.keepers = keepersOf(m).filter((id) => id !== ctx.playerId);
      delete m.grades[ctx.playerId];
      save();
      go('grade/' + m.id);
    },
    // Squad
    'new-player'() {
      ui.pform = { id: null, name: '', number: '', position: 'MID', birthMonth: '' };
      if (parse()[0] !== 'squad') { go('squad/new'); return; }
      render(true);
      window.scrollTo(0, 0);
      const n = document.getElementById('p-name'); if (n) n.focus();
    },
    pos(el) { ui.pform.position = el.dataset.v; render(true); },
    'cancel-player'() {
      const f = ui.pform; ui.pform = null;
      if (f && f.id) go('player/' + f.id); else if (parse()[1] === 'new') go('squad'); else render(true);
    },
    'save-player'() {
      const f = ui.pform;
      const name = (f.name || '').trim();
      if (!name) { toast('Add a name'); document.getElementById('p-name').focus(); return; }
      const number = String(f.number || '').trim();
      const clash = db.players.find((p) => p.active !== false && p.id !== f.id && number !== '' && String(p.number) === number);
      if (clash && !confirm('Number ' + number + ' is already ' + clash.name + '’s. Use it anyway?')) return;
      if (f.id) {
        const p = playerById(f.id);
        Object.assign(p, { name: name, number: number, position: f.position, birthMonth: f.birthMonth });
        save(); ui.pform = null; toast('Player saved'); go('player/' + p.id);
      } else {
        db.players.push({ id: uid(), name: name, number: number, position: f.position, birthMonth: f.birthMonth, active: true, created: Date.now() });
        save();
        toast(name + ' added');
        // Keep the form open for the next player, remembering the position
        ui.pform = { id: null, name: '', number: '', position: f.position, birthMonth: '' };
        if (parse()[1] === 'new') history.replaceState(null, '', '#/squad');
        lastRoute = location.hash;
        render(true);
        const n = document.getElementById('p-name'); if (n) n.focus();
      }
    },
    'archive-player'() {
      const p = playerById(ui.pform.id);
      if (!p) return;
      const archiving = p.active !== false;
      if (archiving && !confirm('Archive ' + p.name + '? His history is kept, and you can restore him from the squad list.')) return;
      p.active = !archiving;
      save(); ui.pform = null;
      toast(archiving ? p.name + ' archived' : p.name + ' restored');
      go(archiving ? 'squad' : 'player/' + p.id);
    },
    // Review
    corner(el) {
      const c = el.dataset.c, v = parseInt(el.dataset.v, 10);
      ui.review.scores[c] = ui.review.scores[c] === v ? null : v;
      render(true);
    },
    focus(el) {
      const f = el.dataset.v, list = ui.review.focus, i = list.indexOf(f);
      if (i > -1) list.splice(i, 1);
      else if (list.length >= 3) { toast('Three at most. Remove one first'); return; }
      else list.push(f);
      render(true);
    },
    'add-focus'() {
      const r = ui.review, f = (r.custom || '').trim();
      if (!f) return;
      if (r.focus.length >= 3) { toast('Three at most. Remove one first'); return; }
      if (r.focus.indexOf(f) === -1) r.focus.push(f);
      r.custom = '';
      render(true);
    },
    'save-review'() {
      const parts = parse(), pid = parts[1], rid = parts[2], r = ui.review;
      const missing = CORNERS.filter((c) => !r.scores[c.id]);
      if (missing.length) { toast('Score ' + missing.map((c) => c.name.toLowerCase()).join(', ') + ' first'); return; }
      if (rid) {
        const ex = db.reviews.find((x) => x.id === rid);
        Object.assign(ex, { scores: Object.assign({}, r.scores), focus: r.focus.slice(), notes: r.notes });
      } else {
        db.reviews.push({ id: uid(), playerId: pid, date: todayISO(), created: Date.now(), scores: Object.assign({}, r.scores), focus: r.focus.slice(), notes: r.notes });
      }
      save(); ui.review = null; toast('Review saved'); go('player/' + pid);
    },
    'delete-review'(el) {
      if (!confirm('Delete this review? This can’t be undone.')) return;
      const pid = parse()[1];
      db.reviews = db.reviews.filter((x) => x.id !== el.dataset.id);
      save(); ui.review = null; toast('Review deleted'); go('player/' + pid);
    },
    // Tracker
    'track-mode'(el) { ui.trackMode = el.dataset.v; render(true); },
    // Confirm who played
    'confirm-toggle'(el) {
      const ids = ui.confirm.playerIds, id = el.dataset.id, i = ids.indexOf(id);
      if (i > -1) { ids.splice(i, 1); ui.confirm.keepers = ui.confirm.keepers.filter((k) => k !== id); } else ids.push(id);
      render(true);
    },
    'confirm-gk'(el) { toggleKeeper(ui.confirm, el.dataset.id); render(true); },
    'grade-gk'() {
      const ctx = ui.gradeCtx, m = matchById(ctx.matchId);
      const k = keepersOf(m);
      m.keepers = k.indexOf(ctx.playerId) > -1 ? k.filter((x) => x !== ctx.playerId) : k.concat([ctx.playerId]);
      save();
      render(true);
    },
    'confirm-all'() {
      const ids = ui.confirm.playerIds;
      activePlayers().forEach((p) => { if (ids.indexOf(p.id) === -1) ids.push(p.id); });
      render(true);
    },
    'confirm-none'() { ui.confirm.playerIds = []; ui.confirm.keepers = []; render(true); },
    'confirm-start'() {
      const m = matchById(ui.confirm.key);
      if (!m || !ui.confirm.playerIds.length) return;
      m.playerIds = ui.confirm.playerIds.slice();
      m.keepers = ui.confirm.keepers.filter((id) => m.playerIds.indexOf(id) > -1);
      m.confirmed = true;
      save();
      ui.confirm = null;
      render(false);
    },
    // Report
    'share-report'() {
      const m = matchById(parse()[1]);
      if (!m) return;
      const text = reportText(m);
      if (navigator.share) { navigator.share({ title: 'Match report v ' + m.opponent, text: text }).catch(() => {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Report copied. Paste it into your coaches\u2019 chat'), () => toast('Couldn\u2019t copy the report'));
    },
    'print-report'() { window.print(); },
    // Settings
    export() {
      const name = 'aquinas-u11-backup-' + todayISO() + '.json';
      const text = JSON.stringify(db, null, 2);
      const blob = new Blob([text], { type: 'application/json' });
      let file = null;
      try { file = new File([blob], name, { type: 'application/json' }); } catch (e) { file = null; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: name }).catch(() => {});
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      toast('Backup downloaded');
    },
    wipe() {
      if (!confirm('Delete ALL players, matches and reviews on this phone?')) return;
      if (!confirm('Last check: this can’t be undone. Delete everything?')) return;
      db = blank(); save(); toast('All data deleted'); go('home');
    }
  };

  $app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || !$app.contains(el)) return;
    const fn = actions[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  });

  function bind(el) {
    const path = el.dataset.bind;
    if (path) {
      const [obj, key] = path.split('.');
      if (ui[obj]) ui[obj][key] = el.value;
    }
    if (el.dataset.setting) { db.settings[el.dataset.setting] = el.value; save(); }
  }
  let noteTimer = null;
  $app.addEventListener('input', (e) => {
    const el = e.target;
    bind(el);
    if (el.dataset.gnote) {
      clearTimeout(noteTimer);
      const v = el.value;
      noteTimer = setTimeout(() => setGrade({ note: v }), 400);
    }
  });
  $app.addEventListener('change', (e) => {
    const el = e.target;
    bind(el);
    if (el.dataset.gnote) { clearTimeout(noteTimer); setGrade({ note: el.value }); }
    if (el.dataset.import && el.files && el.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!data || !Array.isArray(data.players) || !Array.isArray(data.matches)) throw new Error('bad');
          if (!confirm('Replace everything on this phone with this backup (' + data.players.length + ' players, ' + data.matches.length + ' matches)?')) return;
          db = normalise(data); save(); toast('Backup imported'); go('home');
        } catch (err) {
          toast('That file isn’t a valid backup');
        }
      };
      reader.readAsText(el.files[0]);
      el.value = '';
    }
  });

  render(false);
})();