import { GANG_RELATIONSHIP_RULES, BUSINESS_OWNER_RELATIONSHIP_RULES } from '../content/catalogs/gang-progression.js';
import { rememberNpcInteraction } from './gameplay-intelligence.js';

export function ensureRelationships(s) {
  s.relationships ||= { businessOwners: {}, people: {} };
  s.relationships.businessOwners ||= {};
  s.relationships.people ||= {};
  return s.relationships;
}

export function relationshipRank(points, rules) {
  return [...rules.ranks].reverse().find(rank => points >= rank.points)?.id || rules.ranks[0].id;
}

export function adjustBusinessOwnerRelationship(s, ownerId, delta, reason = 'interaction') {
  if (!ownerId) return null;
  const root = ensureRelationships(s);
  const record = root.businessOwners[ownerId] ||= { points: 0, history: [] };
  const before = record.points;
  record.points = Math.max(BUSINESS_OWNER_RELATIONSHIP_RULES.min, Math.min(BUSINESS_OWNER_RELATIONSHIP_RULES.max, before + Number(delta || 0)));
  record.rank = relationshipRank(record.points, BUSINESS_OWNER_RELATIONSHIP_RULES);
  record.history.unshift({ at: Date.now(), delta: record.points - before, reason });
  return record;
}

export function getBusinessOwnerRelationship(s, ownerId) {
  return ensureRelationships(s).businessOwners[ownerId] || { points: 0, rank: 'stranger', history: [] };
}

export function gangRankFor(faction) {
  const points = Number(faction?.relationship?.points) || 0;
  const missions = Number(faction?.relationship?.gangMissions) || 0;
  const fights = Number(faction?.relationship?.rivalFights) || 0;
  return [...GANG_RELATIONSHIP_RULES.ranks].reverse().find(rank => points >= rank.points && missions >= rank.missions && fights >= rank.rivalFights && (!rank.requiresJob || !!faction.relationship.hasJob)) || GANG_RELATIONSHIP_RULES.ranks[0];
}

export function adjustGangRelationship(s, gangId, delta, reason = 'event') {
  const faction = s.gangs?.campaign?.factions?.[gangId];
  if (!faction) return null;
  const rules = GANG_RELATIONSHIP_RULES;
  const relationship = faction.relationship ||= { points: 0, gangMissions: 0, rivalFights: 0, hasJob: false, history: [] };
  const before = Number(relationship.points) || 0;
  relationship.points = Math.max(rules.min, Math.min(rules.max, before + Number(delta || 0)));
  relationship.rank = gangRankFor(faction).id;
  relationship.history.unshift({ at: Date.now(), delta: relationship.points - before, reason });
  relationship.history = relationship.history.slice(0, 100);
  faction.leaderRelationship = { ...(faction.leaderRelationship || {}), points: relationship.points, rank: relationship.rank };
  return relationship;
}

export function recordGangMission(s, gangId, { success = true, delta = null, reason = 'gang mission' } = {}) {
  const faction = s.gangs?.campaign?.factions?.[gangId];
  if (!faction) return null;
  const rel = faction.relationship ||= { points: 0, gangMissions: 0, rivalFights: 0, hasJob: false, history: [] };
  if (success) rel.gangMissions = (rel.gangMissions || 0) + 1;
  return adjustGangRelationship(s, gangId, delta ?? (success ? GANG_RELATIONSHIP_RULES.actions.gangMissionComplete : GANG_RELATIONSHIP_RULES.actions.gangMissionFailure), reason);
}

export function attachGangMemberToCrew(s, gangId, memberId) {
  const faction = s.gangs?.campaign?.factions?.[gangId];
  if (!faction) throw new Error('Choose a valid gang before attaching a member.');
  const member = faction.memberRoster?.find(x => x.id === memberId);
  if (!member || member.status === 'defeated') throw new Error('That gang member is not available to attach.');
  s.gangs.roster ||= [];
  if (s.gangs.roster.length >= 6) throw new Error('Your active roster is full (6 fighters).');
  if (s.gangs.roster.some(x => x.sourceMemberId === memberId)) throw new Error('That member is already attached to your crew.');
  s.gangs.roster.push({ id: `attached-${memberId}`, sourceMemberId: memberId, sourceGangId: gangId, name: member.name, role: 'gangster', rank: 1, experience: 0, health: 100 });
  member.status = 'attached';
  adjustGangRelationship(s, gangId, GANG_RELATIONSHIP_RULES.actions.attachMember, `attached member ${member.name}`);
  return `${member.name} joined your crew. ${faction.name || gangId} standing decreased by 1 point.`;
}

export function syncGangJobEligibility(s) { for (const faction of Object.values(s.gangs?.campaign?.factions || {})) { faction.relationship ||= {points:0,gangMissions:0,rivalFights:0,history:[]}; faction.relationship.hasJob=!!s.job?.employed; faction.relationship.rank=gangRankFor(faction).id; faction.leaderRelationship={...(faction.leaderRelationship||{}),points:faction.relationship.points||0,rank:faction.relationship.rank}; } }

/** Persist a small, bounded NPC interaction summary on the existing relationship record. */
export function recordNpcInteraction(s, personId, interaction) {
  if (!personId) return null;
  const root = ensureRelationships(s);
  const person = root.people[personId] ||= { points: 0, history: [] };
  person.aiMemory = rememberNpcInteraction(person.aiMemory, interaction, 12);
  return person.aiMemory;
}
