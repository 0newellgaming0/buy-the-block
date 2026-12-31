/** Offline NPC director: remembers recent player tactics and selects a bounded counter. */
import { chooseNpcAction, createNpcMemory, rememberNpcInteraction } from './gameplay-intelligence.js';
export const NPC_COUNTERS=Object.freeze({attack:'defend',defend:'flank',flank:'attack',rally:'attack'});
export function chooseNpcResponse(history=[],playerTactic='balanced'){
 const recent=Array.isArray(history)?history.slice(-4):[];
 const repeated=recent.filter(x=>x===playerTactic).length;
 const counter=NPC_COUNTERS[playerTactic]||'balanced';
 return {counter,adaptation:Math.min(.16,Math.max(0,repeated-1)*.04),repeated};
}
export function recordPlayerTactic(history=[],tactic){return [...(Array.isArray(history)?history:[]),tactic].slice(-6)}
/** Extended offline decision interface; legacy combat counter behavior remains unchanged. */
export function evaluateNpcTurn({ history = [], tactic = 'balanced', context = {} } = {}) {
 const legacy = chooseNpcResponse(history, tactic);
 const ranked = chooseNpcAction(['observe','negotiate','defend','retreat','pursue'], context);
 return { ...legacy, recommendedAction: ranked.action, decisionScore: ranked.score,
   memory: rememberNpcInteraction(createNpcMemory({ interactions: history.map(type => ({ type, outcome: 'observed' })) }),
     { type: tactic, outcome: legacy.counter, at: context.now || 0 }) };
}
