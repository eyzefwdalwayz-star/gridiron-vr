// opens the game page with three.js served from node_modules, collects errors
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const NM=__dirname+'/node_modules/three';
module.exports=async function boot(opts={}){const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const ctx=await b.newContext({viewport:{width:1280,height:800},...(opts.ua?{userAgent:opts.ua}:{})});const p=await ctx.newPage();const errs=[];
 await ctx.route('**/*',r=>{const u=r.request().url();
  if(u.startsWith('file:')||u.startsWith('http://127.0.0.1:'))return r.continue();
  let m=u.match(/three@0\.160\.0\/(build|examples\/jsm)\/(.*)$/);if(m){const f=m[1]==='build'?NM+'/build/'+m[2]:NM+'/examples/jsm/'+m[2];if(fs.existsSync(f))return r.fulfill({body:fs.readFileSync(f),contentType:'application/javascript'})}
  if(/\.css/.test(u))return r.fulfill({body:'',contentType:'text/css'});
  return r.abort()});
 p.on('pageerror',e=>errs.push('PAGEERR '+(e.stack||e.message).split('\n').slice(0,3).join(' | ')));
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){const t=m.text();if(!/Failed to load resource|ERR_FAILED/.test(t))errs.push(m.type().toUpperCase()+' '+t.slice(0,300))}});
 await p.goto(opts.url||process.env.URL);return {b,p,errs}}
