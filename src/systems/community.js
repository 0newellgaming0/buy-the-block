import {COMMUNITY_BALANCE} from '../content/catalogs/balance.js';
import {clamp} from '../core/constants.js';import {spend} from './economy.js';
import {proposeWorldEvent} from './gameplay-intelligence.js';
export function investCommunity(s){spend(s,COMMUNITY_BALANCE.investmentCost,'Community improvement contribution');s.community.condition=clamp(s.community.condition+COMMUNITY_BALANCE.investmentCondition);s.community.reputation=clamp(s.community.reputation+COMMUNITY_BALANCE.investmentReputation);s.events.unshift({at:Date.now(),text:`You contributed $${COMMUNITY_BALANCE.investmentCost} toward local improvements.`});return 'Your contribution helped fund local improvements.'}
export function organizeResidents(s){if(s.community.reputation<COMMUNITY_BALANCE.organizeRequiredReputation)throw new Error('Build a little more local trust before organizing residents.');if(s.flags.organized&&s.community.organizingStrength>=COMMUNITY_BALANCE.organizeMaxStrength)throw new Error('The neighborhood group is already active. Give the work time to take hold.');s.flags.organized=true;s.community.organizingStrength=clamp(s.community.organizingStrength+COMMUNITY_BALANCE.organizeMaxStrength,0,10);s.community.reputation=clamp(s.community.reputation+COMMUNITY_BALANCE.organizeReputation);s.community.investorPressure=clamp(s.community.investorPressure-COMMUNITY_BALANCE.organizePressureReduction);s.events.unshift({at:Date.now(),text:'Residents met to discuss affordability, ownership and neighborhood stability.'});return 'Residents are organizing. Collective action can slow speculative pressure.'}
export function reviewMarket(s){const now=Date.now(),cooldownMs=60*60*1000;if(s.market.lastReviewAt&&now-s.market.lastReviewAt<cooldownMs)throw new Error('A new market briefing will be available after the review cooldown.');s.market.lastReviewAt=now;s.community.investorPressure=clamp(s.community.investorPressure+COMMUNITY_BALANCE.marketReviewPressure);const p=s.community.investorPressure;return p<35?'Market note: investor interest remains limited, but keep building local ownership.':p<65?'Market note: outside buyers are monitoring the neighborhood and asking about property availability.':'Market note: investor pressure is high. Resident organizing and stable local ownership matter more than ever.'}

/** Read-only event suggestion based on existing neighborhood and market signals. */
export function recommendCommunityWorldEvent(s, seed = 1) {
 const community = s?.community || {};
 return proposeWorldEvent({
   community,
   economy: { volatility: Number(s?.market?.volatility ?? community.investorPressure) || 0 },
   relationships: { publicTrust: Number(community.reputation) || 0 },
   seed
 });
}

export {NEIGHBORHOOD_IMPROVEMENTS,getNeighborhoodImprovementCatalog,getNeighborhoodImprovementEffects,purchaseNeighborhoodImprovement} from './neighborhood-improvements.js';
