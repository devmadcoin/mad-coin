(() => {
  "use strict";
  const root = document.getElementById("paperReplay");
  if (!root) return;

  const $ = (id) => document.getElementById(id);
  const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motionOff = () => reduceMq.matches || document.documentElement.dataset.decorativeMotion === "paused";

  const utc = (iso) => new Date(iso).toISOString().replace(".000Z", "Z");
  const pt = (iso) => new Date(iso).toLocaleString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    timeZoneName: "short",
  });
  const money = (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + "$" + Math.abs(n).toFixed(4);
  const moneyShort = (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + "$" + Math.abs(n).toFixed(2);

  function grossOf(trade) {
    return trade.size_usd * (trade.move_pct / 100);
  }
  function costsOf(trade) {
    return grossOf(trade) - trade.net_pnl_usd;
  }

  function validate(d) {
    if (!d || d.mode !== "paper_only" || !Array.isArray(d.passes) || !Array.isArray(d.gaps) || !Array.isArray(d.trades)) return false;
    if (d.passes.length !== d.summary.passes || d.gaps.length !== d.summary.gaps || d.trades.length !== d.summary.entries) return false;
    const closed = d.trades.filter((t) => t.exit_ts);
    const open = d.trades.filter((t) => !t.exit_ts);
    if (closed.length !== d.summary.closed || open.length !== d.summary.open) return false;
    const net = closed.reduce((s, t) => s + t.net_pnl_usd, 0);
    if (Math.abs(net - d.summary.realized_net_usd) > 0.0002) return false;
    const blob = JSON.stringify(d);
    if (/[1-9A-HJ-NP-Za-km-z]{32,44}/.test(blob)) return false;
    return true;
  }

  let data = null;
  let t0 = 0;
  let t1 = 1;
  let cursor = 0;
  let playing = false;
  let raf = 0;
  let lastTs = 0;
  let worstFirst = false;

  const svg = $("prChart");
  const W = 1100;
  const H = 292;
  const padL = 18;
  const padR = 18;
  const axisY = 168;
  const pnlTop = 28;
  const pnlBot = 118;

  function xOf(iso) {
    const t = Date.parse(iso);
    return padL + ((t - t0) / (t1 - t0)) * (W - padL - padR);
  }
  function yPnl(v, min, max) {
    const span = Math.max(0.01, max - min);
    return pnlBot - ((v - min) / span) * (pnlBot - pnlTop);
  }

  function closedTrades() {
    return data.trades.filter((t) => t.exit_ts);
  }
  function openTrade() {
    return data.trades.find((t) => !t.exit_ts) || null;
  }
  function worstTrade() {
    return closedTrades().slice().sort((a, b) => a.net_pnl_usd - b.net_pnl_usd)[0];
  }
  function nearTrade() {
    return closedTrades().slice().sort((a, b) => Math.abs(a.net_pnl_usd) - Math.abs(b.net_pnl_usd))[0];
  }
  function pnlAt(ms) {
    return closedTrades().filter((t) => Date.parse(t.exit_ts) <= ms).reduce((s, t) => s + t.net_pnl_usd, 0);
  }
  function activeTrade(ms) {
    const live = data.trades.filter((t) => Date.parse(t.entry_ts) <= ms && (!t.exit_ts || Date.parse(t.exit_ts) >= ms));
    return live[live.length - 1] || null;
  }
  function lastClosed(ms) {
    const done = closedTrades().filter((t) => Date.parse(t.exit_ts) <= ms);
    return done[done.length - 1] || null;
  }

  function captionAt(ms) {
    const first = data.trades[0];
    const worst = worstTrade();
    const near = nearTrade();
    const open = openTrade();
    const gap = data.gaps.find((g) => ms >= Date.parse(g.start) && ms < Date.parse(g.end));
    if (ms >= t1 - 1) {
      return {
        kicker: "FINAL TALLY · FROZEN SNAPSHOT",
        text: "14 closed paper trades, 0 wins, 14 losses. Realized net " + moneyShort(data.summary.realized_net_usd) + " after 3%/side costs. One position still open at capture, with no outcome. Sample too small to conclude anything.",
      };
    }
    if (open && ms >= Date.parse(open.entry_ts) && ms < t1) {
      return {
        kicker: "OPEN AT CAPTURE",
        text: open.id + " " + open.symbol + " entered at " + utc(open.entry_ts) + " / " + pt(open.entry_ts) + ". Still open when the snapshot froze. No exit, no P&L.",
      };
    }
    if (near && Math.abs(ms - Date.parse(near.exit_ts)) < 90000) {
      return {
        kicker: "ONLY NEAR-BREAKEVEN TRADE",
        text: near.id + " " + near.symbol + " moved " + near.move_pct.toFixed(2) + "% and still closed at " + money(near.net_pnl_usd) + " after 3%/side costs. Time exit.",
      };
    }
    if (worst && Math.abs(ms - Date.parse(worst.exit_ts)) < 90000) {
      return {
        kicker: "BIGGEST LOSS",
        text: worst.id + " " + worst.symbol + " stopped at " + worst.move_pct.toFixed(2) + "%. Gross " + money(grossOf(worst)) + ", costs " + money(-Math.abs(costsOf(worst))) + ", net " + money(worst.net_pnl_usd) + ".",
      };
    }
    if (first && Math.abs(ms - Date.parse(first.entry_ts)) < 90000) {
      return {
        kicker: "FIRST ENTRY",
        text: first.id + " " + first.symbol + " paper entry at " + utc(first.entry_ts) + " / " + pt(first.entry_ts) + ". Fictional $" + first.size_usd.toFixed(0) + ". No real money.",
      };
    }
    if (gap) {
      return {
        kicker: "COVERAGE GAP",
        text: "Computer paused, not recorded. " + gap.seconds + "s from " + utc(gap.start) + " to " + utc(gap.end) + ". Nothing is filled in.",
      };
    }
    const trade = activeTrade(ms);
    if (trade && trade.exit_ts) {
      return {
        kicker: "IN A RECORDED PAPER TRADE",
        text: trade.id + " " + trade.symbol + " is open in the replay. Running P&L stays unchanged until the recorded exit.",
      };
    }
    return {
      kicker: "RECORDED SCAN",
      text: "HF-1 exploratory paper cohort. Each tick is one recorded pass. Dark spans are pauses, not invented activity.",
    };
  }

  function draw() {
    if (!data) return;
    const closed = closedTrades();
    const nets = [0];
    let run = 0;
    closed.forEach((t) => {
      run += t.net_pnl_usd;
      nets.push(run);
    });
    const min = Math.min(...nets, -0.5);
    const max = Math.max(...nets, 0.5);
    const worst = worstTrade();
    const near = nearTrade();

    let ticks = "";
    data.passes.forEach((p) => {
      const x = xOf(p.ts).toFixed(2);
      ticks += '<line class="pr-tick" data-status="' + p.status + '" x1="' + x + '" y1="' + (axisY - 10) + '" x2="' + x + '" y2="' + (axisY + 10) + '"></line>';
    });

    let gaps = "";
    data.gaps.forEach((g) => {
      const x1 = xOf(g.start);
      const x2 = xOf(g.end);
      const w = Math.max(2, x2 - x1);
      gaps += '<rect class="pr-gap" x="' + x1.toFixed(2) + '" y="18" width="' + w.toFixed(2) + '" height="248"></rect>';
      if (w > 22) gaps += '<text class="pr-gap-label" x="' + (x1 + 3).toFixed(2) + '" y="262">paused</text>';
    });

    let arcs = "";
    data.trades.forEach((t, i) => {
      const x1 = xOf(t.entry_ts);
      const x2 = t.exit_ts ? xOf(t.exit_ts) : xOf(data.captured_at_utc);
      const mid = (x1 + x2) / 2;
      const result = !t.exit_ts ? "open" : t.id === near.id ? "near" : "loss";
      const peak = result === "near" ? 132 : 124;
      const labelY = axisY + (i % 2 === 0 ? 24 : 38);
      arcs += '<path class="pr-arc" data-result="' + result + '" d="M ' + x1.toFixed(2) + " " + axisY + " Q " + mid.toFixed(2) + " " + peak + " " + x2.toFixed(2) + " " + axisY + '"></path>';
      arcs += '<circle class="pr-entry" cx="' + x1.toFixed(2) + '" cy="' + axisY + '" r="4.2"><title>' + t.id + " entry " + t.symbol + "</title></circle>";
      if (t.exit_ts) {
        arcs += '<circle class="pr-exit" cx="' + x2.toFixed(2) + '" cy="' + axisY + '" r="4.2"><title>' + t.id + " exit " + t.exit_reason + "</title></circle>";
        arcs += '<text x="' + x2.toFixed(2) + '" y="' + labelY + '" text-anchor="middle" fill="#f0c9c4" font-size="10" font-family="ui-monospace,monospace">' + t.exit_reason + "</text>";
      } else {
        arcs += '<circle class="pr-open" cx="' + x2.toFixed(2) + '" cy="' + axisY + '" r="4.6"><title>' + t.id + " open at capture</title></circle>";
        arcs += '<text x="' + x2.toFixed(2) + '" y="' + labelY + '" text-anchor="middle" fill="#f0d4a5" font-size="10" font-family="ui-monospace,monospace">open</text>';
      }
    });

    let path = "M " + xOf(data.session_start_utc).toFixed(2) + " " + yPnl(0, min, max).toFixed(2);
    let lastY = yPnl(0, min, max);
    let acc = 0;
    closed.forEach((t) => {
      const x = xOf(t.exit_ts);
      path += " L " + x.toFixed(2) + " " + lastY.toFixed(2);
      acc += t.net_pnl_usd;
      lastY = yPnl(acc, min, max);
      path += " L " + x.toFixed(2) + " " + lastY.toFixed(2);
    });
    path += " L " + xOf(data.captured_at_utc).toFixed(2) + " " + lastY.toFixed(2);

    const playX = padL + cursor * (W - padL - padR);
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML =
      gaps +
      '<text x="18" y="20" fill="#9eb4dc" font-size="10" font-family="ui-monospace,monospace">RUNNING FICTIONAL P&amp;L · CHANGES ONLY AT RECORDED EXITS</text>' +
      '<path class="pr-pnl" d="' + path + '"></path>' +
      ticks +
      arcs +
      '<line class="pr-playhead" x1="' + playX.toFixed(2) + '" y1="16" x2="' + playX.toFixed(2) + '" y2="274"></line>' +
      '<text x="18" y="286" fill="#9eb4dc" font-size="10" font-family="ui-monospace,monospace">' + utc(data.session_start_utc) + " UTC</text>" +
      '<text x="1082" y="286" text-anchor="end" fill="#9eb4dc" font-size="10" font-family="ui-monospace,monospace">' + utc(data.captured_at_utc) + " UTC</text>";

    const ms = t0 + cursor * (t1 - t0);
    const iso = new Date(ms).toISOString();
    $("prUtc").textContent = utc(iso);
    $("prPt").textContent = pt(iso);
    $("prPnl").textContent = moneyShort(pnlAt(ms));
    const cap = captionAt(ms);
    $("prCaptionKicker").textContent = cap.kicker;
    $("prCaptionText").textContent = cap.text;
    $("prScrub").value = String(Math.round(cursor * 1000));
    const wrap = svg.parentElement;
    if (wrap && wrap.scrollWidth > wrap.clientWidth + 8) {
      const target = (playX / W) * svg.getBoundingClientRect().width - wrap.clientWidth / 2;
      wrap.scrollLeft = Math.max(0, target);
    }

    const shown = lastClosed(ms) || activeTrade(ms);
    if (shown && shown.exit_ts && Date.parse(shown.exit_ts) <= ms) {
      $("prTradeTitle").textContent = shown.id + " · " + shown.symbol + " · " + shown.exit_reason + " exit";
      $("prGross").textContent = money(grossOf(shown));
      $("prCosts").textContent = money(-Math.abs(costsOf(shown)));
      $("prNet").textContent = money(shown.net_pnl_usd);
      $("prTradeNote").textContent = "Gross uses recorded move " + shown.move_pct.toFixed(2) + "% on a fictional $" + shown.size_usd.toFixed(2) + " entry. Costs are the gap between that gross move and recorded net after 3%/side. DexScreener capture times, not event timestamps.";
    } else if (shown && !shown.exit_ts) {
      $("prTradeTitle").textContent = shown.id + " · " + shown.symbol + " · open at capture";
      $("prGross").textContent = "—";
      $("prCosts").textContent = "entry 3% modeled";
      $("prNet").textContent = "no outcome";
      $("prTradeNote").textContent = "This position was still open when the snapshot froze. No exit price, move, or net is recorded.";
    } else {
      $("prTradeTitle").textContent = "No closed trade yet";
      $("prGross").textContent = "—";
      $("prCosts").textContent = "—";
      $("prNet").textContent = "$0.00";
      $("prTradeNote").textContent = "Running fictional P&L stays at zero until the first recorded exit.";
    }
    void worst;
  }

  function setCursorFromMs(ms) {
    cursor = Math.max(0, Math.min(1, (ms - t0) / (t1 - t0)));
    draw();
  }

  function stopPlay() {
    playing = false;
    cancelAnimationFrame(raf);
    $("prPlay").setAttribute("aria-pressed", "false");
  }

  function tick(now) {
    if (!playing) return;
    if (!lastTs) lastTs = now;
    const dt = now - lastTs;
    lastTs = now;
    const sessionMs = t1 - t0;
    const playMs = 52000;
    cursor = Math.min(1, cursor + dt / playMs);
    draw();
    if (cursor >= 1) {
      stopPlay();
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  function play() {
    if (!data) return;
    if (motionOff()) {
      cursor = 1;
      draw();
      $("prCaptionKicker").textContent = "REDUCED MOTION · STATIC FULL TIMELINE";
      $("prCaptionText").textContent = "Playback motion is off. The full recorded timeline stays visible, including every recorded exit and the open-at-capture position.";
      return;
    }
    if (cursor >= 1) cursor = 0;
    playing = true;
    lastTs = 0;
    $("prPlay").setAttribute("aria-pressed", "true");
    raf = requestAnimationFrame(tick);
  }

  function pause() {
    stopPlay();
  }

  function stop() {
    stopPlay();
    cursor = 0;
    draw();
  }

  function renderLog() {
    const rows = data.trades.slice();
    if (worstFirst) rows.sort((a, b) => (a.net_pnl_usd ?? 0) - (b.net_pnl_usd ?? 0));
    $("prLogBody").innerHTML = rows.map((t) => {
      if (!t.exit_ts) {
        return '<tr data-open="true"><td>' + t.id + "</td><td>" + t.symbol + "</td><td>" + utc(t.entry_ts) + "<br>" + pt(t.entry_ts) + "</td><td colspan=\"6\">Open at capture · no outcome</td></tr>";
      }
      return "<tr><td>" + t.id + "</td><td>" + t.symbol + "</td><td>" + utc(t.entry_ts) + "<br>" + pt(t.entry_ts) + "</td><td>" + utc(t.exit_ts) + "<br>" + pt(t.exit_ts) + "</td><td>" + t.exit_reason + "</td><td>" + t.move_pct.toFixed(2) + "%</td><td>" + money(grossOf(t)) + "</td><td>" + money(-Math.abs(costsOf(t))) + "</td><td>" + money(t.net_pnl_usd) + "</td></tr>";
    }).join("");
  }

  function fillStatic() {
    $("prCaptured").textContent = utc(data.captured_at_utc) + " · " + pt(data.captured_at_utc);
    $("prSource").textContent = data.source;
    $("prPasses").textContent = String(data.summary.passes);
    $("prGaps").textContent = String(data.summary.gaps);
    $("prClosed").textContent = data.summary.closed + " closed · " + data.summary.open + " open";
    $("prNetTotal").textContent = moneyShort(data.summary.realized_net_usd);
    $("prRules").innerHTML =
      "<strong>Preregistered paper rules.</strong> " +
      data.rules.eligibility + ". Risk gate: " + data.rules.risk_gate +
      ". Entry: " + data.rules.entry + ". Size $" + data.rules.size_usd +
      " fictional, max " + data.rules.max_open + " open, " + (data.rules.cost_per_side * 100) +
      "% cost per side. Exit: " + data.rules.exit + ".";
    renderLog();
  }

  async function load() {
    try {
      const r = await fetch("/hf1-session-snapshot.json", { credentials: "same-origin", cache: "no-store", redirect: "error" });
      if (!r.ok) throw new Error("missing");
      const d = await r.json();
      if (!validate(d)) throw new Error("invalid");
      data = d;
      t0 = Date.parse(d.session_start_utc);
      t1 = Date.parse(d.captured_at_utc);
      fillStatic();
      cursor = motionOff() ? 1 : 0;
      draw();
      if (motionOff()) {
        $("prCaptionKicker").textContent = "REDUCED MOTION · STATIC FULL TIMELINE";
      }
    } catch {
      $("prCaptionKicker").textContent = "SNAPSHOT UNAVAILABLE";
      $("prCaptionText").textContent = "The frozen HF-1 paper snapshot could not be loaded. No trades are invented.";
    }
  }

  $("prPlay").addEventListener("click", () => (playing ? pause() : play()));
  $("prPause").addEventListener("click", pause);
  $("prStop").addEventListener("click", stop);
  $("prScrub").addEventListener("input", () => {
    stopPlay();
    cursor = Number($("prScrub").value) / 1000;
    draw();
  });
  $("prWorst").addEventListener("click", () => {
    worstFirst = !worstFirst;
    $("prWorst").setAttribute("aria-pressed", String(worstFirst));
    renderLog();
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === " " && e.target === root) {
      e.preventDefault();
      playing ? pause() : play();
    }
    if (e.key === "ArrowRight") {
      stopPlay();
      cursor = Math.min(1, cursor + 0.01);
      draw();
    }
    if (e.key === "ArrowLeft") {
      stopPlay();
      cursor = Math.max(0, cursor - 0.01);
      draw();
    }
  });
  reduceMq.addEventListener("change", () => {
    if (motionOff()) {
      stopPlay();
      cursor = 1;
      draw();
      $("prCaptionKicker").textContent = "REDUCED MOTION · STATIC FULL TIMELINE";
    }
  });
  document.addEventListener("mad-motion-change", () => {
    if (motionOff() && playing) {
      stopPlay();
    }
  });

  load();
})();
