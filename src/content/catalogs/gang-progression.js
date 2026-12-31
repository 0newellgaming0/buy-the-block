/** Data-only faction progression rules. DLC packs may append/override records by id. */
export const GANG_RELATIONSHIP_RULES = Object.freeze({
  min: -100, max: 500,
  ranks: [
    { id: 'outsider', name: 'Outsider', points: 0, missions: 0, rivalFights: 0 },
    { id: 'known-face', name: 'Known Face', points: 25, missions: 0, rivalFights: 0 },
    { id: 'street-member', name: 'Street Gang Member', points: 100, missions: 0, rivalFights: 0 },
    { id: 'soldier', name: 'Gang Soldier', points: 180, missions: 8, rivalFights: 5 },
    { id: 'enforcer', name: 'Gang Enforcer', points: 280, missions: 16, rivalFights: 12 },
    { id: 'lieutenant', name: 'Lieutenant', points: 400, missions: 25, rivalFights: 20, requiresJob: true }
  ],
  actions: { gangMissionComplete: 2, attachMember: -1, gangMissionFailure: -2, hostileEvent: -3, supportEvent: 3, rivalFightWin: 1, rivalFightLoss: -2 }
});

export const GANG_EVENT_DEFINITIONS = Object.freeze([
  { id: 'community-support', polarity: 'positive', points: 3, weight: 3, description: 'You backed a gang-sponsored neighborhood effort.' },
  { id: 'leader-respect', polarity: 'positive', points: 3, weight: 2, description: 'A gang leader recognized your contribution.' },
  { id: 'territory-dispute', polarity: 'negative', points: -3, weight: 3, description: 'A territory dispute damaged your standing.' },
  { id: 'crew-disrespect', polarity: 'negative', points: -3, weight: 2, description: 'A public disagreement hurt your standing with the crew.' }
]);

export const BUSINESS_OWNER_RELATIONSHIP_RULES = Object.freeze({ min: -100, max: 100, ranks: [
  { id: 'stranger', name: 'Stranger', points: 0 },
  { id: 'acquaintance', name: 'Acquaintance', points: 15 },
  { id: 'trusted', name: 'Trusted Contact', points: 40 },
  { id: 'partner', name: 'Business Partner', points: 70 }
] });
