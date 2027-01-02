import {BUSINESS_ASSET_LISTINGS,INDUSTRIAL_BUSINESS_LISTINGS,COMMERCIAL_LOCATION_ASSETS,INDUSTRIAL_ASSETS,FORESTRY_ASSETS,TOOL_FURNITURE_ASSETS} from './uploaded-assets.js';
const BASE_BUSINESS_LISTINGS = [
 {id:'corner-store',name:'Neighborhood Corner Store',owner:'Darius Cole',icon:'corner-store',category:'Neighborhood retail',price:12000,level:1,description:'A small neighborhood convenience store serving nearby residents with groceries, drinks, household essentials and quick everyday purchases. Ownership includes stocking shelves, setting prices, serving customers, managing operating costs and collecting store income.',incomePerHour:1450,costPerHour:45,efficiency:0,raidRisk:0.025,energy:0},
 {id:'newell-sawmill',name:'Newell Lumber Mill',owner:'Independent operator',icon:'building',category:'Industrial & logistics',productionType:'lumber',price:185000,level:12,description:'A commercial sawmill receiving harvested timber and turning it into sale-ready planks, structural boards and firewood. The owner manages log supply, production schedules, finished-goods collection, staffing, maintenance and wholesale orders for local builders and manufacturers.',incomePerHour:4100,costPerHour:650,efficiency:0,raidRisk:0.025,energy:0},
 {id:'market-row-dairy',name:'Market Row Dairy',owner:'Market Row Cooperative',icon:'building',category:'Food production & distribution',price:142000,level:4,description:'A neighborhood dairy production and distribution business with processing, packaging, quality-control and cold-chain roles.',incomePerHour:3250,costPerHour:480,efficiency:0,raidRisk:0.035,energy:0},
 {id:'community-pharmacy',name:'Newell Community Pharmacy',owner:'Newell Health Partners',icon:'hospital',category:'Health & retail',price:98000,level:4,description:'A neighborhood pharmacy supplying over-the-counter health products, personal-care essentials and prescription pickup services. The business is managed through inventory, customer service, supplier orders and daily operating costs.',incomePerHour:2450,costPerHour:310,efficiency:0,raidRisk:0.02,energy:0},
 {id:'community-bank',name:'Newell Community Bank',owner:'Newell Financial Group',icon:'bank',category:'Financial services',price:310000,level:8,description:'A community bank branch providing personal and business account support, deposits, withdrawals, transaction records and everyday financial services for local residents and merchants.',incomePerHour:6200,costPerHour:850,efficiency:0,raidRisk:0.02,energy:0},
 {id:'learning-center',name:'Newell Learning Center',owner:'Newell Education Trust',icon:'education',category:'Education & services',price:88000,level:3,description:'A neighborhood learning center offering tutoring, study support, skills workshops and student guidance. Operations include scheduling sessions, supporting learners and managing education services.',incomePerHour:1950,costPerHour:260,efficiency:0,raidRisk:0.015,energy:0},
 {id:'athletic-club',name:'Community Athletic Club',owner:'Community Recreation Group',icon:'player-portrait',category:'Fitness & recreation',price:156000,level:5,description:'A community athletic club offering coached workouts, fitness programming, equipment access and member support. The business manages memberships, class schedules, facility upkeep and customer service.',incomePerHour:2950,costPerHour:520,efficiency:0,raidRisk:0.025,energy:0},
 {id:'rail-yards-contractors',name:'Rail Yards Contractors',owner:'Rail Yards Construction Group',icon:'rail-yard',category:'Construction & industry',price:265000,level:7,description:'An industrial construction contractor coordinating building projects, site preparation, equipment crews, material purchasing and commercial delivery schedules across Newell Metro.',incomePerHour:5400,costPerHour:970,efficiency:0,raidRisk:0.045,energy:0},
 {id:'research-lab',name:'Newell Applied Sciences',owner:'Newell Research Partners',icon:'materials',category:'Research & development',price:390000,level:10,description:'An applied research facility supporting technical development, analysis and specialist production.',incomePerHour:7100,costPerHour:1350,efficiency:0,raidRisk:0.04,energy:0},
 {id:'property-group',name:'Uptown Property Group',owner:'Uptown Property Group',icon:'building',category:'Property management',price:225000,level:6,description:'A commercial property management company with facilities, security and operations positions.',incomePerHour:4600,costPerHour:700,efficiency:0,raidRisk:0.03,energy:0},
 {id:'auto-detailing',name:'Neighborhood Auto Detail',owner:'Marcus Bell',icon:'sports-car',category:'Legitimate business',price:82000,level:3,description:'An automotive detailing shop providing interior cleaning, exterior washes, polishing and vehicle presentation packages for local drivers and small fleets.',incomePerHour:1850,costPerHour:35,efficiency:0,raidRisk:0.03,energy:0},
 {id:'laundromat',name:'Corner Laundromat',owner:'Denise Holloway',icon:'neighborhood',category:'Legitimate business',price:124000,level:5,description:'A neighborhood laundromat offering self-service washers, dryers and folding space with repeat local customers. Operations include machine maintenance, cleaning, supplies and daily service.',incomePerHour:2650,costPerHour:55,efficiency:0,raidRisk:0.035,energy:0},
 {id:'community-cafe',name:'Community Café',owner:'Andre Whitaker',icon:'corner-store',category:'Legitimate business',price:168000,level:6,description:'A neighborhood café serving breakfast, lunch and evening customers with made-to-order meals, fresh coffee, cold drinks and a comfortable place to meet. Daily operations include ingredient purchasing, menu pricing, customer service, food preparation and managing the lunch and evening rush.',incomePerHour:3400,costPerHour:75,efficiency:0,raidRisk:0.04,energy:0},
 {id:'delivery-depot',name:'Local Delivery Depot',owner:'Tasha Greene',icon:'materials',category:'Legitimate business',price:225000,level:8,description:'A local delivery depot receiving parcels, sorting merchant orders, coordinating drivers and dispatching neighborhood deliveries to homes and storefronts.',incomePerHour:4650,costPerHour:105,efficiency:0,raidRisk:0.05,energy:0},
 {id:'afterhours-market',name:'Afterhours Exchange',owner:'Silas “Switch” Reed',icon:'street-crew',category:'Black-market business',price:285000,level:8,description:'A discreet night-market location with volatile demand and high exposure.',incomePerHour:7800,costPerHour:180,efficiency:0,raidRisk:0.12,blackMarket:true,location:'Market Row',occupantStrength:72},
 {id:'underground-lounge',name:'The Backroom Lounge',owner:'Mina “Velvet” Cross',icon:'street-crew',category:'Black-market business',price:365000,level:10,description:'A hidden after-hours venue with valuable contacts and a contested door.',incomePerHour:10500,costPerHour:250,efficiency:0,raidRisk:0.15,blackMarket:true,location:'Uptown',occupantStrength:95},
 {id:'night-distribution',name:'Night Distribution Hub',owner:'Leon “Stacks” Porter',icon:'rail-yard',category:'Black-market business',price:480000,level:12,description:'A high-value underground exchange operating from a secured warehouse.',incomePerHour:14500,costPerHour:360,efficiency:0,raidRisk:0.18,blackMarket:true,location:'Rail Yards',occupantStrength:125},
 {id:'private-lab',name:'Private Research Lab',owner:'Dr. Ellis Ward',icon:'materials',category:'Black-market business',price:620000,level:14,description:'A concealed fictional production site with specialist equipment and a contested perimeter.',incomePerHour:18500,costPerHour:480,efficiency:0,raidRisk:0.2,blackMarket:true,location:'The Cut',occupantStrength:155,lab:true}
]; 
const BASE_BUSINESS_IMAGE_FILES = Object.freeze({
 'newell-sawmill':'store_carpentry.png',
 'market-row-dairy':'store_milkBar.png',
 'community-pharmacy':'store_pharmacy.png',
 'community-bank':'store_bank.png',
 'learning-center':'store_officeBuilding01.png',
 'athletic-club':'store_shoppingMall.png',
 'rail-yards-contractors':'store_cementFactory.png',
 'research-lab':'store_ironFactory.png',
 'property-group':'store_company01_PLACE.png',
 'corner-store':'store_convenStore.png',
 'auto-detailing':'store_carRepair.png',
 'community-cafe':'store_bakery.png',
 'delivery-depot':'store_warehouseShop.png',
 'afterhours-market':'store_storageShop.png',
 'underground-lounge':'store_milkBar.png',
 'private-lab':'store_investmentProperty16.png',
 'laundromat':'store_convenStore.png',
 'night-distribution':'store_warehouse01.png'
});
const baseWithArtwork = BASE_BUSINESS_LISTINGS.map(item=>{
 const file=BASE_BUSINESS_IMAGE_FILES[item.id];
 const asset=file?(COMMERCIAL_LOCATION_ASSETS.find(x=>x.file===file)||INDUSTRIAL_ASSETS.find(x=>x.file===file)||FORESTRY_ASSETS.find(x=>x.file===file)||TOOL_FURNITURE_ASSETS.find(x=>x.file===file)||null):null;
 if(!asset)return item;
 return {...item,image:asset.path,assetId:asset.id};
});
export const BUSINESS_LISTINGS = [...baseWithArtwork,...BUSINESS_ASSET_LISTINGS,...INDUSTRIAL_BUSINESS_LISTINGS];
