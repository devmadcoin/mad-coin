const $=s=>document.querySelector(s),vault=$('#vault'),address=$('#address').textContent
if(address!=='AFGHHSj75mm6VNZpLCW2L12JQbX6ckDU13XVGvY6ryrW')throw Error('Treasury address mismatch')
let view='overview',days=1
const date=ts=>new Date(ts).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
function stamp(ts){return date(ts)+' · '+new Date(ts).toISOString().slice(11,19)+' UTC'}
function rows(data){return '<dl>'+data.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'}
const rage='4KHtDZVNLEoyn7swiy4XWK1U8v15cZz662HiDtMQpump'
const launchTx='3yU1VoENtCsfTRgKb6yRaLacQDQYyQ2TR8doNq9BNpZZmokF84HDDcdx7JbSb83kViSdKn5VXdUHsjqJUJ9b5doH'
// The curated ledger survives gaps in the recent signature window.
let chain,scan,ledgerTimer,ledgerRequest,ledgerFailures=0,chainOK=false,scanOK=false
const discoveries=new Map(),receipts=new Map()
const solText=n=>amount(n,9)+' SOL'
const ageOK=r=>r&&Number.isSafeInteger(r.checked)&&Math.abs(Date.now()/1000-r.checked)<150
function verified(start=0,end=Infinity){
 return [...receipts.values()].filter(x=>x.time*1000>start&&x.time*1000<=end)
}
function payout(start,end){
 const confirmed=verified(start,end)
 if(confirmed.length)return solText(confirmed.reduce((n,x)=>n+BigInt(x.received),0n))
 return scan?'None verified':ledgerRequest?'Checking…':'Unknown'
}
function balanceFor(mint){
 let units=0n
 for(const a of tokens.accounts.filter(a=>a.mint===mint)){
  if(a.decimals!==6)return 'Check Explorer'
  units+=BigInt(a.amount)
 }
 return amount(units,6).replace(/\B(?=(\d{3})+(?!\d))(?=[^.]*\.)/g,',')
}
function syncLedger(){
 if(view==='holdings')return
 if(view==='overview'&&!$('#sharedSOL'))return
 if(view==='overview'||view==='performance'||view==='predictions'){period();return}
 if(!$('#summary'))return
 const current=scanOK&&ageOK(scan)
 const note=(ok,data)=>data?((ok&&active()?'Checked':'Stale')+' · '+stamp(data.checked*1000)):ledgerRequest?'Checking…':'Unavailable'
 $('#summary').textContent='Launch history · '+(1+discoveries.size)+' verified · '+archiveStatus
 $('#reward').textContent=payout()
 $('#scan').textContent=note(current,scan)+(scan?' · '+(scan.partial?'Partial scan':'Scanned back to #001')+' · '+scan.entries.length+' subsequent transactions checked.':'')
 const list=$('#discovered')
 list.replaceChildren()
 for(const x of discoveries.values()){
  const a=document.createElement('a')
  a.href='https://solscan.io/tx/'+x.signature;a.target='_blank';a.rel='noopener'
  a.textContent=x.name+' · '+x.symbol+' · '+stamp(x.time*1000)+' · '+x.mint+' ↗'
  const p=document.createElement('p');p.append(a);list.append(p)
 }
 if(view!=='launches')return
 $('#poolTime').textContent=note(chainOK&&ageOK(chain),chain)+(chain?' · Slot '+chain.slot:'')
 $('#curveState').textContent=chain?(chain.complete?'Complete':'Open'):'Unavailable'
 $('#heldRage').textContent=balanceFor(rage)
 $('#holdingTime').textContent=label(tokensOK,tokens)+' · '+when(tokens)
 for(const key of ['holder','vault','unswept'])$('#'+key+'Balance').textContent=chain?.[key]!=null?solText(chain[key]):'Unavailable'
 $('#inflows').replaceChildren()
 const history=new Map([...receipts,...(scan?.entries||[]).map(x=>[x.signature,x])])
 for(const x of history.values()){
  if(!x.received&&!x.unclassified)continue
  const p=document.createElement('p'),link=document.createElement('a')
  link.href='https://solscan.io/tx/'+x.signature;link.target='_blank';link.rel='noopener'
  link.textContent=stamp(x.time*1000)+' ↗'
  p.append(link,x.received?' · Verified distribution '+solText(x.received):'',x.unclassified?' · Unclassified inflow '+solText(x.unclassified):'')
  $('#inflows').append(p)
 }
}
async function updateLedger(){
 clearTimeout(ledgerTimer)
 if(!active()){ledgerRequest?.abort();ledgerRequest=null;syncLedger();return}
 if(ledgerRequest)return
 refreshArchive()
 const controller=new AbortController()
 ledgerRequest=controller
 const timeout=setTimeout(()=>controller.abort(),10500)
 let data
 try{
  const r=await fetch('/api/launches',{cache:'no-store',credentials:'omit',signal:controller.signal})
  if(r.ok)data=await r.json()
 }catch{}finally{clearTimeout(timeout)}
 if(ledgerRequest!==controller)return
 ledgerRequest=null
 if(data?.mint!==rage||data?.wallet!==address)data=null
 const c=data?.state,s=data?.scan
 chainOK=ageOK(c)&&valid(c.slot)&&c.slot>=(chain?.slot||486594130)&&typeof c.complete==='boolean'&&[c.holder,c.vault,c.unswept].every(v=>v===null||valid(v))
 if(chainOK)chain=c
 scanOK=ageOK(s)&&s.checked>=(scan?.checked||0)&&Array.isArray(s.entries)&&s.entries.every(e=>valid(e.received)&&valid(e.unclassified)&&valid(e.time)&&Array.isArray(e.launches)&&/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(e.signature))
 if(scanOK){
  scan=s
  for(const x of scan.entries){
   if(x.received&&!receipts.has(x.signature))receipts.set(x.signature,x)
   for(const l of x.launches)if(l.mint!==rage&&!discoveries.has(l.mint))discoveries.set(l.mint,{...l,signature:x.signature,time:x.time})
  }
 }
 ledgerFailures=chainOK||scanOK?0:Math.min(3,ledgerFailures+1)
 syncLedger()
 if(active())ledgerTimer=setTimeout(updateLedger,ledgerFailures?30000*2**(ledgerFailures-1):60000)
}



// Settled owner activity only. No private mint, route or counterparties.
// Both reviewed UTC batches are required, including when the archive is offline.
const reviewed=[
 {count:1,closed:Date.UTC(2026,11,27),debit:116783490n,reserve:754475n,proceeds:183850787n},
 {count:3,closed:Date.UTC(2026,11,27),debit:4586543124n,reserve:2302050n,proceeds:1230255682n}
]
const closedTrades=reviewed.slice()
function tradeScope(owner){
 if(!owner)return 'No verified closes'
 if(owner.baseline&&owner.count===4)return '4 closed · 1 win · 3 losses'
 return owner.count+' closed trade'+(owner.count===1?'':'s')
}
// Append-only daily batches in integer lamports. Live detections share the same keys.
let accepted=[], archiveStatus='Checking archive',loadingArchive=false
function mergeArchive(data){
 const require=x=>{if(!x)throw Error('Invalid archive')}
 const positive=n=>valid(n)&&n>0
 require(data?.version===1&&data.wallet===address&&data.from===1798373908&&data.coverage==='partial'&&Array.isArray(data.events))
 require(accepted.every((e,i)=>JSON.stringify(e)===JSON.stringify(data.events[i])))
 const batches=new Map(), launches=new Map(), payments=new Map()
 for(const e of data.events){
  if(e.type==='closed'){
   const day=Date.parse(e.day+'T00:00:00Z'),key=e.day+'/'+e.batch
   require(Number.isSafeInteger(day)&&new Date(day).toISOString().slice(0,10)===e.day&&day>=Date.UTC(2026,11,27)&&day<=Date.now()&&positive(e.batch)&&!batches.has(key))
   require(e.quote==='SOL'&&e.partial===true&&positive(e.count)&&positive(e.cost)&&valid(e.reserve)&&valid(e.proceeds)&&e.net===e.proceeds-e.cost)
   batches.set(key,{closed:day,count:e.count,debit:BigInt(e.cost)+BigInt(e.reserve),reserve:BigInt(e.reserve),proceeds:BigInt(e.proceeds)})
   continue
  }
  require(/^[1-9A-HJ-NP-Za-km-z]{80,90}$/.test(e.signature)&&positive(e.time)&&e.time>=data.from&&e.time<=Date.now()/1000+120&&positive(e.slot))
  if(e.type==='launch'){
   require(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(e.mint)&&!launches.has(e.mint))
   require(!discoveries.has(e.mint)||discoveries.get(e.mint).signature===e.signature)
   launches.set(e.mint,e)
  }else{
   require(e.type==='reward'&&e.mint===rage&&positive(e.received)&&!payments.has(e.signature))
   require(!receipts.has(e.signature)||receipts.get(e.signature).received===e.received)
   payments.set(e.signature,e)
  }
 }
 require(launches.get(rage)?.signature===launchTx&&launches.get(rage).time===1798373908)
 reviewed.forEach((record,i)=>{
  const batch=batches.get('2026-12-27/'+(i+1))
  require(batch&&Object.keys(record).every(k=>batch[k]===record[k]))
 })
 for(const [k,v] of launches)if(k!==rage)discoveries.set(k,{...v,name:'Archived launch',symbol:'Pump'})
 for(const [k,v] of payments)receipts.set(k,v)
 closedTrades.splice(0,closedTrades.length,...batches.values())
 accepted=data.events
 archiveStatus='Archive · '+accepted.length+' records · partial coverage'
}
async function refreshArchive(){
 if(loadingArchive||!active())return
 loadingArchive=true
 try{
  const r=await fetch('/treasury-v5/archive.json',{credentials:'omit',cache:'no-cache',signal:AbortSignal.timeout(9000)})
  if(!r.ok)throw Error()
  mergeArchive(await r.json())
 }catch{archiveStatus=accepted.length?'Archive unavailable · retained records':'Archive unavailable · baseline only'}
 finally{loadingArchive=false;syncLedger()}
}


function closedResults(start,end){
 const trades=closedTrades.filter(t=>t.closed>start&&t.closed<=end)
 if(!trades.length)return null
 const sum=key=>trades.reduce((n,t)=>n+t[key],0n)
 const debit=sum('debit'),reserve=sum('reserve'),cost=debit-reserve,proceeds=sum('proceeds')
 const net=proceeds-cost
 return {baseline:reviewed.every(r=>trades.some(t=>t.closed===r.closed&&t.debit===r.debit&&t.proceeds===r.proceeds)),count:trades.reduce((n,t)=>n+t.count,0),net,cost,proceeds,reserve,cash:proceeds-debit,
  roi:cost>0n?(Number(net)*100/Number(cost)).toFixed(2)+'%':'Unavailable'}
}
const signedSOL=n=>(n>0n?'+':n<0n?'−':'')+solText(n<0n?-n:n)
function comparison(start,end,label){
 const inWindow=t=>start<t&&t<=end
 const first=inWindow(1798373908000)
 const count=Number(first)+[...discoveries.values()].filter(x=>inWindow(x.time*1000)).length
 const status=scan?(scanOK&&ageOK(scan)&&active()?'Checked':'Stale')+' · '+stamp(scan.checked*1000):ledgerRequest?'Checking…':'Unavailable'
 const paid=payout(start,end)
 const owner=closedResults(start,end)
 const scope=tradeScope(owner)
 const row=(metric,owner,launch)=>'<tr><th scope="row">'+metric+'</th><td>'+owner+'</td><td>'+launch+'</td></tr>'
 const report=$('#report')
 const expanded=report.querySelector('details')?.open
 const focused=document.activeElement===report.querySelector('summary')
 report.innerHTML=`
 <section class="compare" aria-labelledby="compareTitle">
 <h3 id="compareTitle">${label} comparison</h3>
 <div class="window">${days===1?'Today UTC':days+' UTC days'} · ${date(start+1)} – ${date(end)}<br>Ending ${stamp(end).split(' · ')[1]}</div>
 <table aria-label="Realized performance for the same period">
 <thead><tr><th scope="col">Measure</th><th scope="col">Owner trading<small>${scope}</small></th><th scope="col">MAD AI launches<small>RageSeed #001</small></th></tr></thead>
 <tbody>
 ${row('Receipts',owner?solText(owner.proceeds):'Unverified',paid)}
 ${row('Known costs',owner?solText(owner.cost)+'<small>Cost basis</small>':'Unverified',first?'0.000015 SOL<br><small>#001 network fee</small>':'Unverified')}
 ${row('Realized P&amp;L',owner?signedSOL(owner.net):'Unknown','Pending')}
 ${row('Return on cost',owner?.roi??'Unavailable','Unavailable')}
 </tbody></table>
 <p class="verdict"><b>Not enough verified data to rank results</b><br>Reviewed trades alone cannot establish an overall lead. Cross-chain records and launch expenses are incomplete.</p>
 <p class="coverage">Owner · reviewed SOL closes only<br>Baseline through 27 Dec 2026 · 13:23 UTC<br>${archiveStatus}<br>${count} recorded launch${count===1?'':'es'} · #001 payout scan${scan?.partial?' (partial)':''}<br>${status}</p>
 <details${expanded?' open':''}><summary>What counts toward profit?</summary>
 ${owner?'<p><b>Closed trades only.</b> Costs and proceeds include trading and network deductions. Wallet cash changed by '+signedSOL(owner.cash)+'. The cost basis excludes '+solText(owner.reserve)+' in recoverable account rent. Return on cost covers only the verified closed trades.</p>':''}
 <p><b>The owner directs trades.</b> Each cycle counts once on its final sale date. Separate holder rewards and failed attempts are excluded from closed-trade results. Swaps and bridges stay open or count as transfers until purchase costs, exit proceeds and fees can be matched across chains.</p>
 <p><b>MAD AI launches.</b> Receipts here include verified RageSeed payouts to MAD in the archive and recent scan. Vault balances and unsold tokens are excluded. The network fee is only one known cost.</p>
 <p>Realized profit equals receipts and sale proceeds less the cost of assets sold and expenses, with each fee counted once. Transfers and deposits are excluded. Comparing returns requires complete capital and valuation records on both sides. Missing figures are unknown.</p>
 </details>
 </section>`
 if(focused)report.querySelector('summary').focus({preventScroll:true})
}


let metric='realized'
function sharedBalance(){
 $('#sharedSOL').textContent=balanceText()
 $('#sharedTime').textContent=label(solOK,sol)+' · '+when(sol)
}
function overview(){
 $('#sheet').innerHTML='<div class="shared"><div class="eyebrow">Shared treasury · Solana</div><strong id="sharedSOL"></strong><div id="sharedTime"></div></div>'
 sharedBalance()
 $('#report').innerHTML=`
 <div class="switches" role="group" aria-label="Strategy metric">
 <button data-mode="realized">Realized P&amp;L</button><button data-mode="accuracy">Prediction accuracy</button></div>
 <div id="range"></div>
 <div class="deck">
 <button class="record ebony" data-side="owner">
 <svg class="etch" aria-hidden="true" viewBox="0 0 300 210" preserveAspectRatio="none">${Array.from({length:36},(_,i)=>'<path d="M-5 '+(12+i*4)+'Q170 '+(260-i*7)+' 310 '+(24+i*5)+'"/>').join('')}</svg>
 <span class="bean" aria-hidden="true"></span>
 <span class="identity">Coffee Trading</span>
 <span class="basis"></span><strong></strong><span class="scope"></span>
 <span class="go"></span></button>
 <button class="record vermilion" data-side="launch">
 <svg class="etch" aria-hidden="true" viewBox="0 0 300 210" preserveAspectRatio="none">${Array.from({length:40},(_,i)=>'<ellipse cx="256" cy="48" rx="123" ry="37" transform="rotate('+i*4.5+' 256 48)"/>').join('')}</svg>
 <img class="faceSeal" alt="" src="/mad-logo.png">
 <span class="identity">MAD AI Launches</span>
 <span class="basis"></span><strong></strong><span class="scope"></span>
 <span class="go"></span></button>
 </div>
 <div id="review"></div>
 <div class="illustration">Strategy records • Illustrative</div>`
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
  if(metric===b.dataset.mode)return
  metric=b.dataset.mode
  period(true)
 })
 document.querySelectorAll('.record').forEach(b=>b.onclick=()=>{
  const target=metric==='accuracy'?'predictions':b.dataset.side==='owner'?'performance':'launches'
  show(target)
  $('nav [data-tab="'+target+'"]').focus({preventScroll:true})
 })
}
function strategyPeriod(start,end,label,animate){
 const prediction=metric==='accuracy',owner=closedResults(start,end)
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',metric===b.dataset.mode))
 $('#range').textContent=(days===1?'Today UTC':days+' UTC days')+' · '+date(start+1)+' – '+stamp(end)
 const status=scan?(scanOK&&ageOK(scan)&&active()?'Checked':'Stale')+' · '+stamp(scan.checked*1000)+(scan.partial?' · partial':''):ledgerRequest?'Checking…':'Unavailable'
 const values=prediction?
 [['N/A','Owner calls untracked'],['N/A','0 resolved calls']]:
 [[owner?signedSOL(owner.net):'Unknown',tradeScope(owner)],
 ['Pending','Payouts · '+payout(start,end)]]
 document.querySelectorAll('.record').forEach((card,i)=>{
  const set=(s,v)=>{const e=card.querySelector(s);if(e.textContent!==v)e.textContent=v}
  set('.basis',label+' · '+(prediction?'Accuracy':'Realized P&L'))
  set('strong',values[i][0])
  set('.scope',values[i][1])
  set('.go',prediction?'Prediction record →':i?'Launches & fees →':'Full comparison →')
  if(animate){
   card.classList.remove('turn')
   void card.offsetWidth
   card.classList.add('turn')
  }
 })
 $('#review').textContent=prediction?'Accuracy requires resolved predictions recorded in advance. No live forecast.':''+archiveStatus+'\nOwner · reviewed SOL closes only · Baseline through 27 Dec 2026, 13:23 UTC\nRageSeed payout scan · '+status+'\nIncomplete records prevent a ranking. Open trades and transfers are excluded.'
}


function period(animate=false){
 const end=scanOK&&ageOK(scan)?scan.checked*1000:Date.now(),start=Math.floor(end/86400000)*86400000-(days-1)*86400000-1
 const label={1:'Daily',7:'Weekly',30:'Monthly',365:'Yearly'}[days]
 document.querySelectorAll('[data-days]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.days===days))
 if(view==='overview')return strategyPeriod(start,end,label,animate)
 if(view==='performance')return comparison(start,end,label)
 const ticks=Array.from({length:5},(_,i)=>{
 const at=start+1+(end-start-1)*i/4
 return '<span>'+(days===1?new Date(at).toISOString().slice(11,16):date(at).slice(0,-5))+'</span>'
 }).join('')
 $('#report').innerHTML='<h3>'+label+' accuracy</h3><p>'+date(start+1)+' – '+stamp(end)+'</p>'+
 rows([['Resolved predictions','0'],['MAD AI accuracy','N/A'],['Owner predictions','Not tracked']])+
 '<div class="axis">Accuracy (%) · '+days+(days===1?' day':' days')+'</div><div class="plot"><b>Not enough verified history</b></div><div class="ticks">'+ticks+'</div><p>No live forecast. Accuracy divides correct calls by resolved predictions. Only calls recorded before launch with a verified profit or loss count.</p>'
}
function show(tab){
 view=tab
 vault.scrollTop=0
 vault.classList.toggle("strategies",tab==="overview")
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab))
 $('#chart').hidden=!['overview','performance','predictions'].includes(tab)
 const sheet=$('#sheet')
 sheet.innerHTML='<div class="eyebrow">'+(tab==='holdings'?'Solana mainnet · finalized':tab==='performance'?'Trading vs. launches':'MAD AI · Launch ledger')+'</div>'
 if(tab==='overview')overview()
 if(!$('#chart').hidden){period();return}
 if(tab!=='holdings')sheet.innerHTML+='<b id="summary"></b>'
 if(tab==='launches'){
 sheet.innerHTML+=`
 <h3>RageSeed <span style="color:#ac3021">#001</span></h3>
 <b>$RAGESEED / SOL · Pump.fun</b>
 <p>27 Dec 2026 · 12:18:28 UTC · Slot 486594130<br>
 <a href="https://solscan.io/tx/${launchTx}" target="_blank" rel="noopener">Launch transaction ↗</a> &nbsp; <a href="https://pump.fun/coin/${rage}" target="_blank" rel="noopener">Pump.fun ↗</a></p>
 <a href="https://explorer.solana.com/address/${rage}" target="_blank" rel="noopener"><code style="word-break:break-all">${rage}</code></a>
 ${rows([['Bonding curve','<span id="curveState"></span>'],['Current holding','<span id="heldRage"></span>'],['SOL outflow','0.578944838 SOL'],['#001 payouts to MAD','<span id="reward">Awaiting scan</span>'],['Realized net profit','Pending']])}
 <div class="eyebrow">Curve &amp; vaults · <span id="poolTime"></span><br>Holding · <span id="holdingTime"></span></div>
 <p><b>Holder Rewards experiment · Mayhem off</b><br>The <a href="https://explorer.solana.com/address/7d3hV8Ddmhf8AodwdcNHdKKo4UYPed8FmdwEUwxGBL92" target="_blank" rel="noopener">bonding curve</a> confirms the permanent choice of <a href="https://github.com/pump-fun/pump-public-docs/blob/main/docs/HOLDER_REWARDS_README.md" target="_blank" rel="noopener">Holder Rewards</a>. There is no direct creator payout. Treasury payouts depend on eligibility. Only confirmed payments count as receipts.</p>
 <p id="scan" class="eyebrow"></p>
 <div id="inflows"></div>
 <details><summary style="cursor:pointer;font-weight:bold;padding:10px 0">Reward accounts &amp; scan coverage</summary>
 ${rows([['Unswept holder fees','<span id="unsweptBalance"></span>'],['<a href="https://explorer.solana.com/address/5ATtDeVWWAaxGnffLxR6rxnSzCUy5Q5UmoqM4nx47Etv" target="_blank" rel="noopener">Holder pool ↗</a>','<span id="holderBalance"></span>'],['<a href="https://explorer.solana.com/address/9W6CWNqU2RMdKJmxGY2dck7XZh1sFzGaSsoitRRwgxV3" target="_blank" rel="noopener">Fee vault ↗</a>','<span id="vaultBalance"></span>']])}
 <p>Unswept fees sit on the curve. The vault and holder pool show gross balances including reserves. Funds can move between stages. None of these amounts represents lifetime fees or a payment to MAD.</p>
 <p>Checks run every minute while visible. The scan reviews up to eight successful transactions after #001 among the latest 40 wallet signatures. Only matched Pump distributions from the RageSeed holder pool count. Other inflows remain unclassified.</p>
 <p>The <a href="/treasury-v5/archive.json" target="_blank" rel="noopener">public archive ↗</a> keeps verified launches, matched RageSeed payouts and reviewed daily SOL totals. Recent detections may be temporary until archived. Coverage is partial.</p>
 <div id="discovered"></div>
 </details>
 <details><summary style="cursor:pointer;font-weight:800;padding:12px 0;border-top:1px solid #32254344">Trace the 0.578944838 SOL outflow</summary>
 <p>The wallet went from 7.22199714 to 6.643052302 SOL in this transaction. MAD acquired 19,815,725.789576 tokens, about 1.98157% of the initial billion. The full debit cannot be treated as a realized loss.</p>
 ${rows([['Gross purchase','0.571837063 SOL'],['Account and metadata funding','0.004472775 SOL'],['Other transfers · unclassified','0.002620000 SOL'],['Network fee','0.000015000 SOL']])}
 <b>Inside the purchase</b>
 ${rows([['Bonding curve principal','0.564451814 SOL'],['Protocol transfers','0.005362293 SOL'],['Holder reward vault','0.001693356 SOL'],['Vault rent reserve','0.000329600 SOL']])}
 <p>These four amounts are included in the gross purchase. Funding the reward vault generated no verified treasury receipt. Account funding may include recoverable reserves. The two other transfers remain unclassified.</p>
 <p><a href="https://pump.fun/docs/fees" target="_blank" rel="noopener">Pump.fun fee documentation ↗</a></p>
 </details>`
 }else{
 sheet.innerHTML+='<h3>Holdings</h3><strong id="held" class="total"></strong><p id="solInfo"></p>'+
 '<dl><div><dt>SPL and Token-2022 accounts</dt><dd id="tokenCount"></dd></div></dl>'+
 '<p id="tokenInfo"></p><div id="tokens"></div><button id="refresh">Refresh balances ↻</button><p role="status" id="status"></p>'+
 '<p>Read-only Solana RPC. Block times are UTC. Checked means the time of the RPC read if block time is unavailable. Balances are separate from the earnings ledger. Incoming funds do not establish profit.</p>'
 $('#refresh').onclick=refresh
 paint()
 }
 syncLedger()
}
const fallback = {slot:486595243,checked:1798374150,time:1798374150}
let sol={...fallback,lamports:6643052302}
let tokens={slot:486595243,slots:[486595243,486595243],checked:1798374150,time:1798374150,accounts:[
 {mint:rage,amount:'19815725789576',decimals:6,program:'Token-2022'},
 {mint:'3qo5Eg4ndG8Chru96KnPRpPCjkakzHBC7krPvV9nwbCb',amount:'10000000',decimals:6,program:'Token-2022'}
]}
let solOK=false, tokensOK=false, timer, failures=0, pending, attempted=false
const valid=n=>Number.isSafeInteger(n)&&n>=0
const active=()=>!document.hidden && navigator.onLine
const amount=(raw,dp)=>{
 const digits=String(raw).padStart(dp+1,'0')
 if(!dp)return digits
 const fraction=digits.slice(-dp).replace(/0+$/,'')
 return digits.slice(0,-dp)+(fraction?'.'+fraction:'')
}
const balanceText=()=>amount(sol.lamports,9)+' SOL'
const when=r=>stamp((r.time??r.checked)*1000)
const meta=r=>(r.time?'Block · ':'Checked · ')+when(r)
const fresh=r=>Date.now()/1000-(r.time??r.checked)<125
function usable(r,previous){
 return r && valid(r.slot) && r.slot>=previous.slot && valid(r.checked) &&
   (r.time===null || (valid(r.time)&&Math.abs(r.time-r.checked)<120)) &&
   Math.abs(Date.now()/1000-r.checked)<180 && fresh(r)
}
function accountValid(a){
 return a && typeof a.mint==='string' && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a.mint) &&
   typeof a.amount==='string' && /^\d{1,20}$/.test(a.amount) && valid(a.decimals) &&
   a.decimals<=255 && ['Token-2022','SPL'].includes(a.program)
}
function label(ok,r){
 if(!navigator.onLine)return 'Offline · Last verified'
 if(document.hidden)return 'Paused · Last verified'
 if(pending)return 'Checking · Last verified'
 if(ok && fresh(r))return 'Finalized · Auto 60s'
 return attempted?'Stale · Last verified':'Saved snapshot'
}
function paint(){
 const text=balanceText()
 $('.balance').textContent=text
 $('.balance').style.fontSize='min('+Math.min(46,Math.floor(420/text.length))+'px,'+(104/text.length)+'cqw)'
 $('.stamp').textContent=when(sol)
 $('#sync').textContent=label(solOK,sol)+(sol.time?' · Block':' · Checked')
 if(view==='overview'&&$('#sharedSOL'))sharedBalance()
 if(view==='launches')syncLedger()
 if(view!=='holdings')return
 $('#held').textContent=text
 $('#solInfo').textContent=meta(sol)+' · Slot '+sol.slot
 $('#tokenCount').textContent=tokens.accounts.length
 $('#tokenInfo').textContent=label(tokensOK,tokens)+' · '+meta(tokens)+' · Slots '+tokens.slots.join(' / ')
 $('#tokens').replaceChildren(...tokens.accounts.map(a=>{
   const el=document.createElement('p')
   el.style.overflowWrap='anywhere'
   const name=document.createElement('b')
   name.textContent=a.mint===rage?'RageSeed · #001':a.mint==='3qo5Eg4ndG8Chru96KnPRpPCjkakzHBC7krPvV9nwbCb'?'Unrelated asset · Unverified':'Unverified asset'
   el.append(name,document.createElement('br'),amount(a.amount,a.decimals)+' tokens · '+a.program,document.createElement('br'),a.mint)
   if(a.mint==='3qo5Eg4ndG8Chru96KnPRpPCjkakzHBC7krPvV9nwbCb')el.append(document.createElement('br'),'Frozen at the first launch review. Third-party close authority. No value or earnings assigned.')
   return el
 }))
 $('#refresh').disabled=!!pending || !active()
 $('#status').textContent=!active()?'Updates paused. Showing saved balances.':pending?'Checking finalized blocks…':
  [solOK&&fresh(sol)?'SOL verified.':'SOL unavailable. Showing last verified balance.',
   tokensOK&&fresh(tokens)?'Token accounts verified.':'Token refresh unavailable. Showing last verified accounts.',
   failures?'Retry scheduled.':'Checks every minute while visible.'].join(' ')
}
async function refresh(){
 clearTimeout(timer)
 if(!active()||pending){paint();return}
 const controller=new AbortController()
 pending=controller
 const timeout=setTimeout(()=>controller.abort(),11000)
 paint()
 let data
 try{
   const response=await fetch('/api/treasury',{cache:'no-store',credentials:'omit',signal:controller.signal})
   if(response.ok)data=await response.json()
 }catch{}finally{clearTimeout(timeout)}
 if(pending!==controller)return
 pending=null
 attempted=true
 const s=data?.wallet===address && data.sol,t=data?.wallet===address && data.tokens
 solOK=usable(s,sol)&&valid(s.lamports)
 tokensOK=usable(t,tokens)&&Array.isArray(t.slots)&&t.slots.length===2&&t.slots.every(valid)&&
   Math.min(...t.slots)===t.slot&&Array.isArray(t.accounts)&&t.accounts.every(accountValid)
 if(solOK)sol=s
 if(tokensOK)tokens=t
 failures=solOK||tokensOK?0:Math.min(4,failures+1)
 paint()
 if(active())timer=setTimeout(refresh,failures?Math.min(240000,30000*2**(failures-1)):60000)
}
function visibility(){
 updateLedger()
 clearTimeout(timer)
 if(active())return refresh()
 pending?.abort()
 pending=null
 paint()
}
for(const event of ['offline','online','pageshow'])window.addEventListener(event,e=>{
 if(event==='pageshow'&&!e.persisted)return
 visibility()
})
document.addEventListener('visibilitychange',visibility)
refresh()
updateLedger()

$('#open').onclick=()=>{const rect=$('#wallet').getBoundingClientRect()
 vault.style.setProperty('--dx',rect.x+rect.width/2-innerWidth/2+'px')
 vault.style.setProperty('--dy',rect.y+rect.height/2-innerHeight/2+'px')
 vault.style.setProperty('--zoom',Math.min(.76,rect.width/900))
 show('overview');vault.showModal();vault.scrollTop=0;$('#shut').focus()}
$('#shut').onclick=()=>vault.close()
vault.onclick=e=>{if(e.target===vault)vault.close()}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.tab))
document.querySelectorAll('[data-days]').forEach(b=>b.onclick=()=>{if(days!==+b.dataset.days){days=+b.dataset.days;period(true)}})
function bindCopy(button,field){
 const initial=button.textContent
 let reset
 button.onclick=async()=>{
  clearTimeout(reset)
  try{
   await navigator.clipboard.writeText(field.textContent)
   button.textContent='Copied ✓'
  }catch{
   const range=document.createRange()
   range.selectNodeContents(field)
   getSelection().removeAllRanges()
   getSelection().addRange(range)
   button.textContent='Selected'
  }
  reset=setTimeout(()=>button.textContent=initial,2400)
 }
}
bindCopy($('#copy'),$('#address'))
bindCopy($('#copyMint'),$('#mint'))
