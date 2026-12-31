export const FORESTRY_AREAS = Object.freeze([
 {id:'pine-ridge',name:'Pine Ridge',description:'A managed woodland with steady timber yields.',yield:[1,2],staminaCost:2,level:1},
 {id:'hardwood-grove',name:'Hardwood Grove',description:'Dense hardwood stands with better lumber potential.',yield:[2,3],staminaCost:3,level:5},
 {id:'old-growth-basin',name:'Old Growth Basin',description:'A remote timber reserve with premium harvests.',yield:[2,4],staminaCost:4,level:10}
]);
export const LUMBER_RECIPES = Object.freeze([
 {id:'mill-softwood',name:'Mill logs into planks',input:'wood-logs',inputQty:2,output:'wood-planks',outputQty:1,level:1},
 {id:'mill-hardwood',name:'Mill hardwood boards',input:'wood-logs',inputQty:3,output:'wood-planks',outputQty:2,level:6}
]);
