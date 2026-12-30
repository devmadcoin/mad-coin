// Fixed read-only scorecard. Every entry is tied to a finalized CreateV2 event.
// Initial real reserves were decoded from each launch's CreateEvent (not inferred from market prices).
// Source: https://github.com/pump-fun/pump-public-docs/blob/main/idl/pump.json
const pump='6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P'
const nativeSOL='So11111111111111111111111111111111111111112'
const global='4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf'
const proofs=[{"mint":"4KHtDZVNLEoyn7swiy4XWK1U8v15cZz662HiDtMQpump","curve":"7d3hV8Ddmhf8AodwdcNHdKKo4UYPed8FmdwEUwxGBL92","time":1798373908,"quote":"So11111111111111111111111111111111111111112","slot":486594130,"signature":"3yU1VoENtCsfTRgKb6yRaLacQDQYyQ2TR8doNq9BNpZZmokF84HDDcdx7JbSb83kViSdKn5VXdUHsjqJUJ9b5doH","initial":"793100000000000"},{"mint":"Dw23k355JNKsxhw9STNZarXMhZrzGS4Jz1FJ9NoSpump","curve":"3sxQRNCvFCZfQQo7PNJtASGuw8HERanVE6h1WjSkrKDD","time":1798378767,"quote":"DJTu7vi8norVzdVAffgvb39VP7wjKeTsgaMBJrzfxvoF","slot":486616659,"signature":"5HBP8kukfQrxgDJfkw8A4Rn8KctVNyk2dUphGUd9TDhySHUVUT2sG41BN3AyEiRsaEA2EZ4NereWkLzjwc52AdZ8","initial":"793100000000000"},{"mint":"ChpH65UTFEWAbSysfRjNqSTcbRSWYANZ6E28c8Mapump","curve":"9AxSQoA4kMJE4od6cdvqv6VYqpzGZKivL7HfxcMP3LNp","time":1798383247,"quote":"3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh","slot":486637371,"signature":"4xX1Sqgchbz2Si7BDe9Ni3VZVMmbsLTYnYAj8Wo92CJboBp3XqXicS5PuhkaBzyyJpeF2gqHixBygjpSAxr9nTXi","initial":"793100000000000"},{"mint":"D6VfE8wuSbQXZLXLsGpZKx3dgsdkYG9MCdo4AdPupump","curve":"5K3t5Q2mXiNVBWC5fKJfLQRmhLih4TjCqr7noLoWmSNc","time":1798411810,"quote":"pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn","slot":486769374,"signature":"2417ou29Zs8A32GAFL1vsZs6rSJCxpMbbEFiMNAmvSYqMK4M5ESmfvnfdA2B1Ph1YyRgyCU3NKBaLjJNy64f1Bco","initial":"793100000000000"},{"mint":"GugJV33wRuBDcY9UWf5m5tWqQUJmh2sDJUDYaHXHpump","curve":"2BAMRm8iYbWp8YAFkdkGLM23eA3oSZtVfKY3SYpHGTGC","time":1798435388,"quote":"BABANGA4JE7Kkam4nTrALAwAVgsNJUuFJnnkF7S16BZp","slot":486878360,"signature":"5NR8jFCdwNZ5DWDhih3VYAkizemPjPVBdMmCLv5GhtLhVgCXuwxjjbkY7gk9HCW2nopqZEvUbWt11TdEFnHoBciX","initial":"793100000000000"},{"mint":"CDBP64PLdCzMTMexbXTS8aCuFZbSBhJRdDZgsGAGpump","curve":"GdAibrG2VkvkNTFR6uFunfLaz1kfFm45jYsZ9oXYGAEk","time":1798443848,"quote":"DJTu7vi8norVzdVAffgvb39VP7wjKeTsgaMBJrzfxvoF","slot":486917518,"signature":"m6LTQwQ2YHsf6P6qvWbzC4mspi7tpzrn3RW5yDvvAsibbsuhvfBSeatYeMekuRNjmBsmFBq5RsNoyrNSmGoGzNj","initial":"793100000000000"},{"mint":"BjwEdX7xLi8s3RJQ9T5ehT78mf1VaHfFuedNPrWLpump","curve":"A8bajFpJRmrMSX53PRE9fHpgm4r2A4G5QPCAxF44dFJR","time":1798455005,"quote":"PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF","slot":486969050,"signature":"2WottHpUeHENDUKqywqzCJc14irbGkNhGg9aFHdAAXmn7U2sSb5LyW9YhLBN6kDyQPZLikrGfANAZrrNQYv7SKHx","initial":"793100000000000"},{"mint":"BCNFrEVy36mFkdq6p9Ay9e2XJKoyJG5fF6ekbzycpump","curve":"BgsbnsoYm5S8cHWb3Wc5nPYVjRW6WECsxrjwmHKPQQLh","time":1798456752,"quote":"ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe","slot":486977092,"signature":"3NM8LVjfQv2p6CdGCEniyxxvr1fwAaYFJKBjfhEDzBaGUPEbR7BHvvs8FVhr5FFbZ8wNhiMyyM3yz5z1DiXQhAY7","initial":"793100000000000"},{"mint":"G7mGb4RYZPgk66cSfwKauKPDEwwt7rGBVPRcmoUTpump","curve":"CkZoBAYJLRCRhVeuywUEdyXRvLhuW3oj67jxEEjZNPgd","time":1798493611,"quote":"So11111111111111111111111111111111111111112","slot":487147297,"signature":"5ntwym9S4zm15pAZSMvkrjJA9uK7m7mzD8BR1JDXCYDGHQssgRFZWsFobPYkeP36jEbjndbEMTyVaFFQyZxyBAwK","initial":"793100000000000"},{"mint":"HphnSm4zZKzcER9ZYdrGgPiDSBDkMhPMhbie4Uc8pump","curve":"NeWzsEQ8LmkLddLNFfV4VuhRUKVUy65rrYYN3hRZsDY","time":1798494329,"quote":"DoGEV7LASBkQbibMc5k5vKnTZoMg423GpJ5QtJEGfm7R","slot":487150615,"signature":"swvh5jSGfPY3y2RSf8aEM47LXcxXzWZdKCajFyiY7Xou698fapHpTPtP4mG8TtWdD8yTHapQ7JV31jX5waC1qVe","initial":"793100000000000"},{"mint":"DT9C78XuwgQvD5hsVjfoJwKxKuTJcZZdeiZeV1kQpump","curve":"2XW2KmsyKZMpnvxUriTKPGv7nh3EgFYD1Z38QWvXiTg4","time":1798495714,"quote":"CRWVJeR2yEZuDUKYfGuKCHvLz8ywn4LGvovHfy5WiFmi","slot":487157022,"signature":"5UgZEhSLe6mUytwDYdm8EsZqkwiCTwonEvWveCgWrgGX5dE9uTRV15fF68rhLvqv9NJbmxWPeZVnY9LTfBqhog73","initial":"793100000000000"},{"mint":"DxfBbcs1VzRg3ZeuQNL7Hp3FVHCKCGJnUKHGKtddpump","curve":"8RQo493ZNuYoXP1UPn2v9JdKHVnYEdey9B73nn9bniXx","time":1798499558,"quote":"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v","slot":487174771,"signature":"4EBSMUoqukNbPkjgb4wazVYVL1gf45tB7At38U2uDMyigBPSv2tcnnyDiZXtJwCeK2runZgHZjMZgw5mrm8EbNqs","initial":"793100000000000"},{"mint":"5mcLjFXkquUTP2CQC5GdZ5d1DtR6nHYVJBQTvs19pump","curve":"GpnzYfPaLVXmJZFxPg3fw8J3k32CoiCNMKUHZ4QNYdex","quote":"PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF","time":1798502098,"slot":487186487,"signature":"2kjZJdUgYCUkwbnut1782WDFmLmT8oN1M618VNPiMixC77NGc8wVtsGH1NyjQoQakJUXnvK26eW85YKQBJKHisEf","initial":"793100000000000"}]
proofs.push({"mint":"7XgCAfd4m8oLm29NgJtvxbnBZhtbAYihmxDs8DHKpump","curve":"5z8Up6yLQcTfU8pAUG4RSez2oD2AzTfZ1TLRq1Hu9gNM","time":1798552355,"quote":"SPCXxcqXj6e5dJDVNovHN8744zkbhM2bYudU45BimGb","slot":487418207,"signature":"3rxFWxxM3wk67R4sNmA9moZw2SsFzDWNpTXzXXPf2Y1F68QEjQ6yWiWimWo4F8k1gU5vj1iASLpUbaVD6LjtBzbG","initial":"793100000000000"})
proofs.push({"mint":"3ffBDysnEYk39ibf52CFTckyxtPEhTHGqEotxe4tpump","curve":"jw5AxMKtxQksdesPuKaAQKxbdUaKizkJjYdPwPWyU6X","time":1798588284,"quote":"Xsa62P5mvPszXL1krVUnU5ar38bBSVcWAB6fmPCo5Zu","slot":487584125,"signature":"43W19pwRK75i2CFY5yJicdhqB2CGjsoV9KFUvvwdswQ3fSHFA1zVDknRz7PTxs9EM5sEEo2BNrxg6krVmmJrBM9n","initial":"793100000000000"})
const valid=n=>Number.isSafeInteger(n)&&n>=0
function decode(s){
 let n=0n
 for(const c of s){const d='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'.indexOf(c);if(d<0)throw Error('Bad address');n=n*58n+BigInt(d)}
 const h=n.toString(16)
 return Buffer.concat([Buffer.alloc(s.match(/^1*/)[0].length),n?Buffer.from((h.length%2?'0':'')+h,'hex'):Buffer.alloc(0)])
}
const curveDisc=Buffer.from([23,183,248,55,96,216,172,96]),globalDisc=Buffer.from([167,232,232,177,200,108,114,127])
function parseCurve(account,proof,slot){
 try{
  if(!account||account.owner!==pump||account.executable!==false||!valid(slot)||slot<proof.slot||!Array.isArray(account.data)||account.data[1]!=='base64')return null
  const b=Buffer.from(account.data[0],'base64'),initial=BigInt(proof.initial)
  if(b.length<206||!b.subarray(0,8).equals(curveDisc)||b.readBigUInt64LE(166)!==BigInt(proof.slot)||
   !b.subarray(83,115).equals(proof.quote===nativeSOL?Buffer.alloc(32):decode(proof.quote))||
   b.readBigUInt64LE(40)!==1000000000000000n||b[48]>1||b[124]>1)return null
  const remaining=b.readBigUInt64LE(24),complete=!!b[48]
  if(remaining>initial||(complete&&remaining!==0n))return null
  return {mint:proof.mint,remaining:remaining.toString(),complete,holderRewards:!!b[124]}
 }catch{return null}
}
let cached,pending,retryAt=0
async function collect(){
 const response=await fetch('https://api.mainnet-beta.solana.com',{method:'POST',redirect:'error',signal:AbortSignal.timeout(7600),headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getMultipleAccounts',params:[[global,...proofs.map(p=>p.curve)],{encoding:'base64',commitment:'finalized'}]})})
 if(!response.ok)throw Error('RPC unavailable')
 const b=await response.json(),r=b.result
 if(b.error||b.id!==1||!r||!valid(r.context?.slot)||!Array.isArray(r.value)||r.value.length!==proofs.length+1)throw Error('Invalid RPC')
 const g=r.value[0],gb=g?.owner===pump&&Array.isArray(g.data)&&g.data[1]==='base64'?Buffer.from(g.data[0],'base64'):null
 if(!gb||gb.length<97||!gb.subarray(0,8).equals(globalDisc))throw Error('Unverified global account')
 // The current global reserve may change; the per-launch CreateEvent denominator remains immutable.
 const globalInitial=gb.readBigUInt64LE(89).toString()
 const curves=proofs.map((p,i)=>parseCurve(r.value[i+1],p,r.context.slot))
 if(!curves.some(Boolean))throw Error('No verified curve accounts')
 const data={slot:r.context.slot,checked:Math.floor(Date.now()/1000),globalInitial,curves}
 cached={data,until:Date.now()+45000}
 return data
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='GET'||req.url.includes('?'))return res.status(400).end()
 try{
  if(Date.now()<retryAt)throw Error('Retry later')
  const data=cached?.until>Date.now()?cached.data:await(pending??=collect().finally(()=>{pending=null}))
  res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=40')
  return res.status(200).json(data)
 }catch{retryAt=Date.now()+30000;return res.status(503).json({error:'Finalized scorecard unavailable'})}
}
