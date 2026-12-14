const base = new URL('../../data/', document.currentScript.src);
const toggle = document.querySelector('.language-toggle');
const requestedLanguage = new URLSearchParams(location.search).get('lang');
let language = requestedLanguage === 'zh' ? 'zh' : 'en';
if (!requestedLanguage && location.protocol !== 'file:') {
  try { language = localStorage.getItem('xl-lang-v2') === 'zh' ? 'zh' : 'en'; } catch {}
}

function applyLanguage() {
  document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN';
  document.querySelector('nav').setAttribute('aria-label', language === 'en' ? 'Main navigation' : '主导航');
  toggle.textContent = language === 'en' ? '中文' : 'English';
  toggle.lang = language === 'en' ? 'zh-CN' : 'en';
  for (const element of document.querySelectorAll('[data-en]')) {
    element.dataset.zh ??= element.textContent;
    element.textContent = element.dataset[language];
  }
  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    if (!/^(?:\.\.?\/|(?:pages\/)?[\w-]+\.html)/.test(href)) continue;
    const [path, hash] = href.split('#');
    const clean = path.replace(/\?lang=(?:en|zh)$/, '');
    link.setAttribute('href', clean + (language === 'zh' ? '?lang=zh' : '') + (hash ? '#' + hash : ''));
  }
}

toggle.hidden = false;
toggle.addEventListener('click', () => {
  language = language === 'en' ? 'zh' : 'en';
  try {
    localStorage.setItem('xl-lang-v2', language);
    const url = new URL(location.href);
    if (language === 'zh') url.searchParams.set('lang', 'zh');
    else url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  } catch {}
  applyLanguage();
});
applyLanguage();

const messages = {
  datasets: '公共数据目录待补充。',
  'clinical-projects': '临床项目将在确认后公布。',
  publications: '学术成果将在资料整理后发布。',
  news: '团队新闻将在资料整理后发布。',
  events: '活动时间、地点及报名方式将在确认后发布。',
  contacts: '合作邮箱与联系人待补充。'
};
const englishMessages = {
  datasets: 'Public dataset entries will be added here.',
  'clinical-projects': 'Clinical projects will be listed after confirmation.',
  publications: 'Research outputs will be posted when available.',
  news: 'Team news will be posted when available.',
  events: 'Event dates, venues, and registration details will be posted when confirmed.',
  contacts: 'Collaboration contacts will be posted when available.'
};
const sources = {basic: 'research', clinical: 'research'};
const requests = new Map();
function load(url) {
  if (!requests.has(url)) {
    requests.set(url, fetch(url).then(response => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json();
    }));
  }
  return requests.get(url);
}
function append(parent, tag, value, className, english) {
  if (!value) return;
  const element = document.createElement(tag);
  element.textContent = value;
  if (english) element.dataset.en = english;
  if (className) element.className = className;
  parent.append(element);
  return element;
}
function addLink(parent, label, href, english) {
  const link = append(parent, 'a', label, 'more', english);
  link.href = href;
}
const collator = new Intl.Collator('zh-Hans-CN-u-co-pinyin');
function renderTeam(card, team, isHome) {
  card.id = team.id;
  append(card, 'div', team.unit, 'tag', team.unit_en);
  append(card, 'h3', team.name, '', team.name_en);
  append(card, 'p', team.description, '', team.description_en);
  const members = team.members || [];
  const leads = members.filter(member => member.lead);
  append(card, 'p', '负责人 / PI · ' + (leads.map(member => member.name).join('、') || '待填写'), '', 'Principal investigator · ' + (leads.map(member => member.name_en || member.name).join(', ') || 'To be added'));
  if (isHome) {
    addLink(card, '查看成员 →', 'pages/people.html#' + encodeURIComponent(team.id), 'View members →');
  } else if (members.length) {
    const list = document.createElement('ul');
    list.className = 'members';
    for (const member of [...members].sort((a, b) =>
      collator.compare(a.sortName || a.name, b.sortName || b.name))) {
      const row = append(list, 'li', [member.name, member.role || (member.lead ? '负责人' : '')].filter(Boolean).join(' · '), '', [member.name_en || member.name, member.role_en || (member.lead ? 'Principal investigator' : member.role)].filter(Boolean).join(' · '));
      if (row) append(row, 'small', member.bio || member.bio_en, '', member.bio_en);
    }
    card.append(list);
  }
}
function renderEntry(card, entry) {
  append(card, 'div', [entry.date, entry.type || entry.type_en].filter(Boolean).join(' · '), 'tag', [entry.date, entry.type_en || entry.type].filter(Boolean).join(' · '));
  append(card, 'h3', entry.title || entry.title_zh || entry.title_en, '', entry.title_en);
  append(card, 'p', entry.description || entry.description_zh || entry.description_en, '', entry.description_en);
  append(card, 'p', [entry.speaker || entry.speaker_en, entry.venue || entry.venue_en].filter(Boolean).join(' · '), '', [entry.speaker_en || entry.speaker, entry.venue_en || entry.venue].filter(Boolean).join(' · '));
  append(card, 'p', entry.citation || entry.citation_en, '', entry.citation_en);
  if (entry.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email)) {
    addLink(card, entry.email, 'mailto:' + encodeURIComponent(entry.email).replace('%40','@'));
  }
  if (/^https?:\/\//i.test(entry.url || '')) addLink(card, '查看详情 →', entry.url, 'View details →');
}
async function publicationEntries(localEntries) {
  try {
    const {publicationFeed} = await load(new URL('integrations.json', base).href);
    if (!publicationFeed) return localEntries;
    const feed = new URL(publicationFeed, base);
    if (feed.origin !== base.origin && feed.protocol !== 'https:') return localEntries;
    const remoteEntries = await load(feed.href);
    if (!Array.isArray(remoteEntries)) return localEntries;
    const merged = new Map();
    for (const entry of [...remoteEntries, ...localEntries]) {
      if (!entry || !(entry.title || entry.title_zh || entry.title_en)) continue;
      merged.set(entry.doi || entry.url || entry.title || entry.title_zh || entry.title_en, entry);
    }
    return [...merged.values()];
  } catch {
    return localEntries;
  }
}

function enableOutputFilter(container, teams) {
  const filter = document.querySelector('.output-filter');
  if (!filter || !teams.length) return;
  const select = filter.querySelector('select');
  for (const team of teams) {
    const option = append(select, 'option', team.name, '', team.name_en);
    option.value = team.id;
  }
  const results = [...container.querySelectorAll('article')];
  const empty = append(container, 'p', '该团队暂无已公开成果。', 'empty', 'No public outputs for this team yet.');
  empty.hidden = true;
  select.addEventListener('change', () => {
    for (const card of results) {
      card.hidden = Boolean(select.value) && !card.dataset.teams.split(' ').includes(select.value);
    }
    empty.hidden = results.some(card => !card.hidden);
  });
  filter.hidden = false;
}

function enableDatasetFilter(container) {
  const form = document.querySelector('.dataset-search');
  form.hidden = false;
  form.addEventListener('submit', event => event.preventDefault());
  form.querySelector('input').addEventListener('input', event => {
    const term = event.target.value.trim().toLowerCase();
    let visible = 0;
    for (const card of container.querySelectorAll('article')) {
      card.hidden = !card.dataset.search.includes(term);
      if (!card.hidden) visible++;
    }
    container.querySelector('.search-empty').hidden = visible > 0;
  });
}

for (const container of document.querySelectorAll('[data-list], [data-source]')) {
  const key = container.dataset.list;
  const url = container.dataset.source
    ? new URL(container.dataset.source, location.href)
    : new URL((sources[key] || key) + '.json', base);
  load(url.href).then(async data => {
    const entries = key === 'publications' ? await publicationEntries(data) : sources[key] ? data[key] : data;
    if (!entries.length) {
      if (container.hasAttribute('data-hide-empty')) return;
      append(container, 'p', messages[key] || '资料待补充。', 'empty', englishMessages[key] || 'Content will be added here.');
      applyLanguage();
      return;
    }
    const ordered = ['events', 'news', 'publications'].includes(key)
      ? [...entries].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      : entries;
    const teams = key === 'publications'
      ? await load(new URL('teams.json', base).href).catch(() => [])
      : [];
    for (const entry of ordered.slice(0, Number(container.dataset.limit) || ordered.length)) {
      const card = document.createElement('article');
      if (key === 'teams') renderTeam(card, entry, Boolean(document.querySelector('.hero')));
      else renderEntry(card, entry);
      if (key === 'publications') {
        const ids = Array.isArray(entry.teamIds) ? entry.teamIds : [];
        const credited = teams.filter(team => ids.includes(team.id));
        card.dataset.teams = ids.join(' ');
        append(card, 'p', credited.map(team => team.name).join('、'), '', credited.map(team => team.name_en || team.name).join(' · '));
      }
      if (key === 'datasets') card.dataset.search = Object.values(entry).join(' ').toLowerCase();
      container.append(card);
    }
    if (key === 'publications') enableOutputFilter(container, teams);
    if (key === 'datasets') {
      append(container, 'p', '没有匹配的数据集。', 'empty search-empty', 'No matching datasets.').hidden = true;
      enableDatasetFilter(container);
    }
    applyLanguage();
    if (key === 'teams' && location.hash) {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
    }
  }).catch(() => {
    append(container, 'p', '暂时无法加载资料。', 'empty', 'Content could not be loaded.');
    applyLanguage();
  });
}
