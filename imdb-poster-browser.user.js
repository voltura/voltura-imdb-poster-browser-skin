// ==UserScript==
// @name         IMDb Poster Browser
// @namespace    voltura.imdb.poster-browser
// @version      1.7.0
// @description  Browse acting, writing, producing and directing credits as posters without leaving an IMDb person's page.
// @match        https://www.imdb.com/name/nm*
// @match        https://imdb.com/name/nm*
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_listValues
// @grant        GM_deleteValue
// @noframes
// @connect      www.rottentomatoes.com
// ==/UserScript==

(() => {
  'use strict';
  if (window.top !== window.self || !/^\/name\/nm\d+(?:\/|$)/.test(location.pathname)) return;
  const hostId = 'imdb-poster-browser';
  if (document.getElementById(hostId)) return;
  const host = document.createElement('div');
  host.id = hostId;
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
      :host {font:16px/1.4 system-ui,sans-serif;color:#f5f5f5}
      * {box-sizing:border-box}
      button,input,select,a {font:inherit}
      button,select,a {cursor:pointer}
      button,a {touch-action:manipulation}
      button {border:1px solid #555;background:#262626;color:#fff;border-radius:9px;padding:10px 16px;min-height:44px}
      button:hover,a:hover {background:#414141}
      button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible {outline:3px solid #f5c518;outline-offset:3px}
      button:disabled {opacity:.35;cursor:default}
      #launch {position:fixed;right:22px;bottom:24px;z-index:2147483646;background:#f5c518;color:#111;border:0;font-weight:750;box-shadow:0 4px 24px #0008}
      dialog {color:#fff;background:#101012;border:1px solid #414145;border-radius:14px;padding:0;width:calc(100vw - 32px);max-width:1500px;height:calc(100dvh - 32px);max-height:none;overflow:hidden}
      dialog::backdrop {background:#000d}
      .shell {height:100%;display:flex;flex-direction:column}
      header {display:flex;gap:12px;align-items:center;padding:12px 18px;border-bottom:1px solid #333}
      h2 {margin:0;font-size:20px;flex:1}
      #actor {color:#f5c518}
      #close {display:grid;place-items:center;flex:none;width:44px;height:44px;padding:0}
      #close svg {display:block;pointer-events:none}
      .tools {display:flex;gap:10px;flex-wrap:wrap;padding:12px 18px}
      input,select {color:#fff;background:#222;border:1px solid #555;padding:9px 12px;border-radius:8px;min-height:44px}
      input {flex:1;min-width:140px}
      #message {padding:0 18px 10px;color:#bdbdc5;font-size:13px}
      #content {flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-color:#686873 #18181d;scrollbar-width:thin;color-scheme:dark}
      #content::-webkit-scrollbar {width:10px;height:10px}
      #content::-webkit-scrollbar-track {background:#18181d;border-radius:8px}
      #content::-webkit-scrollbar-thumb {background:#686873;border:2px solid #18181d;border-radius:8px}
      #content::-webkit-scrollbar-thumb:hover {background:#f5c518}
      kbd {display:inline-block;min-width:22px;padding:0 5px;border:1px solid #55555f;border-bottom-width:3px;border-radius:4px;background:#26262d;color:#f5f5f5;font:inherit;text-align:center}
      #grid {padding:8px 18px 24px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:20px}
      .card {border:0;background:transparent;padding:0;text-align:left;min-width:0}
      .card img,.placeholder {width:100%;aspect-ratio:2/3;object-fit:contain;background:#202025;border-radius:8px;display:block}
      .card strong {display:block;margin-top:8px;font-size:15px}
      .poster-card {min-width:0;display:flex;flex-direction:column;align-items:stretch}
      .credits {margin:6px 0 0;color:#bbb;font-size:12px;overflow-wrap:anywhere}
      .ratings {display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;margin-top:5px;color:#aaa;font-size:12px;font-variant-numeric:tabular-nums}
      .imdb-rating {color:#f5c518;white-space:nowrap}
      .rt-rating {display:inline-flex;align-items:center;gap:4px;color:#eee;background:#242124;border:1px solid #494149;border-radius:4px;font-size:12px;line-height:1.5;padding:1px 5px;text-decoration:none;white-space:nowrap;font-variant-numeric:tabular-nums}
      .rt-rating[data-sentiment="fresh"] {background:#30201e;border-color:#684039}
      .rt-rating[data-sentiment="rotten"] {background:#192a20;border-color:#34583f}
      .rt-rating:hover {color:#fff;filter:brightness(1.3)}
      .rt-icon {width:14px;height:14px;flex:none;display:block}
      #viewer-ratings {display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;margin:0 0 8px}
      #viewer-ratings #meta {margin:0}
      .placeholder {display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;text-align:center;padding:15px;color:#aaa;overflow-wrap:anywhere}
      .placeholder .placeholder-title {margin:0;color:#f5f5f5;font-size:clamp(20px,2vw,30px);line-height:1.2}
      .placeholder .placeholder-year {font-size:24px;color:#f5c518}
      .placeholder .placeholder-note {font-size:14px;color:#aaa}
      #viewer {height:100%;display:flex;flex-direction:column}
      #stage {flex:1;min-height:0;display:flex;align-items:center;justify-content:center;touch-action:pan-y;user-select:none}
      #stage img {max-width:calc(100% - 160px);max-height:100%;object-fit:contain;border-radius:6px;-webkit-user-drag:none}
      #stage button {flex:1 0 80px;align-self:stretch;min-width:80px;display:grid;place-items:center;padding:0;border:0;background:transparent;color:#fff}
      #stage svg {display:block;width:34px;height:50px;border:1px solid #ffffffb3;border-radius:4px;background:#12121273;transition:color .15s,background-color .15s}
      #stage button:enabled:hover svg,#stage button:focus-visible svg {color:#f5c518}
      #stage button:enabled:active svg {background:#333}
      #stage button:focus-visible {outline:none}
      #stage button:focus-visible svg {outline:2px solid #f5c518;outline-offset:-2px}
      #missing {max-width:400px;max-height:100%;flex:0 1 400px;min-width:0;width:auto}
      #details {text-align:center;padding:10px 20px 18px}
      #title {font-size:22px;margin:0 0 5px}
      #meta {color:#c3c3cb;margin:0 0 4px}
      #role {color:#aaa;margin:0 0 12px;font-size:14px}
      #actions {display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 12px}
      #actions a {display:inline-flex;align-items:center;justify-content:center;gap:7px;text-decoration:none;border-radius:8px;padding:9px 16px;font-weight:650;min-height:44px}
      #open {color:#111;background:#f5c518}
      #open:hover {background:#ffda50}
      #trailer {color:#fff;border:1px solid #666;background:#262626}
      #trailer svg {color:#f5c518}
      #trailer:hover {background:#393939;border-color:#f5c518}
      #counter {font-size:14px;color:#aaa;white-space:nowrap}
      [hidden] {display:none!important}
      .ratings,.credits,.rt-rating {font-size:13px}
      .rt-rating {min-height:26px}
      input::placeholder {color:#bcbcc5}
      .tools {display:grid;grid-template-columns:minmax(140px,1fr) auto auto auto auto;align-items:center}
      select {min-width:0;max-width:100%}
      #scores {font-size:14px;padding:8px 11px}
      #scores[aria-pressed=true] {border-color:#847029;color:#f5d861;background:#302911}
      #message {display:flex;gap:6px 12px;flex-wrap:wrap;align-items:center}
      #message button {font-size:14px;padding:2px 6px;min-height:28px;color:#ffdf62}
      #hint {margin-left:auto}
      #viewer {min-height:340px}
      #poster {min-width:0}
      #stage {min-height:150px}
      #title,.card strong,h2 {overflow-wrap:anywhere}
      #role {overflow-wrap:anywhere}
      #missing {overflow:auto;justify-content:safe center}
      .placeholder+.caption {display:none}
      .card:has(.placeholder)+.ratings .year {display:none}
      .card:has(.placeholder)+.ratings:has(.rt-rating[hidden]):not(:has(.imdb-rating)) {display:none}
      .sr-only {position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
      @media(max-width:900px) {
        .tools {grid-template-columns:minmax(0,1fr) auto auto}
        #search {grid-column:span 2;min-width:0;width:100%}
        #scores {grid-row:1;grid-column:3}
        #sort {max-width:36vw}
        #hint {display:none}
      }
      @media(max-width:600px) {
        dialog {width:100vw;height:100dvh;max-width:100vw;border:0;border-radius:0}
        header {padding:10px 12px} h2 {font-size:17px}
        .tools {padding:10px 12px;gap:8px}
        #grid {grid-template-columns:repeat(2,minmax(0,1fr));padding:8px 12px;gap:16px}
        #stage button {flex-basis:56px;min-width:56px;font-size:60px}
        #stage img {max-width:calc(100% - 112px)}
        #title {font-size:18px}
        #launch {bottom:16px;right:12px}
      }
      @media(max-width:600px) {
        #message {padding:0 12px 8px;gap:4px 8px}
        .tools {grid-template-columns:1.2fr 1fr 1fr}
        input,select,#scores {font-size:14px;padding:6px;min-height:38px}
        #details {padding:8px 10px 12px}
        #view {padding:6px 9px}
        #stage {min-height:190px}
        #viewer {min-height:380px}
        #stage button {min-width:40px;flex-basis:40px}
        #stage img {max-width:calc(100% - 80px)}
      }
      @media(max-width:600px), (max-height:560px) {
        #actions {gap:5px 8px}
        #actions a {font-size:14px;padding:8px 10px}
      }
      #filters {display:none}
      @media(max-height:560px) {
        dialog {width:100vw;height:100dvh;max-width:100vw;border:0;border-radius:0}
        header {padding:4px 10px;gap:6px}
        h2 {font-size:16px}
        header button,#close {min-height:36px;padding:5px 9px;font-size:14px}
        #close {width:36px;height:36px;padding:0}
        #filters {display:block}
        .tools {padding:6px 10px;gap:6px}
        #filters[aria-expanded=false] {color:#f5c518}
        .shell:has(#filters[aria-expanded=false]) .tools,#hint {display:none}
        #message {padding:4px 10px;font-size:12px}
        .shell {overflow:auto}
        #content {min-height:150px}
      }
      @media(max-height:560px) and (min-width:510px) {
        #viewer {flex-direction:row;align-items:center;min-height:240px;padding:6px 10px}
        #stage {width:55%;height:100%;flex:auto}
        #details {width:45%;max-height:100%;overflow:auto;padding:6px 10px}
        #title {font-size:18px}
        #stage button {min-width:40px;flex-basis:40px;font-size:48px}
        #stage img {max-width:calc(100% - 80px)}
      }
    </style>
    <button id="launch" type="button">Browse posters</button>
    <dialog aria-labelledby="heading">
      <div class="shell">
        <header><h2 id="heading"><span id="actor"></span> · Posters</h2><button id="filters" aria-expanded="false" aria-controls="tools">Filters</button><button id="view" type="button">Poster grid</button><button id="close" type="button" aria-label="Close poster browser"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path d="M4 4L14 14M14 4L4 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></header>
        <div class="tools" id="tools">
          <input id="search" type="search" placeholder="Title or character…" aria-label="Search by title or character">
          <select id="department" aria-label="Filter by role"></select>
          <select id="type" aria-label="Title types"><option value="movie">Movies</option><option value="all">All credits</option></select>
          <select id="sort" aria-label="Sort posters"><option value="rating">IMDb rating ↓</option><option value="rt">Rotten Tomatoes rating ↓</option><option value="new">Newest first</option><option value="old">Oldest first</option><option value="title">Title A–Z</option></select>
          <button type="button" id="scores" aria-label="Rotten Tomatoes scores" aria-pressed="true" title="Toggle Rotten Tomatoes scores and lookups">RT on</button>
        </div>
        <div id="message">
          <span id="summary" role="status"></span><span id="progress"></span>
          <button id="more" hidden>Retry credits</button><button id="retry" hidden>Retry RT</button><button id="reset" hidden>Clear filters</button>
          <span id="hint"></span>
        </div>
        <span class="sr-only" id="announcement" role="status"></span>
        <div id="content">
          <div id="grid" hidden></div>
          <div id="viewer" tabindex="-1">
            <div id="stage">
              <button id="prev" type="button" aria-label="Previous poster"><svg aria-hidden="true" viewBox="0 0 32 48"><path d="M18.5 19.5L14 24L18.5 28.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
              <img id="poster" alt="" draggable="false"><div id="missing" class="placeholder" hidden></div>
              <button id="next" type="button" aria-label="Next poster"><svg aria-hidden="true" viewBox="0 0 32 48"><path d="M13.5 19.5L18 24L13.5 28.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            </div>
            <div id="details">
              <h3 id="title"></h3>
              <div id="viewer-ratings"><p id="meta"></p><a id="rt" class="rt-rating" target="_blank" rel="noopener noreferrer"></a></div>
              <p id="role"></p>
              <div id="actions">
                <a id="open" target="_blank" rel="noopener noreferrer">Open on IMDb ↗</a>
                <a id="trailer" hidden target="_blank" rel="noopener noreferrer" title="Play trailer on IMDb in a new tab"><svg aria-hidden="true" width="12" height="14" viewBox="0 0 12 14"><path fill="currentColor" d="M1 1L11 7L1 13Z"/></svg>Play trailer</a>
                <span id="counter"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </dialog>`;
  document.body.append(host);
  const $ = id => root.getElementById(id);
  const dialog = root.querySelector('dialog');
  let items = [], filtered = [], index = 0, gridMode = true;
  let returnFocus, savedOverflow, loadNotice = '', loading = false, session = 0;
  let gridOffset = null, refreshTimer, rtResortTimer;
  const cards = new Map(), departmentNames = {acting:'Acting',writer:'Writing',producer:'Producing',director:'Directing'};
  const department = key => ['actor','actress'].includes(key) ? 'acting' : key;
  const fold = value => String(value ?? '').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const creditLabels = {actor:'Actor',actress:'Actress',writer:'Writer',producer:'Producer',director:'Director'};
  // IMDb's opaque department identifiers are language-independent. Keep label fallbacks for layout changes.
  const categoryIds = {
    'a9ab2a8b-9153-4edb-a27a-7c2346830d77':'actor',
    '7f6d81aa-23aa-4503-844d-38201eb08761':'actress',
    'c84ecaff-add5-4f2e-81db-102a41881fe3':'writer',
    '0af123ce-1605-4a51-93cf-7ad477b11832':'producer',
    'ace5cb4c-8708-4238-9542-04641e7c8171':'director'
  };
  const labels = {
    actor:'actor|schauspieler|skadespelare|acteur|attore|ator|darsteller',
    actress:'actress|schauspielerin|skadespelerska|actrice|actriz|attrice|atriz|darstellerin',
    writer:'writer|autor|autorin|drehbuch|drehbuchautor|manus|manusforfattare|scenariste|guionista|sceneggiatore|roteirista',
    director:'director|directora|regisseur|regisseurin|regie|regissor|regi|realisateur|realisatrice|regista|diretor',
    producer:'producer|produzent|produzentin|producent|producteur|productrice|productor|productora|produttore|produtor'
  };
  function creditCategory(value) {
    if (!value) return;
    const label=fold(value).replace(/\s*\d+$/,'').trim();
    return categoryIds[String(value).split('.').pop()] || Object.keys(labels).find(key=>labels[key].split('|').includes(label));
  }
  let snapshot, snapshotNode, snapshotText, groups;
  let creditDocument=document, creditFrame;
  const trailerIds=new Map();
  const rowSelector='li[data-testid^="cred_"],li[data-testid^="unrel_cred_"]';
  function creditGroups() {
    const groups = new Map(snapshot.groups);
    for (const button of creditDocument.querySelectorAll('[id^="name-filmography-filter-"]')) {
      const id=button.id.slice('name-filmography-filter-'.length);
      const category=creditCategory(id) || creditCategory(button.textContent);
      if (category) groups.set(id,category);
    }
    return groups;
  }
  function rowCategory(row, groups) {
    const value = (row.getAttribute('data-testid') || '').replace(/^(?:unrel_)?cred_/,'');
    return groups.get(value.slice(0,value.lastIndexOf('_'))) || [...groups].find(([id])=>value.startsWith(id+'_'))?.[1];
  }
  const creditRows = () => [...creditDocument.querySelectorAll(rowSelector)].filter(row=>rowCategory(row,groups));
  const creditText = t => Object.entries(t.credits).map(([category,roles])=>{
    const details=roles.filter(role=>![category,category==='director'?'directed by':category==='producer'?'produced by':''].includes(fold(role)));
    return creditLabels[category]+(details.length?': '+details.join(', '):'');
  }).join(' · ');
  function mergeCredit(found,title,category,roles=[]) {
    const old = found.get(title.id);
    const credits = {...old?.credits};
    credits[category] = [...new Set([...(credits[category] || []),...roles.filter(Boolean)])];
    found.set(title.id,{...old,...title,credits,upcoming:old ? old.upcoming && title.upcoming : title.upcoming});
  }
  const imageUrl = (url, width=700) => {
    if (!url) return '';
    try {
      const u = new URL(url);
      if (u.protocol !== 'https:' || !/(^|\.)media-amazon\.com$/.test(u.hostname)) return '';
      return u.href.replace(/\._V1_[^/]*\.(jpg|jpeg|png)(?:\?.*)?$/i, '._V1_QL85_UX' + width + '_.$1');
    } catch { return ''; }
  };
  function initialCredits() {
    const node=creditDocument.getElementById('__NEXT_DATA__');
    if(snapshot && snapshotNode===node && snapshotText===node?.textContent) return snapshot;
    snapshotNode=node; snapshotText=node?.textContent;
    const found=new Map(), groups=new Map(Object.keys(creditLabels).map(key=>[key,key]));
    for(const [id,key] of Object.entries(categoryIds)) groups.set('amzn1.imdb.concept.name_credit_category.'+id,key);
    let name;
    try {
      const data=JSON.parse(snapshotText||'{}').props?.pageProps;
      name=data?.aboveTheFold?.nameText?.text;
      for (const state of ['released','unreleased']) {
        for (const edge of data?.mainColumnData?.[state]?.edges || []) {
          const group = edge.node;
          const category = creditCategory(group.grouping?.groupingId) || creditCategory(group.grouping?.text);
          if (!category) continue;
          if(group.grouping.groupingId) groups.set(group.grouping.groupingId,category);
          for (const credit of group.credits?.edges || []) {
            const node = credit.node, t = node.title;
            if (!/^tt\d+$/.test(t?.id)) continue;
            // An explicit null means IMDb has no trailer. Expanded rows can omit the field entirely.
            if(t.latestTrailer!==undefined && !trailerIds.get(t.id)) trailerIds.set(t.id,t.latestTrailer?.id || null);
            mergeCredit(found, {
              id:t.id, original:t.originalTitleText?.text, votes:t.ratingsSummary?.voteCount, title:t.titleText?.text || t.originalTitleText?.text || t.id,
              year:t.releaseYear?.year || '', type:t.titleType?.id || 'movie',
              typeText:t.titleType?.text || '', rating:t.ratingsSummary?.aggregateRating || '',
              image:imageUrl(t.primaryImage?.url), upcoming:state==='unreleased'
            },category,(node.creditedRoles?.edges || []).map(r=>r.node.text));
          }
        }
      }
    } catch { /* Remaining rows can still be read from the page. */ }
    return {found,groups,name};
  }
  let rowCache=new WeakMap();
  function readRow(row) {
    if(rowCache.has(row)) return rowCache.get(row);
    const a=row.querySelector('a.ipc-metadata-list-summary-item__t') || row.querySelector('a[href*="/title/tt"]');
    const id=a?.getAttribute('href')?.match(/\/title\/(tt\d+)/)?.[1];
    if(!id) return;
    const badge=a.nextElementSibling?.textContent?.trim() || '';
    const kind=fold(badge);
    const type=/music video|musikvideo|videoclip/.test(kind)?'musicVideo'
      : /video game|videospiel|jeu video|videojuego/.test(kind)?'videoGame'
      : /mini ?serie|tv serie|serie tv|serie de tv|fernsehserie|tv show/.test(kind)?'tvSeries'
      : /tv movie|tv film|fernsehfilm|telefilm/.test(kind)?'tvMovie'
      : /tv special/.test(kind)?'tvSpecial':/short|kurzfilm|kortfilm|cortometraje|court metrage/.test(kind)?'short'
      : /video/.test(kind)?'video':'movie';
    const list=row.querySelector('[data-testid="credit-roles-list"]');
    const roles=list?.children.length ? [...list.children].map(el=>el.textContent.trim()) : [list?.textContent.trim()];
    const count=row.querySelector('.ipc-rating-star--voteCount')?.textContent?.replace(/[\s()]/g,'');
    const value={id,title:a.textContent.trim() || a.getAttribute('aria-label'),type,roles,
      typeText:type==='movie'?'Movie':badge.replace(/[\d.★]/g,'').trim(),
      year:row.querySelector('.ipc-metadata-list-summary-item__li')?.textContent.match(/(?:18|19|20|21)\d{2}/)?.[0],
      rating:row.querySelector('.ipc-rating-star--rating')?.textContent.trim().replace(',','.'),
      votes:/^\d+$/.test(count)?Number(count):undefined,
      image:imageUrl(row.querySelector('img')?.getAttribute('src')),upcoming:row.dataset.testid.startsWith('unrel_')};
    rowCache.set(row,value);
    return value;
  }
  function collect() {
    snapshot=initialCredits(); groups=creditGroups();
    const found=new Map(snapshot.found);
    $('actor').textContent=snapshot.name || creditDocument.querySelector('h1')?.textContent || 'Filmography';
    for(const row of creditRows()) {
      const data=readRow(row);
      if(!data) continue;
      const {id,roles,...fields}=data, old=found.get(id), category=rowCategory(row,groups);
      const title={...fields,id,...old,title:data.title || old?.title || id,upcoming:data.upcoming};
      for(const field of ['year','rating','image','typeText','votes']) title[field]=old?.[field]||fields[field];
      const existing=old?.credits?.[category] || [];
      const split=roles.filter(Boolean);
      mergeCredit(found,title,category,split);
      if(split.length>1 && existing.length===1 && fold(existing[0])===fold(split.join(''))) {
        found.get(id).credits[category]=split;
      }
    }
    items=[...found.values()].map(t=>({...t,description:creditText(t),
      search:fold([t.title,t.original,...Object.values(t.credits).flat()].join(' ')),
      departments:new Set(Object.keys(t.credits).map(department))}));
    for(const id of cards.keys()) if(!found.has(id))cards.delete(id);
    const rated=items.filter(t=>t.rating);
    const votes=rated.length>0 && rated.every(t=>Number.isSafeInteger(t.votes) && t.votes>0);
    if(votes && !$('sort').querySelector('[value="votes"]')) $('sort').add(new Option('Most rated','votes'));
    if(!votes) $('sort').querySelector('[value="votes"]')?.remove();
  }
  const rtResults=new Map(), rtPending=new Set(), rtQueue=new Map();
  let failures=0, scores=true;
  try {
    scores=GM_getValue('ratings-enabled',true)!==false;
    if(typeof GM_listValues==='function') {
      // Incrementally retire stale userscript entries, without scanning every value on startup.
      const keys=GM_listValues().filter(key=>/^rt:tt\d+$/.test(key));
      const start=Number(GM_getValue('cleanup-index',0))||0;
      for(let i=0;i<Math.min(32,keys.length);i++) {
        const key=keys[(i+start)%keys.length];
        if(GM_getValue(key,null)?.expires<=Date.now()) GM_deleteValue(key);
      }
      if(keys.length) GM_setValue('cleanup-index',(start+32)%keys.length);
    }
  } catch { /* Optional userscript storage. */ }
  function applyPreference() {
    $('scores').textContent=scores?'RT on':'RT off';
    $('scores').setAttribute('aria-pressed',String(scores));
    if(!scores && $('sort').value==='rt') $('sort').value='rating';
    $('sort').querySelector('[value="rt"]').disabled=!scores;
  }
  applyPreference();
  if(typeof GM_addValueChangeListener==='function') {
    GM_addValueChangeListener('ratings-enabled',(_key,_old,value,remote)=>{
      if(!remote || scores===(value!==false)) return;
      scores=value!==false;
      applyPreference();
      if(dialog.open) applyFilters(filtered[index]?.id);
    });
  }
  const movieTypes=['movie','short','video','tvMovie'], seriesTypes=['tvSeries','tvMiniSeries'];
  const eligible=t=>!!t.year && t.title!==t.id && (movieTypes.includes(t.type)||seriesTypes.includes(t.type));
  const rtSearch = t => 'https://www.rottentomatoes.com/search?search=' + encodeURIComponent(t.title);
  const normalizeTitle = value => value.normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase().replace(/&/g,'and').replace(/[^\p{L}\p{N}]/gu,'');
  const rtObserver=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      const t=entry.target.ratingTitle;
      if(!t || !dialog.open || $('sort').value==='rt') continue;
      if(entry.isIntersecting && entry.target.isConnected && !ratingResult(t)) rtQueue.set(t.id,t);
      else rtQueue.delete(t.id);
    }
    loadRatings();
  },{root:$('content'),rootMargin:'150px'});
  function ratingResult(t) {
    if(!scores || !eligible(t)) return;
    const current = rtResults.get(t.id);
    if (current && (current.key !== t.title + ':' + t.year + ':' + t.type || current.expires <= Date.now())) rtResults.delete(t.id);
    if (!rtResults.has(t.id)) {
      try {
        const cached = GM_getValue('rt:' + t.id, null);
        if (cached && cached.key === t.title + ':' + t.year + ':' + t.type && cached.expires > Date.now() &&
            (cached.score === null || (Number.isInteger(cached.score) && cached.score >= 0 && cached.score <= 100)) &&
            (cached.url === rtSearch(t) || /^https:\/\/www\.rottentomatoes\.com\/(m|tv)\/[a-z0-9_-]+\/?$/.test(cached.url))) rtResults.set(t.id,cached);
      } catch { /* Storage may be unavailable. Keep browsing without it. */ }
    }
    return rtResults.get(t.id);
  }
  function updateRating(link,t) {
    if(!scores || !eligible(t)) {link.hidden=true;link.dataset.state='disabled';return;}
    const result = ratingResult(t);
    const state=result?.failed?'failed':result?.score!=null?'rated':result?'empty':'loading';
    if(link.dataset.state===state && link.dataset.rtId===t.id && link.rating===result) return;
    link.dataset.rtId=t.id; link.rating=result;
    link.hidden = result?.score == null;
    link.href = result?.url || rtSearch(t);
    link.dataset.state=state;
    const sentiment = result?.score == null ? '' : result.score >= 60 ? 'fresh' : 'rotten';
    link.dataset.sentiment = sentiment;
    link.replaceChildren();
    if (sentiment) {
      const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
      icon.classList.add('rt-icon');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
      icon.innerHTML = sentiment === 'fresh'
        ? '<path fill="#fa3210" d="M12 6C3 2-1 11 3 18c3 6 15 6 18 0 4-7 0-16-9-12Z"/><path fill="#009b36" d="m12 7-8 1 4-4-2-2 5 1 2-3 2 1-1 3 5-1-2 4 4 2-7-1-2 4Z"/>'
        : '<path fill="#0ac855" d="M10 8C5 4 9-1 13 1s-1 7 2 8 4-7 7-4-5 6-4 8 7 1 5 5-7-3-9-1 1 7-3 7-1-7-4-7-5 5-7 1 6-4 6-7-7-2-6-5 7-1 10 2Z"/>';
      const score = document.createElement('span');score.textContent=result.score+'% ↗';
      link.append(icon,score);
    }
    const label = sentiment ? 'Rotten Tomatoes: ' + result.score + '% · ' + (sentiment === 'fresh' ? 'Fresh' : 'Rotten') + ' · Tomatometer critic score for ' + t.title : 'Rotten Tomatoes: ' + (result ? 'score unavailable' : 'loading score') + ' for ' + t.title;
    link.title = label + (sentiment ? (sentiment === 'fresh' ? ' (at least 60% positive reviews)' : ' (less than 60% positive reviews)') : '');
    link.setAttribute('aria-label',label + ' (opens in a new tab)');
  }
  function bindRating(link,t) {
    const target=link.closest('.poster-card')||link.parentElement;
    target.ratingTitle=t;
    updateRating(link,t);
    if(scores && eligible(t) && !ratingResult(t) && $('sort').value!=='rt') rtObserver.observe(target);
  }
  function findRating(html,t) {
    const doc = new DOMParser().parseFromString(html,'text/html');
    const rows=[...doc.querySelectorAll('search-page-media-row')];
    if(!rows.some(row=>row.querySelector('a[slot="title"][href]')) && !doc.querySelector('.js-search-no-results,.search__no-results,search-page-result[no-results], [data-qa="no-results"]')) throw new Error('Unrecognized search response');
    const movie=movieTypes.includes(t.type);
    const series=seriesTypes.includes(t.type);
    const matches = rows.filter(row => {
      const link = row.querySelector('a[slot="title"]');
      const url = link?.getAttribute('href') || '';
      return (movie ? /^https:\/\/www\.rottentomatoes\.com\/m\/[a-z0-9_-]+\/?$/.test(url) : series && /^https:\/\/www\.rottentomatoes\.com\/tv\/[a-z0-9_-]+\/?$/.test(url)) &&
        normalizeTitle(link.textContent.trim()) === normalizeTitle(t.title) && !!t.year &&
        String(t.year) === row.getAttribute(movie ? 'release-year' : 'start-year');
    });
    if (matches.length !== 1) return {score:null,url:rtSearch(t)};
    const row = matches[0], raw = row.getAttribute('tomatometer-score');
    const score = raw !== null && /^\d{1,3}$/.test(raw) && Number(raw) <= 100 ? Number(raw) : null;
    return {score,url:row.querySelector('a[slot="title"]').getAttribute('href')};
  }
  async function fetchScore(t) {
    const key=t.title+':'+t.year+':'+t.type;
    try {
      const html=await new Promise((resolve,reject)=>{
        GM_xmlhttpRequest({method:'GET',url:rtSearch(t),anonymous:true,timeout:15000,
          onload:response=>response.status===200?resolve(response.responseText):reject(new Error('Rating unavailable')),
          onerror:reject,ontimeout:reject,onabort:reject});
      });
      const result={...findRating(html,t),key,expires:Date.now()+86400000};
      try {GM_setValue('rt:'+t.id,result);} catch { /* Memory is sufficient. */ }
      rtResults.set(t.id,result);
      if(failures<3) failures=0;
    } catch {
      failures++;
      rtResults.set(t.id,{score:null,failed:true,url:rtSearch(t),key,expires:Date.now()+60000});
    }
    rtPending.delete(t.id);
    if(dialog.open && scores) {
      const card=cards.get(t.id);
      if(card) updateRating(card.querySelector('.rt-rating'),t);
      if(!gridMode && filtered[index]?.id===t.id) updateRating($('rt'),t);
      loadRatings();
      const done=!rtPending.size && (!rtQueue.size || failures>=3);
      if($('sort').value==='rt') {
        if(done || !rtResortTimer) {
          clearTimeout(rtResortTimer);
          rtResortTimer=setTimeout(()=>{
            rtResortTimer=null;
            if(dialog.open && scores && $('sort').value==='rt') {
              const keep=filtered[index]?.id;
              sortTitles(keep);
              if(gridMode) positionCards();
              else if(filtered.length) renderViewer();
              status();
            }
          },done?0:600);
        }
      } else if(done || failures) status();
    }
  }
  function loadRatings() {
    while(dialog.open && scores && failures<3 && rtPending.size<2 && rtQueue.size) {
      const [id,t]=rtQueue.entries().next().value;
      rtQueue.delete(id);
      if(!eligible(t)||rtPending.has(id)||ratingResult(t)) continue;
      rtPending.add(id);
      fetchScore(t);
    }
  }
  function syncDepartments() {
    const counts=new Map();
    for(const t of items) for(const key of t.departments) counts.set(key,(counts.get(key)||0)+1);
    const select=$('department'), current=select.value;
    const options=[['','All roles'],...Object.entries(departmentNames).filter(([key])=>counts.has(key))
      .map(([key,label])=>[key,label+' ('+counts.get(key)+')'])];
    if(select.dataset.options!==JSON.stringify(options)) {
      select.dataset.options=JSON.stringify(options);
      select.replaceChildren(...options.map(([value,label])=>new Option(label,value)));
      select.value=counts.has(current)?current:'';
    }
    select.hidden=counts.size<2;
  }
  const byYear=(a,b)=>Number(b.year||0)-Number(a.year||0);
  const byTitle=(a,b)=>a.title.localeCompare(b.title);
  const byImdb=(a,b)=>(Number(b.rating)||0)-(Number(a.rating)||0)||byYear(a,b)||byTitle(a,b);
  function sortTitles(keep) {
    const order=$('sort').value;
    const sorts={title:byTitle,new:byYear,rating:byImdb,
      old:(a,b)=>Number(a.year||9999)-Number(b.year||9999),
      votes:(a,b)=>(b.votes||0)-(a.votes||0)||byImdb(a,b),
      rt:(a,b)=>(ratingResult(b)?.score??-1)-(ratingResult(a)?.score??-1)||byImdb(a,b)};
    filtered.sort(sorts[order]);
    index=Math.max(0,filtered.findIndex(t=>t.id===keep));
  }
  function applyFilters(keep) {
    const query=fold($('search').value), role=$('department').value;
    filtered=items.filter(t=>($('type').value==='all'||['movie','tvMovie'].includes(t.type)) &&
      (!role||t.departments.has(role)) && t.search.includes(query));
    sortTitles(keep);
    render();
  }
  function setText(el,text) { if(el.textContent!==text) el.textContent=text; }
  const countText=(n,noun='title')=>n+' '+noun+(n===1?'':'s');
  function status() {
    const n=filtered.length, all=$('type').value==='all';
    let summary=countText(n,all?'title':'movie')+' · '+countText(items.length)+' loaded';
    if(!items.length && !loading) summary=creditDocument.querySelector(rowSelector)?
      'No supported acting, writing, producing or directing credits found.':'Could not read IMDb credits.';
    else if(!n && !loading) summary+=(!all && !$('department').value && !$('search').value)?' · No movies. Try All credits.':' · No matching titles.';
    setText($('summary'),summary+(loading?' · Loading credits…':loadNotice));
    $('more').hidden=loading || (!loadNotice && items.length>0);
    $('reset').hidden=n>0 || !items.length;
    const ordered=scores && $('sort').value==='rt';
    let progress='', failed=failures>=3;
    if(scores) {
      let total=0,checked=0,rated=0;
      for(const t of filtered) if(eligible(t)) {
        total++;
        const result=rtResults.get(t.id);
        if(result) checked++;
        if(result?.failed) failed=true;
        if(result?.score!=null) rated++;
      }
      if(ordered) progress=checked<total && failures<3?'Loading RT ratings '+checked+'/'+total:'RT · '+rated+' of '+n+' scored';
      if(failed) progress+=(progress?' · ':'')+(failures>=3?'RT paused':'Some RT requests failed');
    }
    $('retry').hidden=!scores || !failed;
    $('progress').setAttribute('aria-live',progress.startsWith('Loading')?'off':'polite');
    setText($('progress'),progress);
    const hint=!n?'':gridMode?'↑ ↓ to scroll · Select a poster to open it.':'← → or swipe to browse.';
    setText($('hint'),hint);
    setText($('filters'),$('department').value?departmentNames[$('department').value]:'Filters');
  }
  function fillPlaceholder(element, title) {
    const name = document.createElement('strong'); name.className='placeholder-title'; name.textContent=title.title;
    const year = document.createElement('span'); year.className='placeholder-year'; year.textContent=title.year;
    const note = document.createElement('span'); note.className='placeholder-note'; note.textContent='No poster available';
    element.replaceChildren(name, ...(title.year ? [year] : []), note);
    return element;
  }
  function buildCard(t) {
    const card=document.createElement('div');
    card.className='poster-card'; card.dataset.titleId=t.id;
    const b=document.createElement('button'); b.type='button'; b.className='card';
    b.setAttribute('aria-label','View poster: '+t.title+(t.year?' ('+t.year+')':''));
    function missing() {
      const placeholder=document.createElement('span');placeholder.className='placeholder';
      b.prepend(fillPlaceholder(placeholder,t));
    }
    if(t.image) {
      const img=new Image(); img.alt=''; img.loading='lazy';
      img.addEventListener('error',()=>{img.remove();missing();},{once:true});
      img.src=imageUrl(t.image,300); b.append(img);
    } else missing();
    const title=document.createElement('strong');title.className='caption';title.textContent=t.title;b.append(title);
    const meta=document.createElement('div');meta.className='ratings';
    if(t.year) {const year=document.createElement('span');year.className='year';year.textContent=t.year;meta.append(year);}
    if(t.rating) {
      const imdb=document.createElement('span');imdb.className='imdb-rating';
      imdb.textContent='★ '+t.rating;imdb.title='IMDb rating: '+t.rating+' / 10'+(t.votes?' · '+t.votes.toLocaleString()+' votes':'');meta.append(imdb);
    }
    const rt=document.createElement('a');rt.className='rt-rating';rt.target='_blank';rt.rel='noopener noreferrer';
    const credits=document.createElement('p');credits.className='credits';credits.textContent=t.description;
    meta.append(rt);card.append(b,meta,credits);
    return card;
  }
  function positionCards() {
    const grid=$('grid'), content=$('content'), focused=root.activeElement;
    const focusedId=focused?.closest('.poster-card')?.dataset.titleId;
    const top=content.getBoundingClientRect().top;
    const anchor=cards.get(focusedId) || [...grid.children].find(card=>card.getBoundingClientRect().bottom>top);
    const offset=anchor?.getBoundingClientRect().top;
    const wanted=new Set(filtered.map(t=>t.id));
    for(const card of [...grid.children]) if(!wanted.has(card.dataset.titleId)) card.remove();
    let next=grid.firstElementChild;
    for(const t of filtered) {
      const card=cards.get(t.id);
      if(next!==card) grid.insertBefore(card,next);
      else next=next.nextElementSibling;
    }
    if(anchor?.isConnected && offset!=null) content.scrollTop+=anchor.getBoundingClientRect().top-offset;
    if(focusedId && focused.isConnected && root.activeElement!==focused) focused.focus({preventScroll:true});
  }
  function renderGrid() {
    const focus=root.activeElement, focused=focus?.closest('.poster-card')?.dataset.titleId;
    for(const t of filtered) {
      let card=cards.get(t.id);
      const key=[t.title,t.year,t.image,t.rating,t.description,t.votes].join('\n');
      if(!card || card.key!==key) {
        const updated=buildCard(t);
        updated.key=key;
        if(card?.isConnected) card.replaceWith(updated);
        cards.set(t.id,card=updated);
      }
      bindRating(card.querySelector('.rt-rating'),t);
    }
    positionCards();
    if(focused && !focus.isConnected && cards.get(focused)?.isConnected) {
      const replacement=cards.get(focused);
      const rt=replacement.querySelector('.rt-rating');
      (focus.classList.contains('rt-rating') && !rt.hidden?rt:replacement.querySelector('button')).focus({preventScroll:true});
    }
  }
  let trailerTimer, trailerRequest, trailerTitle;
  function showTrailer(videoId) {
    const link=$('trailer');
    const available=typeof videoId==='string' && /^vi\d+$/.test(videoId);
    if(!available) {
      if(root.activeElement===link) $('open').focus({preventScroll:true});
      link.removeAttribute('href');
    } else link.href='https://www.imdb.com/video/'+videoId+'/';
    link.hidden=!available;
  }
  function updateTrailer(id) {
    if(id===trailerTitle && !trailerIds.has(id)) return;
    trailerTitle=id;
    clearTimeout(trailerTimer);
    trailerRequest?.abort();
    showTrailer(trailerIds.get(id));
    if(!id || trailerIds.has(id)) return;
    // Wait for browsing to pause before looking up a title missing from the initial credits.
    trailerTimer=setTimeout(async()=>{
      const request=trailerRequest=new AbortController();
      const timeout=setTimeout(()=>request.abort(),10000);
      try {
        const response=await fetch('/title/'+id+'/',{mode:'same-origin',referrerPolicy:'no-referrer',signal:request.signal});
        if(!response.ok) return;
        const html=await response.text();
        const json=html.match(/<script\b[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i)?.[1];
        const title=JSON.parse(json || '{}').props?.pageProps?.aboveTheFoldData;
        if(request.signal.aborted || title?.id!==id || !title.primaryVideos) return;
        const trailer=title.primaryVideos.edges.find(({node})=>node.contentType?.id==='amzn1.imdb.video.contenttype.trailer');
        trailerIds.set(id,trailer?.node.id || null);
        showTrailer(trailer?.node.id);
      } catch { /* Leave the title link usable if IMDb is unavailable. */ }
      finally { clearTimeout(timeout); }
    },250);
  }
  function renderViewer() {
    const t=filtered[index], focus=root.activeElement;
    if(!t) return;
    setText($('title'),t.title);
    setText($('meta'),[t.year,t.typeText,t.rating?'★ '+t.rating:'',t.upcoming?'Upcoming':''].filter(Boolean).join(' · '));
    setText($('role'),t.description);
    bindRating($('rt'),t);
    $('open').href='https://www.imdb.com/title/'+t.id+'/';
    setText($('counter'),(index+1)+' / '+filtered.length);
    if($('poster').dataset.key!==t.id+t.image) {
      fillPlaceholder($('missing'),t);
      $('poster').dataset.key=t.id+t.image;
      $('poster').hidden=!t.image; $('missing').hidden=!!t.image;
      if(t.image) {$('poster').src=t.image; $('poster').alt=t.title+' poster';}
      const next=filtered[index+1];if(next?.image){const preload=new Image();preload.src=next.image;}
    }
    $('prev').disabled=index===0; $('next').disabled=index===filtered.length-1;
    if(focus?.disabled) ($('next').disabled?$('prev'):$('next')).focus({preventScroll:true});
    setText($('announcement'),t.title+', '+(index+1)+' of '+filtered.length);
  }
  function render() {
    rtObserver.disconnect();rtQueue.clear();
    $('grid').hidden=!gridMode;
    $('viewer').hidden=gridMode||!filtered.length;
    updateTrailer($('viewer').hidden ? undefined : filtered[index]?.id);
    setText($('view'),gridMode?'Single poster':'Poster grid');
    $('view').disabled=!filtered.length && gridMode;
    if(gridMode) renderGrid();
    else renderViewer();
    if(scores && $('sort').value==='rt') {
      for(const t of filtered) if(eligible(t) && !ratingResult(t)) rtQueue.set(t.id,t);
      loadRatings();
    }
    status();
  }
  function switchView(id) {
    if(gridMode) {
      if(id) index=filtered.findIndex(t=>t.id===id);
      else {
        const area=$('content').getBoundingClientRect();
        const visible=t=>{
          const rect=cards.get(t.id).getBoundingClientRect();
          return rect.bottom>area.top && rect.top<area.bottom;
        };
        if(filtered.length && !visible(filtered[index])) index=Math.max(0,filtered.findIndex(visible));
      }
      if(index<0 || !filtered.length) return;
      gridOffset=cards.get(filtered[index].id)?.getBoundingClientRect().top-$('content').getBoundingClientRect().top;
      gridMode=false;
      $('filters').setAttribute('aria-expanded','false');
      render();
      $('content').scrollTop=0;
      ($('prev').disabled?$('next').disabled?$('viewer'):$('next'):$('prev')).focus({preventScroll:true});
    } else {
      gridMode=true; render();
      const card=cards.get(filtered[index]?.id);
      if(card) {
        const content=$('content');
        const offset=Number.isFinite(gridOffset)?Math.max(0,Math.min(gridOffset,content.clientHeight-card.offsetHeight)):0;
        content.scrollTop+=card.getBoundingClientRect().top-content.getBoundingClientRect().top-offset;
        card.querySelector('button').focus({preventScroll:true});
      }
    }
  }
  function step(delta) {
    if(gridMode||!filtered.length)return;
    index=Math.min(filtered.length-1,Math.max(0,index+delta));render();
  }
  function refresh() {
    clearTimeout(refreshTimer);refreshTimer=null;
    const keep=filtered[index]?.id;
    collect(); syncDepartments(); applyFilters(keep);
  }
  const watched=rowSelector+', [id^="name-filmography-filter-"], [aria-controls^="accordion-item-"], #__NEXT_DATA__';
  const observer=new MutationObserver(records=>{
    let changed=false;
    for(const record of records) {
      const target=record.target.nodeType===1?record.target:record.target.parentElement;
      const row=target?.closest(rowSelector);
      if(row) rowCache.delete(row);
      if(row || target?.closest('.ipc-accordion__item__content_inner') ||
         target?.closest('[id^="name-filmography-filter-"], #__NEXT_DATA__') ||
         [...record.addedNodes,...record.removedNodes].some(el=>el.matches?.(watched)||el.querySelector?.(watched))) changed=true;
    }
    if(!changed || loading || refreshTimer) return;
    refreshTimer=setTimeout(()=>{
      refreshTimer=null;
      if(!dialog.open || loading)return;
      refresh();
      if(!loadNotice && loadTarget()) loadCredits();
    },160);
  });
  const loadLabel=/^(see all|load more|show more|alle anzeigen|mehr laden|visa alla|visa fler|tout voir|voir tout|afficher plus|ver todo[s]?|mostrar m[aá]s|mostra tutt[io]|ver tudo)$/i;
  function loadTarget() {
    for(const button of creditDocument.querySelectorAll('[aria-expanded="false"][aria-controls^="accordion-item-"]')) {
      const id=button.getAttribute('aria-controls').match(/^accordion-item-(.+)-(Previous|Upcoming)$/)?.[1];
      if(groups.has(id)) return button;
    }
    const sections=new Set(creditRows().map(row=>row.closest('.ipc-accordion__item__content_inner')));
    for(const section of sections) {
      if(!section) continue;
      for(const b of section.querySelectorAll('button')) {
        if(!b.closest(rowSelector) && (loadLabel.test(b.textContent.trim()) || b.closest('.ipc-see-more'))) return b;
      }
    }
  }
  function watchCredits() {
    observer.disconnect();
    observer.observe(creditDocument.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['src','data-testid','href']});
  }
  function resetCreditSource() {
    observer.disconnect();
    creditFrame?.remove();
    creditFrame=null;
    creditDocument=document;
    snapshot=snapshotNode=snapshotText=undefined;
    rowCache=new WeakMap();
  }
  // Photo pages have no filmography. Load the person's own page only while the wall is open
  // so IMDb's existing "See all" controls can retrieve credits beyond the first batch.
  async function loadPersonPage(path,current) {
    resetCreditSource();
    const frame=creditFrame=document.createElement('iframe');
    frame.hidden=true;
    frame.title='IMDb filmography';
    frame.src=location.origin+path;
    root.append(frame);
    for(let n=0;n<100;n++) {
      await new Promise(resolve=>setTimeout(resolve,150));
      if(session!==current || !dialog.open) return;
      const doc=frame.contentDocument;
      if(!doc?.body || doc.readyState==='loading' || doc.location.pathname!==path) continue;
      if(!doc.getElementById('__NEXT_DATA__') && !doc.querySelector(rowSelector)) continue;
      creditDocument=doc;
      watchCredits();
      refresh();
      return;
    }
    resetCreditSource();
    throw new Error('Filmography unavailable');
  }
  async function loadCredits() {
    if(loading || !dialog.open) return;
    loadNotice='';
    const current=session;
    const personPath=location.pathname.match(/^(\/name\/nm\d+\/)(?:mediaviewer|mediaindex)(?:\/|$)/)?.[1];
    let button=loadTarget();
    if(!button && (items.length || !personPath)) {status();return;}
    loading=true; status();
    try {
      if(personPath && !items.length) {
        await loadPersonPage(personPath,current);
        if(session!==current || !dialog.open) return;
        button=loadTarget();
      }
      // A disappearing button alone is not proof that the next page has arrived.
      for(let attempts=0;button && attempts<60;attempts++) {
        const accordion=button.hasAttribute('aria-expanded');
        const section=button.closest(accordion?'.ipc-accordion__item':'.ipc-accordion__item__content_inner');
        const size=()=>section?.isConnected ? section.querySelectorAll(rowSelector).length : creditRows().length;
        const before=size();
        const total=creditRows().length;
        button.click();
        let advanced=false;
        for(let n=0;n<45;n++) {
          await new Promise(resolve=>setTimeout(resolve,200));
          if(!dialog.open || session!==current) return;
          const expanded=accordion && button.getAttribute('aria-expanded')==='true';
          const progressed=section?.isConnected ? size()>before : creditRows().length>total;
          if(progressed || (expanded && n>=2 && section?.querySelector(rowSelector))) {
            advanced=true; break;
          }
        }
        if(!advanced) break;
        refresh(); button=loadTarget();
      }
      if(button) loadNotice=' · Credits may be incomplete.';
    } catch {loadNotice=' · Could not load more credits.';}
    finally {
      if(session===current) {loading=false;refresh();}
    }
  }
  function open(id,trigger) {
    if(!id) collect();
    try { scores=GM_getValue('ratings-enabled',scores)!==false; } catch {}
    applyPreference();
    session++; loading=false;loadNotice='';gridOffset=null;gridMode=!id;
    returnFocus=trigger || root.activeElement || document.activeElement;
    $('search').value=''; syncDepartments();
    if(id) {
      const title=items.find(t=>t.id===id);
      if(!title) return;
      if(!title.departments.has($('department').value)) $('department').value='';
      if(!['movie','tvMovie'].includes(title.type)) $('type').value='all';
    }
    savedOverflow=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    dialog.showModal();
    watchCredits();
    applyFilters(id);
    $('content').scrollTop=0; $('close').focus();
    loadCredits();
  }
  $('launch').addEventListener('click',()=>open());
  $('close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{
    updateTrailer();
    session++;loading=false;resetCreditSource();rtObserver.disconnect();rtQueue.clear();
    clearTimeout(rtResortTimer);rtResortTimer=null;clearTimeout(refreshTimer);refreshTimer=null;
    document.documentElement.style.overflow=savedOverflow;
    returnFocus?.focus?.({preventScroll:true});
  });
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
  $('filters').onclick=()=> $('filters').setAttribute('aria-expanded',String($('filters').getAttribute('aria-expanded')!=='true'));
  $('grid').onclick=e=>{
    const button=e.target.closest('.card');
    if(button) switchView(button.parentElement.dataset.titleId);
  };
  $('view').onclick=()=>switchView();
  $('search').oninput=()=>{applyFilters();$('content').scrollTop=0;};
  for(const id of ['type','sort','department']) $(id).onchange=()=>{
    applyFilters(filtered[index]?.id);
    if(gridMode) $('content').scrollTop=0;
  };
  $('reset').onclick=()=>{
    $('search').value='';$('department').value='';$('type').value='all';
    applyFilters(); $('close').focus();
  };
  $('more').onclick=()=>{refresh();loadCredits();$('close').focus();};
  $('scores').onclick=()=>{
    scores=!scores;
    try{GM_setValue('ratings-enabled',scores);}catch{}
    applyPreference();applyFilters(filtered[index]?.id);
  };
  $('retry').onclick=()=>{
    failures=0;
    for(const [id,result] of rtResults) if(result.failed) rtResults.delete(id);
    render(); $('close').focus();
  };
  $('prev').addEventListener('click',()=>step(-1));$('next').addEventListener('click',()=>step(1));
  $('poster').addEventListener('error',()=>{$('poster').hidden=true;$('missing').hidden=false;});
  dialog.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','Escape'].includes(e.key)) e.stopPropagation();
    if(e.target.matches('input,select'))return;
    if(gridMode) {
      if(e.key==='ArrowUp'||e.key==='ArrowDown') {e.preventDefault();$('content').scrollBy({top:e.key==='ArrowUp'?-160:160});}
      return;
    }
    if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}
    if(e.key==='ArrowRight'){e.preventDefault();step(1);}
    if(e.key==='Home'){e.preventDefault();index=0;render();}
    if(e.key==='End'){e.preventDefault();index=Math.max(0,filtered.length-1);render();}
  });
  let start;
  $('stage').addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0)return;start={x:e.clientX,y:e.clientY,id:e.pointerId};$('stage').setPointerCapture(e.pointerId);});
  $('stage').addEventListener('pointerup',e=>{if(!start||e.pointerId!==start.id)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)step(dx<0?1:-1);});
  $('stage').addEventListener('pointercancel',()=>{start=null;});
  document.addEventListener('click',e=>{
    if(dialog.open||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const a=e.target.closest?.('a[href*="/title/tt"]');
    if(!a?.closest('.ipc-poster')||!a.closest(rowSelector))return;
    const id=a.pathname.match(/^\/title\/(tt\d+)\/?$/)?.[1];
    if(!id || a.origin!==location.origin) return;
    collect();
    if(!items.some(t=>t.id===id)) return;
    e.preventDefault();e.stopImmediatePropagation();
    open(id,a);
  },true);
})();
