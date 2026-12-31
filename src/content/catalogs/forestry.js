export const FORESTRY_AREAS = Object.freeze([
 {id:'pine-ridge',name:'Pine Ridge',description:'A managed woodland with steady timber yields.',yield:[1,2],staminaCost:2,level:1,rank:1},
 {id:'hardwood-grove',name:'Hardwood Grove',description:'Dense hardwood stands with better lumber potential.',yield:[2,3],staminaCost:3,level:5,rank:2},
 {id:'old-growth-basin',name:'Old Growth Basin',description:'A remote timber reserve with premium harvests.',yield:[2,4],staminaCost:4,level:10,rank:3},
 {id:'cedar-highlands',name:'Cedar Highlands',description:'A challenging upper woodland with a premium timber yield.',yield:[3,4],staminaCost:5,level:15,rank:4}
]);
export const LUMBER_RECIPES = Object.freeze([
 {id:'mill-softwood',name:'Mill softwood logs',input:'wood-logs',inputQty:1,outputs:[{id:'wood-planks',min:5,max:10},{id:'wood-boards',min:5,max:10}],level:1,rank:1},
 {id:'mill-hardwood',name:'Mill hardwood boards',input:'wood-logs',inputQty:1,outputs:[{id:'wood-planks',min:5,max:10},{id:'wood-boards',min:5,max:10}],level:6,rank:2},
 {id:'mill-premium',name:'Precision mill premium timber',input:'wood-logs',inputQty:1,outputs:[{id:'wood-planks',min:7,max:10},{id:'wood-boards',min:7,max:10}],level:12,rank:3}
]);
