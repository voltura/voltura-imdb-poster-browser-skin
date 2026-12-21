import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import path from 'node:path';
import {titles,credit,modernFixtureHtml, ratingHtml} from './fixtures.mjs';

const extension=path.resolve('dist/extension');
const context=await chromium.launchPersistentContext('',{
  channel:'chromium',headless:true,viewport:{width:1280,height:800},
  args:['--disable-extensions-except='+extension,'--load-extension='+extension]
});
const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker');
const page=await context.newPage(),host=page.locator('#imdb-poster-browser');
const $=id=>host.locator('#'+id), cards=host.locator('.card');
const message=()=> $('message').textContent();
const errors=[];
page.on('pageerror',err=>errors.push(err.message));
let html;
await page.route('**/*',route=>route.request().isNavigationRequest()?
  route.fulfill({contentType:'text/html',body:html}):
  route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="300" height="450" fill="#215780"/></svg>'}));
const visit=async body=>{
  html=body;
  await page.goto('https://www.imdb.com/name/nm8888888/');
  await $('launch').waitFor();
};
const run=async body=>{await visit(body);await $('launch').click();};
const check=async (label,fn)=>{await fn();console.log('PASS '+label);};
const many=(n,extra='',kind='movie')=>{
  const edges=Array.from({length:n},(_,i)=>{
    const node=credit({...titles[0],id:'tt'+(2000000+i),title:'Title '+(1000+i),type:kind},'Pilot');
    node.node.title.ratingsSummary.voteCount=i+1;
    return node;
  });
  const props={pageProps:{aboveTheFold:{nameText:{text:'Test Filmography'}},mainColumnData:{released:{edges:[{node:{grouping:{groupingId:'actor'},credits:{edges}}}]}}}};
  return '<!doctype html><body><script id="__NEXT_DATA__" type="application/json">'+JSON.stringify({props})+'</script>'+extra+'</body>';
};
try {
  page.setDefaultTimeout(6000);
  await worker.evaluate(async responses=>{
    await chrome.storage.local.clear();
    globalThis.calls=[];
    globalThis.mode='success';
    globalThis.fetch=async url=>{
      const title=new URL(url).searchParams.get('search');
      calls.push(title);
      await new Promise(resolve=>setTimeout(resolve,25));
      if(mode==='blocked')return new Response('Error',{status:503});
      return new Response(mode==='invalid'?'<title>Something went wrong</title>':responses[title]||'<div class="js-search-no-results search__no-results">Sorry, no results found</div>');
    };
  },Object.fromEntries(titles.map(t=>[t.title,ratingHtml(t)])));
  await check('unsupported poster follows IMDb, supported poster opens the exact title',async()=>{
    await visit(modernFixtureHtml().replace('class="ipc-metadata-list-summary-item__t" href="/title/tt9999999/"','class="ipc-poster" href="/title/tt9999999/"'));
    await page.getByText('Excluded soundtrack').click();
    assert.equal(page.url(),'https://www.imdb.com/title/tt9999999/');
    await visit(many(3,'<li data-testid="cred_actor_1"><a class="ipc-poster" href="/title/tt2000002/">Title 1002</a></li>'));
    await page.locator('a.ipc-poster').click();
    assert.equal(await $('title').textContent(),'Title 1002');
    assert.equal(await $('open').getAttribute('href'),'https://www.imdb.com/title/tt2000002/');
  });
  await check('role counts, multi-role filtering, accent, character and original-title aliases',async()=>{
    const fixture=modernFixtureHtml().replaceAll('Alpha','Léon').replaceAll('"titleText":{"text":"Léon"}','"originalTitleText":{"text":"Leonardo"},"titleText":{"text":"Léon"}');
    await run(fixture);
    await $('department').selectOption('writer');
    assert.equal(await cards.count(),1);
    assert.match(await host.locator('.credits').first().textContent(),/Actor: Lead · Writer: Screenplay/);
    for(const word of ['leon','lead','leonardo']){await $('search').fill(word);assert.equal(await cards.count(),1);}
    await $('search').fill('');
    await $('department').selectOption('director');
    await host.getByText('Hotel',{exact:true}).first().waitFor();
    assert.equal(await cards.count(),2);
    assert.equal(await $('sort').locator('[value=votes]').count(),0);
  });
  await check('localized opaque departments, separated roles, no unrelated clicks, delayed second page',async()=>{
    await run(`<button id="outside" aria-expanded="false" onclick="this.textContent='wrong'">Director biography</button>
    <button id="name-filmography-filter-amzn.example.1">Schauspieler 3</button>
    <div class="ipc-accordion__item__content_inner"><ul>
    <li data-testid="cred_amzn.example.1_1"><a href="/title/tt101/">A</a><ul data-testid="credit-roles-list"><li>Nina Sayers</li><li>The Swan Queen</li></ul></li>
    </ul><button id="delayed">Alle anzeigen</button></div>
    <script>document.getElementById('delayed').onclick=function(){
      const section=this.parentElement;this.remove();
      setTimeout(()=>{
        section.insertAdjacentHTML('beforeend','<li data-testid="cred_amzn.example.1_2"><a href="/title/tt102/">B</a></li><button id="last">Load more</button>');
        document.getElementById('last').onclick=function(){
          this.outerHTML='<li data-testid="cred_amzn.example.1_3"><a href="/title/tt103/">C</a></li>';
        }
      },1000)
    }</script>`);
    await cards.nth(2).waitFor();
    assert.equal(await host.locator('.credits').first().textContent(),'Actor: Nina Sayers, The Swan Queen');
    assert.equal(await page.locator('#outside').textContent(),'Director biography');
  });
  await check('resume late pagination, merge repeated roles and invalidate rows across close',async()=>{
    await run('<div class="ipc-accordion__item__content_inner"><li data-testid="cred_actor_1"><a href="/title/tt201/">One</a><span data-testid="credit-roles-list">First</span></li></div>');
    await page.evaluate(()=>{
      const section=document.querySelector('.ipc-accordion__item__content_inner');
      section.insertAdjacentHTML('beforeend','<li data-testid="cred_actor_2"><a href="/title/tt201/">One</a><span data-testid="credit-roles-list">Second</span></li>');
      setTimeout(()=>{
        const button=document.createElement('button');button.textContent='Load more';
        button.onclick=()=>button.outerHTML='<li data-testid="cred_actor_3"><a href="/title/tt202/">Two</a></li>';
        section.append(button);
      },550);
    });
    await cards.nth(1).waitFor();
    assert.equal(await host.locator('.credits').first().textContent(),'Actor: First, Second');
    await $('close').click();
    await page.waitForFunction(()=>document.documentElement.style.overflow==='');
    await page.locator('a[href="/title/tt202/"]').evaluate(el=>el.textContent='Updated');
    await $('launch').click();
    assert.ok(await cards.filter({hasText:'Updated'}).count());
  });
  await check('unchanged cards survive unrelated host updates and filtering on 500 titles',async()=>{
    await run(many(500));
    await cards.first().evaluate(b=>{window.original=b;document.body.appendChild(document.createElement('aside'));});
    await page.waitForTimeout(600);
    assert.equal(await cards.first().evaluate(b=>b===window.original),true);
    await $('search').fill('title');
    assert.equal(await cards.first().evaluate(b=>b===window.original),true);
    await $('sort').selectOption('votes');
    assert.equal(await cards.first().innerText(),'Title 1499');
    await $('sort').selectOption('rating');
  });
  await check('selected row, keyboard focus and arrows survive viewer endpoints',async()=>{
    await cards.nth(480).click();
    await page.keyboard.press('ArrowRight');
    await $('view').click();
    assert.equal(await cards.nth(481).evaluate(b=>b.getRootNode().activeElement===b && b.getBoundingClientRect().top<innerHeight),true);
    await cards.nth(498).click();
    await $('next').click(); await page.keyboard.press('ArrowLeft');
    assert.equal(await $('counter').textContent(),'499 / 500');
    await page.keyboard.press('Home');await $('next').click();await $('prev').click();await page.keyboard.press('ArrowRight');
    assert.equal(await $('counter').textContent(),'2 / 500');
  });
  await check('real image layout at short, narrow and desktop sizes',async()=>{
    for(const [width,height] of [[640,360],[900,500],[320,568],[390,667],[1280,720]]) {
      await page.setViewportSize({width,height});
      const close=await $('close').boundingBox(), icon=await $('close').locator('svg').boundingBox();
      for(const [axis,size] of [['x','width'],['y','height']]) {
        assert.ok(Math.abs((close[axis]+close[size]/2)-(icon[axis]+icon[size]/2))<0.5);
      }
      const box=await $('poster').boundingBox();
      assert.ok(box.height>100 && box.width>60,JSON.stringify(box));
      assert.ok(await $('poster').evaluate(img=>img.naturalWidth>0));
      assert.equal(await $('content').evaluate(el=>el.scrollWidth>el.clientWidth),false);
    }
  });
  await check('no rating requests for unsupported types, rating preference persists',async()=>{
    await page.goto('about:blank');await page.waitForTimeout(200);
    await worker.evaluate(async()=>{calls.length=0;await chrome.storage.local.clear();});
    await run(many(10,'','videoGame'));
    await $('type').selectOption('all');await $('sort').selectOption('rt');
    await page.waitForTimeout(300);
    assert.equal(await worker.evaluate(()=>calls.length),0);
    await $('scores').click();await run(many(10));await page.waitForTimeout(200);
    assert.equal(await $('scores').getAttribute('aria-pressed'),'false');
    assert.equal(await worker.evaluate(()=>calls.length),0);
  });
  await check('cross-tab rating preference hides scores immediately and suppresses future lookups',async()=>{
    await worker.evaluate(()=>chrome.storage.local.set({'ratings-enabled':true}));
    await page.waitForFunction(()=>document.querySelector('#imdb-poster-browser').shadowRoot.querySelector('#scores').getAttribute('aria-pressed')==='true');
    await worker.evaluate(()=>chrome.storage.local.set({'ratings-enabled':false}));
    await page.waitForFunction(()=>document.querySelector('#imdb-poster-browser').shadowRoot.querySelector('#scores').getAttribute('aria-pressed')==='false');
    await page.goto('about:blank');await page.waitForTimeout(150);
    await worker.evaluate(async()=>{calls.length=0;await chrome.storage.local.clear();await chrome.storage.local.set({'ratings-enabled':false});});
    await run(many(10));
    assert.equal(await $('scores').getAttribute('aria-pressed'),'false');
    assert.equal(await worker.evaluate(()=>calls.length),0);
  });
  await check('bad HTML and HTTP failures pause, never cache, and can retry',async()=>{
    await worker.evaluate(()=>{mode='invalid';});
    await $('scores').click(); await $('sort').selectOption('rt');
    await $('retry').waitFor();await page.waitForTimeout(350);
    assert.match(await message(),/paused/);
    assert.ok(await worker.evaluate(()=>calls.length<=4));
    assert.deepEqual(await worker.evaluate(async()=>Object.keys(await chrome.storage.local.get(null)).filter(k=>k.startsWith('rt:'))),[]);
    await worker.evaluate(()=>{mode='blocked';});
    await $('retry').click();await $('retry').waitFor();await page.waitForTimeout(250);
    assert.match(await message(),/paused/);
    await worker.evaluate(()=>{mode='success';});
    await $('retry').click();
    await page.waitForTimeout(650);
    assert.match(await message(),/0 of 10 scored/);
    assert.equal(await $('retry').isVisible(),false);
  });
  await check('compact hover artwork preserves both full-height side targets',async()=>{
    await $('view').click();
    const next=$('next');
    await next.hover({position:{x:12,y:12}});
    await page.waitForTimeout(200);
    assert.equal(await next.evaluate(button=>getComputedStyle(button).backgroundColor),'rgba(0, 0, 0, 0)');
    const icon=await next.locator('svg').boundingBox();
    assert.ok(icon.width<=64 && icon.height<=64);
    assert.notEqual(await next.locator('svg').evaluate(svg=>getComputedStyle(svg).backgroundColor),'rgba(0, 0, 0, 0)');
    await next.click({position:{x:12,y:12}});
    assert.equal(await $('counter').textContent(),'2 / 10');
    await $('prev').click({position:{x:12,y:12}});
    assert.equal(await $('counter').textContent(),'1 / 10');
  });
  assert.deepEqual(errors,[]);
} finally {await context.close();}
