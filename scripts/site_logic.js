'use strict';

const LibraryLogic = (() => {
  const title = p => p.en || p.t;
  const publishedKey = p => p.published || `${p.y}-01-01`;
  const chronological = (a, b) => publishedKey(b).localeCompare(publishedKey(a)) || title(a).localeCompare(title(b));
  function compare(a, b, order) {
    if (order === 'az') return title(a).localeCompare(title(b));
    if (order === 'added' || order === 'updated') {
      return (b[order] || '').localeCompare(a[order] || '') || chronological(a, b);
    }
    if (order === 'ready') {
      return Number(b.run) - Number(a.run) || chronological(a, b);
    }
    return chronological(a, b);
  }
  function hasEvent(p, order) {
    return !['added', 'updated'].includes(order) || Boolean(p[order]);
  }
  function shareURL(base, id) {
    const url = new URL(base);
    url.search = '';
    url.hash = '';
    url.searchParams.set('paper', id);
    url.searchParams.set('density', 'reading');
    return url.href;
  }
  function citations(papers) {
    return papers.filter(p => p.bib && p.bibSource).map(p => p.bib.trim()).join('\n\n') + '\n';
  }
  function metricMatches(p, state) {
    const labels = ['alignment', 'color', 'output'].every(key => {
      const value = state[key] || 'all', tags = p.facets[key] || [];
      return value === 'all' || (value === 'unlabeled' ? tags.length === 0 : tags.includes(value));
    });
    const status = state.status || 'all';
    const available = status === 'all' || (status === 'runnable' ? p.run : status === 'spec' ? p.st === 'spec' : !p.run && p.st !== 'spec');
    const source = state.package || 'all';
    const implemented = source === 'all' || (source === 'official' ? p.st === 'code' && Boolean(p.g) : p.implementations.some(w => w.package === source));
    return Boolean(labels && available && implemented);
  }
  return { compare, hasEvent, shareURL, citations, metricMatches };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = LibraryLogic;
