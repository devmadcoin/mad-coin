const $=s=>document.querySelector(s),vault=$('#vault'),address=$('#address').textContent
if(address!=='AFGHHSj75mm6VNZpLCW2L12JQbX6ckDU13XVGvY6ryrW')throw Error('Treasury address mismatch')
let view='overview',days=1
const date=ts=>new Date(ts).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
function stamp(ts){return date(ts)+' · '+new Date(ts).toISOString().slice(11,19)+' UTC'}
function rows(data){return '<dl>'+data.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'}
const baseline='26 Dec 2026 · 18:18 UTC'
function period(){
 const end=Date.parse('2026-12-26T18:18:00Z'),start=end-days*86400000
 const pred=view==='predictions',unit=pred?'Accuracy (%)':'Realized net (USD)'
 const label={1:'Daily',7:'Weekly',30:'Monthly',365:'Yearly'}[days]
 const ticks=Array.from({length:5},(_,i)=>{
 const at=start+(end-start)*i/4
 return '<span>'+(days===1?new Date(at).toISOString().slice(11,16):date(at).slice(0,-5))+'</span>'
 }).join('')
 document.querySelectorAll('[data-days]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.days===days))
 $('#report').innerHTML='<h3>'+label+(pred?' accuracy':' profit')+'</h3><p>'+date(start)+' – '+date(end)+' · 18:18 UTC</p>'+
 rows(pred?[['Resolved predictions','0'],['Accuracy','Unrated']]:[['Realized net profit','$0.00'],['Return on expenses','Not defined'],['Prediction accuracy','Unrated']])+
 '<div class="axis">'+unit+' · '+days+(days===1?' day':' days')+'</div><div class="plot"><b>Not enough verified history</b></div><div class="ticks">'+ticks+'</div><p>'+
 (pred?'No live forecast. Accuracy divides correct calls by resolved predictions. Only calls recorded before launch with a verified profit or loss count.':'The ledger has no entries for this window. Profit equals realized fees less actual expenses. With no expenses, a return percentage is undefined.')+'</p>'
}
function show(tab){
 view=tab
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab))
 $('#chart').hidden=!['performance','predictions'].includes(tab)
 const sheet=$('#sheet')
 sheet.innerHTML='<div class="eyebrow">'+(tab==='holdings'?'Solana mainnet · finalized':'Ledger · '+baseline)+'</div>'
 if(!$('#chart').hidden){period();return}
 if(tab==='overview'){
 sheet.innerHTML+='<h3>What MAD AI earned</h3><strong class="total">$0.00</strong><p>MAD AI tests whether launch predictions hold up against realized results. This ledger predates the active wallet. It excludes wallet balances and is separate from the original $MAD token.</p>'+
 rows([['Realized fee revenue','$0.00'],['Actual expenses','$0.00'],['Deposits in this ledger','$0.00'],['Verified launches','0'],['Resolved predictions','0']])+
 '<p>Realized net profit excludes deposits, transfers and changes in the value of unsold holdings. No active forecast.</p>'
 }else if(tab==='launches'){
 sheet.innerHTML+='<h3>Launches &amp; fees</h3><strong class="total">0 launches</strong><p>No verified MAD AI launches in this ledger. There are no mint addresses, trading pairs or fee receipts to list.</p>'+
 rows([['Realized fees','$0.00'],['Verified expenses','$0.00'],['Net profit','$0.00']])+'<p>Only verified MAD AI launches count. Volume and liquidity do not count as earnings.</p>'
 }else{
 sheet.innerHTML+='<h3>Holdings</h3><strong id="held" class="total"></strong><p id="solInfo"></p>'+
 '<dl><div><dt>SPL and Token-2022 accounts</dt><dd id="tokenCount"></dd></div></dl>'+
 '<p id="tokenInfo"></p><div id="tokens"></div><button id="refresh">Refresh balances ↻</button><p role="status" id="status"></p>'+
 '<p>Read-only Solana RPC. Block times are UTC. Checked means the time of the RPC read if block time is unavailable. Balances are separate from the earnings ledger. Incoming funds do not establish profit.</p>'
 $('#refresh').onclick=refresh
 paint()
 }
}
const fallback = {slot:486588999,checked:1798372797,time:1798372797}
let sol={...fallback,lamports:7221997140}
let tokens={slot:486588999,slots:[486588999,486588999],checked:1798372797,time:1798372797,accounts:[]}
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
 if(view!=='holdings')return
 $('#held').textContent=text
 $('#solInfo').textContent=meta(sol)+' · Slot '+sol.slot
 $('#tokenCount').textContent=tokens.accounts.length
 $('#tokenInfo').textContent=label(tokensOK,tokens)+' · '+meta(tokens)+' · Slots '+tokens.slots.join(' / ')
 $('#tokens').replaceChildren(...tokens.accounts.map(a=>{
   const el=document.createElement('p')
   el.style.overflowWrap='anywhere'
   el.textContent=a.program+' · '+a.mint+' · '+amount(a.amount,a.decimals)+' tokens'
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
