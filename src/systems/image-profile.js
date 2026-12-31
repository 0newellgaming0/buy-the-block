const SYSTEM_IMAGE_KEYS=new Set(['player-portrait','people-group','city-skyline','neighborhood','corner-store','bank','hospital','rail-yard','street-crew','workshop','city-map','sports-car','horse-stable','forestry','education','materials']);
export function getProfileImage(state,type,id,fallback='city-map'){
 const key=String(type||'system')+':'+String(id||'default');
 const selected=state?.imageProfile?.assignments?.[key];
 return SYSTEM_IMAGE_KEYS.has(selected)?selected:(SYSTEM_IMAGE_KEYS.has(fallback)?fallback:'city-map');
}
export function setProfileImage(state,type,id,assetKey){
 if(!state||typeof state!=='object')throw new TypeError('A player profile state is required.');
 if(!SYSTEM_IMAGE_KEYS.has(assetKey))throw new Error('Unknown system WebP image: '+assetKey);
 const key=String(type||'system')+':'+String(id||'default');
 state.imageProfile ||= {version:1,assignments:{}};
 state.imageProfile.assignments ||= {};
 state.imageProfile.assignments[key]=assetKey;
 return assetKey;
}
export function getSystemImageKeys(){return [...SYSTEM_IMAGE_KEYS];}
