// Education is available at level 1. Course definitions are intentionally data-driven.
export const COURSES = [
  {id:'financial_literacy',name:'Financial literacy',provider:'Community learning center',sessions:3,cost:0,energy:7,intelligence:1,business:1,xp:18,description:'Understand budgets, interest, saving and everyday money decisions.',perks:{}},
  {id:'fitness_fundamentals',name:'Fitness fundamentals',provider:'Community wellness studio',sessions:3,cost:20,energy:8,intelligence:1,business:0,xp:22,description:'Learn recovery, training balance and safe exercise fundamentals.',perks:{gym:0.1}},
  {id:'ged_prep',name:'GED preparation',provider:'Adult education program',sessions:4,cost:10,energy:8,intelligence:2,business:0,xp:24,description:'Build foundational academic skills and open more future options.',requires:['financial_literacy']},
  {id:'business_basics',name:'Small-business basics',provider:'Neighborhood enterprise workshop',sessions:4,cost:25,energy:8,intelligence:1,business:2,xp:28,description:'Learn planning, pricing, customers and basic operations.',requires:['financial_literacy']},
  {id:'trade_intro',name:'Construction & trade fundamentals',provider:'Skills center',sessions:5,cost:35,energy:10,intelligence:1,technical:2,xp:32,description:'Develop practical knowledge for repair, building and skilled work.',requires:['ged_prep']}
];
