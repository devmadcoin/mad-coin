const $=s=>document.querySelector(s),vault=$('#vault'),address=$('#address').textContent
let view='overview',days=1,refreshing=false,status=''
let snapshot={sol:'0',stamp:'27 Dec 2026 · 11:06:55 UTC',slot:'486574337–486574356',accounts:[],tokenStamp:'27 Dec 2026 · 11:06:55 UTC',tokenSlots:'486574337–486574356'}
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
 sheet.innerHTML+='<h3>What MAD AI earned</h3><strong class="total">$0.00</strong><p>MAD AI tests whether launch predictions hold up against realized results. This treasury is separate from the original $MAD token.</p>'+
 rows([['Realized fee revenue','$0.00'],['Actual expenses','$0.00'],['External deposits','$0.00'],['Verified launches','0'],['Resolved predictions','0']])+
 '<p>Realized net profit excludes deposits, transfers and changes in the value of unsold holdings. No active forecast.</p>'
 }else if(tab==='launches'){
 sheet.innerHTML+='<h3>Launches &amp; fees</h3><strong class="total">0 launches</strong><p>No verified MAD AI launches in this ledger. There are no mint addresses, trading pairs or fee receipts to list.</p>'+
 rows([['Realized fees','$0.00'],['Verified expenses','$0.00'],['Net profit','$0.00']])+'<p>Only verified MAD AI launches count. Volume and liquidity do not count as earnings.</p>'
 }else{
 sheet.innerHTML+='<h3>Holdings</h3><strong class="total">'+snapshot.sol+' SOL</strong><p>'+snapshot.stamp+' · RPC slots '+snapshot.slot+'</p>'+
 rows([['SPL and Token-2022 accounts',snapshot.accounts.length]])+
 '<p>Token check · '+snapshot.tokenStamp+' · RPC slots '+snapshot.tokenSlots+'</p><div id="tokens"></div><button id="refresh">Refresh balances ↻</button><p role="status" id="status"></p><p>Read-only Solana RPC. On 27 Dec at 11:06:55 UTC, the account lookup returned no account. A query for up to 10 recent signatures returned none. That check cannot establish lifetime activity. A balance check does not update the earnings ledger. Solana identifies the network only. No affiliation or endorsement.</p>'
 for(const item of snapshot.accounts){const el=document.createElement('p');el.textContent=item.mint+' · '+item.tokenAmount.uiAmountString+' tokens';$('#tokens').append(el)}
 $('#status').textContent=status||'Saved snapshot. Refresh to check current holdings.'
 $('#refresh').disabled=refreshing;$('#refresh').onclick=refresh
 }
}
async function rpc(method,params){
 const response=await fetch('https://api.mainnet-beta.solana.com',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000),body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})})
 if(!response.ok)throw Error()
 const {result,error}=await response.json()
 if(error||result==null)throw Error()
 return result
}
async function refresh(){
 if(refreshing)return
 refreshing=true;status='Checking finalized blocks…';show(view)
 try{
 const config={commitment:'finalized'}
 const [bal,...tokens]=await Promise.all([rpc('getBalance',[address,config]),...['TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA','TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'].map(programId=>rpc('getTokenAccountsByOwner',[address,{programId},{...config,encoding:'jsonParsed'}]))])
 if(!Number.isSafeInteger(bal.value)||bal.value<0||tokens.some(t=>!Array.isArray(t.value)))throw Error()
 const slots=tokens.map(t=>t.context.slot),times=await Promise.all([bal.context.slot,Math.min(...slots)].map(s=>rpc('getBlockTime',[s])))
 if(times.some(t=>!Number.isSafeInteger(t))||bal.context.slot<486574356||Math.min(...slots)<486574356)throw Error()
 const accounts=tokens.flatMap(t=>t.value.map(x=>x.account.data.parsed.info))
 if(accounts.some(a=>!a?.mint||typeof a.tokenAmount?.uiAmountString!=='string'))throw Error()
 snapshot={sol:(bal.value/1e9).toLocaleString('en-US',{maximumFractionDigits:9}),stamp:stamp(times[0]*1000),slot:bal.context.slot,accounts,tokenStamp:stamp(times[1]*1000),tokenSlots:[...new Set(slots)].join(' / ')}
 $('.stamp').textContent=snapshot.stamp;$('.balance').textContent=snapshot.sol+' SOL'
 status='Updated from Solana RPC. Times refer to finalized blocks.'
 }catch{status='Refresh failed. Showing the last verified snapshot. Check Explorer for current balances.'}
 finally{refreshing=false;if(view==='holdings')show(view)}
}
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
