import {BUSINESS_ASSET_LISTINGS,INDUSTRIAL_BUSINESS_LISTINGS,COMMERCIAL_LOCATION_ASSETS,INDUSTRIAL_ASSETS,FORESTRY_ASSETS} from './uploaded-assets.js';
const BASE_BUSINESS_LISTINGS = [
 {id:'corner-store',name:'Neighborhood Corner Store',owner:'Darius Cole',icon:'corner-store',category:'Neighborhood retail',price:12000,level:1,description:'A neighborhood storefront with steady everyday demand and a simple stock-based side business.',incomePerHour:1450,costPerHour:45,efficiency:0,raidRisk:0.025,energy:0},
 {id:'newell-sawmill',name:'Newell Timber & Sawmill',owner:'Independent operator',icon:'building',category:'Industrial & logistics',price:185000,level:12,description:'A working timber mill that buys, processes and sells harvested logs, finished planks and structural boards. Manage the mill as an operating industrial business.',incomePerHour:4100,costPerHour:650,efficiency:0,raidRisk:0.025,energy:0},
 {id:'auto-detailing',name:'Neighborhood Auto Detail',owner:'Marcus Bell',icon:'sports-car',category:'Legitimate business',price:82000,level:3,description:'A compact detailing bay with a steady neighborhood customer base.',incomePerHour:1850,costPerHour:35,efficiency:0,raidRisk:0.03,energy:0},
 {id:'laundromat',name:'Corner Laundromat',owner:'Denise Holloway',icon:'neighborhood',category:'Legitimate business',price:124000,level:5,description:'A dependable self-service laundry with repeat customers.',incomePerHour:2650,costPerHour:55,efficiency:0,raidRisk:0.035,energy:0},
 {id:'community-cafe',name:'Community Café',owner:'Andre Whitaker',icon:'corner-store',category:'Legitimate business',price:168000,level:6,description:'A popular café with strong lunch and evening demand.',incomePerHour:3400,costPerHour:75,efficiency:0,raidRisk:0.04,energy:0},
 {id:'delivery-depot',name:'Local Delivery Depot',owner:'Tasha Greene',icon:'materials',category:'Legitimate business',price:225000,level:8,description:'A neighborhood dispatch depot serving local merchants.',incomePerHour:4650,costPerHour:105,efficiency:0,raidRisk:0.05,energy:0},
 {id:'afterhours-market',name:'Afterhours Exchange',owner:'Silas “Switch” Reed',icon:'street-crew',category:'Black-market business',price:285000,level:8,description:'A discreet night-market location with volatile demand and high exposure.',incomePerHour:7800,costPerHour:180,efficiency:0,raidRisk:0.12,blackMarket:true,location:'Market Row',occupantStrength:72},
 {id:'underground-lounge',name:'The Backroom Lounge',owner:'Mina “Velvet” Cross',icon:'street-crew',category:'Black-market business',price:365000,level:10,description:'A hidden after-hours venue with valuable contacts and a contested door.',incomePerHour:10500,costPerHour:250,efficiency:0,raidRisk:0.15,blackMarket:true,location:'Uptown',occupantStrength:95},
 {id:'night-distribution',name:'Night Distribution Hub',owner:'Leon “Stacks” Porter',icon:'rail-yard',category:'Black-market business',price:480000,level:12,description:'A high-value underground exchange operating from a secured warehouse.',incomePerHour:14500,costPerHour:360,efficiency:0,raidRisk:0.18,blackMarket:true,location:'Rail Yards',occupantStrength:125},
 {id:'private-lab',name:'Private Research Lab',owner:'Dr. Ellis Ward',icon:'materials',category:'Black-market business',price:620000,level:14,description:'A concealed fictional production site with specialist equipment and a contested perimeter.',incomePerHour:18500,costPerHour:480,efficiency:0,raidRisk:0.2,blackMarket:true,location:'The Cut',occupantStrength:155,lab:true}
]; 
const BASE_BUSINESS_IMAGE_FILES = Object.freeze({
 'newell-sawmill':'store_sawmillUS.png',
 'corner-store':'store_convenStore.png',
 'auto-detailing':'store_carRepair.png',
 'community-cafe':'store_bakery.png',
 'delivery-depot':'store_warehouseShop.png',
 'afterhours-market':'store_smallKiosk.png',
 'night-distribution':'store_warehouse01.png'
});
const baseWithArtwork = BASE_BUSINESS_LISTINGS.map(item=>{
 const file=BASE_BUSINESS_IMAGE_FILES[item.id];
 const asset=file?(COMMERCIAL_LOCATION_ASSETS.find(x=>x.file===file)||INDUSTRIAL_ASSETS.find(x=>x.file===file)||FORESTRY_ASSETS.find(x=>x.file===file)||null):null;
 if(!asset)return item;
 return {...item,image:asset.path,assetId:asset.id};
});
export const BUSINESS_LISTINGS = [...baseWithArtwork,...BUSINESS_ASSET_LISTINGS,...INDUSTRIAL_BUSINESS_LISTINGS];
