// Data-driven additions derived from the supplied item and sprite manifest.
// Every entry points to a named, verified view in the generated SVG sprite atlases.
import {UPLOADED_INVENTORY_ITEMS,CONSTRUCTION_MATERIAL_ITEMS,ROAD_VEHICLE_CATALOG} from './uploaded-assets.js';
const BASE_MANIFEST_ITEMS = [
  {id:"breakfast-sandwich", image:'/assets/catalog/meal-pack', name:"Breakfast sandwich", type:"consumable", category:"Food", price:9, level:1, description:"A hot breakfast sandwich prepared at the neighborhood kitchen.", effect:{"hunger":18}},
  {id:"barbecue-plate", image:'/assets/catalog/soul-food-plate', name:"Barbecue plate", type:"consumable", category:"Food", price:26, level:3, description:"A smoked barbecue plate with filling sides.", effect:{"hunger":42,"health":20}},
  {id:"baked-goods-box", image:'/assets/catalog/granola-bar', name:"Baked goods box", type:"consumable", category:"Food", price:18, level:2, description:"A shareable box of fresh neighborhood baked goods.", effect:{"hunger":28}},
  {id:"fruit-cup", image:'/assets/catalog/apple', name:"Fresh fruit cup", type:"consumable", category:"Food", price:7, level:1, description:"A prepared cup of seasonal fruit.", effect:{"hunger":14}},
  {id:"bandage-roll", image:'/assets/catalog/first-aid-refill', name:"Sterile bandage roll", type:"supply", category:"Medical", price:22, level:1, description:"A rolled sterile dressing assembled at the medical bench."},
  {id:"gauze-wrap", image:'/assets/catalog/medical-supplies', name:"Gauze dressing pack", type:"supply", category:"Medical", price:28, level:2, description:"A folded gauze dressing pack for basic wound care."},
  {id:"sports-wrap", image:'/assets/catalog/sports-wraps', name:"Athletic support wrap", type:"supply", category:"Training", price:35, level:2, description:"A reusable support wrap for training and recovery."},
  {id:"bedroll", image:'/assets/catalog/daypack', name:"Compact bedroll", type:"equipment", slot:"camping", category:"Furniture & camp gear", price:140, level:2, description:"A compact roll-up sleeping mat for temporary rest."},
  {id:"folding-chair", image:'/assets/catalog/conditioning-kit', name:"Folding chair", type:"equipment", slot:"furniture", category:"Furniture", price:95, level:1, description:"A sturdy folding chair for a home, workshop or event."},
  {id:"side-table", image:'/assets/catalog/repair-parts', name:"Wooden side table", type:"equipment", slot:"furniture", category:"Furniture", price:180, level:2, description:"A compact wooden side table built at the carpentry bench."},
  {id:"bookshelf", image:'/assets/catalog/toolkit', name:"Workshop bookshelf", type:"equipment", slot:"furniture", category:"Furniture", price:360, level:4, description:"A practical shelving unit for books, supplies and storage."},
  {id:"workbench", image:'/assets/catalog/specialist-toolkit', name:"Workshop workbench", type:"equipment", slot:"furniture", category:"Furniture", price:520, level:5, description:"A durable work surface for repairs and fabrication."},
  {id:"storage-crate", image:'/assets/catalog/courier-pack', name:"Reinforced storage crate", type:"supply", category:"Storage", price:115, level:2, description:"A reusable crate for organizing materials and supplies."},
  {id:"hammer", image:'/assets/catalog/toolkit', name:"Claw hammer", type:"equipment", slot:"tool", category:"Tools", price:48, level:1, description:"A general-purpose hammer for carpentry and repairs.", bonus:{"technical":1}},
  {id:"wrench", image:'/assets/catalog/repair-kit', name:"Adjustable wrench", type:"equipment", slot:"tool", category:"Tools", price:65, level:1, description:"An adjustable wrench for common maintenance tasks.", bonus:{"technical":1}},
  {id:"screwdriver", image:'/assets/catalog/toolkit', name:"Screwdriver set", type:"equipment", slot:"tool", category:"Tools", price:58, level:1, description:"A compact set of drivers for assembly and repair.", bonus:{"technical":1}},
  {id:"hand-saw", image:'/assets/catalog/repair-kit', name:"Hand saw", type:"equipment", slot:"tool", category:"Tools", price:82, level:2, description:"A hand saw for cutting boards and small lumber.", bonus:{"technical":2}},
  {id:"cordless-drill", image:'/assets/catalog/specialist-toolkit', name:"Cordless drill", type:"equipment", slot:"tool", category:"Tools", price:210, level:3, description:"A cordless drill for workshop assembly and repair.", bonus:{"technical":3}},
  {id:"flashlight", image:'/assets/catalog/phone-charger', name:"Rechargeable flashlight", type:"supply", category:"Equipment", price:42, level:1, description:"A compact rechargeable work light."},
  {id:"tool-chest", image:'/assets/catalog/specialist-toolkit', name:"Portable tool chest", type:"equipment", slot:"backpack", category:"Tools & storage", price:280, level:3, description:"A lockable tool chest that adds 20 carrying capacity.", bonus:{"technical":2}, capacity:20},
  {id:"camp-kit", image:'/assets/catalog/daypack', name:"Basic camping kit", type:"supply", category:"Outdoor supplies", price:190, level:3, description:"A basic shelter and camp setup for outdoor activities."},
  {id:"wood-logs", foundOnly:true, image:"/assets/catalog/wood-logs.svg", name:"Harvested timber logs", type:"material", category:"Materials", price:9, level:1, description:"Raw logs harvested in the Forestry clearing. Used directly in carpentry and outdoor crafting."},
  {id:"grow-medium",image:'/assets/catalog/grow-medium.svg',name:"Grow medium supply",type:"material",category:"Materials",price:34,level:6,description:"A cultivation medium used by fictional growhouse production batches."},
  {id:"strain-seeds",image:'/assets/catalog/strain-seeds.svg',name:"Cultivar seed packet",type:"material",category:"Materials",price:42,level:6,description:"A seed packet used to start fictional in-game cultivar batches."},
  {id:"nutrient-kit",image:'/assets/catalog/nutrient-kit.svg',name:"Growhouse supply kit",type:"material",category:"Materials",price:38,level:6,description:"A nutrient supply kit used by fictional growhouse production batches."},
  {id:"wood-planks", image:'/assets/catalog/wood-planks', name:"Finished wood planks", type:"material", category:"Materials", price:16, level:1, description:"Cut and planed lumber for furniture and carpentry recipes."},
  {id:"wood-boards",image:'/assets/catalog/wood-boards.svg',name:"Finished timber boards",type:"material",category:"Materials",price:19,level:2,description:"Wider milled boards used for structural carpentry, furniture and workshop builds."},
  {id:"steel-stock", image:'/assets/catalog/scrap-metal', name:"Steel stock bundle", type:"material", category:"Materials", price:24, level:2, description:"Workshop-grade steel stock for durable tools and fixtures."},
  {id:"cloth-roll", image:'/assets/catalog/heavy-fabric', name:"Upholstery cloth roll", type:"material", category:"Materials", price:19, level:1, description:"Heavy cloth for furniture, bedding and soft goods."},
  {id:"leather-hide", image:'/assets/catalog/work-gloves', name:"Tanned leather hide", type:"material", category:"Materials", price:25, level:2, description:"Tanned leather for durable grips, straps and equipment."},
  {id:"thread-spool", image:'/assets/catalog/heavy-fabric', name:"Heavy-duty thread spool", type:"material", category:"Materials", price:8, level:1, description:"Heavy thread for stitching fabric and support wraps."},
  {id:"vehicle-parts", image:'/assets/catalog/repair-parts', name:"Vehicle repair components", type:"material", category:"Materials", price:45, level:3, description:"General service components for vehicle maintenance."},

  {id:'salvage-crate',image:'/assets/catalog/specialist-toolkit',name:'Salvage tool crate',type:'supply',category:'Loot',price:95,level:2,description:'A recovered crate that can be sold or opened for useful workshop supplies.',rarity:'uncommon',foundOnly:true},
  {id:'lumber-offcuts',image:'/assets/catalog/wood-planks',name:'Recovered lumber offcuts',type:'material',category:'Materials',price:8,level:1,description:'Usable wood recovered from neighborhood salvage.',rarity:'common',foundOnly:true},
  {id:'steel-scrap-cache',image:'/assets/catalog/scrap-metal',name:'Sorted steel scrap cache',type:'material',category:'Materials',price:14,level:2,description:'A bundle of sorted steel recovered from salvage locations.',rarity:'uncommon',foundOnly:true},
  {id:'tool-roll-cache',image:'/assets/catalog/toolkit',name:'Recovered tool roll',type:'supply',category:'Loot',price:42,level:2,description:'A recovered roll of assorted hand tools.',rarity:'uncommon',foundOnly:true},
  {id:'vehicle-parts-cache',image:'/assets/catalog/repair-parts',name:'Vehicle parts cache',type:'material',category:'Materials',price:38,level:3,description:'A small cache of serviceable vehicle components.',rarity:'rare',foundOnly:true},
];
export const MANIFEST_ITEMS = [...BASE_MANIFEST_ITEMS,...UPLOADED_INVENTORY_ITEMS,...CONSTRUCTION_MATERIAL_ITEMS];

const BASE_MANIFEST_VEHICLES = [
  {id:"pickup-truck",image:'/assets/vehicles/pickup.webp',name:"Utility pickup truck",price:11800,level:8,speed:4,attack:8,defense:8,capacity:75,description:"A versatile pickup for supply hauling and neighborhood work."},
  {id:"motorcycle",image:'/assets/vehicles/motorcycle.webp',name:"Street motorcycle",price:7600,level:6,speed:7,attack:3,defense:3,capacity:12,description:"A nimble motorcycle with low cargo capacity."},
  {id:"work-van",image:'/assets/vehicles/work-van.webp',name:"Work van",price:9200,level:7,speed:3,attack:5,defense:8,capacity:125,description:"A practical van for tools, furniture and delivery contracts."},
  {id:"performance-sedan",image:'/assets/vehicles/performance-sedan.webp',name:"Performance sedan",price:18500,level:11,speed:7,attack:8,defense:7,capacity:35,description:"A refined sedan with strong acceleration and balanced handling."},
  {id:"box-truck",image:'/assets/vehicles/box-truck.webp',name:"Box truck",price:24500,level:14,speed:2,attack:7,defense:12,capacity:220,description:"A high-capacity truck for commercial freight and large jobs."}
];
export const MANIFEST_VEHICLES = [...BASE_MANIFEST_VEHICLES,...ROAD_VEHICLE_CATALOG];
