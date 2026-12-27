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
 if(view==='performance'||view==='predictions'){period();return}
 if(!$('#summary'))return
 const current=scanOK&&ageOK(scan)
 const note=(ok,data)=>data?((ok&&active()?'Checked':'Stale')+' · '+stamp(data.checked*1000)):ledgerRequest?'Checking…':'Unavailable'
 $('#summary').textContent='Launch history · '+(1+discoveries.size)+' verified'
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
   if(x.received)receipts.set(x.signature,x)
   for(const l of x.launches)if(l.mint!==rage&&!discoveries.has(l.mint))discoveries.set(l.mint,{...l,signature:x.signature,time:x.time})
  }
 }
 ledgerFailures=chainOK||scanOK?0:Math.min(3,ledgerFailures+1)
 syncLedger()
 if(active())ledgerTimer=setTimeout(updateLedger,ledgerFailures?30000*2**(ledgerFailures-1):60000)
}



function period(){
 const end=(scan?.checked??1798373908)*1000,start=end-days*86400000,first=start<1798373908000
 const pred=view==='predictions',unit=pred?'Accuracy (%)':'Realized net (SOL)'
 const label={1:'Daily',7:'Weekly',30:'Monthly',365:'Yearly'}[days]
 const ticks=Array.from({length:5},(_,i)=>{
 const at=start+(end-start)*i/4
 return '<span>'+(days===1?new Date(at).toISOString().slice(11,16):date(at).slice(0,-5))+'</span>'
 }).join('')
 document.querySelectorAll('[data-days]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.days===days))
 $('#report').innerHTML='<h3>'+label+(pred?' accuracy':' profit')+'</h3><p>'+date(start)+' – '+stamp(end)+'</p>'+
 rows(pred?[['Resolved predictions','0'],['Accuracy','Unrated']]:[['Recorded launches',Number(first)+[...discoveries.values()].filter(x=>x.time*1000>start&&x.time*1000<=end).length],['#001 network fee',first?'0.000015 SOL':'Outside period'],['#001 payouts · limited scan',payout(start,end)],['Realized net profit','Pending']])+
 '<div class="axis">'+unit+' · '+days+(days===1?' day':' days')+'</div><div class="plot"><b>Not enough verified history</b></div><div class="ticks">'+ticks+'</div><p>'+
 (pred?'No live forecast. Accuracy divides correct calls by resolved predictions. Only calls recorded before launch with a verified profit or loss count.':'Net profit includes verified payouts and realized gains or losses after costs. Purchase costs stay with unsold holdings. We still need to verify receipts and classify expenses. Deposits and changes in market value are excluded.')+'</p>'
}
function show(tab){
 view=tab
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab))
 $('#chart').hidden=!['performance','predictions'].includes(tab)
 const sheet=$('#sheet')
 sheet.innerHTML='<div class="eyebrow">'+(tab==='holdings'?'Solana mainnet · finalized':'MAD AI · Launch ledger')+'</div>'
 if(!$('#chart').hidden){period();return}
 if(tab!=='holdings')sheet.innerHTML+='<b id="summary"></b>'
 if(tab==='overview'){
 sheet.innerHTML+='<h3>RageSeed · #001</h3><p>MAD AI tracks launch costs and realized results. The first launch paired $RAGESEED with SOL on Pump.fun.</p>'+
 rows([['Reward mode','Holder Rewards'],['#001 payouts to MAD','<span id="reward">Awaiting scan</span>'],['Network fee','0.000015 SOL'],['Realized net profit','Pending'],['Resolved predictions','0']])+
 '<p>Open Launches &amp; fees for costs and scan coverage. Wallet balances update separately. Transfers, deposits and unsold tokens do not count as earnings.</p><p id="scan" class="eyebrow"></p><div id="discovered"></div>'
 }else if(tab==='launches'){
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
 <p>History combines reviewed launches with recent signed Pump CreateV2 launches verified against token metadata. Recent detections are session-only until reviewed. This is a limited scan.</p>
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
document.querySelectorAll('[data-days]').forEach(b=>b.onclick=()=>{days=+b.dataset.days;period()})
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
