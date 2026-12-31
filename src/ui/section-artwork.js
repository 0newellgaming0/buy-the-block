/** Large section artwork registry. It deliberately uses the original 256px vector
 * item/vehicle atlases and the original 4x4 marketplace artwork sheet. Compact
 * navigation/system glyphs remain a separate UI layer and are never enlarged here.
 */
const VECTOR='./assets/catalog/item-crafting-sprite-atlas.svg#view-';
const VEHICLES='./assets/catalog/vehicle-sprite-atlas.svg#view-';
const MARKET='./assets/source/marketplace-items-spritesheet.png';
const vector=sprite=>({source:'vector',sprite});
const vehicle=sprite=>({source:'vehicle',sprite});
const market=(column,row)=>({source:'marketplace',column,row});
export const SECTION_ARTWORK=Object.freeze({
 'user-round':market(0,2),
 'heart':vector('first-aid-pouch'),
 'utensils':vector('sandwich'),
 'flame':null,
 'neighborhoods':null,
 'save':vector('storage-crate'),
 'clipboard-list':vector('bookshelf'),
 'briefcase':vector('tool-chest'),
 'bank':market(3,3),
 'receipt':market(3,3),
 'graduation-cap':vector('bookshelf'),
 'dumbbell':vector('tool-chest'),
 'house':vector('bookshelf'),
 'store':vector('storage-crate'),
 'map':market(0,2),
 'megaphone':market(1,1),
 'gloves':vector('leather'),
 'backpack':market(0,2),
 'shopping-bag':market(1,2),
 'handshake':market(2,2),
 'tree-pine':vector('hand-saw'),
 'users':market(1,2),
 'car':vehicle('performance-sedan'),
 'car-front':vehicle('pickup'),
 'burger':vector('sandwich'),
 'swords':market(0,1),
 'fist':market(0,0),
 'plus-circle':vector('first-aid-pouch'),
 'flag':market(2,1),
 'trophy':market(2,2),
 'settings':market(2,3),
 'medical-cross':market(3,2),
 'tag':vector('steel-stock'),
 'city':vehicle('work-van'),
 'coins-stack':market(3,3),
 'zap':vector('flashlight'),
 'wrench':vector('wrench'),
 'package':vector('storage-crate'),
 'search':vector('flashlight'),
 'route':vehicle('pickup'),
 'book-open':vector('bookshelf'),
 'medal':market(2,2),
 'check-circle':market(3,2),
 'steering-wheel':vehicle('performance-sedan'),
 'dna':null,
 'sparkles':vector('apple'),
 'target':null,
 'compass':vector('camp-kit'),
 'moon-star':null,
 'chart-line':null,
 'chart-bar':null,
 'activity':vector('sports-wrap'),
 'monitor':market(0,3),
 'globe':vehicle('work-van'),
 'building':vector('workbench'),
 'flask':vector('fruit-cup'),
 'file-check':vector('bookshelf'),
 'shield':market(2,1),
 'star':market(2,2),
 'layers':vector('wood-planks'),
 'chef-hat':vector('sandwich'),
 'race-flag':vehicle('performance-sedan'),
 'horse':null
});
export const SECTION_ARTWORK_FALLBACKS=Object.freeze({
 dna:'🧬',target:'🎯','moon-star':'🌙','chart-line':'📈',
 'chart-bar':'📊',flame:'🔥',neighborhoods:'🏘️',horse:'🐎'
});
const MARKET_POSITIONS=[0,33.333333,66.666667,100];
export function sectionArtworkMarkup(iconId,compactMarkup=''){
 const entry=SECTION_ARTWORK[iconId];
 if(!entry||entry===null){
  const emoji=SECTION_ARTWORK_FALLBACKS[iconId];
  return '<span class="section-artwork-fallback" aria-hidden="true">'+(emoji||compactMarkup)+'</span>';
 }
 if(entry.source==='marketplace'){
  const x=MARKET_POSITIONS[entry.column],y=MARKET_POSITIONS[entry.row];
  return '<span class="section-artwork-image section-artwork-marketplace" role="img" aria-hidden="true" data-artwork-source="marketplace-items-spritesheet" data-artwork-cell="'+entry.column+','+entry.row+'" style="--artwork-x:'+x+'%;--artwork-y:'+y+'%"></span>';
 }
 const base=entry.source==='vehicle'?VEHICLES:VECTOR;
 return '<img class="section-artwork-image" src="'+base+entry.sprite+'" alt="" aria-hidden="true" loading="lazy" decoding="async" data-artwork-source="'+(entry.source==='vehicle'?'vehicle-sprite-256':'item-sprite-256')+'" data-artwork-name="'+entry.sprite.replace(/-/g,' ')+'">';
}
