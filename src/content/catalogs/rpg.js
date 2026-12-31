import { resolveProgressionAsset } from './progression-assets.js';
export const ITEMS = [
 {id:'phone-basic',image:'/assets/catalog/phone-basic.webp',name:'Basic smartphone',type:'equipment',slot:'device',price:850,level:1,description:'A dependable phone for messages, contacts and local listings.',bonus:{social:2}},
 {id:'work-gloves',name:'Work gloves',type:'equipment',slot:'hands',price:350,level:1,description:'Protective gloves for service work and repairs.',bonus:{technical:1},image:'/assets/catalog/work-gloves.webp'},
 {id:'toolkit',image:'/assets/catalog/toolkit.webp',name:'Starter tool kit',type:'equipment',slot:'tool',price:180,level:2,description:'A compact kit that helps with repair and service jobs.',bonus:{technical:2}},
 {id:'streetwear',name:'Clean streetwear fit',type:'equipment',slot:'outfit',price:120,level:1,description:'Fresh clothes that help with first impressions.',bonus:{social:2},image:'/assets/catalog/streetwear.webp'},
 {id:'first-aid',image:'/assets/catalog/first-aid.webp',name:'First-aid kit',type:'consumable',price:45,level:1,description:'Restores a little health.',effect:{health:18}},
 {id:'energy-drink',image:'/assets/catalog/energy-drink.webp',name:'Energy drink',type:'consumable',price:12,level:1,category:'Drink',description:'A canned energy drink. Restores energy without reducing hunger.',effect:{energy:12}},
 {id:'meal-pack',image:'/assets/catalog/meal-pack.webp',name:'Packaged meal',type:'consumable',category:'Food',price:18,level:1,description:'A shelf-stable prepared meal. Restores 22 hunger and 2 health.',effect:{hunger:22,health:20}},
 {id:'apple',image:'/assets/catalog/apple.webp',name:'Fresh apple',type:'consumable',category:'Food',price:3,level:1,description:'A fresh piece of fruit for a small, inexpensive hunger boost.',effect:{hunger:8}},
 {id:'granola-bar',image:'/assets/catalog/granola-bar.webp',name:'Granola bar',type:'consumable',category:'Food',price:5,level:1,description:'A portable snack that restores 10 hunger.',effect:{hunger:10}},
 {id:'peanut-butter-sandwich',image:'/assets/catalog/peanut-butter-sandwich.webp',name:'Peanut butter sandwich',type:'consumable',category:'Food',price:8,level:1,description:'An inexpensive, filling sandwich. Restores 16 hunger.',effect:{hunger:16}},
 {id:'deli-sandwich',image:'/assets/catalog/deli-sandwich.webp',name:'Deli sandwich',type:'consumable',category:'Food',price:12,level:1,description:'A made-to-order sandwich with a side. Restores 20 hunger.',effect:{hunger:20,health:10}},
 {id:'chicken-rice-bowl',image:'/assets/catalog/chicken-rice-bowl.webp',name:'Chicken and rice bowl',type:'consumable',category:'Food',price:16,level:1,description:'A balanced hot meal with protein and rice. Restores 30 hunger and 2 health.',effect:{hunger:30,health:20}},
 {id:'soul-food-plate',image:'/assets/catalog/soul-food-plate.webp',name:'Home-style dinner plate',type:'consumable',category:'Food',price:22,level:2,description:'A hearty neighborhood dinner with a main, vegetables and a side. Restores 38 hunger and 3 health.',effect:{hunger:38,health:30}},
 {id:'family-meal',image:'/assets/catalog/family-meal.webp',name:'Family-size meal',type:'consumable',category:'Food',price:32,level:2,description:'A generous prepared meal for a full recovery. Restores 50 hunger and 4 health.',effect:{hunger:50,health:40}},
 {id:'cleaning-kit',name:'Cleaning supplies',type:'supply',price:28,level:1,description:'Useful for cleaning and neighborhood service requests.',image:'/assets/catalog/cleaning-kit.webp'},
 {id:'repair-kit',image:'/assets/catalog/repair-kit.webp',name:'Repair supplies',type:'supply',price:65,level:2,description:'Useful for small repair and maintenance work.'},
 {id:'delivery-bag',image:'/assets/catalog/delivery-bag.webp',name:'Compact utility duffel',type:'equipment',slot:'backpack',price:75,level:1,description:'A compact everyday bag that adds 25 carrying capacity.',capacity:25,bonus:{mission:1}},
 {id:'premium-phone',image:'/assets/catalog/premium-phone.webp',name:'Upgraded smartphone',type:'equipment',slot:'device',price:260,level:4,description:'Better tools for coordinating jobs and contacts.',bonus:{social:4,mission:3}},
 {id:'daypack',image:'/assets/catalog/daypack.webp',name:'Everyday daypack',type:'equipment',slot:'backpack',price:95,level:1,description:'A compact backpack that adds 18 carrying capacity.',capacity:18,bonus:{mission:1}},
 {id:'courier-pack',name:'Reinforced duffel',type:'equipment',slot:'backpack',price:420,level:4,description:'A reinforced duffel that adds 28 carrying capacity.',capacity:28,bonus:{mission:2},image:'/assets/catalog/courier-pack.webp'},
 {id:'field-duffel',name:'Heavy utility belt',type:'equipment',slot:'belt',price:1100,level:7,description:'A heavy utility belt that adds 32 carrying capacity.',capacity:32,bonus:{mission:3},image:'/assets/catalog/field-duffel.webp'},
 {id:'padded-jacket',name:'Padded protective jacket',type:'equipment',slot:'armor',price:180,level:1,description:'Everyday protective clothing that improves defensive readiness.',bonus:{defense:2,attack:1},image:'/assets/catalog/padded-jacket.webp'},
 {id:'reinforced-vest',image:'/assets/catalog/reinforced-vest.webp',name:'Reinforced protective vest',type:'equipment',slot:'armor',price:540,level:3,description:'A reinforced vest that improves protection in fictional encounters.',bonus:{defense:6,combat:1,attack:1}},
 {id:'impact-padding',name:'Impact padding set',type:'equipment',slot:'armor',price:880,level:5,description:'Protective sports padding for supervised training and game encounters.',bonus:{defense:8,attack:1},image:'/assets/catalog/impact-padding.webp'},
 {id:'knee-pads',name:'Protective knee pads',type:'equipment',slot:'legs',price:115,level:2,description:'Protective pads that improve defensive readiness.',bonus:{defense:2,attack:1},image:'/assets/catalog/knee-pads.webp'},
 {id:'elbow-pads',name:'Protective elbow pads',type:'equipment',slot:'arms',price:105,level:2,description:'Protective arm pads for training and rough work.',bonus:{defense:2,attack:1},image:'/assets/catalog/elbow-pads.webp'},
 {id:'training-shoes',name:'Training shoes',type:'equipment',slot:'feet',price:140,level:2,description:'Supportive footwear that improves speed and movement.',bonus:{combat:1,defense:1},image:'/assets/catalog/training-shoes.webp'},
 {id:'utility-belt',name:'Utility belt',type:'equipment',slot:'belt',price:160,level:2,description:'Organizes small tools and adds 25 carrying capacity.',capacity:25,bonus:{technical:1},image:'/assets/catalog/utility-belt.webp'},
 {id:'first-aid-pouch',image:'/assets/catalog/first-aid-pouch.webp',name:'First-aid pouch',type:'equipment',slot:'medical',price:125,level:2,description:'A compact medical pouch for emergency readiness.',bonus:{defense:1,mission:1}},
 {id:'snack-pack',image:'/assets/catalog/snack-pack.webp',name:'Sealed snack pack',type:'consumable',category:'Food',price:14,level:1,description:'A compact snack for a quick hunger boost. Restores 12 hunger.',rarity:'common',foundOnly:true,effect:{hunger:12}},
 {id:'bus-pass',name:'Transit pass',type:'supply',price:20,level:1,description:'A useful transit pass with resale value.',rarity:'common',foundOnly:true,image:'/assets/catalog/bus-pass.webp'},
 {id:'collectible-pin',name:'Neighborhood enamel pin',type:'collectible',price:38,level:1,description:'A small local collectible. Finds vary by district.',rarity:'uncommon',foundOnly:true,image:'/assets/catalog/collectible-pin.webp'},
 {id:'phone-charger',name:'Portable phone charger',type:'supply',price:32,level:1,description:'A useful everyday accessory with resale value.',rarity:'uncommon',foundOnly:true,image:'/assets/catalog/phone-charger.webp'},
 {id:'scrap-metal',name:'Salvaged metal bundle',type:'material',category:'Materials',price:15,level:1,description:'Reusable metal stock for workshop and equipment recipes.',rarity:'common',image:'/assets/catalog/scrap-metal.webp'},
 {id:'heavy-fabric',name:'Heavy-duty fabric',type:'material',category:'Materials',price:18,level:1,description:'Durable fabric used in bags and protective clothing.',image:'/assets/catalog/heavy-fabric.webp'},
 {id:'fastener-kit',name:'Fastener and hardware kit',type:'material',category:'Materials',price:12,level:1,description:'Buckles, clips and fittings for equipment assembly.',image:'/assets/catalog/fastener-kit.webp'},
 {id:'foam-padding',name:'Protective foam padding',type:'material',category:'Materials',price:20,level:2,description:'Padding used in protective sports equipment.',image:'/assets/catalog/foam-padding.webp'},
 {id:'medical-supplies',image:'/assets/catalog/medical-supplies.webp',name:'Medical supply bundle',type:'material',category:'Materials',price:10,level:1,description:'Basic supplies used to assemble first-aid equipment.'},
 {id:'electrolyte-powder',image:'/assets/catalog/electrolyte-powder.webp',name:'Electrolyte drink mix',type:'consumable',category:'Drink',price:28,level:1,description:'A hydration mix that restores energy. It does not replace a meal.',effect:{energy:12}},
 {id:'recovery-meal',image:'/assets/catalog/recovery-meal.webp',name:'Athlete recovery meal',type:'consumable',category:'Food',price:42,level:2,description:'A balanced post-training meal. Restores 28 hunger, 12 health and 12 energy.',effect:{health:12,energy:12,hunger:28}},
 {id:'sports-wraps',name:'Sports recovery wraps',type:'supply',price:120,level:3,description:'Reusable wraps and support supplies for gym recovery.',image:'/assets/catalog/sports-wraps.webp'},
 {id:'clean-water-case',name:'Clean water case',type:'supply',price:48,level:1,description:'A case of bottled water for training and community events.',image:'/assets/catalog/clean-water-case.webp'},
 {id:'conditioning-kit',name:'Conditioning kit',type:'supply',price:380,level:5,description:'Resistance bands, cones and training accessories.',image:'/assets/catalog/conditioning-kit.webp'},
 {id:'repair-parts',image:'/assets/catalog/repair-parts.webp',name:'General repair parts',type:'material',category:'Materials',price:15,level:2,description:'Common parts used in equipment and property maintenance.'},
 {id:'food-stock',name:'Food preparation stock',type:'material',category:'Materials',price:2,level:1,description:'Basic ingredients used for crafted meals and drinks.'},
 {id:'electronic-components',name:'Electronic components',type:'material',category:'Materials',price:18,level:1,description:'General-purpose components used in devices and small electronics.'},
 {id:'packaging',name:'Packaging supplies',type:'material',category:'Materials',price:1,level:1,description:'Boxes, wraps and seals used to finish and protect crafted goods.'},
 {id:'first-aid-refill',image:'/assets/catalog/first-aid-refill.webp',name:'First-aid refill pack',type:'supply',price:85,level:2,description:'Replacement supplies for first-aid kits and medical pouches.'},
 {id:'training-gloves',name:'Training gloves',type:'equipment',slot:'hands',price:90,level:1,description:'Protective sports gloves for supervised training.',buff:'Training readiness +2',bonus:{combat:2},image:'/assets/catalog/training-gloves.webp'},
 {id:'practice-baton',name:'Practice baton',type:'equipment',slot:'training',price:180,level:2,description:'A non-lethal training prop for controlled combat drills.',buff:'Training readiness +3',bonus:{combat:3},image:'/assets/catalog/practice-baton.webp'},
 {id:'focus-mitts',name:'Focus mitts',type:'equipment',slot:'training',price:135,level:1,description:'Training mitts for controlled sparring and combat drills.',buff:'Training readiness +3',bonus:{combat:3},image:'/assets/catalog/focus-mitts.webp'},
 {id:'training-shield',name:'Training shield',type:'equipment',slot:'training',price:240,level:2,description:'A padded training shield that improves defensive drills.',buff:'Training defense +3',bonus:{defense:3},image:'/assets/catalog/training-shield.webp'},
 {id:'practice-staff',name:'Practice staff',type:'equipment',slot:'training',price:310,level:3,description:'A padded staff for supervised martial-arts practice.',buff:'Training readiness +4',bonus:{combat:4},image:'/assets/catalog/practice-staff.webp'},
 {id:'advanced-training-gloves',name:'Competition training gloves',type:'equipment',slot:'hands',price:1250,level:6,description:'High-quality gloves improve combat readiness.',bonus:{combat:5,defense:2},image:'/assets/catalog/advanced-training-gloves.webp'},
 {id:'reinforced-carry-rig',image:'/assets/catalog/reinforced-carry-rig.webp',name:'Reinforced carry rig',type:'equipment',slot:'backpack',price:1850,level:9,description:'A reinforced carry rig adds 42 carrying capacity.',capacity:42,bonus:{mission:4}},
 {id:'elite-protection-suit',image:'/assets/catalog/elite-protection-suit.webp',name:'Elite protective suit',type:'equipment',slot:'armor',price:7800,level:12,description:'Advanced protective gear for high-tier encounters.',bonus:{defense:18}},
 {id:'advanced-footwear',name:'Performance footwear',type:'equipment',slot:'feet',price:2600,level:9,description:'Premium footwear improves movement and defensive balance.',bonus:{combat:4,defense:4,speed:5},image:'/assets/catalog/advanced-footwear.webp'},
 {id:'specialist-toolkit',image:'/assets/catalog/specialist-toolkit.webp',name:'Specialist tool kit',type:'equipment',slot:'tool',price:3400,level:10,description:'A professional kit that improves technical work.',bonus:{technical:7,mission:3}} 
];

 {id:'breakfast-sandwich',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-breakfast',name:"Breakfast sandwich",type:'consumable',category:"Food",price:9,level:1,description:"A hot breakfast sandwich prepared at the neighborhood kitchen.",effect:{"hunger":18}},
 {id:'barbecue-plate',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-bbq-plate',name:"Barbecue plate",type:'consumable',category:"Food",price:26,level:3,description:"A smoked barbecue plate with filling sides.",effect:{"hunger":42,"health":20}},
 {id:'baked-goods-box',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-baked-goods',name:"Baked goods box",type:'consumable',category:"Food",price:18,level:2,description:"A shareable box of fresh neighborhood baked goods.",effect:{"hunger":28}},
 {id:'fruit-cup',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-fruit-cup',name:"Fresh fruit cup",type:'consumable',category:"Food",price:7,level:1,description:"A prepared cup of seasonal fruit.",effect:{"hunger":14}},
 {id:'bandage-roll',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-bandage-roll',name:"Sterile bandage roll",type:'supply',category:"Medical",price:22,level:1,description:"A rolled sterile dressing assembled at the medical bench."},
 {id:'gauze-wrap',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-gauze-wrap',name:"Gauze dressing pack",type:'supply',category:"Medical",price:28,level:2,description:"A folded gauze dressing pack for basic wound care."},
 {id:'sports-wrap',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-sports-wrap',name:"Athletic support wrap",type:'supply',category:"Training",price:35,level:2,description:"A reusable support wrap for training and recovery."},
 {id:'bedroll',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-bedroll',name:"Compact bedroll",type:'equipment',slot:'camping',category:"Furniture & camp gear",price:140,level:2,description:"A compact roll-up sleeping mat for temporary rest."},
 {id:'folding-chair',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-folding-chair',name:"Folding chair",type:'equipment',slot:'furniture',category:"Furniture",price:95,level:1,description:"A sturdy folding chair for a home, workshop or event."},
 {id:'side-table',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-side-table',name:"Wooden side table",type:'equipment',slot:'furniture',category:"Furniture",price:180,level:2,description:"A compact wooden side table built at the carpentry bench."},
 {id:'bookshelf',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-bookshelf',name:"Workshop bookshelf",type:'equipment',slot:'furniture',category:"Furniture",price:360,level:4,description:"A practical shelving unit for books, supplies and storage."},
 {id:'workbench',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-workbench',name:"Workshop workbench",type:'equipment',slot:'furniture',category:"Furniture",price:520,level:5,description:"A durable work surface for repairs and fabrication."},
 {id:'storage-crate',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-storage-crate',name:"Reinforced storage crate",type:'supply',category:"Storage",price:115,level:2,description:"A reusable crate for organizing materials and supplies."},
 {id:'hammer',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-hammer',name:"Claw hammer",type:'equipment',slot:'tool',category:"Tools",price:48,level:1,description:"A general-purpose hammer for carpentry and repairs.",bonus:{"technical":1}},
 {id:'wrench',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-wrench',name:"Adjustable wrench",type:'equipment',slot:'tool',category:"Tools",price:65,level:1,description:"An adjustable wrench for common maintenance tasks.",bonus:{"technical":1}},
 {id:'screwdriver',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-screwdriver',name:"Screwdriver set",type:'equipment',slot:'tool',category:"Tools",price:58,level:1,description:"A compact set of drivers for assembly and repair.",bonus:{"technical":1}},
 {id:'hand-saw',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-hand-saw',name:"Hand saw",type:'equipment',slot:'tool',category:"Tools",price:82,level:2,description:"A hand saw for cutting boards and small lumber.",bonus:{"technical":2}},
 {id:'cordless-drill',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-cordless-drill',name:"Cordless drill",type:'equipment',slot:'tool',category:"Tools",price:210,level:3,description:"A cordless drill for workshop assembly and repair.",bonus:{"technical":3}},
 {id:'flashlight',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-flashlight',name:"Rechargeable flashlight",type:'supply',category:"Equipment",price:42,level:1,description:"A compact rechargeable work light."},
 {id:'tool-chest',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-tool-chest',name:"Portable tool chest",type:'equipment',slot:'backpack',category:"Tools & storage",price:280,level:3,description:"A lockable tool chest that adds 20 carrying capacity.",capacity:20,bonus:{"technical":2}},
 {id:'camp-kit',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-camp-kit',name:"Basic camping kit",type:'supply',category:"Outdoor supplies",price:190,level:3,description:"A basic shelter and camp setup for outdoor activities."},
 {id:'wood-planks',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-wood-planks',name:"Finished wood planks",type:'material',category:"Materials",price:16,level:1,description:"Cut and planed lumber for furniture and carpentry recipes."},
 {id:'steel-stock',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-steel-stock',name:"Steel stock bundle",type:'material',category:"Materials",price:24,level:2,description:"Workshop-grade steel stock for durable tools and fixtures."},
 {id:'cloth-roll',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-cloth-roll',name:"Upholstery cloth roll",type:'material',category:"Materials",price:19,level:1,description:"Heavy cloth for furniture, bedding and soft goods."},
 {id:'leather-hide',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-leather',name:"Tanned leather hide",type:'material',category:"Materials",price:25,level:2,description:"Tanned leather for durable grips, straps and equipment."},
 {id:'thread-spool',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-thread',name:"Heavy-duty thread spool",type:'material',category:"Materials",price:8,level:1,description:"Heavy thread for stitching fabric and support wraps."},
 {id:'vehicle-parts',image:'/assets/catalog/item-crafting-sprite-atlas.svg#view-vehicle-parts',name:"Vehicle repair components",type:'material',category:"Materials",price:45,level:3,description:"General service components for vehicle maintenance."},
export const DISTRICTS = [
 {id:'the-bottom',name:'The Bottom',unlockLevel:1,unlockRep:0,travel:0,risk:1,description:'Your starting neighborhood: familiar faces, small gigs, corner stores and family connections.',tags:['home','services','community']},
 {id:'market-row',name:'Market Row',unlockLevel:1,unlockRep:5,travel:15,risk:1,description:'Busy storefronts, resale opportunities, food spots and customer traffic.',tags:['commerce','resale','food']},
 {id:'rail-yards',name:'Rail Yards',unlockLevel:2,unlockRep:12,travel:25,risk:2,description:'Warehouses, repair yards, delivery work and a tougher after-hours scene.',tags:['industrial','delivery','underground']},
 {id:'uptown',name:'Uptown',unlockLevel:3,unlockRep:20,travel:35,risk:1,description:'Professional services, nightlife, higher-end customers and expensive tastes.',tags:['professional','nightlife','business']},
 {id:'riverfront',name:'Riverfront',unlockLevel:5,unlockRep:35,travel:50,risk:2,description:'Entertainment venues, waterfront businesses and influential organizations.',tags:['events','influence','high_value']},
 {id:'the-cut',name:'The Cut',unlockLevel:4,unlockRep:28,travel:30,risk:3,description:'A contested district where crews, independent operators and local businesses compete for influence.',tags:['crew','rivalry','underground']}
];
export const CONTACTS = [
 {id:'aaliyah-adams',name:'Aaliyah Adams',role:'Neighborhood connector',unlockRep:0,unlockLevel:1,perk:'referrals',description:'Knows who needs a hand and who pays on time.'},
 {id:'marcus-reed',name:'Marcus Reed',role:'Auto shop regular',unlockRep:5,unlockLevel:1,perk:'vehicles',description:'Can point you toward affordable rides and repairs.'},
 {id:'nia-jackson',name:'Nia Jackson',role:'Event promoter',unlockRep:10,unlockLevel:2,perk:'events',description:'Has leads on pop-ups, bookings and event work.'},
 {id:'devon-price',name:'Devon Price',role:'Independent operator',unlockRep:18,unlockLevel:3,perk:'underground',description:'Introduces higher-risk fictional opportunities.'},
 {id:'ms-lorraine',name:'Lorraine Brooks',role:'Community organizer',unlockRep:8,unlockLevel:1,perk:'community',description:'Connects residents, local groups and mutual-aid efforts.'},
 {id:'tariq-cole',name:'Tariq Cole',role:'Small-business mentor',unlockRep:15,unlockLevel:2,perk:'business',description:'Helps turn a side hustle into a stable operation.'}
];
export const CREWS = [
 {id:'bottom-line',name:'Bottom Line',type:'neighborhood crew',unlockLevel:1,unlockRep:12,fee:50,description:'A small local circle built on favors, referrals and shared jobs.',perks:{missionBonus:4,contactChance:3}},
 {id:'yard-shift',name:'Yard Shift',type:'work-and-trade circle',unlockLevel:2,unlockRep:18,fee:100,description:'Tradespeople, drivers and fixers who share work and equipment.',perks:{technical:1,vehicleDiscount:5}},
 {id:'night-market',name:'Night Market',type:'independent network',unlockLevel:3,unlockRep:25,fee:180,description:'A loose network for late-night commerce and high-risk opportunities.',perks:{undergroundBonus:6,heatReduction:1}}
];
export const UNDERGROUND_TIERS = [
 {id:'street-level',name:'Street Level',minLevel:1,minRep:0,heatCap:100,description:'Small favors, low-stakes exchanges and neighborhood introductions.'},
 {id:'connected',name:'Connected',minLevel:3,minRep:18,heatCap:100,description:'Better contacts, coordinated opportunities and more competition.'},
 {id:'established',name:'Established',minLevel:6,minRep:38,heatCap:100,description:'High-value fictional jobs with stronger rewards and consequences.'},
 {id:'power-player',name:'Power Player',minLevel:10,minRep:65,heatCap:100,description:'Influence, organizations and district-level rivalries.'}
];
export const VEHICLES = [
 {id:'used-bicycle',image:resolveProgressionAsset('vehicle-initial-1.webp'),name:'Used bicycle',price:120,level:1,speed:1,attack:1,defense:1,capacity:10,description:'Cheap, reliable transport for nearby work.'},
 {id:'scooter',image:resolveProgressionAsset('vehicle-initial-2.webp'),name:'Used scooter',price:650,level:2,speed:2,attack:2,defense:2,capacity:20,description:'Quick city travel with modest upkeep.'},
 {id:'sedan',image:resolveProgressionAsset('vehicle-initial-3.webp'),name:'Used sedan',price:2400,level:3,speed:3,attack:4,defense:5,capacity:50,description:'A practical car for longer trips and business errands.'},
 {id:'cargo-van',image:resolveProgressionAsset('vehicle-initial-4.webp'),name:'Cargo van',price:6200,level:5,speed:2,attack:5,defense:9,capacity:100,description:'Built for deliveries, supply runs and business expansion.'},
 {id:'sport-coupe',image:resolveProgressionAsset('vehicle-initial-5.webp'),name:'Sport coupe',price:9800,level:7,speed:4,attack:7,defense:6,capacity:20,description:'Fast travel and a status boost, with higher running costs.'}

 {id:'pickup-truck',image:'/assets/catalog/vehicle-sprite-atlas.svg#view-pickup',name:'Utility pickup truck',price:11800,level:8,speed:4,attack:8,defense:8,capacity:75,description:'A versatile pickup for supply hauling and neighborhood work.'},
 {id:'motorcycle',image:'/assets/catalog/vehicle-sprite-atlas.svg#view-motorcycle',name:'Street motorcycle',price:7600,level:6,speed:7,attack:3,defense:3,capacity:12,description:'A nimble motorcycle with low cargo capacity.'},
 {id:'work-van',image:'/assets/catalog/vehicle-sprite-atlas.svg#view-work-van',name:'Work van',price:9200,level:7,speed:3,attack:5,defense:8,capacity:125,description:'A practical van for tools, furniture and delivery contracts.'},
 {id:'performance-sedan',image:'/assets/catalog/vehicle-sprite-atlas.svg#view-performance-sedan',name:'Performance sedan',price:18500,level:11,speed:7,attack:8,defense:7,capacity:35,description:'A refined sedan with strong acceleration and balanced handling.'},
 {id:'box-truck',image:'/assets/catalog/vehicle-sprite-atlas.svg#view-box-truck',name:'Box truck',price:24500,level:14,speed:2,attack:7,defense:12,capacity:220,description:'A high-capacity truck for commercial freight and large jobs.'},
];
export const BUSINESS_UPGRADES = [
 {id:'pop-up',name:'Weekend pop-up setup',price:4500,level:1,description:'A low-cost way to test products and reach new customers.',effect:{revenue:80}},
 {id:'delivery',name:'Local delivery service',price:9000,level:2,description:'Adds delivery income; a vehicle improves its results.',effect:{revenue:140}},
 {id:'second-location',name:'Second location',price:32000,level:5,description:'A larger operation with more customers and more upkeep.',effect:{revenue:280}},
 {id:'staff-team',name:'Small staff team',price:18000,level:4,description:'Lets the business serve more customers while you pursue other work.',effect:{revenue:180}}
];
export const STORY_CHAPTERS = [
 {id:'first-favor',title:'A Favor Comes Back Around',minLevel:1,minRep:0,description:'A familiar face offers a small job that could become a real connection.',rival:'None yet',reward:80,xp:25},
 {id:'market-pressure',title:'Market Row Moves',minLevel:2,minRep:10,description:'A new operator is undercutting local sellers. Decide whether to compete, cooperate or walk away.',rival:'Rico Vale',reward:180,xp:55},
 {id:'the-cut',title:'Lines in The Cut',minLevel:4,minRep:25,description:'Two neighborhood groups are competing for the same opportunities. Your contacts pull you into the middle.',rival:'The Vale Circle',reward:350,xp:90},
 {id:'riverfront-deal',title:'A Seat at the Table',minLevel:7,minRep:45,description:'A waterfront business coalition is looking for a local partner. Old rivals want the same deal.',rival:'The Vale Circle',reward:750,xp:160}
];

export const ORGANIZATIONS = [
 {id:'block-association',name:'Bottom Block Association',kind:'Resident organization',unlockLevel:1,unlockRep:8,fee:20,description:'Residents coordinating events, safety, cleanups and local business support.',perk:'community'},
 {id:'mutual-aid',name:'Good Neighbor Mutual Aid',kind:'Mutual-aid network',unlockLevel:1,unlockRep:5,fee:10,description:'A practical support network that connects people with resources and referrals.',perk:'referrals'},
 {id:'merchant-circle',name:'Independent Merchant Circle',kind:'Business organization',unlockLevel:3,unlockRep:20,fee:100,description:'Local owners share supplier leads, promotions and district opportunities.',perk:'business'}
];

export const WEAPONS = [
 {id:'protective-vest',image:'/assets/catalog/protective-vest.webp',name:'Protective helmet',type:'equipment',slot:'head',category:'Head protection',price:420,level:3,description:'A protective helmet for the head equipment slot.',buff:'Defense +5',bonus:{defense:5,attack:1}},
 {id:'street-baton',image:'/assets/catalog/street-baton.webp',name:'Compact pistol',type:'equipment',slot:'weapon',price:650,level:3,description:'A compact semi-automatic pistol.',category:'Firearm',buff:'Combat rating +9',bonus:{combat:9,attack:6,defense:2}},
 {id:'utility-blade',image:'/assets/catalog/utility-blade.webp',name:'Service pistol',type:'equipment',slot:'weapon',price:1100,level:4,description:'A full-size service pistol.',category:'Firearm',buff:'Combat rating +11',bonus:{combat:11,attack:7,defense:2}},
 {id:'reinforced-club',image:'/assets/catalog/reinforced-club.webp',name:'Carbine rifle',type:'equipment',slot:'weapon',price:1750,level:5,description:'A compact carbine rifle.',category:'Firearm',buff:'Combat rating +14',bonus:{combat:14,attack:9,defense:2}},
 {id:'compact-sidearm',image:'/assets/catalog/compact-sidearm.webp',name:'Steel baton',type:'equipment',slot:'weapon',price:4200,level:7,description:'A straight steel baton.',category:'Melee weapon',buff:'Combat rating +17',bonus:{combat:17,attack:11,defense:2}},
 {id:'service-revolver',image:'/assets/catalog/service-revolver.webp',name:'Brass knuckles',type:'equipment',slot:'weapon',price:6800,level:9,description:'A brass-knuckle striking accessory.',category:'Melee weapon',buff:'Combat rating +25',bonus:{combat:25,attack:16,defense:2}},
 {id:'street-shotgun',image:'/assets/catalog/street-shotgun.webp',name:'Street revolver',type:'equipment',slot:'weapon',price:12500,level:12,description:'A revolver-style sidearm.',category:'Firearm',buff:'Combat rating +28',bonus:{combat:28,attack:18,defense:2}},
 {id:'patrol-rifle',image:'/assets/catalog/patrol-rifle.webp',name:'Patrol pistol',type:'equipment',slot:'weapon',price:22000,level:15,description:'A duty-style semi-automatic pistol.',category:'Firearm',buff:'Combat rating +38',bonus:{combat:38,attack:25,defense:2}},
 {id:'ballistic-vest',image:'/assets/catalog/ballistic-vest.webp',name:'Reinforced protective helmet',type:'equipment',slot:'head',price:3200,level:6,description:'A reinforced helmet for head protection.',category:'Head protection',buff:'Defense +12',bonus:{defense:12,attack:1}},
 {id:'reinforced-helmet',image:'/assets/catalog/reinforced-helmet.webp',name:'Reinforced ballistic vest',type:'equipment',slot:'armor',price:1850,level:5,description:'A reinforced ballistic vest for body protection.',category:'Armor',buff:'Defense +7',bonus:{defense:7,attack:1}},
 {id:'heavy-duty-baton',image:'/assets/catalog/heavy-duty-baton.webp',name:'Heavy-duty baton',type:'equipment',slot:'weapon',price:4800,level:8,description:'A heavy-duty steel baton.',category:'Melee weapon',buff:'Combat rating +17',bonus:{combat:17,attack:11,defense:2}},
 {id:'reinforced-impact-gear',image:'/assets/catalog/reinforced-impact-gear.webp',name:'Reinforced impact vest',type:'equipment',slot:'armor',price:9200,level:11,description:'A reinforced impact vest for body protection.',category:'Armor',buff:'Defense +19',bonus:{defense:19,attack:1}},
 {id:'elite-training-sidearm',image:'/assets/catalog/elite-training-sidearm.webp',name:'Elite training revolver',type:'equipment',slot:'weapon',price:16500,level:13,description:'A high-grade training revolver.',category:'Firearm',buff:'Combat rating +36',bonus:{combat:36,attack:23,defense:2}},
 {id:'masterwork-rifle',image:'/assets/catalog/masterwork-rifle.webp',name:'Masterwork pistol',type:'equipment',slot:'weapon',price:34000,level:18,description:'A precision-built premium sidearm.',category:'Firearm',buff:'Combat rating +43',bonus:{combat:43,attack:28,defense:2}},
 {id:'advanced-ballistic-vest',image:'/assets/catalog/advanced-ballistic-vest.webp',name:'Advanced protective helmet',type:'equipment',slot:'head',price:18500,level:16,description:'An advanced protective helmet.',category:'Head protection',buff:'Defense +27',bonus:{defense:27,attack:1}},
 {id:'brass-knuckles',image:'/assets/catalog/brass-knuckles.webp',name:'Advanced brass knuckles',type:'equipment',slot:'weapon',price:950,level:2,rarity:'common',progressionTier:1,description:'Reinforced brass knuckles for close-range game encounters.',category:'Melee weapon',buff:'Combat rating +8',bonus:{combat:8,attack:5,defense:2}},
 {id:'38-revolver',image:'/assets/catalog/38-revolver.webp',name:'Heavy steel baton',type:'equipment',slot:'weapon',price:3600,level:5,rarity:'uncommon',progressionTier:2,description:'A heavy steel baton.',category:'Melee weapon',buff:'Combat rating +15',bonus:{combat:15,attack:10,defense:2}},
 {id:'45-sidearm',image:'/assets/catalog/45-sidearm.webp',name:'Reinforced brass knuckles',type:'equipment',slot:'weapon',price:7900,level:8,rarity:'rare',progressionTier:3,description:'Reinforced brass knuckles with a heavier striking profile.',category:'Melee weapon',buff:'Combat rating +23',bonus:{combat:23,attack:15,defense:2}},
 {id:'50-hand-cannon',image:'/assets/catalog/50-hand-cannon.webp',name:'Heavy revolver',type:'equipment',slot:'weapon',price:16800,level:12,rarity:'epic',progressionTier:4,description:'A large-frame heavy revolver.',category:'Firearm',buff:'Combat rating +32',bonus:{combat:32,attack:21,defense:2}},
 {id:'ar15-rifle',image:'/assets/catalog/ar15-rifle.webp',name:'Advanced carbine rifle',type:'equipment',slot:'weapon',price:28500,level:16,rarity:'legendary',progressionTier:5,description:'An advanced rifle platform.',category:'Firearm',buff:'Combat rating +41',bonus:{combat:41,attack:27,defense:2}}
];

const PROGRESSION_UNLOCK_LEVELS = [1, 3, 5, 7, 8, 9, 10, 11, 14, 17, 19, 21, 25, 29, 32, 35, 40, 43, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200, 220, 240, 260, 280, 300, 350, 400, 450, 500];
const PROGRESSION_ART={
 weapon:[
  {name:'Brass knuckles',icon:'🥊',category:'Melee weapon',description:'A brass knuckle item represented by its matching catalog artwork.'},
  {name:'Service revolver',icon:'🔫',category:'Firearm',description:'A revolver-style sidearm represented by its matching catalog artwork.'},
  {name:'Compact pistol',icon:'🔫',category:'Firearm',description:'A compact pistol represented by its matching catalog artwork.'},
  {name:'Service pistol',icon:'🔫',category:'Firearm',description:'A full-size service pistol represented by its matching catalog artwork.'},
  {name:'Carbine rifle',icon:'🎯',category:'Firearm',description:'A rifle-style item represented by its matching catalog artwork.'},
  {name:'Steel baton',icon:'🦯',category:'Melee weapon',description:'A straight steel baton represented by its matching catalog artwork.'}
 ],
 protection:[
  {name:'Ballistic vest',icon:'🦺',category:'Body armor',slot:'armor',description:'A protective ballistic vest.'},
  {name:'Protective helmet',icon:'🪖',category:'Head protection',slot:'head',description:'A protective helmet for the head equipment slot.'},
  {name:'Field backpack',icon:'🎒',category:'Carrying gear',slot:'backpack',description:'A field backpack for carrying supplies.'},
  {name:'Equipment duffel',icon:'🧳',category:'Carrying gear',slot:'backpack',description:'A reinforced equipment duffel for carrying supplies.'},
  {name:'Utility belt',icon:'🧰',category:'Utility gear',slot:'belt',description:'A utility belt for organizing equipment.'},
  {name:'Medical response bag',icon:'🧰',category:'Medical gear',slot:'medical',description:'A medical response bag for carrying first-aid supplies.'}
 ],
 vehicle:[
  {name:'Road bicycle',category:'Bicycle',description:'A road bicycle for low-cost local travel.'},
  {name:'City scooter',category:'Scooter',description:'A compact motor scooter for city travel.'},
  {name:'Compact hatchback',category:'Car',description:'A compact hatchback for everyday city travel.'},
  {name:'Older four-door sedan',category:'Car',description:'A practical four-door sedan.'},
  {name:'Cargo van',category:'Commercial vehicle',description:'A cargo van with useful carrying capacity.'},
  {name:'Sport coupe',category:'Sports car',description:'A low-profile sport coupe.'},
  {name:'Classic muscle car',category:'Muscle car',description:'A classic two-door muscle car.'},
  {name:'Full-size pickup',category:'Pickup truck',description:'A full-size pickup truck.'},
  {name:'Utility SUV',category:'SUV',description:'A utility sport-utility vehicle.'},
  {name:'Luxury sedan',category:'Luxury car',description:'A premium executive sedan.'},
  {name:'Armored off-road SUV',category:'Armored SUV',description:'A heavily reinforced off-road utility vehicle.'},
  {name:'Rally performance SUV',category:'Performance SUV',description:'A performance SUV with rally-inspired styling.'}
 ]
};
const progressionName=(kind,level,index)=>PROGRESSION_ART[kind][index%PROGRESSION_ART[kind].length].name;
const progressiveEquipment=(kind)=>PROGRESSION_UNLOCK_LEVELS.map((level,index)=>{
 const scale=index+1,weapon=kind==='weapon',protection=kind==='protection';
 const atk=weapon?Math.round(5+scale*3.4):protection?Math.max(1,Math.round(scale*.35)):Math.round(1+scale*1.15);
 const def=protection?Math.round(4+scale*3.1):weapon?Math.max(1,Math.round(scale*.18)):Math.round(2+scale*1.45);
 const id=`${kind}-progression-${level}`;
 const art=PROGRESSION_ART[kind][index%PROGRESSION_ART[kind].length];
 return {id,name:progressionName(kind,level,index),image:resolveProgressionAsset(`${kind}-${level}.webp`),icon:art.icon,type:'equipment',slot:weapon?'weapon':protection?art.slot:'vehicle',category:art.category,price:Math.round((kind==='vehicle'?180:kind==='protection'?95:120)*Math.pow(level,1.42)),level,description:`${art.description} Progression level ${level}; item bonuses scale with its unlock tier.`,buff:`ATK +${atk} · DEF +${def}`,attack:atk,defense:def,bonus:{attack:atk,defense:def,combat:weapon?Math.round(atk*.35):0},speed:kind==='vehicle'?Math.round(2+scale*.8):0,capacity:kind==='vehicle'?Math.max(10,Math.round(2+scale*.45)):0};
});
WEAPONS.push(...progressiveEquipment('weapon'),...progressiveEquipment('protection'));
VEHICLES.push(...progressiveEquipment('vehicle'));

