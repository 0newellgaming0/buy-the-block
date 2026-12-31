/**
 * Offline-first gameplay intelligence primitives.
 * These functions are pure or explicitly state-scoped: no network calls, remote AI,
 * hidden player data, or background mutation of live saves.
 */
const clamp = (value, min, max) => Math.max(min, Math.min(max, Number(value) || 0));
const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;

export const NPC_STATES = Object.freeze(['idle', 'observe', 'prepare', 'engage', 'retreat', 'recover']);
export const NPC_TRANSITIONS = Object.freeze({
  idle: ['observe'], observe: ['prepare', 'idle'], prepare: ['engage', 'retreat'],
  engage: ['retreat', 'recover'], retreat: ['recover', 'observe'], recover: ['observe', 'idle']
});
export function transitionNpcState(current, next) {
  if (!NPC_STATES.includes(current) || !NPC_STATES.includes(next)) throw new Error('Unknown NPC state.');
  if (!NPC_TRANSITIONS[current].includes(next)) throw new Error(`Invalid NPC transition: ${current} -> ${next}`);
  return next;
}
export function createNpcMemory(previous = {}, limit = 12) {
  const safeLimit = Math.max(1, Math.min(50, Math.floor(finite(limit, 12))));
  const interactions = Array.isArray(previous.interactions) ? previous.interactions : Array.isArray(previous.tactics) ? previous.tactics : [];
  return {
    version: 1,
    lastSeenAt: Math.max(0, finite(previous.lastSeenAt)),
    trust: clamp(previous.trust, -100, 100),
    alertness: clamp(previous.alertness, 0, 100),
    tactics: interactions.slice(-safeLimit).map(x => ({
      type: String(x?.type || 'unknown').slice(0, 40),
      outcome: String(x?.outcome || 'unknown').slice(0, 40),
      at: Math.max(0, finite(x?.at))
    }))
  };
}
export function rememberNpcInteraction(memory, interaction, limit = 12) {
  const current = createNpcMemory(memory, limit);
  return createNpcMemory({
    ...current,
    lastSeenAt: Math.max(current.lastSeenAt, finite(interaction?.at)),
    interactions: [...current.tactics, interaction]
  }, limit);
}
export function scoreNpcAction({ action, context = {}, weights = {} }) {
  const base = finite(weights[action], 0);
  const safety = finite(context.safety, 50);
  const urgency = finite(context.urgency, 0);
  const resources = finite(context.resources, 50);
  const relationship = finite(context.relationship, 0);
  const modifiers = {
    observe: (100 - safety) * .18 + (100 - resources) * .08,
    negotiate: relationship * .22 + safety * .08,
    defend: (100 - safety) * .2 + urgency * .04,
    retreat: (100 - resources) * .15 + (100 - safety) * .12,
    pursue: urgency * .12 + resources * .06
  };
  return Math.round((base + finite(modifiers[action])) * 1000) / 1000;
}
export function chooseNpcAction(actions, context = {}, weights = {}) {
  const ranked = [...new Set((actions || []).filter(x => typeof x === 'string'))]
    .map(action => ({ action, score: scoreNpcAction({ action, context, weights }) }))
    .sort((a, b) => b.score - a.score || a.action.localeCompare(b.action));
  return ranked[0] || { action: 'observe', score: 0 };
}
export function selectMissionOffer(offers = [], player = {}, history = []) {
  const completed = new Set(history);
  const level = Math.max(1, finite(player.level, 1));
  const reputation = finite(player.reputation);
  const ranked = offers.filter(x => x && x.id && !completed.has(x.id))
    .map(offer => {
      const minLevel = Math.max(1, finite(offer.minLevel, 1));
      const repGap = Math.max(0, finite(offer.minReputation) - reputation);
      const levelGap = Math.max(0, minLevel - level);
      const difficulty = clamp(offer.difficulty, 1, 10);
      const fit = 100 - levelGap * 18 - repGap * .6 - Math.abs(difficulty - clamp(player.comfortDifficulty ?? 4, 1, 10)) * 4;
      return { offer, score: Math.round(fit * 100) / 100, eligible: levelGap === 0 && repGap === 0 };
    }).filter(x => x.eligible).sort((a, b) => b.score - a.score || String(a.offer.id).localeCompare(String(b.offer.id)));
  return ranked[0] || null;
}
export function proposeWorldEvent({ community = {}, economy = {}, relationships = {}, seed = 1 } = {}) {
  const pressure = clamp(community.investorPressure, 0, 100);
  const condition = clamp(community.condition, 0, 100);
  const volatility = clamp(economy.volatility, 0, 100);
  const trust = clamp(relationships.publicTrust, -100, 100);
  const options = [
    { id: 'community-drive', title: 'Neighborhood improvement drive', score: (100 - condition) * .42 + Math.max(0, trust) * .12 },
    { id: 'investor-review', title: 'Outside investor review', score: pressure * .58 + volatility * .12 },
    { id: 'local-market-day', title: 'Local market day', score: condition * .18 + (100 - volatility) * .25 + Math.max(0, trust) * .08 },
    { id: 'business-watch', title: 'Small business support watch', score: volatility * .3 + pressure * .2 }
  ];
  const offset = (Number(seed) >>> 0) % options.length;
  return options.map((x, i) => ({ ...x, score: Math.round(x.score * 100) / 100, tieBreak: (i - offset + options.length) % options.length }))
    .sort((a, b) => b.score - a.score || a.tieBreak - b.tieBreak)[0];
}
export function simulateBusinessEconomy(listings, { days = 30, seed = 1, startingCash = 0 } = {}) {
  const randSeed = Number(seed) >>> 0;
  let state = (randSeed || 1);
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
  const results = (listings || []).map(def => {
    const price = Math.max(0, finite(def.price));
    const hourlyNet = Math.max(0, finite(def.incomePerHour) - finite(def.costPerHour));
    const risk = clamp(finite(def.raidRisk) * 100, 0, 100) / 100;
    let condition = 100, balance = 0, raids = 0;
    for (let hour = 0; hour < Math.max(0, Math.floor(days)) * 24; hour++) {
      if (def.blackMarket && random() < risk) { raids++; condition = Math.max(35, condition - 8); }
      balance += Math.round(hourlyNet * (condition / 100));
    }
    return { id: String(def.id), acquisitionCost: price, projectedGross: balance, projectedNetAfterPurchase: balance - price, raids, endingCondition: condition };
  });
  return { days: Math.max(0, Math.floor(days)), seed: randSeed, startingCash: Math.max(0, finite(startingCash)), businesses: results };
}
