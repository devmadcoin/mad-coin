// Read-only, fixed to the MAD signer and RageSeed accounts.
// Pump IDL: https://github.com/pump-fun/pump-public-docs/blob/main/idl/pump.json
const wallet='AFGHHSj75mm6VNZpLCW2L12JQbX6ckDU13XVGvY6ryrW'
const mint='4KHtDZVNLEoyn7swiy4XWK1U8v15cZz662HiDtMQpump'
const holder='5ATtDeVWWAaxGnffLxR6rxnSzCUy5Q5UmoqM4nx47Etv'
const vault='9W6CWNqU2RMdKJmxGY2dck7XZh1sFzGaSsoitRRwgxV3'
const curve='7d3hV8Ddmhf8AodwdcNHdKKo4UYPed8FmdwEUwxGBL92'
const launch='3yU1VoENtCsfTRgKb6yRaLacQDQYyQ2TR8doNq9BNpZZmokF84HDDcdx7JbSb83kViSdKn5VXdUHsjqJUJ9b5doH'
const pump='6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P'
const system='11111111111111111111111111111111'
const wsol='So11111111111111111111111111111111111111112'
const token='TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'
const finalized={commitment:'finalized'}
const valid=n=>Number.isSafeInteger(n)&&n>=0
function check(x){if(!x)throw Error('invalid evidence')}
function decode(data){
 if(!data||data.length>1800)return Buffer.alloc(0)
 let n=0n
 for(const c of data){
  const d='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'.indexOf(c)
  if(d<0)return Buffer.alloc(0)
  n=n*58n+BigInt(d)
 }
 const hex=n.toString(16)
 return Buffer.from('00'.repeat(data.match(/^1*/)[0].length)+(hex.length%2?'0':'')+hex,'hex')
}
function endpoint(){
 const signal=AbortSignal.timeout(7600)
 return async(method,params)=>{
  const r=await fetch('https://api.mainnet-beta.solana.com',{method:'POST',redirect:'error',signal,
    headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})})
  check(r.ok)
  const b=await r.json()
  check(!b.error&&b.id===1&&b.result!=null)
  return b.result
 }
}
async function pools(rpc){
 const {context,value}=await rpc('getMultipleAccounts',[[curve,holder,vault],{...finalized,encoding:'base64'}])
 check(value.length===3)
 const [c,h,v]=value,b=Buffer.from(c.data[0],'base64')
 check(valid(context.slot)&&context.slot>=486594130&&c.owner===pump&&b.length>=206&&
   b.subarray(0,8).equals(Buffer.from([23,183,248,55,96,216,172,96]))&&
   b.readBigUInt64LE(166)===486594130n&&b[48]<=1&&b[81]===0&&b[124]===1&&
   b.subarray(49,81).equals(decode(holder))&&b.subarray(83,115).equals(Buffer.alloc(32)))
 const balance=a=>a?.owner===system&&a.space===0&&valid(a.lamports)?a.lamports:null
 const unswept=Number(b.readBigUInt64LE(125))
 check(valid(unswept))
 return {slot:context.slot,unswept,complete:!!b[48],holder:balance(h),vault:balance(v),checked:Math.floor(Date.now()/1000)}
}
// Require the official distribution instruction, exact mint, SOL quote, PDA,
// indexed recipient amount and matching system transfer in that instruction.
function matchesMetadata(data,info){
 let offset=8
 for(const field of ['name','symbol','uri']){
  const size=data.readUInt32LE(offset)
  offset+=4
  if(offset+size>data.length||data.toString('utf8',offset,offset+size)!==info[field])return false
  offset+=size
 }
 return data.subarray(offset,offset+32).equals(decode(wallet))
}
function inspect(tx,row){
 const {meta,transaction}=tx
 check(meta.err===null&&transaction.signatures[0]===row.signature&&tx.slot===row.slot)
 const {instructions,accountKeys}=transaction.message
 const index=accountKeys.findIndex(k=>k.pubkey===wallet)
 check(index>=0&&valid(meta.postBalances[index])&&valid(meta.preBalances[index]))
 const delta=meta.postBalances[index]-meta.preBalances[index]
 let received=0
 const launches=[]
 for(const [i,ix] of instructions.entries()){
  if(ix.programId!==pump||!ix.accounts)continue
  const a=ix.accounts,bytes=decode(ix.data),id=bytes.subarray(0,8).toString('hex')
  const inner=meta.innerInstructions?.find(x=>x.index===i)?.instructions||[]
  if(id==='d6904cec5f8b31b4'&&a[5]===wallet&&accountKeys[index].signer&&a[7]===token&&a[0]!==mint){
   const info=inner.find(x=>x.programId===token&&x.parsed?.type==='initializeTokenMetadata'&&x.parsed.info.mint===a[0])?.parsed.info
   if(info&&matchesMetadata(bytes,info)&&info.metadata===a[0]&&typeof info.name==='string'&&typeof info.symbol==='string')
    launches.push({mint:a[0],name:info.name.slice(0,64),symbol:info.symbol.slice(0,24)})
  }
  if(id!=='623691610246ad2b'||a[2]!==mint||a[3]!==holder||a[5]!==wsol||!accountKeys.some(k=>k.pubkey===a[1]&&k.signer))continue
  const n=bytes.readUInt32LE(8)
  check(bytes.length===12+n*8&&a.length===11+2*n)
  let paid=0
  for(let k=0;k<n;k++)if(a[11+2*k]===wallet)paid+=Number(bytes.readBigUInt64LE(12+8*k))
  const moved=inner.filter(x=>x.programId===system&&x.parsed?.type==='transfer'&&
    x.parsed.info.source===holder&&x.parsed.info.destination===wallet).reduce((sum,x)=>sum+x.parsed.info.lamports,0)
  if(valid(paid)&&paid===moved)received+=paid
 }
 check(valid(received)&&(received===0||delta>=received))
 return {signature:row.signature,time:tx.blockTime,received,launches}
}
async function activity(rpc){
 const list=await rpc('getSignaturesForAddress',[wallet,{...finalized,limit:40}])
 check(Array.isArray(list)&&list.length>0)
 const stop=list.findIndex(r=>r.signature===launch)
 const recent=list.slice(0,stop<0?40:stop).filter(r=>r.err===null&&r.slot>=486594130)
 const items=await Promise.allSettled(recent.slice(0,8).map(async row=>{
  check(row.confirmationStatus==='finalized'&&valid(row.blockTime))
  const tx=await rpc('getTransaction',[row.signature,{...finalized,encoding:'jsonParsed',maxSupportedTransactionVersion:1}])
  check(tx.blockTime===row.blockTime)
  return inspect(tx,row)
 }))
 const seen=new Set()
 const entries=items.filter(i=>i.status==='fulfilled'&&!seen.has(i.value.signature)&&seen.add(i.value.signature)).map(i=>i.value)
 return {entries:entries.filter(e=>e.received>0||e.launches.length>0),scannedCount:entries.length,partial:stop<0||recent.length!==entries.length,checked:Math.floor(Date.now()/1000)}
}
let cached,pending,retryAt=0
async function collect(){
 const rpc=endpoint()
 const [state,scan]=await Promise.all([pools(rpc).catch(()=>null),activity(rpc).catch(()=>null)])
 if(!state&&!scan){retryAt=Date.now()+30000;throw Error('Unavailable')}
 const data={wallet,mint,state,scan}
 cached={data,until:Date.now()+30000}
 return data
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='GET'||req.url.includes('?'))return res.status(400).end()
 try{
  if(Date.now()<retryAt)throw Error()
  const data=cached?.until>Date.now()?cached.data:await(pending??=collect().finally(()=>{pending=null}))
  res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=40')
  return res.status(200).json(data)
 }catch{return res.status(503).json({error:'Unavailable'})}
}

