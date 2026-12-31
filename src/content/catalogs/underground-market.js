export const TRADE_GOODS=[
 {id:'street-supply',name:'Street Supply',icon:'📦',category:'Everyday goods',type:'trade',basePrice:85,volatility:.16,unlock:1,description:'A fast-moving street-market commodity.'},
 {id:'blue-tabs',name:'Blue Tabs',icon:'🔹',category:'Fictional contraband',type:'trade',basePrice:240,volatility:.28,unlock:2,description:'A high-demand trade good with volatile prices.'},
 {id:'night-dust',name:'Night Dust',icon:'✨',category:'Fictional contraband',type:'trade',basePrice:390,volatility:.34,unlock:4,description:'A rare commodity with sharp district price swings.'},
 {id:'red-crystal',name:'Red Crystal',icon:'💎',category:'Fictional contraband',type:'trade',basePrice:620,volatility:.4,unlock:7,description:'A premium trade good; scarce supply drives its value.'},
 {id:'lab-catalyst',name:'Lab Catalyst',icon:'⚗️',category:'Lab materials',type:'trade',basePrice:175,volatility:.12,unlock:3,description:'An abstract production component used by labs.'},
 {id:'sealed-cases',name:'Sealed Cases',icon:'🧰',category:'Lab materials',type:'trade',basePrice:110,volatility:.1,unlock:2,description:'Generic sealed containers used for production and storage.'}
];
export const DRUG_LABS=[
 {id:'starter-lab',name:'Basement Workroom',icon:'🧪',price:9500,level:4,capacity:120,description:'A modest production room with a small batch queue.'},
 {id:'industrial-lab',name:'Industrial Research Suite',icon:'🏭',price:28500,level:9,capacity:360,description:'An upgraded facility with larger batch capacity.'},
 {id:'private-lab',name:'Private Research Lab',icon:'🔬',price:62000,level:14,capacity:720,description:'A premium black-market property with specialist production.'}
];
export const LAB_RECIPES=[
 {id:'street-supply-batch',name:'Street Supply Batch',output:'street-supply',quantity:40,inputs:{'lab-catalyst':1,'sealed-cases':1},durationMs:300000,level:3},
 {id:'blue-tabs-batch',name:'Blue Tabs Batch',output:'blue-tabs',quantity:30,inputs:{'lab-catalyst':2,'sealed-cases':1},durationMs:600000,level:5},
 {id:'night-dust-batch',name:'Night Dust Batch',output:'night-dust',quantity:20,inputs:{'lab-catalyst':3,'sealed-cases':2},durationMs:900000,level:8},
 {id:'red-crystal-batch',name:'Red Crystal Batch',output:'red-crystal',quantity:10,inputs:{'lab-catalyst':4,'sealed-cases':2},durationMs:1200000,level:11}
];
