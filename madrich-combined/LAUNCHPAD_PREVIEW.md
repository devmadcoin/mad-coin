# MAD Launchpad preview

A Solana-first design preview in the existing MAD website, at **/launchpad**. This does not connect wallets, sign, deploy, take funds, queue trades, verify creators, or publish receipts.

## Try the preview

1. Save a creator draft with project name, ticker, premise, SOL or USDC pairing rationale, and optional website, X profile/post and GitHub links. Local history keeps earlier snapshots; exported JSON is labeled **unverified**.
2. Before saving a draft, try the “95-point working-tech example blocked” scenario in the evidence panel. It must remain ineligible despite its score. Actual local drafts start with zero verified evidence and cannot be marked verified from this client.
3. Try different sizes and quote assets in the fictional pool; the net estimate deducts the example pool fee and separately shows price impact. For existing Solana mainnet tokens, use the separate read-only Jupiter V2 estimate. It uses no wallet/taker, requests no transaction, requires exact mint and amount in the response, makes failures visible without substituting simulated data, and does not affect the evidence score. Use the mint's official decimal precision.
4. Run the opening model. It rejects ineligible, late, and over-cap requests, applies a **20M cumulative initial wallet request cap** and prorates eligible requests after the five-minute close. It neither identifies people nor imposes a transfer/holding cap.

## What must exist before any live gate

- **Trusted, separate verification.** Intake is not verification. Require an authenticated, server-authorized reviewer or verifier to attach findings and evidence; never accept a checkbox, score, or verification status from a creator's request. Verify control of the launch wallet using a single-purpose, expiring, domain-bound nonce. Verify website control with a DNS/file challenge and X/GitHub control separately. Keep a signed, timestamped evidence record with explicit expiry and failure reasons.
- **Working tech.** Resolve a specific repository and pin the exact commit. Inspect provenance and material fork differences. For builds, use a disposable network-restricted environment with no credentials or shared mounts, pin dependencies, and test one documented feature. Do not execute untrusted code in the web server or against unrelated infrastructure. Record the tested commit, tested claim, result and date, and verify the deployed version separately if claimed. A passing build is not a security audit.
- **Evidence and creator history.** Only verified checks earn points. Keep the score and hard blockers independent. Review actual required mint/freeze and liquidity authorities, paired market depth at realistic sizes, team allocations, unlocks, and claim evidence. In a production index, distinguish wallet-control proof from suspected wallet links. Preserve all attributable outcomes, including failures, and report day-7/day-30 exit depth, liquidity retention, vesting, and milestone status. Missing history is unknown, not a failure.
- **Launch and allocation.** Recompute approved parameters at the signing boundary and bind approvals to the exact mint/pair, configuration, snapshot, bounds and version. Use separate agent draft and human signing roles. Verify program restrictions, route compatibility, and allowed exits on a test network before any real funds. A website-only buy cap is not an on-chain holding cap. Never treat a bundle indicator as proof or give the operator a hidden power to block exits.
- **Release.** Set access controls and obtain security, custody, and legal review before public launches or rewards. No rewards mechanics are included.

## Run checks

From `madrich-combined`, using Node 24 or newer:

```sh
npm ci --ignore-scripts
node --test tests/launchpad*.test.mjs
npx tsc -p tsconfig.app.json --pretty false
npx vite build
npm run dev
```

The existing Vercel config builds via Vite. Run the explicit TypeScript check shown here because the existing package command references a combined `tsconfig.json` that is not present in this checkout.
