// One fixed public treasury. No user input is sent to RPC providers.
const wallet = 'AFGHHSj75mm6VNZpLCW2L12JQbX6ckDU13XVGvY6ryrW'
const programs = ['TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA','TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb']
const config = {commitment:'finalized'}
const rpcHosts = ['https://api.mainnet-beta.solana.com','https://solana-rpc.publicnode.com']
const valid = n => Number.isSafeInteger(n) && n >= 0
function check(ok) { if (!ok) throw Error('invalid RPC response') }

function provider(host) {
  const signal = AbortSignal.timeout(4100)
  return async function rpc(method, params) {
    const res = await fetch(host, {method:'POST', signal, redirect:'error',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})})
    if (!res.ok) throw Error(method+' HTTP '+res.status)
    const body = await res.json()
    if (body.error) throw Error(method+' RPC '+body.error.code)
    check(body.id===1 && body.jsonrpc==='2.0' && body.result!=null)
    return body.result
  }
}

async function measure(rpc, slot) {
  const checked = Math.floor(Date.now()/1000)
  const time = await rpc('getBlockTime',[slot]).catch(()=>null)
  if(time!==null) check(valid(time) && Math.abs(checked-time)<120)
  return {slot,checked,time}
}

async function balance(rpc) {
  const sol=await rpc('getBalance',[wallet,config])
  check(valid(sol.value) && valid(sol.context.slot))
  return {lamports:sol.value,...await measure(rpc,sol.context.slot)}
}

async function holdings(rpc) {
  const tokens=await Promise.all(programs.map(programId=>
    rpc('getTokenAccountsByOwner',[wallet,{programId},{...config,encoding:'jsonParsed'}])))
  const slots=tokens.map(r=>r.context.slot)
  check(slots.every(valid) && Math.abs(slots[0]-slots[1])<150)
  const accounts = tokens.flatMap(({value},i)=>{
    check(Array.isArray(value) && value.length<=4000)
    return value.map(({account})=>{
      const {mint,owner,tokenAmount} = account.data.parsed.info
      check(account.owner===programs[i] && owner===wallet && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(mint))
      const {amount,decimals} = tokenAmount
      check(typeof amount==='string' && /^\d{1,20}$/.test(amount) && valid(decimals) && decimals<=255)
      return {mint,amount,decimals,program:i?'Token-2022':'SPL'}
    })
  })
  return {accounts,slots,...await measure(rpc,Math.min(...slots))}
}

let cached, pending, retryAt=0
function unavailable(error) {
  console.warn(error.name,error.message.slice(0,80))
  return null
}
async function collect() {
  const official=provider(rpcHosts[0])
  const [sol,tokens]=await Promise.all([
    balance(official).catch(()=>balance(provider(rpcHosts[1]))).catch(unavailable),
    holdings(official).catch(unavailable)
  ])
  if(sol || tokens) {
    const data={wallet,sol,tokens}
    cached={data,until:Date.now()+24000}
    return data
  }
  retryAt=Date.now()+15000
  throw Error('unavailable')
}

export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store')
  if(req.method!=='GET') {res.setHeader('Allow','GET');return res.status(405).end()}
  if(req.url.includes('?')) return res.status(400).end()
  try {
    if (Date.now()<retryAt) throw Error('backoff')
    const data = cached?.until>Date.now() ? cached.data :
      await (pending ??= collect().finally(()=>{pending=null}))
    res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=30, stale-while-revalidate=15')
    return res.status(200).json(data)
  } catch {
    res.setHeader('Retry-After','30')
    return res.status(503).json({error:'Finalized balances unavailable'})
  }
}
