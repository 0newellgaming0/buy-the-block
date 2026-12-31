import { mkdir, writeFile } from 'node:fs/promises';
import { BUSINESS_LISTINGS } from '../src/content/catalogs/businesses.js';
import { createSimulationContext } from '../src/core/determinism.js';
import { chooseNpcAction, proposeWorldEvent, selectMissionOffer, simulateBusinessEconomy } from '../src/systems/gameplay-intelligence.js';
const args = process.argv.slice(2);
const readArg = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const seed = Number(readArg('--seed', 20261231));
const days = Math.max(1, Math.min(365, Number(readArg('--days', 30)) || 30));
const context = createSimulationContext({ seed, startAt: Date.UTC(2026, 0, 1) });
const economy = simulateBusinessEconomy(BUSINESS_LISTINGS, { days, seed, startingCash: 600 });
const npcScenarios = [
  { name: 'low-resource-high-pressure', context: { safety: 15, urgency: 85, resources: 10, relationship: -20 } },
  { name: 'stable-community-contact', context: { safety: 85, urgency: 20, resources: 75, relationship: 65 } },
  { name: 'urgent-low-safety', context: { safety: 5, urgency: 95, resources: 55, relationship: 0 } }
].map(x => ({ name: x.name, decision: chooseNpcAction(['observe','negotiate','defend','retreat','pursue'], x.context) }));
const missionOffers = [
  { id: 'intro-delivery', minLevel: 1, minReputation: 0, difficulty: 2 },
  { id: 'district-contract', minLevel: 4, minReputation: 12, difficulty: 4 },
  { id: 'high-risk-logistics', minLevel: 8, minReputation: 30, difficulty: 8 }
];
const missionScenarios = [1, 4, 8, 12].map(level => ({
  level, selected: selectMissionOffer(missionOffers, { level, reputation: level * 5 }, ['intro-delivery'])?.offer.id || null
}));
const worldEvents = [
  proposeWorldEvent({ community: { condition: 15, investorPressure: 70 }, economy: { volatility: 75 }, relationships: { publicTrust: 10 }, seed }),
  proposeWorldEvent({ community: { condition: 85, investorPressure: 15 }, economy: { volatility: 10 }, relationships: { publicTrust: 75 }, seed: seed + 1 })
];
context.advance(days * 86400000);
const report = {
  schemaVersion: 1, generatedAt: new Date(context.now()).toISOString(), seed: context.seed, simulatedDays: days,
  reproducibility: { seeded: true, simulationClockAdvancedMs: context.now(), noLiveSaveAccess: true },
  economy, npcScenarios, missionScenarios, worldEvents,
  guardrails: { liveSavesMutated: false, externalNetworkCalls: false, generatedContentAutoPublished: false }
};
await mkdir('artifacts', { recursive: true });
await writeFile('artifacts/gameplay-simulation-report.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ seed: report.seed, days, businesses: economy.businesses.length, npcScenarios: npcScenarios.length, missionScenarios: missionScenarios.length, worldEvents: worldEvents.length, report: 'artifacts/gameplay-simulation-report.json' }, null, 2));
