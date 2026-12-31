export const TRADE_GOODS=[
 {id:'street-supply',name:'Street Supply',icon:'materials',category:'Everyday goods',type:'trade',basePrice:85,volatility:.16,unlock:1,description:'A fast-moving street-market commodity.'},
 {id:'blue-tabs',name:'Blue Tabs',icon:'materials',category:'Fictional contraband',type:'trade',basePrice:240,volatility:.28,unlock:2,description:'A high-demand trade good with volatile prices.'},
 {id:'night-dust',name:'Night Dust',icon:'materials',category:'Fictional contraband',type:'trade',basePrice:390,volatility:.34,unlock:4,description:'A rare commodity with sharp district price swings.'},
 {id:'red-crystal',name:'Red Crystal',icon:'materials',category:'Fictional contraband',type:'trade',basePrice:620,volatility:.4,unlock:7,description:'A premium trade good; scarce supply drives its value.'},
 {id:'lab-catalyst',name:'Lab Catalyst',icon:'materials',category:'Lab materials',type:'trade',basePrice:175,volatility:.12,unlock:3,description:'An abstract production component used by labs.'},
 {id:'sealed-cases',name:'Sealed Cases',icon:'materials',category:'Lab materials',type:'trade',basePrice:110,volatility:.1,unlock:2,description:'Generic sealed containers used for production and storage.'},
 {id:'pine-kush',image:'/assets/catalog/cultivar-pine-kush.webp',name:'Pine Kush',icon:'forestry',category:'Cultivated strain',type:'trade',basePrice:520,volatility:.22,unlock:7,description:'A fictional cannabis cultivar produced through an abstract timed growhouse batch.'},
 {id:'river-haze',image:'/assets/catalog/cultivar-river-haze.webp',name:'River Haze',icon:'forestry',category:'Cultivated strain',type:'trade',basePrice:680,volatility:.28,unlock:9,description:'A fictional cannabis cultivar with a higher-value game-market profile.'},
 {id:'midnight-og',image:'/assets/catalog/cultivar-midnight-og.webp',name:'Midnight OG',icon:'forestry',category:'Cultivated strain',type:'trade',basePrice:880,volatility:.32,unlock:12,description:'A premium fictional cultivar tracked as a timed growhouse output.'},
 {id:'citrus-diesel',image:'/assets/catalog/cultivar-citrus-diesel.webp',name:'Citrus Diesel',icon:'forestry',category:'Cultivated strain',type:'trade',basePrice:1040,volatility:.36,unlock:15,description:'A rare fictional cultivar with a premium in-game market value.'}
];
export const DRUG_LABS=[
 {id:'starter-lab',name:'Basement Workroom',icon:'materials',price:9500,level:4,capacity:120,description:'A modest production room with a small batch queue.'},
 {id:'industrial-lab',name:'Industrial Research Suite',icon:'rail-yard',price:28500,level:9,capacity:360,description:'An upgraded facility with larger batch capacity.'},
 {id:'private-lab',name:'Private Research Lab',icon:'materials',price:62000,level:14,capacity:720,facility:'lab',description:'A premium black-market property with specialist production.'},
 {id:'pine-growhouse',image:'/assets/catalog/growhouse-pine-ridge.webp',name:'Pine Ridge Grow House',icon:'neighborhood',price:18500,level:6,capacity:180,facility:'growhouse',description:'A small indoor cultivation property with one active timed batch slot.'},
 {id:'river-growhouse',image:'/assets/catalog/growhouse-riverfront.webp',name:'Riverfront Grow House',icon:'neighborhood',price:42000,level:10,capacity:360,facility:'growhouse',description:'An upgraded cultivation property with improved batch capacity.'},
 {id:'industrial-growhouse',image:'/assets/catalog/growhouse-industrial.webp',name:'Industrial Grow House',icon:'rail-yard',price:78000,level:14,capacity:600,facility:'growhouse',description:'A high-capacity fictional growhouse with premium strain access.'}
];
export const LAB_RECIPES=[
 {id:'street-supply-batch',name:'Street Supply Batch',output:'street-supply',quantity:40,inputs:{'lab-catalyst':1,'sealed-cases':1},durationMs:300000,level:3},
 {id:'blue-tabs-batch',name:'Blue Tabs Batch',output:'blue-tabs',quantity:30,inputs:{'lab-catalyst':2,'sealed-cases':1},durationMs:600000,level:5},
 {id:'night-dust-batch',name:'Night Dust Batch',output:'night-dust',quantity:20,inputs:{'lab-catalyst':3,'sealed-cases':2},durationMs:900000,level:8},
 {id:'red-crystal-batch',name:'Red Crystal Batch',output:'red-crystal',quantity:10,inputs:{'lab-catalyst':4,'sealed-cases':2},durationMs:1200000,level:11,facility:'lab'},
 {id:'pine-kush-grow',name:'Pine Kush Cultivar Batch',output:'pine-kush',quantity:8,inputs:{'strain-seeds':1,'grow-medium':2,'nutrient-kit':1},durationMs:900000,level:7,facility:'growhouse'},
 {id:'river-haze-grow',name:'River Haze Cultivar Batch',output:'river-haze',quantity:7,inputs:{'strain-seeds':1,'grow-medium':3,'nutrient-kit':2},durationMs:1200000,level:9,facility:'growhouse'},
 {id:'midnight-og-grow',name:'Midnight OG Cultivar Batch',output:'midnight-og',quantity:6,inputs:{'strain-seeds':2,'grow-medium':3,'nutrient-kit':2},durationMs:1800000,level:12,facility:'growhouse'},
 {id:'citrus-diesel-grow',name:'Citrus Diesel Cultivar Batch',output:'citrus-diesel',quantity:5,inputs:{'strain-seeds':2,'grow-medium':4,'nutrient-kit':3},durationMs:2400000,level:15,facility:'growhouse'}
];
