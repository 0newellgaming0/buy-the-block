export const SAVE_KEY='buy-the-block.save.v11';
export const SAVE_VERSION=11;
export const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,Number(n)||0));
export const money=n=>`$${Math.round(n).toLocaleString('en-US')}`;
export const round=n=>Math.round((n+Number.EPSILON)*100)/100;
