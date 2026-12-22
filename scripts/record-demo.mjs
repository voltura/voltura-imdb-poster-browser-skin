import {chromium} from 'playwright';
import {spawnSync} from 'node:child_process';
import {serve} from './preview.mjs';

const {base,server}=await serve();
const browser=await chromium.launch();
const url=base+'/name/nm0000108/';
try {
  const shot=await browser.newPage({viewport:{width:1152,height:672},deviceScaleFactor:5/3});
  await shot.goto(url);
  const host=shot.locator('#imdb-poster-browser');
  await host.locator('#launch').click();
  await shot.mouse.move(0,0);
  const images=await host.locator('.card img').evaluateAll(async imgs=>{
    await Promise.all(imgs.map(img=>img.decode()));
    return imgs.map(img=>img.src);
  });
  if(images.length!==17) throw Error('Poster images missing');
  await shot.screenshot({path:'assets/poster-browser.png'});
  const social=await browser.newPage({viewport:{width:1200,height:630}});
  await social.setContent(`<!doctype html><style>
    body{margin:0;height:100vh;overflow:hidden;background:radial-gradient(circle at 54% 40%,#272732,#101013 60%);color:white;font-family:Arial,sans-serif}
    main{position:absolute;left:62px;top:66px}
    header{display:flex;align-items:center;gap:12px;color:#f5c518;font-size:23px;font-weight:bold;letter-spacing:3px}
    h1{font-size:76px;letter-spacing:-4px;line-height:1.04;margin:55px 0 23px}
    p{font-size:29px;color:#d4d4da;line-height:1.35;margin:0}
    footer{margin-top:57px;font-size:23px;color:#f5c518;font-weight:bold}
    section{position:absolute;left:625px;top:-85px;transform:rotate(-8deg);display:grid;grid-template-columns:repeat(3,205px);gap:17px}
    section img{width:205px;height:304px;object-fit:cover;border-radius:10px;box-shadow:0 10px 24px #0008}
    section img:nth-child(3n+2){transform:translateY(-95px)}
  </style><main><header><img src="${base}/assets/favicon.svg" width="56">VOLTURA</header>
  <h1>IMDb Poster<br>Browser</h1><p>Browse films by role.<br>Compare ratings. Play trailers.</p><footer>Free for Chrome &nbsp; · &nbsp; imdb.voltura.se</footer></main>
  <section>${[0,5,8,2,4,3,14,1,6].map(i=>'<img src="'+images[i]+'">').join('')}</section>`);
  await social.locator('section img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
  await social.screenshot({path:'assets/social-card.jpg',quality:92});
  if(!process.env.FFMPEG_PATH) {console.log('Set FFMPEG_PATH to record the demo.');}
  else {
    const size={width:1280,height:720};
    const context=await browser.newContext({viewport:size,recordVideo:{dir:'output/promo',size}});
    const page=await context.newPage(),video=page.video();
    const ui=page.locator('#imdb-poster-browser'),get=id=>ui.locator('#'+id);
    await page.goto(url);
    await page.evaluate(()=>{
      document.querySelector('main').innerHTML='<strong>VOLTURA &nbsp; / &nbsp; IMDb Poster Browser</strong><h1>Luc Besson</h1><p>Sample filmography &nbsp; · &nbsp; 18 titles</p>';
      document.querySelector('main').style.marginTop='30vh';
      const root=document.querySelector('#imdb-poster-browser').shadowRoot;
      const style=document.createElement('style');
      style.textContent='dialog{height:calc(100dvh - 110px);margin:94px auto 16px}';
      root.append(style);
      const caption=document.createElement('div');
      caption.id='caption';
      caption.style.cssText='position:fixed;inset:0 0 auto;height:78px;background:#1f1f24;display:flex;align-items:center;gap:35px;font:600 25px system-ui;color:white;padding:0 34px;pointer-events:none';
      root.append(caption);
      const pointer=document.createElement('div');
      pointer.id='pointer';
      pointer.style.cssText='position:fixed;left:640px;top:400px;border:3px solid #f5c518;background:#f5c51844;width:30px;height:30px;border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);box-shadow:0 0 0 2px #1119;z-index:2147483647;transition:left .7s ease,top .7s ease';
      root.append(pointer);
    });
    const pause=ms=>page.waitForTimeout(ms);
    const caption=text=>ui.evaluate((host,text)=>{
      const r=host.shadowRoot, container=r.querySelector('dialog').open?r.querySelector('dialog'):r;
      container.append(r.getElementById('caption'),r.getElementById('pointer'));
      r.getElementById('caption').innerHTML='<b style="color:#f5c518;font-size:19px;letter-spacing:2px">VOLTURA</b>'+text;
    },text);
    const point=async element=>{
      const box=await element.boundingBox();
      await get('pointer').evaluate((el,b)=>{el.style.left=b.x+b.width*.5+'px';el.style.top=b.y+b.height*.48+'px';},box);
      await pause(960);
    };
    await caption('On an IMDb person page, choose Browse posters.');
    await page.evaluate(async urls=>Promise.all(urls.map(url=>{let i=new Image();i.src=url;return i.decode();})),images);
    await pause(2850);await point(get('launch'));await get('launch').click();
    await caption('Browse the films and compare IMDb and critic scores.');
    await pause(3500);await get('pointer').evaluate(el=>el.hidden=true);await page.screenshot({path:'store/promo/video-thumbnail.jpg',quality:90});
    await get('pointer').evaluate(el=>el.hidden=false);
    await caption('Choose Directing to see the films Luc Besson directed.');
    await point(get('department'));await get('department').selectOption('director');await pause(2900);
    await caption('Select a poster to take a closer look.');
    const film=ui.getByRole('button',{name:/View poster: Léon: The Professional/});
    await point(film);await pause(1000);await film.click();await page.mouse.move(640,350);await get('poster').evaluate(i=>i.decode());
    await caption('Choose Play trailer to watch on IMDb in a new tab.');
    await point(get('trailer'));await pause(2900);
    await caption('Use the arrows or swipe to browse.');
    await point(get('next'));await get('next').click();await pause(3200);
    await caption('Return to the grid without losing your place.');
    await point(get('view'));await get('view').click();await pause(2900);
    await caption('Find your next film. Free for Chrome at imdb.voltura.se');
    await get('pointer').evaluate(el=>el.hidden=true);
    await page.mouse.move(0,0);await pause(3200);
    await context.close();
    const run=spawnSync(process.env.FFMPEG_PATH,[
      '-loglevel','error','-y','-ss','0.5','-i',await video.path(),'-i','store/promo/demo-narration.m4a',
      '-map','0:v:0','-map','1:a:0','-c:a','copy','-metadata:s:a:0','language=eng',
      '-vf','tpad=stop_mode=clone:stop_duration=4','-shortest',
      '-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart','store/promo/voltura-imdb-poster-browser-promo.mp4'
    ],{stdio:'inherit'});
    if(run.status!==0) throw Error('Could not encode demo');
  }
} finally {await browser.close();server.close();}
