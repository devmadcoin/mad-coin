import assert from "node:assert/strict";
import test from "node:test";
import {formatRawQuoteAmount,getReadOnlyQuote,quoteAssets,toRawQuoteAmount,validSolanaMint} from "../src/lib/launchpad-quote.ts";
const input={mint:quoteAssets.SOL.mint,amount:"0.1",decimals:9,output:"USDC"};
const route={inputMint:input.mint,outputMint:quoteAssets.USDC.mint,inAmount:"100000000",outAmount:"5550432",feeBps:2,priceImpactPct:"0.0005",transaction:null,taker:null,router:"jupiterz"};
test("integer base units preserve precision and reject overflow or truncated fractions",()=>{
  assert.equal(toRawQuoteAmount("0.000000001",9),"1");
  assert.equal(toRawQuoteAmount("18446744073709551615",0),"18446744073709551615");
  for(const x of ["1e3","-1","0","18446744073709551616","1.2301"]) assert.throws(()=>toRawQuoteAmount(x,2));
  assert.equal(formatRawQuoteAmount("1005300",6),"1.0053");
});
test("mints must decode to 32 bytes",()=>{
  assert.equal(validSolanaMint(quoteAssets.SOL.mint),true);
  assert.equal(validSolanaMint(quoteAssets.USDC.mint),true);
  assert.equal(validSolanaMint("1".repeat(44)),false);
  assert.equal(validSolanaMint("a".repeat(32)),false);
});
test("public quote is GET with only mints and base amount; no wallet, signer, or transaction",async()=>{
  const q=await getReadOnlyQuote(input,{fetcher:async(url,options)=>{
    assert.equal(url.origin,"https://api.jup.ag");
    assert.equal(url.pathname,"/swap/v2/order");
    assert.equal(options.method,"GET");assert.equal(options.credentials,"omit");
    assert.deepEqual([...url.searchParams.keys()],["inputMint","outputMint","amount"]);
    assert.equal(url.searchParams.get("amount"),"100000000");
    return Response.json(route);
  }});
  assert.equal(q.output,"5.550432");assert.equal(q.platformFeeBps,2);assert.equal(q.priceImpactPercent,0.05);assert.equal(q.asset,"USDC");
});
test("unavailable, throttled, wrong mint and unexpected transaction fail closed",async()=>{
  for(const [resp,pattern] of [[new Response(null,{status:429}),/rate-limited/],[Response.json({...route,inputMint:route.outputMint}),/exact mint/],[Response.json({...route,transaction:"anything"}),/exact mint/],[Response.json({...route,outAmount:"0"}),/exact mint/]]) {
    await assert.rejects(()=>getReadOnlyQuote(input,{fetcher:async()=>resp}),pattern);
  }
});
