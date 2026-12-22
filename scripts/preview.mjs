import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.zip':'application/zip','.mp4':'video/mp4','.vtt':'text/vtt'};
const preview=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Luc Besson · Poster Browser preview</title>
<style>body{background:#121215;color:#fff;font:18px/1.6 system-ui;margin:0}main{max-width:740px;margin:12vh auto;padding:32px}h1{font-size:clamp(36px,6vw,78px);line-height:1;margin:24px 0}strong,a{color:#f5c518}p{color:#bebec6;max-width:52ch}a{margin-right:22px}</style>
<main><strong>VOLTURA &nbsp; / &nbsp; IMDb Poster Browser</strong><h1>Luc Besson</h1><p>Explore a sample of 18 credits with the new poster browser. Select <b>Browse posters</b> at the bottom right and try the Directing filter.</p><p>Local preview with sample scores and live poster images. External links open IMDb and Rotten Tomatoes.</p><a href="/">Product page</a><a href="/assets/social-card.jpg">Social preview</a></main>
<script type="application/json" id="__NEXT_DATA__"></script><script src="/sample.js"></script><script src="/imdb-poster-browser.user.js"></script>
<script>if(location.hash==='#grid')document.getElementById('imdb-poster-browser').shadowRoot.getElementById('launch').click()</script></html>`;
export function serve(port=0) {
  const server=createServer(async(req,res)=>{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/name/nm0000108/')return res.writeHead(200,{'content-type':mime['.html']}).end(preview);
    const file=url.pathname==='/'?'index.html':url.pathname==='/sample.js'?'tests/sample.js':url.pathname.slice(1);
    if(!/^(?:index.html|privacy.html|imdb-poster-browser\.user\.js|tests\/sample.js|(?:assets|downloads|store\/promo|store\/screenshots)\/[\w.-]+)$/.test(file))return res.writeHead(404).end();
    try {
      const body=await readFile(new URL('../'+file,import.meta.url));
      res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(body);
    } catch {res.writeHead(404).end();}
  });
  return new Promise(resolve=>server.listen(port,'127.0.0.1',()=>resolve({server,base:'http://127.0.0.1:'+server.address().port})));
}
if(process.argv[1]?.endsWith('preview.mjs')) console.log((await serve(4176)).base);
