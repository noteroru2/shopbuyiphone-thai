import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as pause} from 'node:timers/promises';
const origin='http://127.0.0.1:4322';
const server=spawn(process.execPath,['node_modules/astro/bin/astro.mjs','preview','--host','127.0.0.1','--port','4322'],{stdio:'inherit'});
const source="/ตีราคาไอโฟน/",target="/รับซื้อไอโฟน/จอเป็นเส้น/";
try{
 for(let i=0;i<40;i++){
  if(server.exitCode!==null)throw Error('Preview failed');
  if(await fetch(origin).then(r=>r.ok).catch(()=>false))break;
  await pause(500);
 }
 for(const path of [source,target,'/']){
  const r=await fetch(origin+path,{redirect:'manual'});assert.equal(r.status,200);
  const html=await r.text();
  assert.equal((html.match(/<h1\b/gi)||[]).length,1);
  assert.match(html,/<title[^>]*>[^<]+<\/title>/i);
  const canonical=html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i)?.[0].match(/href=["']([^"']+)["']/i)?.[1];
  assert.equal(new URL(canonical).href,new URL('https://xn--c3c1abc0aub6fa0bi9d0h0a0eh.com'+path).href);
  assert.doesNotMatch(html,/<meta\b[^>]*name=["'](?:robots|googlebot)["'][^>]*noindex/i);
  const matches=[...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([^<]+)<\/a>/gi)].filter(a=>decodeURI(a[1])===target&&a[2].trim()==="การประเมินไอโฟนจอเป็นเส้น");
  assert.equal(matches.length,Number(path===source));
  assert.equal(html.includes("ถ้าจอมีเส้นสี ให้ใช้มือถืออีกเครื่องถ่ายภาพหน้าจอจริง เพราะภาพแคปหน้าจออาจไม่เห็นเส้นที่เกิดจากแผงจอ ระบุด้วยว่าเส้นขึ้นตลอดเวลาหรือเป็นบางครั้ง ดูรายละเอียด"),path===source);
  console.log('Verified isolated preview',path);
 }
}finally{server.kill('SIGTERM')}
