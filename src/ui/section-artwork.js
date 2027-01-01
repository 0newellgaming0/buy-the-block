/** Section headers use the same crisp emoji glyphs as navigation and profile UI.
 * Catalog cards use their original high-resolution PNG/WebP artwork through catalogIcon.
 * No generated vector sprite atlases or low-resolution composite sheets are used here.
 */
export const SECTION_ARTWORK=Object.freeze({});
export const SECTION_ARTWORK_FALLBACKS=Object.freeze({});
export function sectionArtworkMarkup(iconId,compactMarkup=''){
 return '<span class="section-artwork-fallback" aria-hidden="true">'+compactMarkup+'</span>';
}
