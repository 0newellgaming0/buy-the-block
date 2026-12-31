export function ownsCellphone(state){
 const items=state?.inventory?.items||[];
 const equipped=state?.inventory?.equipped||{};
 return ['phone-basic','premium-phone'].some(id=>Number(items.find(row=>row.id===id)?.qty)>0||Object.values(equipped).includes(id));
}
export function formatUniversalGameTime(now=Date.now()){
 const date=new Date(now);
 if(!Number.isFinite(date.getTime()))throw new Error('Invalid game-time timestamp.');
 const datePart=new Intl.DateTimeFormat('en-CA',{timeZone:'UTC',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
 const timePart=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(date);
 return datePart+' '+timePart+' UTC';
}
