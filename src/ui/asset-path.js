// Resolve repository-local asset paths against the current page URL.
// This keeps root-relative catalog paths working when hosted below a GitHub Pages project path.
export function resolveAssetPath(value,baseUrl){
 const raw=String(value??'').trim();
 if(!raw)return '';
 const relative=raw.replace(/^(?:\\.\\/|\\/)+/,'');
 return new URL(relative,baseUrl).href;
}
