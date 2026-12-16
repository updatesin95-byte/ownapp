import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import assert from 'node:assert/strict';
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path.includes('..'))return res.end();
 const file=path==='/mobile.gguf'?'models/mobile.gguf':'android/build/web'+(path==='/'?'/index.html':path);
 const types={js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',css:'text/css',html:'text/html'};
 res.setHeader('Content-Type',types[file.split('.').pop()]||'application/octet-stream');
 createReadStream(file).on('error',()=>{res.statusCode=404;res.end()}).pipe(res);
});
server.listen(0,'127.0.0.1');
const b=await chromium.launch({channel:'msedge'});
try{
 const p=await b.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 p.setDefaultTimeout(180000);
 p.on('pageerror',e=>console.log('error',e.message));
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,200))});
 await p.goto('http://127.0.0.1:'+server.address().port);
 await p.locator('.bottomNav [aria-label=Progress]').click();
 await p.getByText('Live chat',{exact:true}).waitFor();
 await p.getByLabel('Ask Progress AI').fill('What is 2 + 2? Answer in one digit.');
 await p.getByLabel('Send question').click();
 await p.getByLabel('Send question').waitFor();
 const answer=await p.locator('.reply').last().innerText();
 console.log('Mobile AI:',answer.slice(0,150));
 assert.match(answer,/4/);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}finally{await b.close();server.close()}

