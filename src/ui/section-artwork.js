/** Large section artwork sourced from the existing 256px vector item sprite atlas.
 * This registry is deliberately separate from navigation/system glyphs. Unmatched
 * sections keep their compact UI glyph rather than enlarging a small sprite.
 */
const SECTION_ARTWORK=Object.freeze({
 'workshop':'workbench','hammer':'hammer','wrench':'wrench','tree-pine':'hand-saw',
 'forestry':'wood-planks','layers':'wood-planks','package':'tool-chest','backpack':'camp-kit',
 'store':'storage-crate','shopping-bag':'storage-crate','house':'bookshelf',
 'chef-hat':'sandwich','utensils':'sandwich','heart':'first-aid-pouch',
 'medical-cross':'first-aid-pouch','shield':'leather','gloves':'leather',
 'tag':'steel-stock','coins':'steel-stock','battery':'flashlight',
 'search':'flashlight','dumbbell':'tool-chest','paintbrush':'workbench',
 'building':'workbench','briefcase':'tool-chest','save':'storage-crate'
});
export function sectionArtworkMarkup(iconId,compactMarkup=''){
 const sprite=SECTION_ARTWORK[iconId];
 if(!sprite)return '<span class="section-artwork-fallback" aria-hidden="true">'+compactMarkup+'</span>';
 const title=sprite.replace(/-/g,' ');
 return '<img class="section-artwork-image" src="./assets/catalog/item-crafting-sprite-atlas.svg#view-'+sprite+'" alt="" aria-hidden="true" loading="lazy" decoding="async" data-artwork-source="item-sprite-256" data-artwork-name="'+title+'">';
}
export {SECTION_ARTWORK};
