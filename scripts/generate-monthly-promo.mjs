import { readFile, writeFile } from 'node:fs/promises';
import { randomInt } from 'node:crypto';
const path=process.env.PROMO_CATALOG_PATH||'src/content/catalogs/monthly-promotions.js';
const source=await readFile(path,'utf8');
const match=source.match(/export const MONTHLY_PROMOTIONS = (\[[\s\S]*\]);?\s*$/);
if(!match) throw new Error('Could not parse monthly promotions catalog.');
const promotions=JSON.parse(match[1]);
const now=new Date(process.env.PROMO_NOW||Date.now()),year=now.getUTCFullYear(),month=now.getUTCMonth();
const isScheduledRun=process.env.GITHUB_EVENT_NAME==='schedule';
const minuteOffset=isScheduledRun?0:((now.getUTCMinutes()||now.getUTCSeconds()||now.getUTCMilliseconds())?1:0);
const startsAt=new Date(Date.UTC(year,month,now.getUTCDate(),now.getUTCHours()+minuteOffset,0,0,0));
const short=now.toLocaleString('en-US',{month:'short',timeZone:'UTC'});
if(promotions.some(x=>x.year===year&&x.month===month+1)){console.log('A promotion already exists for this month.');process.exit(0);}
const words=['Cinder','Comet','Copper','Drift','Ember','Falcon','Frost','Harbor','Jubilee','Lantern','Mosaic','Orbit','Quartz','Raven','Riptide','Saffron','Signal','Summit','Velvet','Voltage'];
const word=words[randomInt(words.length)],code=short+'.'+year+'.'+word;
const expiresAt=new Date(startsAt.getTime()+7*24*60*60*1000).toISOString();
promotions.push({code,year,month:month+1,word,rewardTokens:8,startsAt:startsAt.toISOString(),expiresAt,createdAt:now.toISOString()});
await writeFile(path,'export const MONTHLY_PROMOTIONS = '+JSON.stringify(promotions,null,2)+';\n');
console.log('Generated monthly promotion: '+code);
