'use strict';

const DATA = JSON.parse(document.getElementById('library-data').textContent);
const P = DATA.papers, CATS = DATA.categories, F = DATA.facets, VENUES = DATA.venues;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external = (label, url, cls = '') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
const category = id => CATS.find(c => c.id === id);
const officialTitle = p => p.en || p.t;
const PAGE_SIZE = 24, LIST_KEY = 'color-metrics-reading-list', DENSITY_KEY = 'color-metrics-density';
const filterIds = ['alignment','color','output','status','year','package','type','subtopic','dataset','sort'];
const defaults = {view:'papers',cat:'all',q:'',status:'all',year:'all',package:'all',sort:'newest',alignment:'all',color:'all',output:'all',type:'all',subtopic:'all',dataset:'all',paper:'',venues:[],density:'compact',saved:false};
let state = {...defaults}, limit = PAGE_SIZE;
let saved = new Set(), preferredDensity = 'compact', statusTimer;
try {
  const stored = JSON.parse(localStorage.getItem(LIST_KEY) || '[]');
  if (Array.isArray(stored)) saved = new Set(stored.filter(id => P.some(p => p.id === id)));
  if (localStorage.getItem(DENSITY_KEY) === 'reading') preferredDensity = 'reading';
} catch { /* The library also works with storage disabled or corrupt. */ }

function notify(message) {
  clearTimeout(statusTimer);
  $('actionStatus').textContent = message;
  statusTimer = setTimeout(() => { $('actionStatus').textContent = ''; }, 5500);
}
function readURL() {
  const q = new URLSearchParams(location.search);
  state = {...defaults, density:preferredDensity};
  if (['papers','datasets','tools','learn'].includes(q.get('view'))) state.view = q.get('view');
  const topic = category(q.get('topic'));
  if (topic) state.cat = topic.id;
  state.q = q.get('q') || '';
  for (const id of filterIds) if ([...$(id).options].some(o => o.value === q.get(id))) state[id] = q.get(id);
  if (['compact','reading'].includes(q.get('density'))) state.density = q.get('density');
  state.saved = q.get('saved') === 'true';
  state.venues = VENUES.filter(v => (q.get('venues') || '').split(',').includes(v.id) || q.getAll('venue').includes(v.title)).map(v => v.id);
  const id = q.get('paper') || location.hash.slice(1);
  const target = P.find(p => p.id === id || p.n === id);
  if (target) { state.paper = target.id; state.view = 'papers'; }
  limit = PAGE_SIZE;
}
function writeURL(push = false) {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(state)) {
    if (key === 'venues') { if (value.length) q.set(key, value.join(',')); }
    else if (value !== defaults[key]) q.set(key === 'cat' ? 'topic' : key, value);
  }
  const query = q.toString(), url = location.pathname + (query ? '?' + query : '') + location.hash;
  try { if (url !== location.pathname + location.search + location.hash) history[push ? 'pushState' : 'replaceState'](null, '', url); } catch { /* file:// previews */ }
  $('languageLink').href = ALT_FILE + (query ? '?' + query : '') + location.hash;
}
function nav() {
  const button = (id,label,total) => `<button type="button" class="topic" data-topic="${id}" aria-current="${state.view === 'papers' && state.cat === id}"><span>${esc(label)}</span><span class="count">${total}</span></button>`;
  $('topicNav').innerHTML = button('all',UI.all,P.length) + DATA.navigation.map(g => `<section class="nav-group nav-${g.kind}" aria-labelledby="nav-${g.id}"><h2 class="nav-label" id="nav-${g.id}">${esc(g.label)}</h2>${g.topics.map(id => button(id,category(id).short,P.filter(p => p.c === id).length)).join('')}</section>`).join('');
}
function initFilters() {
  const option = (value, label) => `<option value="${esc(value)}">${esc(label)}</option>`;
  $('task').insertAdjacentHTML('beforeend', CATS.filter(c => c.id !== 'study').map(c => option(c.id, c.short)).join('') + `<optgroup label="${esc(DATA.navigation.find(g => g.kind === 'reference').label)}">${option('study',category('study').short)}</optgroup>`);
  $('year').insertAdjacentHTML('beforeend', [...new Set(P.map(p => p.y))].sort((a,b) => b-a).map(y => option(y,y)).join(''));
  $('dataset').insertAdjacentHTML('beforeend', DATA.datasets.map(d => option(d.name,d.name)).join(''));
  const packages = [...new Set(P.flatMap(p => p.implementations.map(w => w.package)))].sort();
  $('package').insertAdjacentHTML('beforeend', option('official',UI.official) + packages.map(v => option(v,v === 'this repo' ? UI.ownRepo : v)).join(''));
  for (const [id, key] of [['type','types'],['subtopic','subtopics']]) {
    $(id).insertAdjacentHTML('beforeend', Object.entries(DATA.taxonomy[key]).map(([v,label]) => option(v,label)).join('') + option('unlabeled', UI.unlabeled));
  }
  for (const [key, facet] of Object.entries(F)) {
    $(key).insertAdjacentHTML('beforeend', Object.entries(facet.values).map(([v,label]) => option(v,label)).join('') + option('unlabeled',UI.unlabeled));
  }
  const coverage = Object.entries(F).map(([key,facet]) => `${facet.label} ${P.filter(p => p.facets[key].length).length}/${P.length}`);
  coverage.push(`${UI.type} ${P.filter(p => p.types.length).length}/${P.length}`);
  coverage.push(`${UI.subtopic} ${P.filter(p => p.subtopics.length).length}/${P.length}`);
  coverage.push(`${UI.citation} ${P.filter(p => p.bib && p.bibSource).length}/${P.length}`);
  $('facetCoverage').textContent = UI.coverageLabel + ': ' + coverage.join(' · ');
  const groups = ['venueVision','venueLearning','venueImaging','venueWorkshops','venueJournals','venueOther','venuePreprints'];
  $('venueOptions').innerHTML = groups.map(key => {
    const rows = VENUES.filter(v => v.group === key);
    return rows.length ? `<fieldset><legend>${esc(UI[key])}</legend><div>${rows.map(v => `<label><input type="checkbox" name="venues" value="${v.id}"><span>${esc(v.title)}</span><small>${v.count}</small></label>`).join('')}</div></fieldset>` : '';
  }).join('');
}
function renderVenues() {
  const selected = VENUES.filter(v => state.venues.includes(v.id));
  $('venueSummary').textContent = !selected.length ? UI.allVenues : selected.length <= 2 ? selected.map(v => v.title).join(' + ') : `${UI.selectedVenues} · ${selected.length}`;
  $('venueFilter').classList.toggle('has-selection', !!selected.length);
  for (const input of $('venueOptions').querySelectorAll('input')) input.checked = state.venues.includes(input.value);
}
function searchable(p) {
  const tags = Object.entries(p.facets).flatMap(([key, values]) => values.map(v => `${v} ${F[key].values[v]}`));
  return [p.n,p.t,p.en,p.ens,p.s,p.short,p.v,p.y,p.note,p.g,category(p.c)?.title,...p.implementations.map(w => w.label + ' ' + w.package + ' ' + w.url),...tags,...p.types.map(v => DATA.taxonomy.types[v]),...p.subtopics.map(v => DATA.taxonomy.subtopics[v]),...p.ds,...p.impl.map(r => `${r.n} ${r.s} ${r.g}`),...p.w.map(w => w.label)].join(' ');
}
const matches = text => state.q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean).every(t => text.toLocaleLowerCase().includes(t));
function filtered() {
  // A shared paper URL must always reveal its target, including old links with stale filters.
  if (state.paper) return P.filter(p => p.id === state.paper);
  return P.filter(p =>
    (state.cat === 'all' || p.c === state.cat) &&
    (!state.saved || saved.has(p.id)) && LibraryLogic.hasEvent(p,state.sort) &&
    (!state.venues.length || state.venues.includes(p.vk)) &&
    LibraryLogic.metricMatches(p,state) &&
    (state.year === 'all' || String(p.y) === state.year) &&
    (state.dataset === 'all' || p.ds.includes(state.dataset)) &&
    ['type','subtopic'].every(key => state[key] === 'all' || (state[key] === 'unlabeled' ? !p[key === 'type' ? 'types' : 'subtopics'].length : p[key === 'type' ? 'types' : 'subtopics'].includes(state[key]))) &&
    matches(searchable(p))
  ).sort((a,b) => LibraryLogic.compare(a,b,state.sort));
}
function facetButtons(p) {
  return Object.keys(F).flatMap(key => p.facets[key].map(v => `<button type="button" class="method-tag tag-${key}" data-facet="${key}" data-value="${v}">${esc(F[key].values[v])}</button>`)).join('');
}
function readingDetails(p) {
  const implementations = p.implementations.length ? `<div class="download-links"><strong>${esc(UI.implementation)}</strong>${p.implementations.map(w => external(w.label,w.url)).join('')}</div>` : '';
  const datasets = p.ds.length ? `<div class="dataset-links"><strong>${esc(UI.relatedDatasets)}</strong>${p.ds.map(n => `<button type="button" class="inline-button" data-dataset="${esc(n)}">${esc(n)} ↗</button>`).join('')}</div>` : '';
  const dates = [[UI.firstPublished,p.published,p.dateSource],[UI.addedDate,p.added,''],[UI.resourcesDate,p.updated,'']].filter(row => row[1]);
  return `<p class="paper-summary">${esc(p.s)}</p><div class="detail-tags">${p.subtopics.map(v => `<button type="button" class="method-tag" data-facet="subtopic" data-value="${v}">${esc(DATA.taxonomy.subtopics[v])}</button>`).join('')}</div>${implementations}${datasets}${p.note ? `<p class="paper-note">${esc(p.note)}</p>` : ''}${dates.length ? `<p class="record-dates">${dates.map(([label,date,source]) => `${esc(label)}: ${source ? external(date,source) : esc(date)}`).join(' · ')}</p>` : ''}${p.bibSource ? `<p class="record-dates">${external(UI.citationSource,p.bibSource)}</p>` : ''}`;
}
function paperCard(p) {
  const codeLabel = p.st === 'unofficial' ? UI.unofficialCode : p.st === 'coming-soon' ? UI.comingCode : UI.officialCode;
  const status = UI.statuses[p.st];
  return `<article class="paper-card" id="${p.id}" data-paper="${esc(p.n)}">
    <div class="paper-meta"><span class="paper-publication">${p.y} · ${esc(p.v)}</span><span>${esc(category(p.c)?.short)}</span>${p.types.map(v => `<span class="publication-type">${esc(DATA.taxonomy.types[v])}</span>`).join('')}<span class="status status-${p.st}">${esc(status)}</span></div>
    <h3 class="paper-name" lang="en">${external(officialTitle(p),p.p)}</h3>
    ${p.en && p.en !== p.t ? `<p class="paper-translation">${esc(p.t)}</p>` : ''}
    <div class="metric-properties">${facetButtons(p)}</div>
    <p class="paper-summary paper-summary--short">${esc(p.short)}</p>
    <div class="paper-actions"><div class="paper-primary-actions">${external(UI.paperLink,p.p)}${p.g ? external(codeLabel,p.g) : ''}${p.implementations.length ? `<button type="button" class="inline-button" data-resources="${p.id}">${esc(UI.implementation)} ↓</button>` : ''}</div><div class="paper-personal-actions">${p.bib ? `<button type="button" class="inline-button" data-citation="${p.id}">${esc(UI.citation)}</button>` : ''}<button type="button" class="inline-button" data-share="${p.id}">${esc(UI.share)}</button><button type="button" class="inline-button save-button" data-save="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="${esc((saved.has(p.id) ? UI.saved : UI.save) + ': ' + officialTitle(p))}">${esc(saved.has(p.id) ? UI.saved : UI.save)}</button></div></div>
    <details class="paper-details" ${state.density === 'reading' || state.paper === p.id ? 'open' : ''}><summary><span class="when-closed">${esc(UI.readMore)}</span><span class="when-open">${esc(UI.readLess)}</span></summary><div class="reading-body">${readingDetails(p)}</div></details>
  </article>`;
}
function empty() {
  return `<div class="empty"><h3>${esc(UI.empty)}</h3><p>${esc(UI.emptyHint)}</p><button type="button" class="reset" data-reset>${esc(UI.reset)} ↺</button></div>`;
}
function renderPapers() {
  const rows = filtered(), shown = rows.slice(0,limit), cat = category(state.cat);
  $('resultTitle').textContent = state.saved ? UI.showingSaved : cat?.title || UI.all;
  $('categoryDescription').hidden = !cat;
  $('categoryIntro').textContent = cat?.intro || '';
  $('categoryRules').textContent = cat?.description || '';
  $('resultCount').textContent = `${UI.showing} ${shown.length} ${UI.of} ${rows.length} ${UI.results}`;
  $('results').className = 'paper-list density-' + state.density;
  $('results').innerHTML = shown.map(paperCard).join('') || empty();
  $('showMore').hidden = shown.length >= rows.length;
  $('exportBib').disabled = !rows.some(p => p.bib && p.bibSource);
  $('listHelp').hidden = !state.saved;
  let notice = ['added','updated'].includes(state.sort) ? UI.eventHelp : state.sort === 'newest' ? UI.sortHelp : '';
  const active = Object.keys(F).filter(key => state[key] !== 'all');
  if (active.length || state.type !== 'all' || state.subtopic !== 'all') {
    notice += ' ' + UI.coverageHelp + ' ' + $('facetCoverage').textContent;
  }
  $('filterNotice').textContent = notice;
}
function renderResources() {
  const type = state.view;
  $('categoryDescription').hidden = true; $('showMore').hidden = true; $('listHelp').hidden = true;
  $('resultTitle').textContent = UI[{datasets:'tabDatasets',tools:'tabTools',learn:'tabLearn'}[type]];
  let n = 0, html = '';
  if (type === 'datasets') {
    const rows = DATA.datasets.filter(d => matches(Object.values(d).join(' '))); n = rows.length;
    html = rows.map(d => {
      const related = P.filter(p => p.ds.includes(d.name));
      return `<article class="resource-card"><div class="resource-meta">${d.year} / ${esc(category(d.task)?.short || UI.datasets)}</div><h3>${esc(d.name)}</h3><p>${esc(d.use)}</p><dl><dt>${esc(UI.source)}</dt><dd>${esc([d.capture,d.source].filter(Boolean).join(' · '))}</dd><dt>${esc(UI.size)}</dt><dd>${esc(d.size)}</dd></dl>${external(UI.download,d.url,'resource-link')}<div class="reverse-links"><span>${esc(UI.linkedPapers)} · ${related.length}</span>${related.length ? `<button type="button" class="inline-button" data-related="${esc(d.name)}">${esc(UI.allLinkedPapers)} →</button>` : ''}</div></article>`;
    }).join('');
  } else if (type === 'tools') {
    const labels = {color:UI.toolColor,iqa:UI.toolIqa,vdp:UI.toolVdp,chart:UI.toolChart};
    const rows = DATA.tools.filter(t => matches(Object.values(t).join(' '))); n = rows.length;
    html = rows.map(t => `<article class="resource-card"><div class="resource-meta">${esc(labels[t.kind] || UI.tabTools)} / ${esc(t.language || '')}</div><h3>${external(t.name,t.url)}</h3><p>${esc(t.description)}</p></article>`).join('');
  } else {
    html = Object.entries(DATA.resources).map(([key,items]) => {
      const rows = key === 'classic' ? items.flatMap(g => g.items.map(x => ({...x,stage:g.stage}))) : items;
      const kept = rows.filter(x => matches(Object.values(x).join(' '))); n += kept.length;
      return kept.length ? `<section class="learning-group"><h3>${esc(UI[key] || key)}</h3>${kept.map(x => `<article class="learning-item">${external(x.name,x.url)}<p>${esc(x.description || x.stage || '')}</p><small>${esc(x.by || '')}</small></article>`).join('')}</section>` : '';
    }).join('');
  }
  $('results').className = type === 'learn' ? 'learning-list' : 'resource-grid';
  $('results').innerHTML = html || empty(); $('resultCount').textContent = `${n} ${UI.results}`;
}
function activeFilters() {
  const chips = [];
  if (state.view === 'papers') {
    if (state.cat !== 'all') chips.push(['cat',category(state.cat).title]);
    if (state.paper) chips.push(['paper',officialTitle(P.find(p => p.id === state.paper))]);
    if (state.saved) chips.push(['saved',UI.savedList]);
    for (const key of filterIds.filter(k => k !== 'sort')) if (state[key] !== 'all') chips.push([key,$(key).selectedOptions[0].textContent]);
    for (const v of VENUES.filter(v => state.venues.includes(v.id))) chips.push(['venue',v.title,v.id]);
  }
  if (state.q) chips.push(['q',state.q]);
  $('activeFilters').hidden = !chips.length;
  $('activeFilters').innerHTML = chips.map(([key,label,value]) => `<button type="button" data-clear="${key}"${value ? ` data-value="${esc(value)}"` : ''} aria-label="${esc(UI.clearOne + ': ' + label)}"><span>${esc(label)}</span> ×</button>`).join('');
}
function render(push = false) {
  nav(); renderVenues();
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.view === state.view)));
  document.querySelectorAll('[data-order]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.order === state.sort)));
  document.querySelectorAll('[data-density]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.density === state.density)));
  $('paperFilters').hidden = state.view !== 'papers';
  document.querySelector('.result-actions').hidden = state.view !== 'papers';
  $('search').value = state.q; $('task').value = state.cat;
  for (const id of filterIds) $(id).value = state[id];
  $('savedOnly').setAttribute('aria-pressed',String(state.saved)); $('savedCount').textContent = saved.size;
  if (state.view === 'papers') renderPapers(); else renderResources();
  activeFilters(); writeURL(push);
}
function clearPaper() {
  state.paper = '';
  if (location.hash.startsWith('#paper-')) history.replaceState(null,'',location.pathname + location.search + '#library');
}
function closeMenu() {
  const wasOpen = $('sidebar').classList.contains('open');
  $('sidebar').classList.remove('open'); $('backdrop').classList.remove('open');
  $('menuButton').setAttribute('aria-expanded','false');
  if (wasOpen) $('menuButton').focus();
}
function reset() {
  state = {...defaults,view:state.view,density:state.density}; clearPaper(); limit = PAGE_SIZE; render(true);
}
function changeFilter(action) { action(); clearPaper(); limit = PAGE_SIZE; render(true); }
function selectTopic(id) {
  changeFilter(() => {
    state.view = 'papers';
    state.cat = category(id) ? id : 'all';
  });
  closeMenu(); $('library').scrollIntoView({behavior:'instant',block:'start'});
}
function showCopy(title, text) {
  $('copyTitle').textContent = title; $('copyText').value = text;
  if (!$('copyDialog').open) $('copyDialog').showModal();
  $('copyText').focus(); $('copyText').select();
}
async function copyText(title, text) {
  try { await navigator.clipboard.writeText(text); notify(UI.copied + ' · ' + title); }
  catch { showCopy(title,text); }
}
function exportCitations() {
  const rows = filtered(), cited = rows.filter(p => p.bib && p.bibSource);
  if (!cited.length) { notify(UI.noCitations); return; }
  const blob = new Blob([LibraryLogic.citations(cited)],{type:'application/x-bibtex;charset=utf-8'});
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = state.saved ? 'color-metrics-reading-list.bib' : 'color-metrics-selection.bib';
  document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url),1000);
  notify(`${UI.exported}: ${cited.length}/${rows.length}. ${UI.exportNote}`);
}

$('languageLink').lang = document.documentElement.lang === 'en' ? 'zh-CN' : 'en';
initFilters();
$('labelGuide').innerHTML = [...Object.values(UI.alignments),...Object.values(UI.colors)].map(([label,desc]) => `<p><b>${esc(label)}</b> · ${esc(desc)}</p>`).join('') + `<p class="signal">${esc(UI.signal)}</p>`;
$('trends').innerHTML = DATA.trends.map((t,i) => `<article class="trend"><div class="trend-num">${String(i+1).padStart(2,'0')}</div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p><p class="examples">${esc(t.examples)}</p></article>`).join('');
$('topicNav').addEventListener('click',e => { const b = e.target.closest('[data-topic]'); if (b) selectTopic(b.dataset.topic); });
$('task').addEventListener('change',e => changeFilter(() => { state.cat = e.target.value; }));
$('venueOptions').addEventListener('change',() => changeFilter(() => { state.venues = [...$('venueOptions').querySelectorAll('input:checked')].map(input => input.value); }));
$('venueFilter').addEventListener('click',e => {
  if (e.target.closest('[data-venue-preset]')) changeFilter(() => { state.venues = ['cvpr','iccv','eccv']; });
  if (e.target.closest('[data-venue-clear]')) changeFilter(() => { state.venues = []; });
});
for (const id of filterIds) $(id).addEventListener('change',e => changeFilter(() => { state[id] = e.target.value; }));
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click',() => changeFilter(() => { state.view = b.dataset.view; state.q = ''; })));
document.querySelectorAll('[data-order]').forEach(b => b.addEventListener('click',() => changeFilter(() => { state.sort = b.dataset.order; })));
document.querySelectorAll('[data-density]').forEach(b => b.addEventListener('click',() => {
  state.density = b.dataset.density; preferredDensity = state.density;
  try { localStorage.setItem(DENSITY_KEY,state.density); } catch { /* Optional preference. */ }
  render(true);
}));
$('savedOnly').addEventListener('click',() => changeFilter(() => { state.saved = !state.saved; }));
$('search').addEventListener('input',e => { state.q = e.target.value; clearPaper(); limit = PAGE_SIZE; render(); });
$('reset').addEventListener('click',reset);
$('exportBib').addEventListener('click',exportCitations);
$('copyAgain').addEventListener('click',() => copyText($('copyTitle').textContent,$('copyText').value));
$('activeFilters').addEventListener('click',e => {
  const b = e.target.closest('[data-clear]'); if (!b) return;
  changeFilter(() => { if (b.dataset.clear === 'venue') state.venues = state.venues.filter(id => id !== b.dataset.value); else state[b.dataset.clear] = defaults[b.dataset.clear]; });
  $('search').focus();
});
$('results').addEventListener('click',e => {
  if (e.target.closest('[data-reset]')) { reset(); return; }
  const tag = e.target.closest('[data-facet]');
  if (tag) { changeFilter(() => { state[tag.dataset.facet] = tag.dataset.value; }); return; }
  const ds = e.target.closest('[data-dataset]');
  if (ds) { changeFilter(() => { state.view = 'datasets'; state.q = ds.dataset.dataset; }); $('library').scrollIntoView({behavior:'instant'}); return; }
  const related = e.target.closest('[data-related]');
  if (related) { const density = state.density; state = {...defaults,density,dataset:related.dataset.related}; limit = PAGE_SIZE; render(true); $('library').scrollIntoView({behavior:'instant'}); return; }
  const resources = e.target.closest('[data-resources]');
  if (resources) { $(resources.dataset.resources).querySelector('details').open = true; return; }
  const citation = e.target.closest('[data-citation]');
  if (citation) { const p = P.find(p => p.id === citation.dataset.citation); showCopy(UI.citation,p.bib); return; }
  const share = e.target.closest('[data-share]');
  if (share) { copyText(UI.share,LibraryLogic.shareURL(location.href,share.dataset.share)); return; }
  const save = e.target.closest('[data-save]');
  if (save) {
    const id = save.dataset.save; saved.has(id) ? saved.delete(id) : saved.add(id);
    try { localStorage.setItem(LIST_KEY,JSON.stringify([...saved])); } catch { notify(UI.storageUnavailable); }
    // Keep the focused control and any expanded reading details in place.
    if (state.saved && !saved.has(id)) { renderPapers(); $('savedOnly').focus(); }
    else { save.textContent = saved.has(id) ? UI.saved : UI.save; save.setAttribute('aria-pressed',String(saved.has(id))); save.setAttribute('aria-label',(saved.has(id) ? UI.saved : UI.save) + ': ' + officialTitle(P.find(p => p.id === id))); }
    $('savedCount').textContent = saved.size;
  }
});
$('showMore').addEventListener('click',() => { limit += PAGE_SIZE; renderPapers(); });
$('menuButton').addEventListener('click',() => {
  const open = $('sidebar').classList.toggle('open'); $('backdrop').classList.toggle('open',open);
  $('menuButton').setAttribute('aria-expanded',String(open)); if (open) $('topicNav').querySelector('button').focus();
});
$('backdrop').addEventListener('click',closeMenu);
document.addEventListener('click',e => { if (!$('venueFilter').contains(e.target)) $('venueFilter').open = false; });
document.addEventListener('keydown',e => {
  if (e.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); $('search').focus(); }
  if (e.key === 'Escape') { closeMenu(); if ($('venueFilter').open) { $('venueFilter').open = false; $('venueSummary').focus(); } }
  if (e.key === 'Tab' && $('sidebar').classList.contains('open')) {
    const focusable = [...$('sidebar').querySelectorAll('a,button')], first = focusable[0], last = focusable.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
window.addEventListener('popstate',() => { readURL(); render(); });
window.addEventListener('hashchange',() => { if (location.hash.startsWith('#paper-')) { readURL(); render(); $(state.paper)?.scrollIntoView(); } });
window.addEventListener('storage',e => {
  if (e.key === LIST_KEY) { try { const ids = JSON.parse(e.newValue || '[]'); if (Array.isArray(ids)) saved = new Set(ids.filter(id => P.some(p => p.id === id))); render(); } catch { /* Ignore malformed external storage. */ } }
});
readURL(); render();
if (state.paper) requestAnimationFrame(() => $(state.paper)?.scrollIntoView());
