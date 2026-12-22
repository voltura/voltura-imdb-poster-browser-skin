import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {unzipSync} from 'fflate';

const root = fileURLToPath(new URL('../',import.meta.url));
const mime = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.zip':'application/zip','.mp4':'video/mp4','.vtt':'text/vtt'};
const server = createServer(async (request,response) => {
  const name = new URL(request.url,'http://localhost').pathname;
  const file = path.resolve(root,'.' + (name === '/' ? '/index.html' : name));
  if (!file.startsWith(root)) {response.writeHead(403).end(); return;}
  try {const body = await readFile(file); response.writeHead(200,{'Content-Type':mime[path.extname(file)] || 'application/octet-stream'}).end(body);}
  catch {response.writeHead(404).end();}
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({headless:true});
await mkdir(path.join(root,'output/playwright'),{recursive:true});
try {
  const context = await browser.newContext({permissions:['clipboard-read','clipboard-write'], reducedMotion:'reduce'});
  const page = await context.newPage();
  for (const viewport of [{width:1280,height:720},{width:720,height:800},{width:390,height:667},{width:320,height:568}]) {
    const {width,height} = viewport;
    await page.setViewportSize(viewport); await page.goto(base);
    assert.equal(await page.getByRole('heading',{name:'Install on Chrome'}).isVisible(),true);
    assert.equal(await page.getByRole('heading',{name:'Install the userscript'}).isVisible(),true);
    const layout = await page.evaluate(() => {
      const {scrollWidth} = document.documentElement;
      const overflowingElements = scrollWidth > innerWidth
        ? Array.from(document.querySelectorAll('body *')).filter(element => element.getBoundingClientRect().right > innerWidth)
          .slice(0, 5).map(element => element.className || element.tagName)
        : [];
      return {scrollWidth, overflowingElements};
    });
    assert.ok(layout.scrollWidth <= width,`Horizontal overflow at ${width}px: ${JSON.stringify(layout)}`);
    const waves = await page.locator('.hero .waves').evaluate(el => el.getAnimations({subtree:true}).map(a => a.playState));
    assert.deepEqual(waves, ['running','running']);
    const preview = page.getByRole('region',{name:'Find your next film.'}).getByRole('img');
    assert.ok(await preview.evaluate(img => img.complete && img.naturalWidth > 0),'The real product image loads');
    const previewBounds = await preview.boundingBox();
    assert.ok(previewBounds && previewBounds.y >= 0 && previewBounds.y + previewBounds.height <= height,
      `The full product preview fits at ${width} × ${height}: ${JSON.stringify(previewBounds)}`);
    const installLink = await page.getByRole('region',{name:'Find your next film.'}).getByRole('link',{name:'Add to Chrome'}).boundingBox();
    assert.ok(installLink.y >= 0 && installLink.y + installLink.height <= height,`The install action fits at ${width} × ${height}`);
    const anchors = await page.locator('a[href^="#"]').evaluateAll(links => links.map(link => link.hash.slice(1)));
    for (const id of anchors) assert.equal(await page.locator('[id="'+id+'"]').count(),1);
    await page.screenshot({path:path.join(root,`output/playwright/website-${width}.png`),fullPage:true});
  }
  await page.getByText('Install or update the manual ZIP',{exact:true}).click();
  assert.ok(await page.getByRole('link',{name:'Download the extension ZIP'}).isVisible());
  const video = page.locator('#demo video');
  assert.ok(await video.evaluate(v => v.paused && v.currentTime === 0));
  await video.evaluate(v => { v.textTracks[0].mode = 'showing'; });
  const watch = page.getByRole('link',{name:'Watch demo'});
  assert.equal(await watch.evaluate(el => getComputedStyle(el).textDecorationLine),'none');
  await watch.click();
  assert.equal(new URL(page.url()).hash,'#demo');
  await page.waitForFunction(() => document.querySelector('#demo video').currentTime > .1, null, {timeout:5000});
  assert.ok(await video.evaluate(v => !v.paused && !v.muted && v.videoWidth > 0));
  await page.waitForFunction(() => document.querySelector('#demo video').textTracks[0].cues?.length > 0, null, {timeout:5000});
  await video.evaluate(v => v.pause());
  await page.getByRole('link',{name:'Demo',exact:true}).press('Enter');
  assert.ok(await video.evaluate(v => !v.paused));
  await video.evaluate(v => v.pause());
  await page.getByRole('button',{name:'Copy userscript'}).click();
  await page.waitForFunction(() => document.getElementById('copy-status').textContent.length > 0);
  assert.match(await page.locator('#copy-status').textContent(),/Copied!/);
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(clipboard.replace(/\r\n/g,'\n'),(await readFile(path.join(root,'imdb-poster-browser.user.js'),'utf8')).replace(/\r\n/g,'\n'));
  const {version}=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
  const zipPath=await page.getByRole('link',{name:'Download the extension ZIP'}).getAttribute('href');
  assert.equal(zipPath,'downloads/voltura-imdb-poster-browser-'+version+'.zip');
  const social=page.locator('meta[property="og:image"]');
  assert.equal(await social.getAttribute('content'),'https://imdb.voltura.se/assets/social-card.jpg?v='+version);
  assert.equal(await page.locator('meta[name="twitter:image"]').getAttribute('content'),await social.getAttribute('content'));
  const card=sharp(path.join(root,'assets/social-card.jpg'));
  const info=await card.metadata();
  assert.equal(info.width,1200);assert.equal(info.height,630);
  const bg=await card.extract({left:0,top:0,width:40,height:630}).resize(1,1,{fit:'fill'}).raw().toBuffer();
  assert.ok(Math.max(...bg)<70,'Social card text has a dark background');
  const archive = await fetch(base+'/'+zipPath);
  assert.equal(archive.status,200);
  assert.ok(unzipSync(new Uint8Array(await archive.arrayBuffer()))['manifest.json']);
  await page.getByRole('link',{name:'Privacy',exact:true}).click();
  assert.match(await page.title(),/Privacy/);
  assert.equal(await page.getByRole('heading',{name:'Local cache and retention'}).isVisible(),true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
  console.log('PASS responsive preview, waves, demo playback and captions, both installation paths, clipboard copy, ZIP download and privacy navigation.');
} finally {await browser.close(); await new Promise(resolve => server.close(resolve));}
