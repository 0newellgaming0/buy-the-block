export const FORESTRY_AREAS = Object.freeze([
 {id:'pine-ridge',name:'Pine Ridge',description:'A managed pine woodland with clear access lanes and steady starter timber yields.',image:'assets/environments/forest.webp',yield:[1,2],staminaCost:1,level:1,rank:1},
 {id:'hardwood-grove',name:'Hardwood Grove',description:'Dense hardwood stands with better lumber potential and a more demanding harvest.',image:'assets/environments/forest01.jpg',yield:[2,3],staminaCost:1,level:5,rank:2},
 {id:'old-growth-basin',name:'Old Growth Basin',description:'A remote old-growth reserve with premium timber harvests.',image:'assets/environments/forest02.jpg',yield:[2,4],staminaCost:1,level:10,rank:3},
 {id:'cedar-highlands',name:'Cedar Highlands',description:'A rugged upper woodland with a premium cedar timber yield.',image:'assets/environments/forest03.jpg',yield:[3,4],staminaCost:1,level:15,rank:4},
 {id:'riverbend-forest',name:'Riverbend Forest',description:'A remote riverbend timber stand with broad harvest lanes and premium hardwood yields.',image:'assets/environments/forest04.jpg',yield:[4,5],staminaCost:1,level:20,rank:5}
]);
export const LUMBER_MILL = Object.freeze({id:'lumber-mill',name:'Commercial Lumber Mill',price:12000,level:8,rank:2,secondsPerLog:600,description:'An automated mill that processes one log every ten minutes.'});
export const LUMBER_MILL_TIERS = Object.freeze([
 {tier:1,price:12000,level:8,rank:2,secondsPerLog:600,bonus:0},
 {tier:2,price:24000,level:15,rank:4,secondsPerLog:540,bonus:1},
 {tier:3,price:48000,level:22,rank:6,secondsPerLog:480,bonus:2},
 {tier:4,price:96000,level:30,rank:8,secondsPerLog:420,bonus:3},
 {tier:5,price:192000,level:40,rank:10,secondsPerLog:360,bonus:4}
]);
export const WOOD_PLANER = Object.freeze({id:'wood-planer',name:'Home Wood Planer',tier:1,price:4800,secondsPerLog:1800,description:'A compact home planer that processes one log every thirty minutes.'});
export const LUMBER_YIELD_BY_RANK = Object.freeze([
 {rank:1,planks:3,boards:2},{rank:2,planks:4,boards:3},{rank:3,planks:5,boards:4},
 {rank:4,planks:6,boards:5},{rank:5,planks:7,boards:6},{rank:6,planks:8,boards:7},
 {rank:7,planks:9,boards:8},{rank:8,planks:10,boards:9},{rank:9,planks:11,boards:10},
 {rank:10,planks:12,boards:11}
]);
