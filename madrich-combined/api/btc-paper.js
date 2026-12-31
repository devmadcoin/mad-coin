// MAD AI Lab: public Coinbase spot-market simulation. No wallet, orders, or real funds.
// Model v1 fixed before the first eligible round, 2026-12-31 03:30 UTC.
// Documentation: https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles
const STEP=900, WINDOW=96, START_ISO='2026-12-31T03:30:00Z';
const START=Date.parse(START_ISO)/1000;
// Size change requested before round 2; preserve the original round.
const SIZE_CHANGE=Date.parse('2026-12-31T03:45:00Z')/1000;
const sizing=t=>t<SIZE_CHANGE?{stake:10,fee:0.2}:{stake:200,fee:4};
const BASE='https://api.exchange.coinbase.com/products/BTC-USD/';
// Published Robinhood contract and settlement adapter. Public pages only; no account/session.
// Exact UTC open time, expected end, event ID, canonical slug and Rothera BTC 15-minute series
// are checked before using the published strike and finalized expirationValue.
const RH_START=SIZE_CHANGE,RH_WINDOW=8,RH_BASE='https://robinhood.com/us/en/prediction-markets/crypto/events/';
const SERIES='358e1ce4-931e-4a15-8acd-088070238a01';
// Immutable exact public-page observations, independently checked 2026-12-31 04:59–05:32 UTC.
// Preserve the first settled rounds when the provider serves stale TBD metadata.
const known=new Map([[1798688700,{target:50985.87,settle:51061.69}],[1798689600,{target:51061.69,settle:51168.44}],[1798690500,{target:51168.44,settle:51058.34}],[1798691400,{target:51058.34,settle:51161.11}],[1798692300,{target:51161.11,settle:51304.19}],[1798693200,{target:51304.19,settle:51256.93}],[1798694100,{target:51256.93,settle:51154.28}]]);
const rhCache=new Map,rhPending=new Map;
const etFmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',hour12:true,timeZoneName:'short'});
function et(t){return Object.fromEntries(etFmt.formatToParts(new Date(t*1000)).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]))}
function reference(t){const a=et(t),b=et(t+STEP);if(!['EST','EDT'].includes(a.timeZoneName)||a.timeZoneName!==b.timeZoneName)return null;const time=x=>x.hour+'-'+x.minute+'-'+x.dayPeriod.toLowerCase(),label=x=>x.hour+':'+x.minute+' '+x.dayPeriod;const slug='btc-15-min-'+time(a)+'-'+time(b)+'-'+b.timeZoneName.toLowerCase()+'-'+b.month.toLowerCase()+'-'+String(b.day).padStart(2,'0')+'-'+b.year;return {url:RH_BASE+slug+'/',slug,label:label(a)+' - '+label(b)+' '+b.timeZoneName,start:t,end:t+STEP}}
const priceText=x=>typeof x==='string'&&/^\d+(?:\.\d{1,8})?$/.test(x)&&positive(Number(x))?Number(x):null;
function parseContract(html,ref,now){
 if(typeof html!=='string'||html.length>4000000||!html.includes('href="'+ref.url+'" rel="canonical"')||!html.includes('publicfiles.rotheramarkets.com/contract_terms/BTC-T')||!html.includes('CF Benchmarks'))return null;
 const meta=html.match(/<meta content="Will BTC be at or above the \$([0-9,]+\.\d{2}) target price at the end of the 15-minute window \(([^)]+)\)\?[^"]*" name="description"\s*\/>/);if(!meta||meta[2]!==ref.label)return null;
 const script=html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);if(!script)return null;
 let p;try{p=JSON.parse(script[1])?.props?.pageProps}catch{return null}
 const e=p?.event,cs=Object.values(e?.eventContracts??{}),c=cs[0],end=ref.end*1000;
 if(!['15 min','Crypto'].includes(p?.categoryDisplayName)||e?.seriesId!==SERIES||!e?.urlSlugs?.includes(ref.slug)||cs.length!==1||!c||c.eventId!==e.id||c.seriesId!==SERIES||c.exchange!=='EXCHANGE_SOURCE_ROTHERA'||!/^BTC15M-\d{2}[A-Z]{3}\d{6}-\d{2}$/.test(c.symbol)||Date.parse(c.openDate)!==ref.start*1000)return null;
 const exp=Date.parse(c.expirationDate),expected=Date.parse(c.expectedExpirationTime);
 if(!Number.isFinite(exp)||!Number.isFinite(expected)||exp<end||exp>end+300000||expected<end||expected>end+300000)return null;
 const target=priceText(c.floorStrikeValue);if(!target||target!==Number(meta[1].replace(/,/g,'')))return null;
 const resolved=Date.parse(c.resolutionTime),settled=Date.parse(c.settlementTime),settle=priceText(c.expirationValue);
 const final=e.state==='ARSENAL_EVENT_STATE_INACTIVE'&&c.tradability==='EVENT_CONTRACT_TRADABILITY_UNTRADABLE'&&settle&&resolved>=end&&resolved<=now+10000&&settled>=end&&settled<=resolved+10000&&now>=end+60000;
 return {target,settle:final?settle:null}
}
async function readStrike(t,now){const ref=reference(t);if(!ref)return null;const prior=rhCache.get(t);if(prior&&prior.until>now)return prior.value;const existing=rhPending.get(t);if(existing)return existing;const promise=(async()=>{let value=null;try{const r=await fetch(ref.url,{headers:{Accept:'text/html','Accept-Encoding':'identity','Cache-Control':'no-cache','User-Agent':'MAD AI public paper benchmark'},redirect:'error',signal:AbortSignal.timeout(8500)});if(r.ok)value=parseContract(await r.text(),ref,Date.now())}catch{}const old=known.get(t)??prior?.value??null;if(!value)value=old;else if(old&&old.target===value.target&&old.settle&&!value.settle)value=old;
 const until=value?.settle?Date.now()+10*60000:Math.min(Date.now()+15000,now<ref.end*1000?ref.end*1000:Infinity);rhCache.set(t,{value,until});return value})().finally(()=>rhPending.delete(t));rhPending.set(t,promise);return promise}
async function references(now){const edge=Math.floor(now/1000/STEP)*STEP,first=Math.max(RH_START,edge-RH_WINDOW*STEP),ts=[edge];for(let t=first;t<edge;t+=STEP)ts.push(t);for(const t of rhCache.keys())if(t<edge-(RH_WINDOW+1)*STEP)rhCache.delete(t);const values=await Promise.all(ts.map(t=>readStrike(t,now)));return new Map(ts.map((t,i)=>[t,values[i]]))}

const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
let candlesCache=null,candlesPending=null,quoteCache=null,quotePending=null;
async function read(path){const r=await fetch(BASE+path,{headers:{Accept:'application/json','User-Agent':'MAD AI public paper lab'},redirect:'error',signal:AbortSignal.timeout(6500)});if(!r.ok)throw Error('Source unavailable');return r.json()}
function validateCandles(rows){if(!Array.isArray(rows)||rows.length>300)throw Error('Invalid candle response');const m=new Map;for(const a of rows){if(!Array.isArray(a)||a.length<5||!Number.isSafeInteger(a[0])||a[0]%STEP||!a.slice(1,5).every(positive)||a[1]>Math.min(a[3],a[4])||a[2]<Math.max(a[3],a[4])||m.has(a[0]))throw Error('Invalid candle');m.set(a[0],a[4])}return m}
async function getCandles(now){if(candlesCache&&now-candlesCache.checked<45000)return candlesCache;return candlesPending??=(async()=>{const edge=Math.floor(now/1000/STEP)*STEP;const start=new Date((edge-(WINDOW+6)*STEP)*1000).toISOString();const end=new Date(now).toISOString();const m=validateCandles(await read('candles?granularity=900&start='+encodeURIComponent(start)+'&end='+encodeURIComponent(end)));candlesCache={m,checked:Date.now()};return candlesCache})().finally(()=>{candlesPending=null})}
async function getQuote(now){if(quoteCache&&now-quoteCache.checked<8000&&now-quoteCache.tradeTime<60000)return quoteCache;return quotePending??=(async()=>{const t=await read('ticker');const price=Number(t.price),tradeTime=Date.parse(t.time),checked=Date.now();if(!positive(price)||!Number.isSafeInteger(tradeTime)||tradeTime>checked+10000||checked-tradeTime>60000)throw Error('Stale quote');quoteCache={price,tradeTime,checked};return quoteCache})().finally(()=>{quotePending=null})}
// Direction uses only three closes available one full round before start.
// Target is previous period close; result is the new period close, after 60s grace.
// This is exchange-candle reconstruction, not a record of Robinhood fills; no claims of live odds or P&L.
function paper(m,now,refs=new Map){const edge=Math.floor(now/1000/STEP)*STEP, rows=[];const first=Math.max(RH_START,edge-RH_WINDOW*STEP);
function model(t){const a=m.get(t-4*STEP),b=m.get(t-3*STEP),c=m.get(t-2*STEP);if(![a,b,c].every(positive))return {side:null,reason:'Missing model inputs'};if(c>b&&b>a)return {side:'UP',reason:'Three rising closes'};if(c<b&&b<a)return {side:'DOWN',reason:'Three falling closes'};return {side:'SKIP',reason:'Mixed momentum'}}
function round(t,active){const {side,reason}=model(t),legacy=t<RH_START;const target=legacy?m.get(t-STEP)??null:refs.get(t)?.target??null;const eligible=!active&&now/1000>=t+STEP+60;const direct=eligible?(legacy?m.get(t)??null:refs.get(t)?.settle??null):null;const next=eligible&&!legacy?refs.get(t+STEP)?.target??null:null;const proxy=direct==null&&positive(target)&&positive(next)&&next!==target;const settle=direct??(proxy?next:null);const size=sizing(t);let outcome=null,pnl=null;
if(side&&side!=='SKIP'&&positive(target)&&positive(settle)){const actual=settle>=target?'UP':'DOWN';outcome=actual===side?'WIN':'LOSS';pnl=Number((outcome==='WIN'?size.stake-size.fee:-size.stake-size.fee).toFixed(2))}
return {start:t,end:t+STEP,side,reason,target,settle,outcome,pnl,stake:size.stake,fee:size.fee,source:legacy?'Coinbase test':'Robinhood public contract',settlementMethod:legacy?'Coinbase test close':direct!==null?'Published contract expiration value':proxy?'Published next strike (proxy)':null,settlementReference:legacy?null:direct!==null?reference(t)?.url??null:proxy?reference(t+STEP)?.url??null:null,reference:legacy?null:reference(t)?.url??null}}

for(let t=first;t<edge;t+=STEP)rows.push(round(t,false));const scored=rows.filter(r=>r.outcome),wins=scored.filter(r=>r.outcome==='WIN').length,losses=scored.length-wins,skips=rows.filter(r=>r.side==='SKIP').length,missing=rows.length-scored.length-skips;
const current=edge>=START?round(edge,true):null;const ref=reference(edge),refTarget=refs.get(edge)?.target??null;return {model:'MAD momentum v1',start:RH_START,coverage:'rolling last 8 Robinhood-referenced rounds, reconstructed',reference:ref?{target:refTarget,url:ref.url,method:'Published contract strike, not live BRTI'}:null,initialRound:edge>START?round(START,false):null,current:current?{...current,displayTarget:refTarget}:null,nextStake:sizing(Math.max(START,edge+STEP)).stake,nextFee:sizing(Math.max(START,edge+STEP)).fee,upcoming:edge<START?START:edge+STEP,stats:{rounds:rows.length,wins,losses,skips,missing,pnl:Number(scored.reduce((sum,r)=>sum+r.pnl,0).toFixed(2))},recent:rows.slice(-12).reverse(),chart:[...m.entries()].filter(([t])=>t+STEP+60<=now/1000).sort((a,b)=>a[0]-b[0]).slice(-20).map(([time,close])=>({time,close}))}}
export default async function handler(req,res){res.setHeader('Cache-Control','no-store');if(req.method!=='GET'||req.url.includes('?'))return res.status(400).end();try{const now=Date.now();const [c,q,rr]=await Promise.allSettled([getCandles(now),getQuote(now),references(now)]);if(c.status!=='fulfilled')throw Error('Candles unavailable');const data=paper(c.value.m,Date.now(),rr.status==='fulfilled'?rr.value:new Map());res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=8');return res.status(200).json({...data,source:'Coinbase Exchange BTC-USD',checked:Date.now(),candlesChecked:c.value.checked,quote:q.status==='fulfilled'?q.value:null})}catch{return res.status(503).json({error:'Public BTC candle data unavailable'})}}
