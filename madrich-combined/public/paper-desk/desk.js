(() => {
  'use strict';

  const desk = document.getElementById('madDeskPublic');
  if (!desk) return;

  const $ = (id) => document.getElementById(id);
  const stage = $('mdpStage');
  const svg = $('mdpOctopus');
  const stamp = $('mdpStamp');
  const replayBtn = $('mdpReplay');
  const rail = $('mdpRail');
  const fresh = $('mdpFresh');
  const stateEl = $('mdpState');
  const ringFill = $('mdpRingFill');
  const prefers = window.matchMedia('(prefers-reduced-motion: reduce)');

  const ARMS = [
    { key: 'pools', id: 'mdp-pools', label: 'Market scan' },
    { key: 'observed', id: 'mdp-addresses', label: 'Wallet flow' },
    { key: 'verified', id: 'mdp-verified', label: 'Independent check' },
    { key: 'errors', id: 'mdp-errors', label: 'Data quality' },
  ];

  const keys = (o, k) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).sort().join() === k.slice().sort().join();
  const count = (x) => Number.isSafeInteger(x) && x >= 0;
  const num = (x) => typeof x === 'number' && Number.isFinite(x);
  const stampOk = (x) => typeof x === 'string' && Number.isFinite(Date.parse(x)) && Date.parse(x) <= Date.now() + 60000;
  const fmt = (x) => x.toLocaleString('en-US');
  const money = (x) => x.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  const motion = () => !prefers.matches && document.documentElement.dataset.decorativeMotion !== 'paused';
  const models = ['consensus', 'breakout'];

  let summary = null;
  let scans = [];
  let latestScan = null;
  let previousScan = null;
  let lastPlayed = 0;
  let run = 0;
  let raf = 0;
  let fetching = false;
  let idlePhase = 0;
  let pose = [0.12, 0.11, 0.11, 0.12];
  const RING = 2 * Math.PI * 14;

  function validSummary(d) {
    return keys(d, ['version', 'as_of', 'sampled_pools', 'observed_addresses', 'verified_wallets', 'source_errors', 'portfolios'])
      && d.version === 1 && stampOk(d.as_of)
      && ['sampled_pools', 'observed_addresses', 'verified_wallets', 'source_errors'].every((k) => count(d[k]))
      && keys(d.portfolios, models)
      && Object.values(d.portfolios).every((p) => keys(p, ['equity', 'realized', 'open', 'closed']) && num(p.equity) && num(p.realized) && count(p.open) && count(p.closed));
  }

  function validActivity(d) {
    if (!keys(d, ['version', 'as_of', 'scans']) || d.version !== 1 || !stampOk(d.as_of) || !Array.isArray(d.scans) || d.scans.length < 1 || d.scans.length > 48) return false;
    let prev = null;
    for (const s of d.scans) {
      if (!keys(s, ['at', 'pools', 'observed', 'verified', 'errors', 'portfolios']) || !stampOk(s.at) || Date.parse(s.at) > Date.parse(d.as_of)) return false;
      if (!['pools', 'observed', 'verified', 'errors'].every((k) => count(s[k])) || s.verified > s.observed || !keys(s.portfolios, models)) return false;
      for (const p of Object.values(s.portfolios)) if (!keys(p, ['open', 'closed']) || !count(p.open) || !count(p.closed)) return false;
      if (prev && Date.parse(s.at) <= Date.parse(prev.at)) return false;
      prev = s;
    }
    return Date.parse(prev.at) === Date.parse(d.as_of);
  }

  function hourStamp(iso) {
    const d = new Date(iso);
    const hh = String(d.getUTCHours()).padStart(2, '0');
    return hh + ':00 UTC';
  }

  function utcClock(iso) {
    const d = new Date(iso);
    return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ' UTC';
  }

  function nextArchiveMs(from) {
    return from + 60 * 60000;
  }

  function paperEntries(scan, prev) {
    const tot = (s) => models.reduce((n, k) => n + s.portfolios[k].open + s.portfolios[k].closed, 0);
    if (!scan) return 0;
    if (!prev) return tot(scan);
    return Math.max(0, tot(scan) - tot(prev));
  }

  function countsFrom(scan, sum) {
    if (scan) return { pools: scan.pools, observed: scan.observed, verified: scan.verified, errors: scan.errors };
    if (sum) return { pools: sum.sampled_pools, observed: sum.observed_addresses, verified: sum.verified_wallets, errors: sum.source_errors };
    return { pools: 0, observed: 0, verified: 0, errors: 0 };
  }

  function setCounter(id, value, blank) {
    const el = $(id);
    if (!el) return;
    el.textContent = blank ? '' : fmt(value);
  }

  function renderPortfolios(d, pending) {
    for (const k of models) {
      const p = d ? d.portfolios[k] : null;
      $('mdp-' + k + '-equity').textContent = p ? money(p.equity) : money(120);
      const pnl = $('mdp-' + k + '-pnl');
      if (!p) {
        pnl.textContent = pending ? 'Realized paper P&L pending archive' : 'Realized paper P&L unavailable';
        pnl.className = 'mdp-result';
        $('mdp-' + k + '-trades').textContent = 'Open · Closed · waiting';
      } else {
        pnl.textContent = 'Realized paper P&L ' + (p.realized > 0 ? '+' : '') + money(p.realized);
        pnl.className = 'mdp-result' + (p.realized > 0 ? ' mdp-positive' : p.realized < 0 ? ' mdp-negative' : '');
        $('mdp-' + k + '-trades').textContent = 'Open ' + fmt(p.open) + ' · Closed ' + fmt(p.closed);
      }
    }
  }

  function reasonLine(sum, scan, prev) {
    const c = countsFrom(scan, sum);
    const entries = paperEntries(scan || {
      portfolios: {
        consensus: { open: sum.portfolios.consensus.open, closed: sum.portfolios.consensus.closed },
        breakout: { open: sum.portfolios.breakout.open, closed: sum.portfolios.breakout.closed },
      },
    }, prev);
    if (entries === 0) {
      const bits = ['0 paper entries this hour'];
      bits.push(fmt(c.pools) + ' pools sampled');
      bits.push(fmt(c.verified) + ' wallet' + (c.verified === 1 ? '' : 's') + ' passed evidence checks');
      if (c.errors > 0) bits.push(fmt(c.errors) + ' data source error' + (c.errors === 1 ? '' : 's'));
      return bits.join(' · ');
    }
    return fmt(entries) + ' paper entr' + (entries === 1 ? 'y' : 'ies') + ' this hour · archived research only';
  }

  function updateRail(mode) {
    const now = Date.now();
    if (mode === 'empty') {
      rail.dataset.tone = 'pending';
      fresh.textContent = 'Waiting for first archive';
      stateEl.textContent = 'No hourly snapshot is published yet. The octopus stays curled until the first archive lands.';
      ringFill.style.strokeDasharray = String(RING);
      ringFill.style.strokeDashoffset = String(RING);
      return;
    }
    if (mode === 'loading') {
      rail.dataset.tone = 'pending';
      fresh.textContent = 'Reading hourly archive';
      stateEl.textContent = 'Loading the public paper snapshot.';
      return;
    }
    if (!summary) {
      updateRail('empty');
      return;
    }
    const t = Date.parse(summary.as_of);
    const next = nextArchiveMs(t);
    const remain = Math.max(0, next - now);
    const mins = Math.ceil(remain / 60000);
    const progress = Math.min(1, Math.max(0, 1 - remain / (60 * 60000)));
    ringFill.style.strokeDasharray = String(RING);
    ringFill.style.strokeDashoffset = String(RING * (1 - progress));
    const stale = now - t > 90 * 60000;
    fresh.textContent = (stale ? 'Delayed archive ' : 'Last archive ') + utcClock(summary.as_of) + (remain > 0 ? ' · next in ' + mins + ' min' : ' · next archive due');
    const c = countsFrom(latestScan, summary);
    if (c.errors > 0) {
      rail.dataset.tone = 'error';
      stateEl.textContent = reasonLine(summary, latestScan, previousScan) + '. Missing evidence can prevent paper entries.';
    } else {
      rail.dataset.tone = stale ? 'pending' : 'ok';
      stateEl.textContent = reasonLine(summary, latestScan, previousScan) + '.';
    }
  }

  function armScale(value, key) {
    const n = Math.max(0, value);
    if (key === 'errors') return 0.72 + Math.min(0.45, n * 0.08);
    if (key === 'verified') return 0.7 + Math.min(0.5, Math.log10(n + 1) * 0.28);
    if (key === 'pools') return 0.78 + Math.min(0.5, n / 80);
    return 0.8 + Math.min(0.55, Math.log10(n + 1) * 0.16);
  }

  function layout() {
    const box = stage.getBoundingClientRect();
    svg.setAttribute('viewBox', '0 0 ' + Math.max(1, box.width) + ' ' + Math.max(1, box.height));
    return box;
  }

  function tipTarget(armId, box) {
    const node = $(armId);
    const card = node && node.closest('.mdp-stat');
    if (!card) return { x: box.width / 2, y: box.height * 0.72 };
    const r = card.getBoundingClientRect();
    return { x: r.left + r.width / 2 - box.left, y: r.top + 10 - box.top };
  }

  function headPoint(box) {
    return { x: box.width * 0.5, y: Math.min(168, box.height * 0.32) };
  }

  function curve(from, to, curl, reach, wobble) {
    const tipX = from.x + (to.x - from.x) * reach + wobble * 0.25;
    const tipY = from.y + 26 + (to.y - from.y - 26) * reach;
    const c1x = from.x + curl * (34 + 18 * (1 - reach));
    const c1y = from.y + 38 + 16 * (1 - reach);
    const c2x = tipX - (to.x - from.x) * 0.16 + wobble;
    const c2y = tipY - 22 - 10 * (1 - reach);
    return {
      d: 'M ' + from.x + ' ' + (from.y + 24) + ' C ' + c1x + ' ' + c1y + ' ' + c2x + ' ' + c2y + ' ' + tipX + ' ' + tipY,
      tip: { x: tipX, y: tipY },
    };
  }

  function drawOctopus(progresses, counts, fumbling) {
    const box = layout();
    const head = headPoint(box);
    const curls = [-1.35, -0.55, 0.55, 1.35];
    ARMS.forEach((arm, i) => {
      const path = $('mdpArm' + i);
      const glow = $('mdpArmGlow' + i);
      const suck = $('mdpSuck' + i);
      const target = tipTarget(arm.id, box);
      const reach = progresses[i];
      const wobble = fumbling === i ? Math.sin(idlePhase * 9) * 10 : Math.sin(idlePhase * 1.4 + i) * (reach < 0.2 ? 3 : 1.2);
      const geo = curve(
        { x: head.x + (i - 1.5) * 16, y: head.y },
        target,
        curls[i],
        reach,
        wobble,
      );
      const thick = 7 + armScale(counts[arm.key] || 0, arm.key) * 9;
      const tone = arm.key === 'errors' && (counts.errors || 0) > 0 ? '#f3d7a1' : '#bfe6ff';
      path.setAttribute('d', geo.d);
      glow.setAttribute('d', geo.d);
      path.setAttribute('stroke', tone);
      glow.setAttribute('stroke', tone);
      path.setAttribute('stroke-width', String(thick));
      glow.setAttribute('stroke-width', String(thick + 8));
      path.dataset.tipX = String(geo.tip.x);
      path.dataset.tipY = String(geo.tip.y);
      if (suck) {
        suck.setAttribute('cx', String(geo.tip.x));
        suck.setAttribute('cy', String(geo.tip.y));
        suck.setAttribute('r', String(3.2 + thick * 0.12));
      }
      const cups = $('mdpCups' + i);
      if (cups) {
        while (cups.firstChild) cups.removeChild(cups.firstChild);
        const len = path.getTotalLength();
        for (let k = 1; k <= 4; k++) {
          const p = path.getPointAtLength(len * (0.28 + k * 0.14));
          const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          c.setAttribute('cx', String(p.x));
          c.setAttribute('cy', String(p.y));
          c.setAttribute('r', String(1.6 + thick * 0.08));
          c.setAttribute('fill', arm.key === 'errors' ? '#fff4d8' : '#eaf7ff');
          c.setAttribute('opacity', '0.78');
          cups.appendChild(c);
        }
      }
    });
    const mantle = $('mdpMantle');
    if (mantle) mantle.setAttribute('transform', 'translate(' + head.x + ' ' + head.y + ')');
    drawParticles(progresses);
  }

  function drawParticles(progresses) {
    const g = $('mdpParticles');
    if (!g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    if (!motion()) return;
    ARMS.forEach((_, i) => {
      const path = $('mdpArm' + i);
      if (!path || progresses[i] < 0.15) return;
      const len = path.getTotalLength();
      for (let k = 0; k < 3; k++) {
        const t = ((idlePhase * 0.18) + k / 3 + i * 0.11) % 1;
        const p = path.getPointAtLength(Math.max(0.1, len * t * progresses[i]));
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('class', 'mdp-particle');
        c.setAttribute('cx', String(p.x));
        c.setAttribute('cy', String(p.y));
        c.setAttribute('r', '1.7');
        g.appendChild(c);
      }
    });
  }

  function restProgress(hasData) {
    if (!hasData) return [0.12, 0.11, 0.11, 0.12];
    const c = currentCounts();
    return [
      0.58 + Math.min(0.1, c.pools / 500),
      0.6 + Math.min(0.1, Math.log10(c.observed + 1) / 50),
      0.56 + Math.min(0.1, c.verified / 100),
      c.errors > 0 ? 0.4 : 0.58,
    ];
  }

  function currentCounts() {
    return countsFrom(latestScan, summary);
  }

  function tickIdle() {
    idlePhase += motion() ? 0.035 : 0;
    if (!stage.dataset.playing) {
      pose = restProgress(!!summary);
      drawOctopus(pose, currentCounts(), summary && currentCounts().errors > 0 ? 3 : -1);
    }
    raf = requestAnimationFrame(tickIdle);
  }

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function dropToken(armIndex, amber) {
    if (!motion()) return Promise.resolve();
    const path = $('mdpArm' + armIndex);
    const token = document.createElement('div');
    token.className = 'mdp-token';
    if (amber) token.dataset.amber = '1';
    stage.appendChild(token);
    const start = performance.now();
    return new Promise((resolve) => {
      function frame(now) {
        const u = Math.min(1, (now - start) / 280);
        const len = path.getTotalLength();
        const p = path.getPointAtLength(len * (0.72 + 0.28 * u));
        token.style.left = p.x + 'px';
        token.style.top = (p.y + 18 * u) + 'px';
        token.style.opacity = String(1 - u * 0.15);
        if (u < 1) requestAnimationFrame(frame);
        else {
          token.remove();
          resolve();
        }
      }
      requestAnimationFrame(frame);
    });
  }

  function stepCounter(id, from, to) {
    const el = $(id);
    if (!el) return Promise.resolve();
    if (!motion() || from === to) {
      el.textContent = fmt(to);
      return Promise.resolve();
    }
    const start = performance.now();
    const dur = 420;
    return new Promise((resolve) => {
      function frame(now) {
        const u = Math.min(1, (now - start) / dur);
        const v = Math.round(from + (to - from) * easeOut(u));
        el.textContent = fmt(v);
        if (u < 1) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
  }

  function animateArm(index, fromReach, toReach, ms, fumble) {
    const start = performance.now();
    return new Promise((resolve) => {
      function frame(now) {
        const u = Math.min(1, (now - start) / ms);
        let reach = fromReach + (toReach - fromReach) * easeOut(u);
        if (fumble && u > 0.55) {
          const back = (u - 0.55) / 0.45;
          reach = toReach - (toReach - 0.28) * easeOut(back);
        }
        const progresses = pose.slice();
        progresses[index] = reach;
        drawOctopus(progresses, currentCounts(), fumble ? index : -1);
        if (u < 1) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
  }

  async function playReplay(scan, prev) {
    const token = ++run;
    const counts = countsFrom(scan, summary);
    const prior = prev ? countsFrom(prev, null) : { pools: 0, observed: 0, verified: 0, errors: 0 };
    stamp.hidden = false;
    stamp.textContent = 'Replay of ' + hourStamp(scan.at) + ' archive';
    replayBtn.disabled = true;
    stage.dataset.playing = '1';
    if (motion()) {
      stage.dataset.push = 'in';
      setTimeout(() => { if (token === run) delete stage.dataset.push; }, 1100);
    }
    ARMS.forEach((arm) => setCounter(arm.id, prior[arm.key], false));
    pose = restProgress(true);
    updateRail('ok');
    if (!motion()) {
      ARMS.forEach((arm) => {
        setCounter(arm.id, counts[arm.key], false);
        const card = $(arm.id).closest('.mdp-stat');
        card.dataset.land = arm.key === 'errors' && counts.errors > 0 ? '0' : '1';
        card.dataset.fumble = arm.key === 'errors' && counts.errors > 0 ? '1' : '0';
      });
      pose = [0.92, 0.9, 0.9, counts.errors > 0 ? 0.42 : 0.9];
      drawOctopus(pose, counts, counts.errors > 0 ? 3 : -1);
      delete stage.dataset.playing;
      replayBtn.disabled = false;
      updateRail('ok');
      return;
    }
    for (let i = 0; i < ARMS.length; i++) {
      if (token !== run) return;
      const arm = ARMS[i];
      const card = $(arm.id).closest('.mdp-stat');
      card.dataset.land = '0';
      card.dataset.fumble = '0';
      stamp.textContent = 'Replay of ' + hourStamp(scan.at) + ' archive · ' + arm.label;
      const fumble = arm.key === 'errors' && counts.errors > 0;
      await new Promise((r) => setTimeout(r, i === 0 ? 80 : 140));
      if (token !== run) return;
      await animateArm(i, pose[i], fumble ? 0.78 : 0.96, 760, fumble);
      if (token !== run) return;
      if (fumble) {
        card.dataset.fumble = '1';
        pose[i] = 0.34;
        await dropToken(i, true);
        setCounter(arm.id, counts.errors, false);
      } else {
        await dropToken(i, false);
        card.dataset.land = '1';
        pose[i] = 0.9;
        await stepCounter(arm.id, prior[arm.key], counts[arm.key]);
      }
    }
    if (token !== run) return;
    stamp.textContent = 'Replay of ' + hourStamp(scan.at) + ' archive';
    delete stage.dataset.playing;
    replayBtn.disabled = false;
    updateRail('ok');
    pose = restProgress(true);
    drawOctopus(pose, counts, counts.errors > 0 ? 3 : -1);
  }

  function showEmpty() {
    summary = null;
    scans = [];
    latestScan = null;
    previousScan = null;
    stamp.hidden = true;
    stage.dataset.empty = '1';
    replayBtn.disabled = true;
    ARMS.forEach((arm) => { const el = $(arm.id); if (el) el.textContent = 'waiting'; });
    renderPortfolios(null, true);
    updateRail('empty');
    drawOctopus(restProgress(false), currentCounts(), -1);
  }

  function applyLoaded(sum, activity, play) {
    summary = sum;
    delete stage.dataset.empty;
    scans = activity && validActivity(activity) ? activity.scans : [];
    latestScan = scans.length ? scans[scans.length - 1] : null;
    previousScan = scans.length > 1 ? scans[scans.length - 2] : null;
    renderPortfolios(sum, false);
    updateRail('ok');
    const ts = Date.parse(sum.as_of);
    if (play && ts > lastPlayed) {
      lastPlayed = ts;
      playReplay(latestScan || {
        at: sum.as_of,
        pools: sum.sampled_pools,
        observed: sum.observed_addresses,
        verified: sum.verified_wallets,
        errors: sum.source_errors,
        portfolios: {
          consensus: { open: sum.portfolios.consensus.open, closed: sum.portfolios.consensus.closed },
          breakout: { open: sum.portfolios.breakout.open, closed: sum.portfolios.breakout.closed },
        },
      }, previousScan);
    } else {
      const c = countsFrom(latestScan, sum);
      ARMS.forEach((arm) => setCounter(arm.id, c[arm.key], false));
      stamp.hidden = false;
      stamp.textContent = 'Replay of ' + hourStamp(sum.as_of) + ' archive';
      replayBtn.disabled = false;
      updateRail('ok');
    }
  }

  function localDemo() {
    const host = location.hostname;
    if (host !== 'localhost' && host !== '127.0.0.1') return null;
    return new URLSearchParams(location.search).get('mdpState');
  }

  async function refresh(forcePlay) {
    if (fetching) return;
    fetching = true;
    const demo = localDemo();
    if (demo === 'empty') {
      showEmpty();
      fetching = false;
      return;
    }
    if (!summary) updateRail('loading');
    try {
      const [sumRes, actRes] = await Promise.all([
        fetch('/paper-desk-summary.json', { cache: 'no-store' }),
        fetch('/paper-desk-activity.json', { cache: 'no-store' }),
      ]);
      if (!sumRes.ok) throw new Error('missing');
      const sum = await sumRes.json();
      if (!validSummary(sum)) throw new Error('invalid');
      let activity = null;
      if (actRes.ok) {
        try { activity = await actRes.json(); } catch { activity = null; }
      }
      if (demo === 'zero') {
        sum.source_errors = 0;
        sum.verified_wallets = 0;
        if (activity && Array.isArray(activity.scans)) {
          activity.scans.forEach((s) => { s.errors = 0; s.verified = 0; });
        }
      }
      if (demo === 'errors') {
        sum.source_errors = Math.max(2, sum.source_errors || 0);
        if (activity && Array.isArray(activity.scans) && activity.scans.length) {
          activity.scans[activity.scans.length - 1].errors = sum.source_errors;
        }
      }
      applyLoaded(sum, activity, forcePlay || Date.parse(sum.as_of) > lastPlayed);
    } catch {
      if (!summary) showEmpty();
      else {
        rail.dataset.tone = 'pending';
        stateEl.textContent = 'Unable to refresh · prior archive values may be stale.';
      }
    } finally {
      fetching = false;
    }
  }

  replayBtn.addEventListener('click', () => {
    if (!summary) return;
    playReplay(latestScan || {
      at: summary.as_of,
      pools: summary.sampled_pools,
      observed: summary.observed_addresses,
      verified: summary.verified_wallets,
      errors: summary.source_errors,
      portfolios: {
        consensus: { open: summary.portfolios.consensus.open, closed: summary.portfolios.consensus.closed },
        breakout: { open: summary.portfolios.breakout.open, closed: summary.portfolios.breakout.closed },
      },
    }, previousScan);
  });

  window.addEventListener('resize', () => drawOctopus(restProgress(!!summary), currentCounts(), -1), { passive: true });
  prefers.addEventListener('change', () => {
    if (summary) applyLoaded(summary, { version: 1, as_of: summary.as_of, scans: scans.length ? scans : [{ at: summary.as_of, pools: summary.sampled_pools, observed: summary.observed_addresses, verified: summary.verified_wallets, errors: summary.source_errors, portfolios: { consensus: { open: summary.portfolios.consensus.open, closed: summary.portfolios.consensus.closed }, breakout: { open: summary.portfolios.breakout.open, closed: summary.portfolios.breakout.closed } } }] }, false);
  });

  ringFill.style.strokeDasharray = String(RING);
  showEmpty();
  tickIdle();
  refresh(true);
  setInterval(() => {
    updateRail(summary ? 'ok' : 'empty');
    if (!document.hidden) refresh(false);
  }, 30000);
})();
