// بيعمل صفحة ومعاينة واتساب باسم كل داعم، من بيانات المنظومة. بيشتغل لوحده من .github/workflows/pages.yml
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const API=process.env.API||fs.readFileSync('index.html','utf8').match(/API='([^']+)'/)[1];
const ROOT=process.env.ROOT||'https://mersal-elkheir.github.io/sekka/',MODE=process.argv[2]||'check',V='1';
const esc=s=>String(s||'').replace(/[&<>"'`]/g,c=>'&#'+c.charCodeAt(0)+';');
const r=await fetch(API,{method:'POST',body:JSON.stringify({a:'pPages',p:{}})}).then(x=>x.json());
if(!r.ok||!Array.isArray(r.d))throw Error('المنظومة ما ردّتش: '+JSON.stringify(r).slice(0,120));
const todo=r.d.filter(x=>/^[a-z0-9][a-z0-9-]{1,29}$/.test(x.slug)&&!['img','vid'].includes(x.slug)&&x.name).map(x=>{
  const h=createHash('sha256').update(V+JSON.stringify([x.slug,x.name,x.pre,x.logo,x.pic])).digest('hex').slice(0,16),d='partners/'+x.slug;
  return{...x,d,h,old:fs.existsSync(d+'/v.txt')?fs.readFileSync(d+'/v.txt','utf8').trim():''}}).filter(x=>x.h!==x.old);
const beat='tools/beat.txt',age=fs.existsSync(beat)?Date.now()-Date.parse(fs.readFileSync(beat,'utf8')):1e12,late=age>30*864e5;
if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,`todo=${todo.length}\nany=${todo.length||late?1:0}\n`);
console.log('محتاج تجهيز:',todo.length);
if(MODE!=='make')process.exit(0);
if(late)fs.writeFileSync(beat,new Date().toISOString()+'\n');
if(todo.length){
  const {chromium}=await import(process.env.PW||'playwright-core');
  const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{channel:'chrome'}),p=await b.newPage({viewport:{width:1200,height:630}});
  const uri=(f,t)=>`data:image/${t};base64,`+fs.readFileSync(f).toString('base64'),own=uri('partners/img/logo.png','png');
  const FONT=process.env.FONTCSS?`<style>${fs.readFileSync(process.env.FONTCSS,'utf8')}</style>`:'<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@700&family=Changa:wght@800&display=block" rel="stylesheet">';
  for(const x of todo){
    const pic=/^[a-z0-9.-]+$/.test(x.pic||'')&&fs.existsSync('partners/img/'+x.pic)?uri('partners/img/'+x.pic,x.pic.split('.').pop()):'',logo=/^[A-Za-z0-9+/=]+$/.test(x.logo||'')?`data:image/${x.logo[0]==='i'?'png':'jpeg'};base64,${x.logo}`:pic;
    await p.setContent(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">${FONT}<style>*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;color:#fff;text-align:center;background:linear-gradient(#052a1a,#0d5a38 55%,#083d26);font-family:Cairo}.l{display:flex;justify-content:center;gap:40px;padding-top:34px}.l span{width:250px;height:212px;border-radius:28px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden}.l img{max-width:216px;max-height:180px;width:100%;height:100%;object-fit:contain}.p{font:800 40px/64px Changa;color:#ffc629;margin-top:14px}.n{height:150px;display:flex;align-items:center;justify-content:center;font:800 92px/1.15 Changa;padding:0 50px}.f{position:absolute;left:0;right:0;bottom:0;height:146px;background:#1c1f22;border-top:8px solid #ffc629;padding-top:12px}.f b{display:block;font:800 38px/64px Changa}.f i{font:700 25px/38px Cairo;color:#cfe3d7}</style></head><body><div class="l"><span><img src="${own}"></span>${logo?`<span id="lg"><img src="${logo}"></span>`:''}</div><div class="p">${esc(x.pre)}</div><div class="n"><u style="text-decoration:none">${esc(x.name)}</u></div><div class="f"><b>مؤسسة مرسال الخير | حملة سكة سلامة</b><i>تحت إشراف مديرية التضامن الاجتماعي ببني سويف</i></div></body></html>`,{waitUntil:'load'});
    await p.evaluate(async()=>{await Promise.all(['800 90px Changa','700 25px Cairo'].map(f=>document.fonts.load(f,'مؤسسة')));await document.fonts.ready;
      const u=document.querySelector('.n u'),n=u.parentNode;let s=92;while(s>34&&(u.offsetWidth>1100||u.offsetHeight>150)){s-=2;n.style.fontSize=s+'px'}
      const L=document.querySelector('#lg img');if(L){await L.decode().catch(()=>{});const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');g.drawImage(L,0,0,8,8);const q=g.getImageData(0,0,1,1).data;if(q[3]>250){L.parentNode.style.background=`rgb(${q[0]},${q[1]},${q[2]})`}}});
    const okf=await p.evaluate(()=>document.fonts.check('800 90px Changa','مؤسسة'));if(!okf)throw Error('الخط ما اتحملش');
    fs.mkdirSync(x.d,{recursive:true});await p.screenshot({path:x.d+'/share.jpg',type:'jpeg',quality:86});
    const T=esc(x.pre+' '+x.name),D='الأماكن بالصور، من مؤسسة مرسال الخير. تحت إشراف مديرية التضامن الاجتماعي وبالتنسيق مع مديرية الطرق والنقل ببني سويف.',U=ROOT+x.d+'/';
    fs.writeFileSync(x.d+'/index.html',`<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${T}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#083d26"><meta name="description" content="${D}">
<meta property="og:type" content="website"><meta property="og:locale" content="ar_EG"><meta property="og:site_name" content="مؤسسة مرسال الخير"><meta property="og:title" content="${T}"><meta property="og:description" content="${D}"><meta property="og:url" content="${U}"><meta property="og:image" content="${U}share.jpg?v=${x.h}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../icon.webp"><style>body{margin:0;background:#0a4a2e}</style></head><body><script>
(function(){var T=document.title;fetch('../index.html').then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(h){h=h.replace('<head>','<head><base href="../">').replace(/<title>[^<]*<\\/title>/,'<title></title>');document.open();document.write(h);document.close();document.title=T}).catch(function(){location.replace('../'+location.search)})})();
</script></body></html>
`);
    fs.writeFileSync(x.d+'/v.txt',x.h+'\n');console.log('اتجهّزت:',x.slug);
  }
  await b.close();
}
