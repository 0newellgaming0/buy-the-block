/** Offline NPC director: remembers recent player tactics and selects a bounded counter. */
export const NPC_COUNTERS=Object.freeze({attack:'defend',defend:'flank',flank:'attack',rally:'attack'});
export function chooseNpcResponse(history=[],playerTactic='balanced'){
 const recent=Array.isArray(history)?history.slice(-4):[];
 const repeated=recent.filter(x=>x===playerTactic).length;
 const counter=NPC_COUNTERS[playerTactic]||'balanced';
 return {counter,adaptation:Math.min(.16,Math.max(0,repeated-1)*.04),repeated};
}
export function recordPlayerTactic(history=[],tactic){return [...(Array.isArray(history)?history:[]),tactic].slice(-6)}
