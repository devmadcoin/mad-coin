const $=s=>document.querySelector(s),vault=$('#vault'),address=$('#address').textContent
if(address!=='AFGHHSj75mm6VNZpLCW2L12JQbX6ckDU13XVGvY6ryrW')throw Error('Treasury address mismatch')
const wvStyle=document.createElement('style');wvStyle.textContent="/* MAD wallet guide — visual-first screens, evidence stays available. */\n#vault .paper{background:radial-gradient(ellipse at 100% 0%,#ffe8c5 0,transparent 42%),linear-gradient(92deg,#cbbda9,#fff8ea 4%,#f5ecd9);min-width:0}\n#vault nav button{display:flex;align-items:center;gap:9px;position:relative;transition:background .22s,transform .2s;border:1px solid transparent}#vault nav button::before{display:grid;place-items:center;width:25px;height:25px;flex:none;border:1px solid #d6b98d36;border-radius:7px;background:#ffffff09;font:800 15px/1 system-ui;color:#f3c989}#vault nav button[data-tab=overview]::before{content:\"◈\"}#vault nav button[data-tab=holdings]::before{content:\"▤\"}#vault nav button[data-tab=launches]::before{content:\"✦\"}#vault nav button[data-tab=performance]::before{content:\"↗\"}#vault nav button[data-tab=predictions]::before{content:\"◎\"}#vault nav [aria-pressed=true]{box-shadow:0 3px 12px #0a081d66;border-color:#ffe0ad}#vault nav [aria-pressed=true]::before{background:#291c36;color:#ffdc96;border-color:#8a5c45}\n#vault .wv-transition{animation:wv-reveal .38s cubic-bezier(.21,.85,.28,1) both}\n@keyframes wv-reveal{from{opacity:.22;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}\n#vault .wv-kicker{font:850 10px/1.45 monospace;letter-spacing:.09em;text-transform:uppercase;color:#947052}\n#vault .wv-treasury-hero{position:relative;overflow:hidden;isolation:isolate;border-radius:19px;border:1px solid #6c5a7b;color:#fff7e4;padding:17px 19px 15px;background:radial-gradient(ellipse at 95% 5%,#694b62 0,transparent 50%),linear-gradient(125deg,#26213e,#151326);box-shadow:0 6px 16px #2b1b382d;margin:0 0 11px}\n#vault .wv-treasury-hero::before{content:\"\";position:absolute;inset:-30%;z-index:-1;pointer-events:none;background:repeating-radial-gradient(ellipse at 84% 24%,transparent 0 14px,#ffce9420 15px 16px,transparent 17px 24px);mask-image:linear-gradient(90deg,transparent 26%,#0007 100%)}\n#vault .wv-treasury-hero .wv-kicker{color:#ffcf8e}#vault .wv-header-line{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}#vault .wv-header-line img{width:34px;height:29px;object-fit:contain;filter:drop-shadow(0 0 10px #8cffcb55)}#vault .wv-treasury-hero strong{display:block;letter-spacing:-.055em;color:#fff6dd;font:950 clamp(26px,4.4vw,44px)/1.15 system-ui;overflow-wrap:anywhere}\n#vault .wv-treasury-hero #sharedTime,#vault .wv-treasury-hero #solInfo{color:#e1d1d5;font:650 11px/1.4 monospace;margin:7px 0 9px}\n#vault .wv-hero-tag{display:inline-flex;align-items:center;gap:6px;background:#ffffff09;border:1px solid #ffdab43f;border-radius:999px;color:#f5d5a6;padding:4px 9px;font:650 11px/1.35 system-ui}\n#vault .wv-evidence{border:1px solid #aa917452;border-radius:12px;padding:8px 12px;margin:12px 0;color:#47394a;background:#ffffff29}\n#vault .wv-evidence summary{cursor:pointer;font:750 13px/1.4 system-ui;color:#624531;min-height:36px;display:flex;align-items:center;justify-content:space-between;gap:8px;list-style:none;border:0!important;padding:5px 0!important}#vault .wv-evidence summary::-webkit-details-marker{display:none}#vault .wv-evidence summary::after{content:\"＋\";font:900 16px/1 system-ui;color:#9a5937}#vault .wv-evidence[open] summary::after{content:\"−\"}#vault .wv-evidence p{font:13px/1.48 system-ui;color:#524452;margin:8px 0 12px}\n#vault .wv-evidence #review{margin:8px 0;color:#55435c;font-size:11px}\n#vault .wv-compare-visual{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin:13px 0}\n#vault .wv-metric{position:relative;border-radius:15px;padding:13px 12px;min-width:0;overflow:hidden;display:flex;flex-direction:column;gap:5px;box-shadow:0 6px 12px #26162d20}\n#vault .wv-owner{background:linear-gradient(145deg,#302840,#141326);color:#fff5e3;border:1px solid #6c5874}#vault .wv-mad{background:linear-gradient(145deg,#ffe7bb,#fff2d8);color:#5a322b;border:1px solid #c38d68}\n#vault .wv-metric .wv-kicker{margin-top:31px;color:#e6c28e}#vault .wv-mad .wv-kicker{color:#8c4b32}\n#vault .wv-metric strong{font:900 clamp(18px,2.5vw,29px)/1.15 system-ui;letter-spacing:-.045em;overflow-wrap:anywhere}#vault .wv-metric strong.wv-loss{color:#ffaaa0}#vault .wv-metric strong.wv-gain{color:#a0e9bd}#vault .wv-metric small{font:600 11px/1.35 system-ui;color:#e0cfd9}#vault .wv-mad small{color:#754f43}\n#vault .wv-icon,#vault .wv-mad-mark{position:absolute;left:12px;top:12px;height:25px;width:25px;display:grid;place-items:center;border-radius:8px;background:#ffda9b20;color:#ffd38f;border:1px solid #ffd39d4c;font:900 18px/1 system-ui}#vault .wv-mad-mark{object-fit:contain;background:#ffe7b6;border:1px solid #be8f61}\n#vault .wv-cash-bars{margin-top:9px;padding-top:8px;border-top:1px solid #f4dfbd25}#vault .wv-cash-bars>div{display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 6px;margin:0 0 8px;font:650 10px/1.3 system-ui}#vault .wv-cash-bars span{text-align:right;overflow-wrap:anywhere;color:#e7dbd6}#vault .wv-cash-bars i{grid-column:1/-1;height:7px;background:#ffffff1a;border-radius:99px;overflow:hidden}#vault .wv-cash-bars em{display:block;height:100%;background:#f8c083;border-radius:inherit}#vault .wv-cash-bars>div+div em{background:#d8b6d9}#vault .wv-empty-line{border-top:1px solid #fff3;padding-top:10px;margin-top:8px;font:650 11px/1.35 system-ui;color:#dfd2dc}\n#vault .wv-mini-receipt{margin-top:8px;border-top:1px solid #ac794440;padding-top:7px;display:grid;gap:3px}#vault .wv-mini-receipt span{font:650 10px/1.3 system-ui;color:#74544a}#vault .wv-mini-receipt b{font:800 14px/1.3 system-ui;color:#67382e}\n#vault .wv-status-banner{display:flex;gap:12px;align-items:center;padding:12px;border-radius:12px;border:1px solid #e2bd8b;background:#f8e4c6;color:#5e3a2e;line-height:1.3;margin:12px 0}#vault .wv-status-banner>span{display:grid;place-items:center;width:34px;height:34px;border:1px solid #c99f70;border-radius:50%;font:900 24px/1 system-ui}#vault .wv-status-banner div{min-width:0}#vault .wv-status-banner b{display:block;font:800 14px/1.3 system-ui}#vault .wv-status-banner small{display:block;color:#775b4c;font:600 11px/1.4 system-ui;margin-top:3px}\n#vault .wv-prediction-head{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:16px 0 10px}#vault .wv-prediction-head h3{margin:3px 0;color:#2d2234;font:950 clamp(25px,3.5vw,35px)/1.08 system-ui;letter-spacing:-.06em}#vault .wv-prediction-head small{font:600 10px/1.4 monospace;color:#74614d}#vault .wv-pill{border:1px solid #b28e62;padding:5px 8px;border-radius:999px;background:#ffe7bd;color:#785136;font:800 9px/1.2 monospace;text-align:center;max-width:98px}\n#vault .wv-prediction-card{display:flex;align-items:center;gap:14px;background:radial-gradient(ellipse at 15% 50%,#574566,#211b34 60%);padding:15px;border-radius:17px;color:#fff4dc;box-shadow:0 5px 13px #2f1d3b33;border:1px solid #6c5979}\n#vault .wv-empty-orbit{width:104px;height:104px;flex:none;border:2px dashed #ebcaa575;border-radius:50%;display:grid;place-items:center;position:relative;isolation:isolate;background:radial-gradient(circle,#2b233e 51%,transparent 53%)}#vault .wv-empty-orbit::before{content:\"\";position:absolute;inset:6px;border:1px solid #c2a0784d;border-radius:50%;z-index:-1}#vault .wv-empty-orbit div{text-align:center}#vault .wv-empty-orbit strong{font:950 25px/1 system-ui;display:block;color:#ffdda8}#vault .wv-empty-orbit span{font:700 10px/1.3 system-ui;color:#cfc1cc}#vault .wv-prediction-copy{display:flex;flex-direction:column;gap:6px;min-width:0}#vault .wv-prediction-copy .wv-kicker{color:#ffcc93}#vault .wv-prediction-copy strong{font:900 19px/1.15 system-ui}#vault .wv-prediction-copy small{font:600 11px/1.4 system-ui;color:#e1d2df}#vault .wv-prediction-owner{margin-top:4px;border-top:1px solid #fcdfb62d;padding-top:5px;font:650 10px/1.35 system-ui;color:#c9bcc9}\n#vault .wv-step-row{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;gap:5px;align-items:center;margin:12px 0}#vault .wv-step-row>div{display:grid;align-content:start;gap:4px;text-align:center;border:1px solid #c6a27b66;border-radius:10px;padding:10px 6px;min-width:0;background:#fffaef}#vault .wv-step-row span{margin:auto;background:#4e3855;border-radius:6px;color:#ffca90;font:800 12px/1.2 monospace;padding:4px 6px}#vault .wv-step-row b{font:800 11px/1.2 system-ui;color:#302634}#vault .wv-step-row small{font:550 10px/1.25 system-ui;color:#775f55}#vault .wv-step-row i{font:900 13px/1 system-ui;color:#ab7652}\n@media(max-width:800px){#vault nav button{justify-content:center;gap:4px}#vault nav button::before{width:20px;height:20px;font-size:12px}#vault nav button:nth-child(n+4){flex-basis:35%}#vault .wv-treasury-hero{padding:13px 14px}#vault .wv-treasury-hero strong{font-size:32px}#vault .wv-kicker{font-size:9px}}\n@media(max-width:570px){#vault .wv-compare-visual{grid-template-columns:1fr}#vault .wv-metric strong{font-size:26px}#vault .wv-prediction-card{gap:9px;padding:12px}#vault .wv-empty-orbit{width:88px;height:88px}#vault .wv-prediction-copy strong{font-size:17px}#vault .wv-step-row{gap:3px}#vault .wv-step-row>div{padding:8px 3px}#vault .wv-step-row b{font-size:10px}}\n\n#vault .wv-viewhead{display:flex;flex-direction:column;margin:0 0 10px}#vault .wv-viewhead h3{margin:3px 0 0}\n#vault .wv-hold-heading{margin:16px 0 8px;font:850 15px/1.4 system-ui;letter-spacing:-.015em;color:#62432c}\n#vault .wv-hold-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}\n#vault .hc-card{position:relative;isolation:isolate;color:#fff1dc;background:radial-gradient(ellipse at 10% 0%,#66516a70,transparent 60%),linear-gradient(145deg,#282238,#111022);padding:13px;border:1px solid #b29572;border-radius:15px;box-shadow:0 7px 18px #221b3138;overflow:hidden;min-width:0}\n#vault .hc-top{display:grid;grid-template-columns:64px minmax(0,1fr);align-items:center;gap:9px}#vault .hc-art{width:64px;height:64px;display:grid;place-items:center;overflow:hidden;border-radius:13px;background:#0f0e1c;border:1px solid #deb38470;box-shadow:inset 0 1px 0 #fff2,0 5px 14px #0004}#vault .hc-art:empty:before{content:'◇';font-size:32px;color:#deb384}#vault .hc-art img{width:100%;height:100%;object-fit:contain;border-radius:12px}#vault .hc-title{display:flex;min-width:0;flex-direction:column;gap:3px}#vault .hc-kicker{font:750 10px/1.35 monospace;letter-spacing:.055em;color:#ffc789}#vault .hc-symbol{font:900 clamp(17px,2.2vw,22px)/1.1 system-ui;color:#fff1dc;overflow-wrap:anywhere}#vault .hc-name{font:600 12px/1.3 system-ui;color:#d5c5d0;overflow-wrap:anywhere}\n#vault .hc-balance{display:grid;gap:4px;margin-top:11px;padding:11px 0;border-top:1px solid #f0d4ac29;border-bottom:1px solid #f0d4ac29}#vault .hc-qty{font:850 clamp(16px,2.6vw,23px)/1.1 system-ui;letter-spacing:-.045em;color:#ffe0ab;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}#vault .hc-meta{font:600 10px/1.35 system-ui;color:#c7b8c9;overflow-wrap:anywhere}\n#vault .hc-review{padding:10px 0 6px;display:flex;flex-direction:column;gap:7px}#vault .hc-review-label{font:750 12px/1.35 system-ui;color:#ffeed1;font-variant-numeric:tabular-nums}#vault .hc-rail{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}#vault .hc-day{min-width:0;display:grid;gap:3px;text-align:center}#vault .hc-day i{height:9px;border-radius:3px;position:relative;background:#70607c5e;overflow:hidden}#vault .hc-day i:after{content:'';position:absolute;inset:0 auto 0 0;width:var(--fill,0%);border-radius:inherit;background:linear-gradient(90deg,#cb9147,#ffe1a9);box-shadow:0 0 8px #f5d18840;transition:width .45s ease-out}#vault .hc-day small{font:650 10px/1.2 monospace;color:#c9bad0}#vault .hc-review-note{font:500 10px/1.35 system-ui;color:#c7b8c9}\n#vault .hc-proof{border-top:1px solid #f0d4ac29;margin:6px 0 0;padding-top:8px;color:#d8c9d9;font:550 11px/1.4 system-ui;overflow-wrap:anywhere}#vault .hc-proof summary{cursor:pointer;font:750 11px/1.4 system-ui;color:#ffdc9d;padding:4px 0;min-height:24px}#vault .hc-proof code{display:block;font:10px/1.35 monospace;color:#eee0d2;word-break:break-all;margin:5px 0}#vault .hc-proof a{display:inline-block;color:#ffda96;text-decoration:underline;text-underline-offset:3px;margin-top:3px}#vault .hc-proof :focus-visible{outline:2px solid #ffda96;outline-offset:2px}\n#vault .wv-live-status{font:700 11px/1.5 system-ui;color:#64514f;margin:8px 0 10px}\n#vault .wv-transition .hc-art img{animation:hc-art-arrive .65s ease-out both}@keyframes hc-art-arrive{0%{opacity:.75;transform:scale(.92)}100%{opacity:1;transform:scale(1)}}@media(max-width:600px){#vault .wv-hold-grid{grid-template-columns:1fr}#vault .hc-card{padding:12px}#vault .hc-art{width:64px;height:64px}#vault .hc-symbol{font-size:21px}#vault .hc-qty{font-size:23px}}\n[data-decorative-motion=paused] #vault .hc-card *,[data-decorative-motion=paused] #vault .hc-card *:after{animation:none!important;transition:none!important}@media(prefers-reduced-motion:reduce){#vault .hc-card *,#vault .hc-card *:after{animation:none!important;transition:none!important}}\n\n#vault .wv-transition .wv-cash-bars em{transform-origin:left center;animation:wv-bar-fill .7s .12s cubic-bezier(.2,.7,.2,1) both}@keyframes wv-bar-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}#vault .wv-transition .wv-empty-orbit::before{border-top-color:#ffda98;border-right-color:#e1ac81;animation:wv-orbit-once 1.15s ease-out both}@keyframes wv-orbit-once{from{transform:rotate(-60deg);opacity:.35}to{transform:rotate(60deg);opacity:1}}";document.head.append(wvStyle)
let view='overview',days=1
function restartWalletMotion(el){if(!el)return;el.classList.remove('wv-transition');void el.offsetWidth;el.classList.add('wv-transition')}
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
// Pair labels are verified against the exact finalized launch signatures and CreateV2/buy quote accounts.
// Do not infer pairing from a ticker or a trading pool discovered later.
const launchPairProof=new Map([
 ['4KHtDZVNLEoyn7swiy4XWK1U8v15cZz662HiDtMQpump',{signature:launchTx,name:'RageSeed',symbol:'RAGESEED',quote:'SOL',quoteMint:'So11111111111111111111111111111111111111112'}],
 ['Dw23k355JNKsxhw9STNZarXMhZrzGS4Jz1FJ9NoSpump',{signature:'5HBP8kukfQrxgDJfkw8A4Rn8KctVNyk2dUphGUd9TDhySHUVUT2sG41BN3AyEiRsaEA2EZ4NereWkLzjwc52AdZ8',name:'Individual Retirement Account',symbol:'IRA',quote:'DJT',quoteNote:'Tokenized stock',quoteMint:'DJTu7vi8norVzdVAffgvb39VP7wjKeTsgaMBJrzfxvoF'}],
 ['ChpH65UTFEWAbSysfRjNqSTcbRSWYANZ6E28c8Mapump',{signature:'4xX1Sqgchbz2Si7BDe9Ni3VZVMmbsLTYnYAj8Wo92CJboBp3XqXicS5PuhkaBzyyJpeF2gqHixBygjpSAxr9nTXi',name:'Buy This Cat',symbol:'BTC',quote:'WBTC',quoteNote:'Wrapped Bitcoin',quoteMint:'3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh'}]
,
 ['D6VfE8wuSbQXZLXLsGpZKx3dgsdkYG9MCdo4AdPupump',{signature:'2417ou29Zs8A32GAFL1vsZs6rSJCxpMbbEFiMNAmvSYqMK4M5ESmfvnfdA2B1Ph1YyRgyCU3NKBaLjJNy64f1Bco',name:'HUMAN ERROR',symbol:'HUMANERR',quote:'PUMP',quoteMint:'pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn'}],
 ['GugJV33wRuBDcY9UWf5m5tWqQUJmh2sDJUDYaHXHpump',{signature:'5NR8jFCdwNZ5DWDhih3VYAkizemPjPVBdMmCLv5GhtLhVgCXuwxjjbkY7gk9HCW2nopqZEvUbWt11TdEFnHoBciX',name:'Dollar Sheep',symbol:'DOLLY',quote:'BABA',quoteNote:'Tokenized stock · eligibility restricted',launchNote:'Holder Rewards active · 1% (platform-reported)',quoteMint:'BABANGA4JE7Kkam4nTrALAwAVgsNJUuFJnnkF7S16BZp'}],
 ['CDBP64PLdCzMTMexbXTS8aCuFZbSBhJRdDZgsGAGpump',{signature:'m6LTQwQ2YHsf6P6qvWbzC4mspi7tpzrn3RW5yDvvAsibbsuhvfBSeatYeMekuRNjmBsmFBq5RsNoyrNSmGoGzNj',name:'The Finest In The World',symbol:'CIGARS',quote:'DJT',quoteNote:'Tokenized stock · eligibility restricted',launchNote:'Holder Rewards active · 1% (user-reported)',quoteMint:'DJTu7vi8norVzdVAffgvb39VP7wjKeTsgaMBJrzfxvoF'}]
])

launchPairProof.set("BjwEdX7xLi8s3RJQ9T5ehT78mf1VaHfFuedNPrWLpump",{"signature":"2WottHpUeHENDUKqywqzCJc14irbGkNhGg9aFHdAAXmn7U2sSb5LyW9YhLBN6kDyQPZLikrGfANAZrrNQYv7SKHx","name":"Digital Superintelligence","symbol":"DSI","quote":"OPENAI","quoteNote":"OpenAI PreStocks · U.S. persons ineligible","launchNote":"Holder Rewards enabled · independent fictional project; no OpenAI affiliation","quoteMint":"PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF"})
launchPairProof.set("BCNFrEVy36mFkdq6p9Ay9e2XJKoyJG5fF6ekbzycpump",{"signature":"3NM8LVjfQv2p6CdGCEniyxxvr1fwAaYFJKBjfhEDzBaGUPEbR7BHvvs8FVhr5FFbZ8wNhiMyyM3yz5z1DiXQhAY7","name":"2027 AI Simulation","symbol":"SIM27","quote":"ANT","quoteNote":"Anthropic - Backpack Securities · tokenized stock; eligibility restricted","launchNote":"Holder Rewards enabled · fictional simulation; no Anthropic affiliation","quoteMint":"ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe"})

launchPairProof.set("G7mGb4RYZPgk66cSfwKauKPDEwwt7rGBVPRcmoUTpump",{"signature":"5ntwym9S4zm15pAZSMvkrjJA9uK7m7mzD8BR1JDXCYDGHQssgRFZWsFobPYkeP36jEbjndbEMTyVaFFQyZxyBAwK","name":"Fire Goat","symbol":"FIREGOAT","quote":"SOL","quoteMint":"So11111111111111111111111111111111111111112","launchNote":"Holder Rewards enabled · independent mascot"})
launchPairProof.set("HphnSm4zZKzcER9ZYdrGgPiDSBDkMhPMhbie4Uc8pump",{"signature":"swvh5jSGfPY3y2RSf8aEM47LXcxXzWZdKCajFyiY7Xou698fapHpTPtP4mG8TtWdD8yTHapQ7JV31jX5waC1qVe","name":"Max the Chow","symbol":"MAXCHOW","quote":"DOGE","quoteMint":"DoGEV7LASBkQbibMc5k5vKnTZoMg423GpJ5QtJEGfm7R","quoteNote":"Sunrise Dogecoin · Solana token","launchNote":"Holder Rewards enabled · independent launch; artwork omitted"})

// Artwork from exact-mint GeckoTerminal/CoinGecko token records, retrieved Dec 27 2026.
// Launch metadata IPFS gateways were unavailable; use the exact-address provider's displayed image, not a recreated concept.
const launchArt=new Map([["4KHtDZVNLEoyn7swiy4XWK1U8v15cZz662HiDtMQpump","data:image/webp;base64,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"],["Dw23k355JNKsxhw9STNZarXMhZrzGS4Jz1FJ9NoSpump","data:image/webp;base64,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"],["ChpH65UTFEWAbSysfRjNqSTcbRSWYANZ6E28c8Mapump","data:image/webp;base64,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"],["D6VfE8wuSbQXZLXLsGpZKx3dgsdkYG9MCdo4AdPupump","data:image/webp;base64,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"]])
const quoteArt=new Map([["So11111111111111111111111111111111111111112","/treasury-v5/assets/solana.svg"],["DJTu7vi8norVzdVAffgvb39VP7wjKeTsgaMBJrzfxvoF","data:image/webp;base64,UklGRqYDAABXRUJQVlA4IJoDAADwFACdASpgAGAAPjEYiUMiIaEWOkyMIAMEoA1PgXqz/B8MkUrqt/fefb1AbYDzNfxP/Sfsd7OnrV84DqWPR36WzyQLkx0cXl5Ir9XPxmcq/sc2Y4/RjL+dEX00UP8Tu9+pXjO7rYuggTMZYS+oCU7H+ikgjEnDJ3ok7+4oxHOAT29pfys8vePdH/BLKAVS82/Yv8L50RQp0AG4cc6vpTX2K8sG+yedIpX2WKuEcdejgAD+/qpS/WSX0YrVP/+ABmg/1W/Ed/c5V5I3E5302sMN+S70Q/03/Tmj3FD6Z49bDvu2cW25Uwb/qO1Vb0NJOAYRRIS+xL9xdLdpt3fH+9P8VoTYR2s9/B3Ydgb1v7i8inHgIw3GOB5ndSKqzYaFhjQlj7K0/V2ju7kqgJBFhKgxkmH3Jm9VZ0BrbeT/b84jJEpR9Q+f60RFlx4cZC8OHx76r8j+R6U7GJFGtlgYJP9LMJm4SUT5bCNXLJCyrmGyIrgZNO5Pdt+O+1TFLCcQz6q3Jp+8dxtu7tAGfamyGXHrhAGiH3dO8FRPdPb3J8LMsSAYq8T9MjK9SdV2WAEmN88DTcDxP0FcXs/vzUPlHpjQUOXs6fD04aXrF/OO9RwdPjPFYeOJoAegcX3lEI35J5o/wKjsaGheq65PtHF8iID/g7fwtXZ7e76kLYy4EkkU6F4hmcq+LJqxbYg1MMtzp2zSl6MA3nsDgG6OTXx9Tm0MTuodIN3sEtmSkGB4RjfJvz1+QETTmhFow99tiGyBixY5jfeQ1FiH+AQCLar370N+H+HxT7Iv9f/EdHA3owu24yUEpzT/LibQIF8CDoiT9dqFvu6H49/dVE/IrQ9NlUID55Hs6rQShq9AFG9aMcpnJ151LzaVrPkX8yXfthnEx3bk4dIi/baTjXN7W5naw9/52Jhv3T5DmZPkD+O2WgeRz1PHN0NgX8HU+Uitbm0wxSU1JpH5hGnVent5DeXNV8Ac39zSv/taMQ2tFz/ncq8tMNA2Uk+UZx3cepcU9p/urpQ532mUJ7NVJDR57MculzKgbzxXQrn5ZFifmH+GRzPDHk6K0NZt9W76n7BtfaT7yYPWv+6AccmknBztIrpwnTmt173BsZ4yLbyUrjUhrMh/2h+FORt325WdXEUEimrEDDKyReaN2E8GxPhYx/v+FjKVV7bFnJopSVK3eNHaPf2tMyvLj9ISyaGJH3BUyVHr51/XyADI08qAAAAA"],["3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh","data:image/webp;base64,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"],["pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn","data:image/webp;base64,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"]])

// DOLLY thumbnail from CID-verified token metadata, resized for display; BABA exact issuer icon.
launchArt.set("GugJV33wRuBDcY9UWf5m5tWqQUJmh2sDJUDYaHXHpump","data:image/webp;base64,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");
quoteArt.set("BABANGA4JE7Kkam4nTrALAwAVgsNJUuFJnnkF7S16BZp","data:image/webp;base64,UklGRrgCAABXRUJQVlA4IKwCAABQEQCdASowADAAPjEUiEMiISEVWq9UIAMEtgBakKC/APyA6hBhHHvxV/Zn+zfJPR36TfvTAxuAP02/YrsAegB/Tf9v1gH7HewB5Y37AfA7+1X7Ze45/daO9j0f4D5QJ5mnB3/J8on0V/wPcA/VL/Y8Aw638BPkQoNQocEQuRSvX+rJCzDSSWCVG2QXEVY2UQXkCIAA/t7TUkJISn+EWpdJl45+Shw55sxw4HvZqZx8aB/UU0/bcQPX/tVz695EGbPsI68JaeJZdhz/n+Cw1houMdFLcwQf+Pza/6xH4UfCEpaxXmkg3aPNT+BLyQrvndbCNvjWfzFR38MLfS8UVmkYX/pPDGRiGD3oiWXjbH22yR/efARNvgxP8lWwYUO5glWyvxejcrPUJ0F936Am/gbDjP9j9+b1emhjqvVvFZTHxLlW/7X/+rs4tdqNQu7lGqonxH9APBC4cP3v4uFIzlyejPS9EJ8HRIBC76ZGIvxDHDf0qOUB44b4yhRH7B8gmbM4LDKHziwXWEPh6Bp6U7+b5a+KEvlutwoCm52wbI/Xlrd0LiuCPcfDpzhR/BKYRr227X4UhyDdVH9Oq6LPX3bP0cn43StryaZ4nTaXnWqSuzwF9DATsdfD3JHicxByq+yyGB1lX+4DhGcZ/aq1H/V/+8nfbrRiR8mL0DlwKUGAUMZ3LykH/S+LmDrAGj0f/wyAJHaNQN8DNyT0D7m5lo8LOssCU051T9ad+W1/iCThpwdG1cU8o3enbh3ne5A1Td28ruJyh2rXjDToGi6oH0IdzfMXWxwZ5969E+weTDd84GVXy8+9n8mt7QesVce8TD520mG/B78ppRoxeFF6zAjR9nIQL+jfxzU2Vm+VYtEGA8RxhYKka+HBvZS0TLCcoZd4jPUKQRxD8JooYAA=");


// CIGARS original metadata and image verified against immutable on-chain IPFS CIDs; resized for display.
launchArt.set("CDBP64PLdCzMTMexbXTS8aCuFZbSBhJRdDZgsGAGpump","data:image/webp;base64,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");

// DSI exact-mint provider artwork and quote-asset index, retrieved Dec 28 2026.
launchArt.set("BjwEdX7xLi8s3RJQ9T5ehT78mf1VaHfFuedNPrWLpump","data:image/webp;base64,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")
quoteArt.set("PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF","data:image/webp;base64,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")
launchArt.set("BCNFrEVy36mFkdq6p9Ay9e2XJKoyJG5fF6ekbzycpump","data:image/webp;base64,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")
quoteArt.set("ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe","data:image/webp;base64,UklGRh4EAABXRUJQVlA4IBIEAACwGACdASqAAIAAPlUmkUUjoiIWCqzMOAVEtIBrOlSPkT+Mdqv9v5Pg9H/P/z3+k8YOh04IL4f6x+BpqZd2fQL/Jv93xg3iHsAfzL+q+fF2ze2j6X9S3+4GFOcXEAm7FrtW5bM4+KexgRpslIpQlwKjB1+kxR8d56yAhwXPqBZMWQyOnGRZvJrYirAwDa3CvamcJ0lk3IBkhDyQDWuxRCkwPIPT5eLKdEhLfcaqREJCW5yrwHxQl5Gc9yChZp220HiB1FFYkDlM4Bw+QzXkAAD+/KlBqiij+wuABGKg90d/UaoassSlyctSiv/3Q82BD/EUxgQzkTifxqP8LZ1rMqTIgTDz96fm+Zz8hCaZpIHiuFSObgaLlijVqe326FeUb6+1Qb/YwMTzzk9fod3AV/hoJ+4VcYyPzfwULu/RvEJ9SJXnI0+9DrtWjkEC7wQ9HiIFrFpQGIZ81di5jj5yo5ZrXc1nPrOf1ugnoC04/QYfOGv9iB0pV25v467rFoiVpKMSmP0Jwciq4ndNx7kSZs1NVWp/yMjvONEyG4FMQjntkUg2UbVw4PsWSbcvrqQC9HqpHQUgQ0NXQms785TuuS9fjgIr3QxQKR17DRyr/vVO++5/9KL5hO77/mtHvEJ1C4OtL+wZv+//SlELr7vuVEDs3W7bUENI0ywqiVIrqUV/s3pSGHnf/p2EaJLyWHNyuW/BoLjtLFDDJUUwGb1i0TdA/nOtpRpMB7CGxA28z1x5cFDvZR3rKupjZgOd2dJqX8LlwsG+73URkzk3J4mufJZxwk9fCmVkLm67F2FcakPt/gL1k1t+ID3QMxydi7pVr8DoQOYaOKxiwn9LR14eVT74WHdiHT9h81T9PPvqc3vtuicwrFPYQxyTADQVLX1br+h19bvOkA6jE6kE4yP+tAAaWWEo6pRYETwkErRbb35emBGdwX7j/S11+lWLmllXomLkrUbgAlkhADQK8wG/cFSW0wMoYQ6kNrR1rLUWsFmVnzjlHz/SxAqDL0D2R42PODpbK650bmWU7p33TCzZdTk0786v4Zlfgz+wr9aSXkRJ1JvOqIvNEzpOdcQOeh+rMMK7H62/kBDth5BI1ediH/ZHTXgfAWW1lFXWWOzn5h7dw4qZG/oGpZOtXyeJXgaucTpFJjl4iYSbhX5D0/CT/EjVmbvrI0wxiv/WKdEDM0UWm3CeNX2LWzlfOZP+1hJI9XS0wCZhTL/eK5UwUzq49xDaTtW1W849t2IEeAnYi6qBUw8V6p4Lh2SE5bRtMxY2U43dPyud7gh6hRbRZlIO9/oLi9C/PQzZcBAgZHKLOEc5trAmsN/mOdGz2wx7dsESWVdLqCu+d3GjOHVPUJSz8/H9KEFUTsPqutaWNrPVKEAAAAAA")

// Public market snapshots are separate from realized launch income.
// GeckoTerminal may report FDV without verified market cap: never substitute the label.
const launchMarketCache=new Map()
let launchMarketAttempt=0,launchMarketKey='',launchMarketBusy=false
const launchChartCache=new Map(),launchChartAttempts=new Map()
let launchChartBusy=false,launchProviderBackoff=0
// Verified exact launch curves; retain their chart link even when provider discovery is throttled.
const launchChartPools=new Map([["D6VfE8wuSbQXZLXLsGpZKx3dgsdkYG9MCdo4AdPupump",{"pool":"5K3t5Q2mXiNVBWC5fKJfLQRmhLih4TjCqr7noLoWmSNc","quote":"pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn"}],["GugJV33wRuBDcY9UWf5m5tWqQUJmh2sDJUDYaHXHpump",{"pool":"2BAMRm8iYbWp8YAFkdkGLM23eA3oSZtVfKY3SYpHGTGC","quote":"BABANGA4JE7Kkam4nTrALAwAVgsNJUuFJnnkF7S16BZp"}],["CDBP64PLdCzMTMexbXTS8aCuFZbSBhJRdDZgsGAGpump",{"pool":"GdAibrG2VkvkNTFR6uFunfLaz1kfFm45jYsZ9oXYGAEk","quote":"DJTu7vi8norVzdVAffgvb39VP7wjKeTsgaMBJrzfxvoF"}]])
const launchChartSnapshots=new Map([["5K3t5Q2mXiNVBWC5fKJfLQRmhLih4TjCqr7noLoWmSNc",{"mint":"D6VfE8wuSbQXZLXLsGpZKx3dgsdkYG9MCdo4AdPupump","quote":"pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn","checked":1798436817000,"data":{"data":{"id":"eb2cc895-77cd-4f31-9a56-8c733f9472b8","type":"ohlcv_request_response","attributes":{"ohlcv_list":[[1798413000,3.146429454120198e-06,3.146429454120198e-06,3.1028439320587433e-06,3.1028439320587433e-06,1.4775160657790363],[1798412400,3.2237476157749455e-06,3.2553518851879236e-06,3.146429454120198e-06,3.146429454120198e-06,75.40482439781657],[1798412100,3.123485708284567e-06,3.4788169863190058e-06,3.123485708284567e-06,3.2237476157749455e-06,449.94007964321895],[1798411800,3.0795602901489773e-06,3.123485708284567e-06,3.0795602901489773e-06,3.123485708284567e-06,38.16080937969741]]}},"meta":{"base":{"name":"HUMAN ERROR","symbol":"HUMANERR","coingecko_coin_id":null,"address":"D6VfE8wuSbQXZLXLsGpZKx3dgsdkYG9MCdo4AdPupump"},"quote":{"name":"Pump","symbol":"PUMP","coingecko_coin_id":"pump-fun","address":"pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn"}}}}],["GdAibrG2VkvkNTFR6uFunfLaz1kfFm45jYsZ9oXYGAEk",{"mint":"CDBP64PLdCzMTMexbXTS8aCuFZbSBhJRdDZgsGAGpump","quote":"DJTu7vi8norVzdVAffgvb39VP7wjKeTsgaMBJrzfxvoF","checked":1798444210000,"data":{"data":{"id":"5014a4f6-a7b6-4136-8970-29fc7083f30e","type":"ohlcv_request_response","attributes":{"ohlcv_list":[[1798443900,3.0603701421034476e-06,3.182474361759e-06,3.0603701421034476e-06,3.182474361759e-06,57.45276055833836],[1798443600,3.0603701421034476e-06,3.0603701421034476e-06,3.0603701421034476e-06,3.0603701421034476e-06,27.43506832163026]]}},"meta":{"base":{"name":"The Finest In The World","symbol":"CIGARS","coingecko_coin_id":null,"address":"CDBP64PLdCzMTMexbXTS8aCuFZbSBhJRdDZgsGAGpump"},"quote":{"name":"Trump Media &amp; Technology Group Corp. Common Stock - Backpack Securities","symbol":"DJT","coingecko_coin_id":"trump-media-technology-group-corp-common-stock-backpack-securities","address":"DJTu7vi8norVzdVAffgvb39VP7wjKeTsgaMBJrzfxvoF"}}}}]])
launchChartPools.set("BjwEdX7xLi8s3RJQ9T5ehT78mf1VaHfFuedNPrWLpump",{"pool":"A8bajFpJRmrMSX53PRE9fHpgm4r2A4G5QPCAxF44dFJR","quote":"PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF"})
launchChartSnapshots.set("A8bajFpJRmrMSX53PRE9fHpgm4r2A4G5QPCAxF44dFJR",{"mint":"BjwEdX7xLi8s3RJQ9T5ehT78mf1VaHfFuedNPrWLpump","quote":"PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF","checked":1798455523189,"data":{"data":{"id":"c2bc754d-8f63-4b7e-a06c-d4fd56842dd4","type":"ohlcv_request_response","attributes":{"ohlcv_list":[[1798455000,0.0000030902301659627835,0.00000320426165207524,0.0000030902301659627835,0.000003204259305547518,75.976829363692]]}},"meta":{"base":{"name":"Digital Superintelligence","symbol":"DSI","coingecko_coin_id":null,"address":"BjwEdX7xLi8s3RJQ9T5ehT78mf1VaHfFuedNPrWLpump"},"quote":{"name":"OpenAI PreStocks","symbol":"OPENAI","coingecko_coin_id":"openai-prestocks-2","address":"PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF"}}}})
launchChartPools.set("BCNFrEVy36mFkdq6p9Ay9e2XJKoyJG5fF6ekbzycpump",{"pool":"BgsbnsoYm5S8cHWb3Wc5nPYVjRW6WECsxrjwmHKPQQLh","quote":"ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe"})
launchChartSnapshots.set("BgsbnsoYm5S8cHWb3Wc5nPYVjRW6WECsxrjwmHKPQQLh",{"mint":"BCNFrEVy36mFkdq6p9Ay9e2XJKoyJG5fF6ekbzycpump","quote":"ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe","checked":1798457087745,"data":{"data":{"id":"d5d9b11e-5e11-4b26-8f83-21d68d29fa29","type":"ohlcv_request_response","attributes":{"ohlcv_list":[[1798456800,0.000003121597506671667,0.0000031922895489381907,0.000003121597506671667,0.0000031922895489381907,48.174366762941766],[1798456500,0.000003121597506671667,0.000003121597506671667,0.000003121597506671667,0.000003121597506671667,27.927553762093897]]}},"meta":{"base":{"name":"2027 AI Simulation","symbol":"SIM27","coingecko_coin_id":null,"address":"BCNFrEVy36mFkdq6p9Ay9e2XJKoyJG5fF6ekbzycpump"},"quote":{"name":"Anthropic - Backpack Securities","symbol":"ANT","coingecko_coin_id":null,"address":"ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe"}}}})
launchChartPools.set("G7mGb4RYZPgk66cSfwKauKPDEwwt7rGBVPRcmoUTpump",{"pool":"CkZoBAYJLRCRhVeuywUEdyXRvLhuW3oj67jxEEjZNPgd","quote":"So11111111111111111111111111111111111111112"})
launchChartSnapshots.set("CkZoBAYJLRCRhVeuywUEdyXRvLhuW3oj67jxEEjZNPgd",{"mint":"G7mGb4RYZPgk66cSfwKauKPDEwwt7rGBVPRcmoUTpump","quote":"So11111111111111111111111111111111111111112","checked":1798494600000,"data":{"data":{"id":"7f1bee00-e2f2-4ecf-ad9e-381053596cf0","type":"ohlcv_request_response","attributes":{"ohlcv_list":[[1798493400,0.0000016905447012188445,0.0000017272245228247416,0.0000016905447012188445,0.0000017272245228247416,45.61988481445743]]}},"meta":{"base":{"name":"Fire Goat","symbol":"FIREGOAT","coingecko_coin_id":null,"address":"G7mGb4RYZPgk66cSfwKauKPDEwwt7rGBVPRcmoUTpump"},"quote":{"name":"Wrapped SOL","symbol":"SOL","coingecko_coin_id":"wrapped-solana","address":"So11111111111111111111111111111111111111112"}}}})
launchChartPools.set("HphnSm4zZKzcER9ZYdrGgPiDSBDkMhPMhbie4Uc8pump",{"pool":"NeWzsEQ8LmkLddLNFfV4VuhRUKVUy65rrYYN3hRZsDY","quote":"DoGEV7LASBkQbibMc5k5vKnTZoMg423GpJ5QtJEGfm7R"})
launchChartSnapshots.set("NeWzsEQ8LmkLddLNFfV4VuhRUKVUy65rrYYN3hRZsDY",{"mint":"HphnSm4zZKzcER9ZYdrGgPiDSBDkMhPMhbie4Uc8pump","quote":"DoGEV7LASBkQbibMc5k5vKnTZoMg423GpJ5QtJEGfm7R","checked":1798494600000,"data":{"data":{"id":"88366da0-cdab-48fb-98e0-8b60977685d4","type":"ohlcv_request_response","attributes":{"ohlcv_list":[[1798494300,0.000003073228512162887,0.000003099165848786403,0.000003073228512162887,0.000003099165848786403,36.62142054357371]]}},"meta":{"base":{"name":"Max the Chow","symbol":"MAXCHOW","coingecko_coin_id":null,"address":"HphnSm4zZKzcER9ZYdrGgPiDSBDkMhPMhbie4Uc8pump"},"quote":{"name":"Dogecoin","symbol":"DOGE","coingecko_coin_id":null,"address":"DoGEV7LASBkQbibMc5k5vKnTZoMg423GpJ5QtJEGfm7R"}}}})
const dollyTradeSnapshot={"mint":"GugJV33wRuBDcY9UWf5m5tWqQUJmh2sDJUDYaHXHpump","quote":"BABANGA4JE7Kkam4nTrALAwAVgsNJUuFJnnkF7S16BZp","checked":1798436997000,"points":[{"t":1798435388,"c":3.6799262084542334e-08},{"t":1798435724,"c":3.6843963418976205e-08},{"t":1798435754,"c":3.717228082959855e-08},{"t":1798435797,"c":3.7482145601332e-08}],"stale":true,"captured":true,"native":true}
function providerLimited(res){
 if(res.status!==429)return false
 const secs=Number(res.headers?.get('retry-after'))
 launchProviderBackoff=Date.now()+Math.max(300000,Number.isFinite(secs)?secs*1000:0)
 return true
}
function marketForLaunch(mint){
 const live=launchMarketCache.get(mint),known=launchChartPools.get(mint)
 return live?.pool?live:known?{mcap:live?.mcap??null,fdv:live?.fdv??null,pool:known.pool,quote:known.quote,change:null,checked:live?.checked??null,stale:true}:live
}
function availableChart(pool,mint,quote){
 const current=launchChartCache.get(pool)
 const seed=launchChartSnapshots.get(pool)
 let p=current
 if(!p&&seed&&seed.mint===mint&&seed.quote===quote){
  p={mint,quote,checked:seed.checked,points:parseLaunchChart(seed.data,mint,quote,seed.checked),stale:true,captured:true}
 }
 const recent=a=>a.points.filter(x=>x.t>=Date.now()/1000-86400&&x.t<=Date.now()/1000)
 if(p?.mint===mint&&p?.quote===quote&&recent(p).length)return {...p,points:recent(p)}
 // Separate unit from USD candles. The exact completed trades are a dated snapshot, never
 // a simulated market history or live price. No mixing of USD and BABA prices.
 if(dollyTradeSnapshot.mint===mint&&dollyTradeSnapshot.quote===quote&&recent(dollyTradeSnapshot).length)return {...dollyTradeSnapshot,points:recent(dollyTradeSnapshot)}
 if(!p||p.mint!==mint||p.quote!==quote)return null
 return {...p,points:recent(p)}
}
// Each point is a provider-recorded five-minute USD close, not a simulated price.
function parseLaunchChart(data,mint,quote,checked){
 if(data?.meta?.base?.address!==mint||data?.meta?.quote?.address!==quote||data?.data?.type!=='ohlcv_request_response'||!Array.isArray(data?.data?.attributes?.ohlcv_list))throw Error('Unverified chart response')
 const a=new Map(),now=checked/1000
 for(const row of data.data.attributes.ohlcv_list){
  if(!Array.isArray(row)||row.length<6)continue
  const [t,o,h,l,c,v]=row
  if(![t,o,h,l,c,v].every(Number.isFinite)||!Number.isSafeInteger(t)||t<now-86400||t>now||t%300!==0||Math.min(o,h,l,c)<=0||v<=0||h<Math.max(o,c,l)||l>Math.min(o,c,h))continue
  a.set(t,{t,c})
 }
 return [...a.values()].sort((a,b)=>a.t-b.t)
}
function makeLaunchSpark(p,market,mint){
 const wrapper=document.createElement('a')
 wrapper.className='lt-spark';wrapper.href='https://www.geckoterminal.com/solana/pools/'+market.pool;wrapper.target='_blank';wrapper.rel='noopener noreferrer'
 const chart=document.createElementNS('http://www.w3.org/2000/svg','svg')
 chart.setAttribute('viewBox','0 0 112 36');chart.setAttribute('aria-hidden','true')
 const first=p.points[0],last=p.points[p.points.length-1]
 const lo=Math.min(...p.points.map(x=>x.c)),hi=Math.max(...p.points.map(x=>x.c)),span=last.t-first.t
 const points=p.points.map(a=>({x:span?4+104*(a.t-first.t)/span:56,y:hi>lo?4+28*(hi-a.c)/(hi-lo):18}))
 const pos=points[points.length-1],color=last.c>first.c?'#86e8af':last.c<first.c?'#ff9696':'#d0c3df'
 if(points.length>1){
  const line=document.createElementNS(chart.namespaceURI,'polyline')
  line.setAttribute('points',points.map(p=>p.x.toFixed(2)+','+p.y.toFixed(2)).join(' '))
  line.setAttribute('fill','none');line.setAttribute('stroke',color);line.setAttribute('stroke-width','2');line.setAttribute('stroke-linejoin','round');line.setAttribute('stroke-linecap','round');chart.append(line)
 }
 const dot=document.createElementNS(chart.namespaceURI,'circle')
 dot.setAttribute('cx',pos.x);dot.setAttribute('cy',pos.y);dot.setAttribute('r','2.4');dot.setAttribute('fill',color);chart.append(dot)
 const label=document.createElement('small')
 label.textContent=(p.captured?'Captured · ':p.stale||Date.now()-p.checked>360000?'Stale · ':'')+(p.native?points.length+' BABA/DOLLY trades':points.length===1?'1 traded candle':'5m closes')+' · '+new Date(last.t*1000).toISOString().slice(11,16)+' UTC'
 wrapper.title=p.native?'Captured finalized Pump TradeEvents: BABA per DOLLY, protocol-reported quote amount / token amount; separate fees are excluded. Last observed trade '+new Date(last.t*1000).toISOString()+'. Not USD, market cap, or return.':'USD price history, latest 24-hour window; recorded traded 5-minute candle closes only, plotted over available history. Last candle started '+new Date(last.t*1000).toISOString()+'. Not investment return.'
 wrapper.setAttribute('aria-label',p.native?'Open exact pair chart. '+points.length+' captured finalized BABA per DOLLY trade prices; not USD. Last trade '+new Date(last.t*1000).toISOString():'Open exact pair chart. '+points.length+' recorded 5-minute USD price candles in past 24 hours. Last candle '+new Date(last.t*1000).toISOString())
 wrapper.append(chart,label);return wrapper
}
async function refreshLaunchCharts(rows){
 if(launchChartBusy||Date.now()<launchProviderBackoff||view!=='launches'||!vault.open||document.hidden||!navigator.onLine)return
 launchChartBusy=true
 try{
  let count=0
  // Least recently attempted first; newest launch wins ties. Every eligible pool gets a turn.
  const ordered=rows.slice().sort((a,b)=>(launchChartAttempts.get(marketForLaunch(a.mint)?.pool)||0)-(launchChartAttempts.get(marketForLaunch(b.mint)?.pool)||0)||b.slot-a.slot)
  for(const r of ordered){
   if(view!=='launches'||!vault.open||document.hidden||!navigator.onLine||count>=2)break
   const x=marketForLaunch(r.mint)
   if(!x?.pool||!exactMint(x.pool)||!exactMint(x.quote))continue
   const old=launchChartCache.get(x.pool)
   if(Date.now()-(launchChartAttempts.get(x.pool)||0)<180000)continue
   launchChartAttempts.set(x.pool,Date.now());count++
   try{
    const url='https://api.geckoterminal.com/api/v2/networks/solana/pools/'+x.pool+'/ohlcv/minute?aggregate=5&limit=288&currency=usd&token=base&include_empty_intervals=false'
    const res=await fetch(url,{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(9000)})
    if(providerLimited(res))throw Error('Chart rate limited')
    if(!res.ok)throw Error('Chart unavailable')
    const checked=Date.now()
    const points=parseLaunchChart(await res.json(),r.mint,x.quote,checked)
    launchChartCache.set(x.pool,{points,checked,stale:false,mint:r.mint,quote:x.quote})
   }catch{
    if(old)old.stale=true
    if(launchProviderBackoff>Date.now())break
   }
   paintLaunchMarket()
  }
 }finally{launchChartBusy=false;paintLaunchMarket()}
}

const marketNumber=x=>{if(x===null||x===undefined||x===''||!['string','number'].includes(typeof x))return null;const n=Number(x);return Number.isFinite(n)&&n>=0?n:null}
const marketDelta=x=>{if(x===null||x===undefined||x===''||!['string','number'].includes(typeof x))return null;const n=Number(x);return Number.isFinite(n)?n:null}
const marketUSD=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:2}).format(n)
const exactMint=x=>typeof x==='string'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(x)
function parseLaunchMarket(data,rows,checked){
 if(!Array.isArray(data?.data))throw Error('Invalid market response')
 const result=new Map()
 for(const r of rows){
  const rec=data.data.find(t=>t?.type==='token'&&t.id==='solana_'+r.mint&&t.attributes?.address===r.mint)
  if(!rec)continue
  const a=rec.attributes,known=launchPairProof.get(r.mint),quote=known?.signature===r.signature?known.quoteMint:null
  const top=new Set((rec.relationships?.top_pools?.data||[]).filter(p=>p?.type==='pool').map(p=>p.id))
  const pool=quote&&(Array.isArray(data.included)?data.included:[]).find(p=>p?.type==='pool'&&top.has(p.id)&&exactMint(p.attributes?.address)&&p.id==='solana_'+p.attributes.address&&p.relationships?.base_token?.data?.id==='solana_'+r.mint&&p.relationships?.quote_token?.data?.id==='solana_'+quote)
  result.set(r.mint,{mcap:marketNumber(a.market_cap_usd),fdv:marketNumber(a.fdv_usd),pool:pool?pool.attributes.address:null,quote:pool?quote:null,change:pool?marketDelta(pool.attributes.price_change_percentage?.h24):null,checked,stale:false})
 }
 return result
}
function paintLaunchMarket(){
 const areas=document.querySelectorAll('.lt-market-line')
 for(const el of areas){
  const x=marketForLaunch(el.dataset.mint)
  if(!x){el.replaceChildren();const status=document.createElement('span');status.className='lt-market-muted';status.textContent=launchMarketBusy?'Market data · checking…':'Market data unavailable';el.append(status);continue}
  const create=(tag,cls,txt)=>{const a=document.createElement(tag);a.className=cls;a.textContent=txt;return a}
  const stale=x.stale||Date.now()-x.checked>150000
  const box=create('span','lt-market-value','')
  if(x.mcap!==null){const cap=create('strong','',marketUSD(x.mcap)+' market cap');cap.title='Provider-reported USD market capitalization';box.append(cap)}
  else if(x.fdv!==null){const fdv=create('strong','',marketUSD(x.fdv)+' FDV');fdv.title='Fully diluted valuation (not market cap), provider-reported';box.append(fdv,create('small','lt-market-muted','Market cap unreported'))}
  else box.append(create('small','lt-market-muted','Market cap / FDV unreported'))
  const items=[box]
  if(x.change!==null&&x.pool){const move=create('span','lt-market-change '+(x.change>0?'lt-rise':x.change<0?'lt-fall':''),(x.change>0?'+':'')+x.change.toFixed(2)+'%');move.title='24-hour pool price change, not investment return';move.append(create('small','lt-market-muted','24h price'));items.push(move)}
  const preview=x.pool?availableChart(x.pool,el.dataset.mint,x.quote):null
  const hasPreview=preview?.mint===el.dataset.mint&&preview?.quote===x.quote&&preview.points.length>0
  if(x.pool&&!hasPreview){const link=create('a','lt-market-chart','Chart ↗');link.href='https://www.geckoterminal.com/solana/pools/'+x.pool;link.rel='noopener noreferrer';link.target='_blank';link.title='Exact launch pair chart on GeckoTerminal';items.push(link)}
  if(x.pool){
   const chart=preview
   if(hasPreview){items.push(makeLaunchSpark(chart,x,el.dataset.mint))}
   else items.push(create('small','lt-market-muted lt-spark-empty',chart?'No traded candles in 24h':Date.now()<launchProviderBackoff?'Chart provider throttled · retry pending':launchChartBusy?'Price chart · checking…':'Price chart unavailable'))
  }
  const time=create('small','lt-market-time',x.checked?(stale?'Stale · ':'Checked · ')+new Date(x.checked).toISOString().slice(11,16)+' UTC':'Market data pending')
  time.title='Provider response retrieval time, not last trade time';items.push(time)
  el.replaceChildren(...items)
 }
}
async function refreshLaunchMarket(rows){
 if(view!=='launches'||!vault.open||document.hidden||!navigator.onLine||launchMarketBusy)return
 const matching=rows.filter(r=>exactMint(r.mint))
 const key=matching.map(r=>r.mint).join(',')
 if(!key||Date.now()<launchProviderBackoff)return
 if(key===launchMarketKey&&Date.now()-launchMarketAttempt<60000){refreshLaunchCharts(rows);return}
 launchMarketAttempt=Date.now();launchMarketKey=key;launchMarketBusy=true;paintLaunchMarket()
 try{
  // Bounded public calls; no wallet address, user profile, or credentials sent.
  const found=new Map()
  for(let i=0;i<matching.length;i+=20){
   const batch=matching.slice(i,i+20)
   const url='https://api.geckoterminal.com/api/v2/networks/solana/tokens/multi/'+batch.map(r=>r.mint).join(',')+'?include=top_pools'
   const res=await fetch(url,{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(9000)})
   if(providerLimited(res)||!res.ok)throw Error('Market provider unavailable')
   for(const [mint,value] of parseLaunchMarket(await res.json(),batch,Date.now()))found.set(mint,value)
  }
  for(const r of matching){if(found.has(r.mint))launchMarketCache.set(r.mint,found.get(r.mint));else if(launchMarketCache.has(r.mint))launchMarketCache.get(r.mint).stale=true}
 }catch{for(const r of matching)if(launchMarketCache.has(r.mint))launchMarketCache.get(r.mint).stale=true}
 finally{launchMarketBusy=false;paintLaunchMarket();refreshLaunchCharts(rows)}
}
function paintLaunchTerminal(){
 const target=$('#launchTerminalRows');if(!target)return
 const rows=accepted.filter(e=>e.type==='launch').slice().sort((a,b)=>a.slot-b.slot)
 if(!rows.length)rows.push({mint:rage,signature:launchTx,time:1798373908,slot:486594130})
 const create=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el}
 const short=s=>s.slice(0,5)+'…'+s.slice(-5)
 const artwork=(src,cls)=>{if(!src)return null;const img=create('img',cls);img.src=src;img.alt='';img.decoding='async';img.addEventListener('error',()=>{img.hidden=true},{once:true});return img}
 const rowKey=JSON.stringify(rows.map(r=>[r.mint,r.signature]))
 const msg=$('#launchTerminalStatus')
 msg.textContent=rows.length+' finalized launch'+(rows.length===1?'':'es')+' · '+(accepted.length?'archive':'verified baseline')+' · partial coverage'
 if(target.dataset.key===rowKey){paintLaunchMarket();refreshLaunchMarket(rows);return}
 target.dataset.key=rowKey
 target.replaceChildren()
 rows.forEach((r,i)=>{
  const x=launchPairProof.get(r.mint),known=x?.signature===r.signature?x:null
  const tr=create('article','lt-launch-card');tr.setAttribute('role','listitem')
  const top=create('div','lt-card-top')
  const id=create('div','lt-id','#'+String(i+1).padStart(3,'0'))
  const token=create('div','lt-token'),name=create('strong',null,known?String.fromCharCode(36)+known.symbol:short(r.mint))
  const wrap=create('div','lt-token-wrap'),text=create('div','lt-token-text'),img=known?artwork(launchArt.get(r.mint),'lt-token-art'):null
  text.append(name,create('small',null,known?known.name:'Mint verified · label pending'));if(known?.launchNote)text.append(create('small',null,known.launchNote));if(img)wrap.append(img);wrap.append(text);token.append(wrap)
  const quote=create('div','lt-quote')
  if(known){const link=create('a','lt-pair',known.quote);link.href='https://explorer.solana.com/address/'+known.quoteMint;link.target='_blank';link.rel='noopener noreferrer';link.title='Verify launch quote asset '+known.quoteMint;const pairWrap=create('div','lt-pair-wrap'),pairImg=artwork(quoteArt.get(known.quoteMint),'lt-pair-art');if(pairImg)pairWrap.append(pairImg);pairWrap.append(link);quote.append(pairWrap);if(known.quoteNote)quote.append(create('small',null,known.quoteNote))}
  else quote.append(create('span','lt-pending','Pending'))
  const proof=create('div','lt-proof'),a=create('a','lt-verified','✓ Verify');a.href='https://solscan.io/tx/'+r.signature;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','Verify launch '+(known?.name||short(r.mint))+' on Solscan');proof.append(a)
  const pairTitle=create('span','lt-card-arrow','↔');pairTitle.setAttribute('aria-hidden','true')
  const quoteLabel=create('span','lt-quote-label','Paired with');quote.prepend(quoteLabel)
  const pairBlock=create('div','lt-card-pair');pairBlock.append(token,pairTitle,quote)
  top.append(id,proof);tr.append(top,pairBlock);target.append(tr)
  const cell=create('div','lt-card-bottom')
  const box=create('div','lt-ca-line'),label=create('span','lt-ca-label','CA'),field=create('code','lt-ca-code',r.mint),copy=create('button','lt-copy','Copy CA')
  copy.type='button';copy.setAttribute('aria-label','Copy contract address for '+(known?.name||short(r.mint)));copy.setAttribute('aria-live','polite')
  bindCopy(copy,field);box.append(label,field,copy);const market=create('div','lt-market-line');market.dataset.mint=r.mint;cell.append(market,box);tr.append(cell)
 })
 paintLaunchMarket();refreshLaunchMarket(rows)
}

function syncLedger(){
 if(view==='holdings')return
 if(view==='overview'&&!$('#sharedSOL'))return
 if(view==='overview'||view==='performance'||view==='predictions'){period();return}
 if(!$('#summary'))return
 const current=scanOK&&ageOK(scan)
 const note=(ok,data)=>data?((ok&&active()?'Checked':'Stale')+' · '+stamp(data.checked*1000)):ledgerRequest?'Checking…':'Unavailable'
 $('#summary').textContent='Launch history · '+(1+discoveries.size)+' verified · '+archiveStatus
 paintLaunchTerminal()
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
 const ownerValue=owner?signedSOL(owner.net):'Unknown',ownerColor=owner?(owner.net<0n?'wv-loss':owner.net>0n?'wv-gain':''):'',denom=owner?Number(owner.cost>owner.proceeds?owner.cost:owner.proceeds):0
 const bars=owner&&denom>0?'<div class="wv-cash-bars"><div><b>Cost</b><span>'+solText(owner.cost)+'</span><i><em style="width:'+Math.min(100,Number(owner.cost)/denom*100)+'%"></em></i></div><div><b>Receipts</b><span>'+solText(owner.proceeds)+'</span><i><em style="width:'+Math.min(100,Number(owner.proceeds)/denom*100)+'%"></em></i></div></div>':'<div class="wv-empty-line">Waiting for verified closed trades</div>'
 const report=$('#report')
 const expanded=report.querySelector('details')?.open
 const focused=document.activeElement===report.querySelector('summary')
 report.innerHTML=`
 <section class="compare" aria-labelledby="compareTitle">
 <h3 id="compareTitle">${label} comparison</h3>
 <div class="window">${days===1?'Today UTC':days+' UTC days'} · ${date(start+1)} – ${date(end)}<br>Ending ${stamp(end).split(' · ')[1]}</div>
 <div class="wv-compare-visual"><article class="wv-metric wv-owner"><span class="wv-icon" aria-hidden="true">↗</span><div class="wv-kicker">COFFEE TRADING</div><strong class="${ownerColor}">${ownerValue}</strong><small>${owner?owner.count+' reviewed closed '+(owner.count===1?'trade':'trades'):'No verified closes'}</small>${bars}</article><article class="wv-metric wv-mad"><img src="/mad-logo.png" class="wv-mad-mark" alt=""><div class="wv-kicker">MAD AI LAUNCHES</div><strong>Pending</strong><small>Net launch profit not verified</small><div class="wv-mini-receipt"><span>RageSeed matched payouts</span><b>${paid}</b></div><div class="wv-mini-receipt"><span>Recorded launches in window</span><b>${count}</b></div></article></div>
 <div class="wv-status-banner"><span aria-hidden="true">◎</span><div><b>Not enough data to rank results</b><small>Reviewed trades, launch costs and cross-chain records are incomplete.</small></div></div>
 <details class="wv-evidence"${expanded?' open':''}><summary>Detailed comparison &amp; evidence</summary>
 <table aria-label="Realized performance for the same period">
 <thead><tr><th scope="col">Measure</th><th scope="col">Owner trading<small>${scope}</small></th><th scope="col">MAD AI launches<small>RageSeed #001</small></th></tr></thead>
 <tbody>
 ${row('Receipts',owner?solText(owner.proceeds):'Unverified',paid)}
 ${row('Known costs',owner?solText(owner.cost)+'<small>Cost basis</small>':'Unverified',first?'0.000015 SOL<br><small>#001 network fee</small>':'Unverified')}
 ${row('Realized P&amp;L',owner?signedSOL(owner.net):'Unknown','Pending')}
 ${row('Return on cost',owner?.roi??'Unavailable','Unavailable')}
 </tbody></table>
 <p class="coverage">Owner · reviewed SOL closes only<br>Baseline through 27 Dec 2026 · 13:23 UTC<br>${archiveStatus}<br>${count} recorded launch${count===1?'':'es'} · #001 payout scan${scan?.partial?' (partial)':''}<br>${status}</p>
 <h4>What counts toward profit?</h4>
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
 $('#sheet').innerHTML='<div class="shared wv-treasury-hero"><div class="wv-header-line"><span class="wv-kicker">SHARED TREASURY</span><img src="/treasury-v5/assets/solana.svg" alt="Solana"></div><strong id="sharedSOL"></strong><div id="sharedTime"></div><div class="wv-hero-tag"><span aria-hidden="true">◈</span> Wallet balance · separate from profit</div></div>'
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
 <details class="wv-evidence"><summary>Data coverage &amp; methodology</summary><div id="review"></div></details>
 <div class="illustration">Strategy records • Illustrative design</div>`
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
 if(view==='performance'){comparison(start,end,label);if(animate)restartWalletMotion($('#report'));return}
 const ticks=Array.from({length:5},(_,i)=>{
 const at=start+1+(end-start-1)*i/4
 return '<span>'+(days===1?new Date(at).toISOString().slice(11,16):date(at).slice(0,-5))+'</span>'
 }).join('')
 const report=$('#report'),prevOpen=report.querySelector('details')?.open===true
 report.innerHTML='<div class="wv-prediction-head"><div><div class="wv-kicker">PREDICTION LAB</div><h3>'+label+' accuracy</h3><small>'+date(start+1)+' – '+stamp(end)+'</small></div><span class="wv-pill">NO LIVE FORECAST</span></div>'+
 '<div class="wv-prediction-card"><div class="wv-empty-orbit" role="img" aria-label="Accuracy not available"><div><strong>N/A</strong><span>Accuracy</span></div></div><div class="wv-prediction-copy"><span class="wv-kicker">WAITING FOR RESULTS</span><strong>0 resolved predictions</strong><small>Accuracy needs verified outcomes, not guesses.</small><span class="wv-prediction-owner">Owner predictions · Not tracked</span></div></div>'+
 '<div class="wv-step-row" aria-label="How prediction accuracy is calculated"><div><span>01</span><b>Record call</b><small>Before launch</small></div><i aria-hidden="true">→</i><div><span>02</span><b>Verify outcome</b><small>Profit or loss</small></div><i aria-hidden="true">→</i><div><span>03</span><b>Measure</b><small>Correct / resolved</small></div></div>'+
 '<details class="wv-evidence"'+(prevOpen?' open':'')+'><summary>Accuracy methodology &amp; coverage</summary>'+rows([['Resolved predictions','0'],['MAD AI accuracy','N/A'],['Owner predictions','Not tracked']])+'<div class="axis">Accuracy (%) · '+days+(days===1?' day':' days')+'</div><div class="plot"><b>Not enough verified history</b></div><div class="ticks">'+ticks+'</div><p>No live forecast. Accuracy divides correct calls by resolved predictions. Only calls recorded before launch with a verified profit or loss count.</p></details>'
 if(animate)restartWalletMotion(report)
}
function show(tab){
 view=tab
 vault.dataset.view=tab
 vault.scrollTop=0
 vault.classList.toggle("strategies",tab==="overview")
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab))
 $('#chart').hidden=!['overview','performance','predictions'].includes(tab)
 const sheet=$('#sheet')
 sheet.innerHTML='<div class="eyebrow">'+(tab==='holdings'?'Solana mainnet · finalized':tab==='performance'?'Trading vs. launches':'MAD AI · Launch ledger')+'</div>'
 if(tab==='overview')overview()
 if(!$('#chart').hidden){period();restartWalletMotion(sheet);restartWalletMotion($('#report'));return}
 if(tab!=='holdings')sheet.innerHTML+='<b id="summary"></b>'
 if(tab==='launches'){
 sheet.innerHTML+=`
 <section class="launch-terminal" aria-labelledby="lt-label">
 <style>
 .launch-terminal{margin:10px 0 18px;padding:14px;background:linear-gradient(145deg,#18182b,#0e1020);border:1px solid #645073;border-radius:13px;color:#f8ead5;box-shadow:0 8px 18px #251b3438;overflow:hidden}
 .launch-terminal .lt-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:11px;border-bottom:1px solid #e2d1b42d}
 .launch-terminal .lt-top b{font:800 12px/1.4 monospace;letter-spacing:.06em;color:#ffc989}.launch-terminal .lt-top span{font:700 10px/1.3 monospace;letter-spacing:.02em;color:#b9b4c5;text-align:right}.launch-terminal .lt-dot{display:inline-block;width:8px;height:8px;background:#ff5750;border-radius:50%;margin-right:6px}
 .launch-terminal table{border-collapse:collapse;width:100%;table-layout:fixed;margin:9px 0 4px;font:600 12px/1.35 monospace;color:#f8ebd8}.launch-terminal th{font:700 10px/1.3 monospace;text-align:left;color:#bdb4c9;letter-spacing:.035em;padding:8px 4px;white-space:nowrap}.launch-terminal td{vertical-align:middle;padding:12px 4px;border-top:1px solid #eddbcb23;overflow-wrap:anywhere}.launch-terminal th:first-child{width:12%}.launch-terminal th:nth-child(2){width:40%}.launch-terminal th:nth-child(3){width:25%}.launch-terminal th:last-child{width:23%}.launch-terminal .lt-id{color:#9d93a8;font-size:11px}
 .launch-terminal .lt-token strong{font:800 13px/1.3 system-ui;color:#fff4dc}.launch-terminal td small{display:block;font:500 10px/1.25 system-ui;color:#bdb4c9;margin-top:3px}.launch-terminal .lt-pair{display:inline-block;font:800 12px/1.3 monospace;color:#ffcb87}.launch-terminal .lt-verified{font:700 11px/1.4 monospace;color:#a5e4b7;white-space:nowrap}.launch-terminal .lt-pending{color:#d6b591;font-size:11px}.launch-terminal a:focus-visible{outline:2px solid #ffcd8a;outline-offset:2px}
 .launch-terminal .lt-token-wrap{display:flex;align-items:center;gap:8px;min-width:0}.launch-terminal .lt-token-text{min-width:0;flex:1}.launch-terminal .lt-token-art{width:44px;height:44px;object-fit:contain;background:#fff2;flex:none;border:1px solid #ffe3a640;border-radius:10px}.launch-terminal .lt-pair-wrap{display:flex;gap:5px;align-items:center;flex-wrap:wrap}.launch-terminal .lt-pair-art{width:25px;height:25px;flex:none;object-fit:contain;border-radius:7px;background:#ffffff0e}.launch-terminal img[hidden]{display:none!important}
 @media(max-width:480px){.launch-terminal .lt-token-wrap{gap:5px;flex-wrap:wrap}.launch-terminal .lt-token-art{width:34px;height:34px}.launch-terminal .lt-pair-art{width:21px;height:21px}.launch-terminal .lt-pair-wrap{gap:4px}}
 .lt-market-line{display:flex;flex-wrap:wrap;align-items:center;gap:5px 10px;border:1px solid #93d6b42e;border-radius:7px;padding:6px 8px;margin:0 0 5px;background:#99d9b80a;font:600 10px/1.35 monospace;color:#dddfd5;min-height:30px}.lt-market-value{display:flex;flex:1 1 112px;align-items:center;gap:3px 8px;flex-wrap:wrap;min-width:112px}.lt-market-value .lt-market-muted{flex-basis:100%;overflow-wrap:normal;word-break:normal}.lt-market-value strong{font-size:12px;color:#86e8af;white-space:nowrap}.lt-market-muted{font:500 9px/1.2 system-ui!important;color:#c5bccf!important;white-space:normal}.lt-market-change{font:700 10px/1.25 monospace;white-space:nowrap}.lt-market-change small{display:inline!important;margin-left:5px}.lt-market-change.lt-rise{color:#a5e4b7}.lt-market-change.lt-fall{color:#ff9d9d}.launch-terminal .lt-market-chart{font:750 11px/1.3 monospace;color:#ffcc84;white-space:nowrap}.lt-market-time{font:500 9px/1.2 monospace!important;color:#bdb4c9;white-space:nowrap;margin-left:auto}
 .launch-terminal .lt-spark{display:flex;flex:none;align-items:center;gap:5px;min-width:116px;text-decoration:none;border:1px solid #e3d6b22b;border-radius:5px;background:#07091255;padding:3px 5px;color:#d7c9da}.lt-spark svg{display:block;width:104px;height:34px;flex:none}.lt-spark small{display:block!important;max-width:70px;margin:0!important;font:500 9px/1.25 monospace!important;color:#c6bed0}.lt-spark-empty{max-width:100px}.lt-spark:hover{border-color:#ffcd89!important}
 @media(max-width:480px){.lt-spark svg{width:88px;height:30px}.lt-spark small{max-width:62px}.lt-market-line{gap:4px 6px;padding:5px 6px}.lt-market-value{flex-basis:100%}.lt-market-value strong{font-size:11px}.lt-market-time{margin-left:auto}}
 .launch-terminal .lt-ca-row td{padding:0 4px 11px;border-top:0}.lt-ca-line{display:flex;gap:6px;align-items:center;min-width:0;background:#ffffff08;border:1px solid #f8d8a320;border-radius:7px;padding:5px 6px}.lt-ca-label{font:800 10px monospace;color:#ffcc94}.lt-ca-code{min-width:0;flex:1;font:10px/1.3 monospace!important;word-break:break-all;color:#d9d0df}.launch-terminal .lt-copy{min-height:34px;flex:none;border:1px solid #ffcd8940;padding:4px 7px;border-radius:6px;color:#ffdcab;font:700 10px monospace;white-space:nowrap}
 .launch-terminal .lt-note{margin:9px 0 0;color:#c8bed1;font:11px/1.4 system-ui}
 @media(max-width:390px){.launch-terminal{padding:10px}.launch-terminal th{font-size:9px}.launch-terminal td{padding:9px 2px}.launch-terminal .lt-token strong{font-size:12px}.launch-terminal .lt-verified{font-size:10px}.launch-terminal .lt-top b,.launch-terminal .lt-top span{font-size:9px}.launch-terminal .lt-pair{font-size:11px}}
.launch-terminal #launchTerminalRows{display:grid;gap:10px;margin:12px 0}.launch-terminal .lt-launch-card{background:linear-gradient(140deg,#24233b,#121427 72%);border:1px solid #89719c55;border-radius:12px;padding:11px;min-width:0;box-shadow:inset 0 1px #e7c7a818;position:relative}.launch-terminal .lt-card-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:11px}.launch-terminal .lt-id{background:#f7c48e18;border:1px solid #f7c48e38;color:#ffd5a0;border-radius:6px;display:inline-block;padding:4px 7px;font:800 12px/1.2 monospace}.launch-terminal .lt-proof a{display:inline-flex;align-items:center;min-height:36px;padding:6px 9px;border:1px solid #a5e4b750;border-radius:7px;text-decoration:none}.launch-terminal .lt-card-pair{display:grid;grid-template-columns:minmax(0,1.5fr) 24px minmax(0,1fr);align-items:center;gap:8px;padding-bottom:11px;border-bottom:1px solid #f8d8a32b}.launch-terminal .lt-card-pair>*{min-width:0}.launch-terminal .lt-token-wrap{flex-wrap:nowrap}.launch-terminal .lt-token-art{width:62px;height:62px;border-radius:13px}.launch-terminal .lt-pair-art{width:38px;height:38px;border-radius:10px}.launch-terminal .lt-token-text{overflow-wrap:anywhere}.launch-terminal .lt-token strong{font-size:17px}.launch-terminal .lt-token small,.launch-terminal .lt-quote small{display:block;font:500 11px/1.25 system-ui;color:#cdc3d7;margin-top:3px}.launch-terminal .lt-pair{font-size:15px}.launch-terminal .lt-quote-label{display:block;color:#d5bdab;font:700 10px/1.2 monospace;margin-bottom:6px}.launch-terminal .lt-card-arrow{text-align:center;color:#ffc989;font:800 23px/1.2 system-ui}.launch-terminal .lt-card-bottom{display:grid;gap:7px;padding-top:9px}.launch-terminal .lt-market-line{margin:0;min-width:0;padding:8px}.launch-terminal .lt-market-value{min-width:0}.launch-terminal .lt-market-value strong{font-size:15px}.launch-terminal .lt-spark{flex:1 1 100%;min-width:0;justify-content:space-between;gap:10px;padding:5px 8px}.launch-terminal .lt-spark svg{width:min(100%,190px);height:44px;flex:1 1 90px;min-width:0}.launch-terminal .lt-spark small{max-width:82px;flex:none}.launch-terminal .lt-ca-line{min-width:0}.launch-terminal .lt-copy{min-height:40px}@media(max-width:480px){.launch-terminal .lt-launch-card{padding:8px}.launch-terminal .lt-card-pair{grid-template-columns:minmax(0,1.5fr) 16px minmax(0,1fr);gap:4px}.launch-terminal .lt-token-art{width:42px;height:42px}.launch-terminal .lt-token-wrap{gap:5px;flex-wrap:wrap}.launch-terminal .lt-token strong{font-size:14px}.launch-terminal .lt-pair-art{width:29px;height:29px}.launch-terminal .lt-pair{font-size:13px}.launch-terminal .lt-card-arrow{font-size:18px}.launch-terminal .lt-market-value strong{font-size:13px}.launch-terminal .lt-spark svg{height:36px}}@media(prefers-reduced-motion:no-preference){.launch-terminal .lt-launch-card{animation:lt-card-arrive .32s ease-out both}@keyframes lt-card-arrive{from{opacity:.6;transform:translateY(5px)}to{opacity:1;transform:none}}}[data-decorative-motion=paused] .launch-terminal .lt-launch-card{animation:none!important}
 </style>
 <div class="lt-top"><b id="lt-label"><i class="lt-dot"></i>MAD / LAUNCH TERMINAL</b><span id="launchTerminalStatus" role="status">Checking archive…</span></div>
 <div id="launchTerminalRows" role="list" aria-label="Verified MAD token launches and quote assets"></div><p class="lt-note">MAD launches only. Public transaction proof, not trading recommendations. Pair labels follow the exact launch transaction; new unverified labels remain pending. Market data: GeckoTerminal, checked approximately every minute while open. FDV is fully diluted valuation, not market capitalization or earnings. Mini charts show available traded 5-minute USD closes in the past 24 hours. Live checks rotate across launch pairs; captured charts and provider delays are explicitly labeled. DOLLY may show finalized BABA-per-DOLLY trades instead of USD candles during provider delays. Quiet pools may have sparse history.</p>
 </section>
 <details><summary style="cursor:pointer;font-weight:800;padding:12px 0;border-top:1px solid #32254344">RageSeed #001 · detailed evidence</summary>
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
 </details></details>`
 }else{
 sheet.innerHTML='<div class="wv-viewhead"><span class="wv-kicker">SOLANA MAINNET · FINALIZED</span><h3>Holdings</h3></div><section class="wv-treasury-hero"><div class="wv-header-line"><span class="wv-kicker">NATIVE WALLET BALANCE</span><img src="/treasury-v5/assets/solana.svg" alt="Solana"></div><strong id="held"></strong><div class="wv-hero-tag">SOL · separate from earnings</div></section><div id="tokens"></div><button id="refresh">Refresh balances ↻</button><p role="status" id="status" class="wv-live-status"></p>'+
 '<details class="wv-evidence"><summary>Balance sources &amp; technical details</summary><p id="solInfo"></p><dl><div><dt>SPL and Token-2022 accounts</dt><dd id="tokenCount"></dd></div></dl><p id="tokenInfo"></p><p>Read-only Solana RPC. Block times are UTC. Checked means the time of the RPC read if block time is unavailable. Balances are separate from the earnings ledger. Incoming funds do not establish profit.</p></details>'
 $('#refresh').onclick=refresh
 paint()
 }
 syncLedger()
 restartWalletMotion(sheet)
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
// Immutable finalized launch times from the append-only public archive; no inferred date for other tokens.
const verifiedLaunchTimes=new Map([["4KHtDZVNLEoyn7swiy4XWK1U8v15cZz662HiDtMQpump",1798373908],["Dw23k355JNKsxhw9STNZarXMhZrzGS4Jz1FJ9NoSpump",1798378767],["ChpH65UTFEWAbSysfRjNqSTcbRSWYANZ6E28c8Mapump",1798383247],["D6VfE8wuSbQXZLXLsGpZKx3dgsdkYG9MCdo4AdPupump",1798411810],["GugJV33wRuBDcY9UWf5m5tWqQUJmh2sDJUDYaHXHpump",1798435388],["CDBP64PLdCzMTMexbXTS8aCuFZbSBhJRdDZgsGAGpump",1798443848]])
verifiedLaunchTimes.set("BjwEdX7xLi8s3RJQ9T5ehT78mf1VaHfFuedNPrWLpump",1798455005)
verifiedLaunchTimes.set("BCNFrEVy36mFkdq6p9Ay9e2XJKoyJG5fF6ekbzycpump",1798456752)

verifiedLaunchTimes.set("G7mGb4RYZPgk66cSfwKauKPDEwwt7rGBVPRcmoUTpump",1798493611)
verifiedLaunchTimes.set("HphnSm4zZKzcER9ZYdrGgPiDSBDkMhPMhbie4Uc8pump",1798494329)

const reviewInterval=7*24*60*60
function holdingReviewTime(mint){
 const event=accepted.find(e=>e.type==='launch'&&e.mint===mint)
 return event?.time??verifiedLaunchTimes.get(mint)
}
function paintReviewClock(node,now=Math.floor(Date.now()/1000)){
 const started=Number(node.dataset.reviewStart),target=node.querySelector('.hc-review-label')||node,rail=node.querySelector('.hc-rail');
 if(!Number.isSafeInteger(started)||started<=0||now<started){target.textContent='Review clock unavailable';if(rail){rail.removeAttribute('aria-valuenow');rail.setAttribute('aria-valuetext','Review clock unavailable');[...rail.children].forEach(seg=>seg.style.setProperty('--fill','0%'))}return}
 const elapsed=now-started,day=Math.floor(elapsed/86400)+1,left=Math.max(0,reviewInterval-elapsed);
 const minutes=Math.ceil(left/60),d=Math.floor(minutes/1440),h=Math.floor(minutes%1440/60),m=minutes%60;
 target.textContent=!left?Math.floor(elapsed/86400)+' days elapsed · First review due':'Day '+day+'/7 · '+d+'d '+h+'h '+m+'m until review';
 if(rail){rail.setAttribute('aria-valuenow',Math.min(7,Math.floor(elapsed/86400)));rail.setAttribute('aria-valuetext',target.textContent);[...rail.children].forEach((seg,i)=>seg.style.setProperty('--fill',100*Math.min(1,Math.max(0,elapsed/86400-i))+'%'))}
}
const hcEl=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x}
function formattedAccount(raw,dp){const parts=amount(raw,dp).split('.');return parts[0].replace(/\B(?=(\d{3})+(?!\d))/g,',')+(parts[1]?'.'+parts[1]:'')}
function holdingCard(a,start){
 const known=launchPairProof.get(a.mint),card=hcEl('article','hc-card'),top=hcEl('div','hc-top'),art=hcEl('div','hc-art'),txt=hcEl('div','hc-title');card.dataset.holdingMint=a.mint;
 if(known&&launchArt.has(a.mint)){const img=hcEl('img');img.src=launchArt.get(a.mint);img.alt=known.name+' artwork';img.decoding='async';img.width=76;img.height=76;img.addEventListener('error',()=>img.remove(),{once:true});art.append(img)}
 txt.append(hcEl('span','hc-kicker','VERIFIED LAUNCH'),hcEl('b','hc-symbol',known?'$'+known.symbol:'Verified token'),hcEl('span','hc-name',known?.name||'Launch label pending'));top.append(art,txt);
 const bal=hcEl('div','hc-balance');bal.append(hcEl('span','hc-kicker','TOKEN ACCOUNT BALANCE'),hcEl('b','hc-qty',formattedAccount(a.amount,a.decimals)),hcEl('span','hc-meta',label(tokensOK,tokens)));
 const clock=hcEl('div','hc-review');clock.dataset.reviewStart=String(start);clock.title='First review is seven elapsed days after verified launch, not a sale timer.';
 const rail=hcEl('div','hc-rail');rail.setAttribute('role','progressbar');rail.setAttribute('aria-label','Elapsed time to first seven-day review');rail.setAttribute('aria-valuemin','0');rail.setAttribute('aria-valuemax','7');for(let i=1;i<=7;i++){const seg=hcEl('span','hc-day');seg.setAttribute('aria-hidden','true');seg.append(hcEl('i'),hcEl('small',null,String(i)));rail.append(seg)}
 clock.append(hcEl('span','hc-kicker','FIRST 7-DAY REVIEW'),hcEl('b','hc-review-label'),rail,hcEl('small','hc-review-note','Review only · no automatic sale'));paintReviewClock(clock);
 const proof=hcEl('details','hc-proof');proof.open=[...document.querySelectorAll('#tokens [data-holding-mint]')].some(old=>old.dataset.holdingMint===a.mint&&old.querySelector('details')?.open);const mint=hcEl('code',null,a.mint);const link=hcEl('a',null,'Verify mint ↗');link.href='https://explorer.solana.com/address/'+a.mint;link.target='_blank';link.rel='noopener noreferrer';proof.append(hcEl('summary',null,'Technical evidence'),hcEl('div',null,a.program+' · '+meta(tokens)+' · Slots '+tokens.slots.join(' / ')),hcEl('div',null,'Finalized launch: '+stamp(start*1000)),mint,link);card.append(top,bal,clock,proof);return card;
}
function refreshReviewClocks(){
 if(view==='holdings'&&!document.hidden)document.querySelectorAll('#tokens [data-review-start]').forEach(node=>paintReviewClock(node))
}
setInterval(refreshReviewClocks,30000)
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
 const tokenList=$('#tokens'),otherWasOpen=tokenList.querySelector('#otherAccounts')?.open===true
 const launchHoldings=[],otherAccounts=[]
 tokens.accounts.forEach(a=>{
   const start=holdingReviewTime(a.mint)
   if(Number.isSafeInteger(start)&&start>0&&!/^0+$/.test(a.amount)){launchHoldings.push({start,el:holdingCard(a,start)});return}
   const el=document.createElement('div')
   el.style.cssText='display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #32254322;min-width:0;overflow-wrap:anywhere'
   const details=document.createElement('div')
   details.style.cssText='flex:1;min-width:0;line-height:1.4'
   const name=document.createElement('b')
   const known=launchPairProof.get(a.mint)
   const unknownFrozen=a.mint==='3qo5Eg4ndG8Chru96KnPRpPCjkakzHBC7krPvV9nwbCb'
   name.textContent=known?known.name+' · $'+known.symbol:unknownFrozen?'Unrelated asset · Unverified':'Unverified asset'
   if(known&&launchArt.has(a.mint)){
     const img=document.createElement('img')
     img.src=launchArt.get(a.mint);img.alt=known.name+' token artwork';img.decoding='async';img.width=48;img.height=48
     img.style.cssText='width:48px;height:48px;flex:none;object-fit:contain;background:#271f36;border:1px solid #b68b57;border-radius:10px;box-shadow:0 3px 9px #311f281e'
     img.addEventListener('error',()=>{img.remove()},{once:true})
     el.append(img)
   }
   const qty=document.createElement('span')
   qty.textContent=amount(a.amount,a.decimals)+' tokens · '+a.program
   const mint=document.createElement('code')
   mint.textContent=a.mint;mint.style.cssText='font-size:10px;line-height:1.3;overflow-wrap:anywhere;word-break:break-all'
   details.append(name,document.createElement('br'),qty,document.createElement('br'),mint)
   const reviewStart=holdingReviewTime(a.mint)
   if(Number.isSafeInteger(reviewStart)&&reviewStart>0&&!/^0+$/.test(a.amount)){
     const countdown=document.createElement('div')
     countdown.dataset.reviewStart=String(reviewStart);countdown.title='Clock starts at the finalized launch; review only, not a sell timer.'
     countdown.style.cssText='margin-top:6px;width:fit-content;max-width:100%;box-sizing:border-box;padding:5px 8px;border:1px solid #a47d46;border-radius:7px;background:#f3dfb9;color:#3c2925;font:750 11px/1.35 system-ui'
     paintReviewClock(countdown);details.append(countdown)
   }
   if(unknownFrozen)details.append(document.createElement('br'),'Frozen at the first launch review. Third-party close authority. No value or earnings assigned.')
   el.append(details)
   if(Number.isSafeInteger(reviewStart)&&reviewStart>0&&!/^0+$/.test(a.amount)){if(!known)name.textContent='Verified launch · label pending';launchHoldings.push({start:reviewStart,el})}
   else otherAccounts.push(el)
 })
 const heading=document.createElement('h4');heading.className='wv-hold-heading';heading.textContent='MAD launch holdings · '+launchHoldings.length
 const otherDetails=document.createElement('details');otherDetails.id='otherAccounts';otherDetails.open=otherWasOpen
 otherDetails.style.cssText='margin:14px 0 12px;padding:8px 10px;border:1px solid #a891724d;border-radius:9px'
 const otherSummary=document.createElement('summary');otherSummary.textContent='Other wallet accounts · '+otherAccounts.length;otherSummary.style.cssText='cursor:pointer;font:750 13px/1.5 system-ui;color:#49342f'
 otherDetails.append(otherSummary,...otherAccounts)
 const empty=document.createElement('p');empty.textContent='No verified MAD launch holdings found in the displayed balance snapshot.'
 const grid=document.createElement('div');grid.className='wv-hold-grid';grid.append(...(launchHoldings.length?launchHoldings.sort((a,b)=>a.start-b.start).map(x=>x.el):[empty]))
 tokenList.replaceChildren(heading,grid,...(otherAccounts.length?[otherDetails]:[]))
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
