'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const logic = require('./site_logic.js');

test('first publication chronology uses dates rather than title or proceedings year', () => {
  const papers = [
    {t:'A previous preprint',y:2026,published:'2024-12-20'},
    {t:'Z newest paper',y:2026,published:'2026-11-25'},
    {t:'B older paper',y:2026,published:'2026-11-02'},
  ];
  assert.deepEqual(papers.sort((a,b) => logic.compare(a,b,'newest')).map(p => p.t),
    ['Z newest paper','B older paper','A previous preprint']);
});
test('missing exact dates use a deterministic year fallback without an invented record date', () => {
  const older = {t:'Older',y:2023}, newer = {t:'Newer',y:2025};
  assert.ok(logic.compare(newer,older,'newest') < 0);
  assert.equal(newer.published,undefined);
});
test('catalog and resource events remain independent and exclude untracked records', () => {
  const oldRelease = {t:'A',y:2025,added:'2026-11-26'}, newRelease = {t:'B',y:2026,updated:'2026-11-26'};
  assert.equal(logic.hasEvent(oldRelease,'updated'),false);
  assert.equal(logic.hasEvent(newRelease,'added'),false);
  assert.equal(logic.hasEvent(newRelease,'updated'),true);
  assert.ok(logic.compare(newRelease,oldRelease,'updated') < 0);
});
test('single-paper sharing removes restrictive filters, language state and stale fragments', () => {
  const url = new URL(logic.shareURL('https://example.org/zh-CN.html?q=other&saved=true&topic=denoise#paper-old','paper-new'));
  assert.equal(url.pathname,'/zh-CN.html');
  assert.equal(url.searchParams.get('paper'),'paper-new');
  assert.equal(url.searchParams.get('density'),'reading');
  assert.equal(url.searchParams.has('q'),false);
  assert.equal(url.searchParams.has('saved'),false);
  assert.equal(url.hash,'');
});
test('citation export keeps source text and omits records without a verified citation source', () => {
  const bib = '@misc{example,\n author={A and B},\n title={A {RAW} method}\n}';
  assert.equal(logic.citations([{bib,bibSource:'https://arxiv.org/abs/1234.5678'},{bib:'invented'},{t:'No citation'}]),bib+'\n');
});

test('geometry tolerance and color validation remain independent', () => {
  const metric={st:'code',run:true,g:'https://example.org/code',implementations:[],facets:{alignment:['free'],color:['partial'],output:['score']}};
  assert.equal(logic.metricMatches(metric,{alignment:'free',color:'partial'}),true);
  assert.equal(logic.metricMatches(metric,{alignment:'free',color:'dedicated'}),false);
  const study={...metric,facets:{alignment:[],color:[],output:[]}};
  assert.equal(logic.metricMatches(study,{alignment:'free'}),false);
  assert.equal(logic.metricMatches(study,{alignment:'unlabeled'}),true);
});

test('toolbox implementations count as runnable while standards and placeholders remain separate', () => {
  const base={facets:{alignment:['pair'],color:['dedicated'],output:['score']},implementations:[{package:'colour-science'}]};
  const toolbox={...base,st:'toolbox',run:true,g:''},standard={...base,st:'spec',run:false,g:''},placeholder={...base,st:'coming-soon',run:false,g:'https://example.org/placeholder'};
  assert.equal(logic.metricMatches(toolbox,{status:'runnable',package:'colour-science'}),true);
  assert.equal(logic.metricMatches(toolbox,{package:'official'}),false);
  assert.equal(logic.metricMatches(standard,{status:'runnable'}),false);
  assert.equal(logic.metricMatches(standard,{status:'spec'}),true);
  assert.equal(logic.metricMatches(standard,{status:'unreleased'}),false);
  assert.equal(logic.metricMatches(placeholder,{status:'unreleased',package:'official'}),false);
  assert.ok(logic.compare(toolbox,standard,'ready')<0);
});
