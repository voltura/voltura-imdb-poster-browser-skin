import sharp from 'sharp';
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// Original vector promotional artwork. Actual product captures stay unmodified.
const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'store/promo');
await mkdir(out, {recursive:true});
const icon = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s/64})"><rect width="64" height="64" rx="14" fill="#111113"/><g fill="#f5c518"><rect x="14" y="14" width="16" height="25" rx="3"/><rect x="34" y="14" width="16" height="25" rx="3"/><rect x="14" y="43" width="16" height="7" rx="2"/><rect x="34" y="43" width="16" height="7" rx="2"/></g></g>`;
function posters(x,y,scale=1) {
  const colors = [['#ed9449','#482667'],['#35c4c2','#142b67'],['#f5c518','#af412a'],['#7490f2','#382650'],['#e47c9f','#603754'],['#70b69d','#153d55']];
  return `<g transform="translate(${x} ${y}) scale(${scale})">` + colors.map(([a,b],i)=>{
    const px=(i%3)*130, py=Math.floor(i/3)*184;
    return `<g transform="translate(${px} ${py})"><rect width="112" height="165" rx="9" fill="${b}"/><path d="M0 130 L112 30 V165 H0Z" fill="${a}" opacity=".75"/><circle cx="${i%2 ? 70:38}" cy="52" r="24" fill="${a}"/><path d="M20 129Q56 58 92 129Z" fill="#111824" opacity=".8"/><rect x="13" y="140" width="67" height="4" rx="2" fill="#fff" opacity=".8"/><rect x="13" y="150" width="42" height="3" rx="1" fill="#fff" opacity=".45"/></g>`;
  }).join('') + '</g>';
}
const defs = `<defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#161b2a"/><stop offset="1" stop-color="#090b11"/></linearGradient><radialGradient id="glow"><stop stop-color="#f5c518" stop-opacity=".25"/><stop offset="1" stop-color="#f5c518" stop-opacity="0"/></radialGradient></defs>`;
const svg = (w,h,body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}<rect width="${w}" height="${h}" fill="url(#bg)"/>${body}</svg>`;
const text = (x,y,size,content,color='#fff',weight=600) => `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}">${content}</text>`;
const small = svg(440,280,`<ellipse cx="100" cy="120" rx="180" ry="170" fill="url(#glow)"/>${posters(238,-30,.81)}<rect x="0" width="213" height="280" fill="#111622"/>${icon(29,27,76)}${text(29,137,26,'Voltura')}${text(29,171,19,'IMDb Poster')}${text(29,198,19,'Browser')}${text(29,248,12,'Browse films by role.', '#f5c518')}`);
const marquee = svg(1400,560,`<ellipse cx="390" cy="280" rx="600" ry="500" fill="url(#glow)"/>${posters(840,-64,1.5)}${icon(76,66,100)}${text(201,128,26,'VOLTURA', '#f5c518')}${text(76,261,62,'IMDb Poster Browser')}${text(78,327,29,'Find your next film by role.', '#d5dbea',400)}<rect x="78" y="382" width="61" height="4" rx="2" fill="#f5c518"/>${text(78,448,20,'Acting · Writing · Producing · Directing', '#e6e8ee',400)}`);
for (const [name,source] of [['small-promo',small],['marquee-promo',marquee]]) {
  await writeFile(path.join(out,`${name}.svg`),source);
  await sharp(Buffer.from(source)).flatten({background:'#111622'}).removeAlpha().png().toFile(path.join(out,`${name}.png`));
}
console.log('Generated store promo tiles.');
