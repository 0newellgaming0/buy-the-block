const DEFINITIONS = [
  {id:'cash-5k',metric:'cashEarned',target:5000,label:'First Five Thousand',detail:'Earn $5,000 in total income.',points:1,rank:'Starter'},
  {id:'cash-25k',metric:'cashEarned',target:25000,label:'Quarter Stack',detail:'Earn $25,000 in total income.',points:2,rank:'Hustler'},
  {id:'cash-100k',metric:'cashEarned',target:100000,label:'Six Figures',detail:'Earn $100,000 in total income.',points:3,rank:'Operator'},
  {id:'cash-500k',metric:'cashEarned',target:500000,label:'Half-Million Earner',detail:'Earn $500,000 in total income.',points:4,rank:'Mogul'},
  {id:'cash-1m',metric:'cashEarned',target:1000000,label:'Million-Dollar Movement',detail:'Earn $1,000,000 in total income.',points:5,rank:'Block Legend'},
  {id:'missions-1',metric:'missionsCompleted',target:1,label:'First Assignment',detail:'Complete your first mission.',points:1,rank:'Starter'},
  {id:'missions-5',metric:'missionsCompleted',target:5,label:'Reliable Closer',detail:'Complete 5 missions.',points:1,rank:'Hustler'},
  {id:'missions-25',metric:'missionsCompleted',target:25,label:'Mission Regular',detail:'Complete 25 missions.',points:2,rank:'Operator'},
  {id:'missions-50',metric:'missionsCompleted',target:50,label:'Contract Specialist',detail:'Complete 50 missions.',points:3,rank:'Mogul'},
  {id:'gang-1',metric:'gangstersHired',target:1,label:'First Recruit',detail:'Hire your first gangster.',points:1,rank:'Starter'},
  {id:'gang-3',metric:'gangstersHired',target:3,label:'Building the Crew',detail:'Hire 3 gangsters.',points:1,rank:'Hustler'},
  {id:'gang-6',metric:'gangstersHired',target:6,label:'Full Six',detail:'Hire 6 gangsters.',points:2,rank:'Operator'},
  {id:'gang-12',metric:'gangstersHired',target:12,label:'Crew Network',detail:'Hire 12 gangsters over time.',points:3,rank:'Mogul'},
  {id:'fight-1',metric:'fightsWon',target:1,label:'First Victory',detail:'Win your first fight.',points:1,rank:'Starter'},
  {id:'fight-10',metric:'fightsWon',target:10,label:'Proven Fighter',detail:'Win 10 fights.',points:2,rank:'Operator'},
  {id:'fight-25',metric:'fightsWon',target:25,label:'Street Veteran',detail:'Win 25 fights.',points:3,rank:'Mogul'},
  {id:'homes-2',metric:'homesOwned',target:2,label:'Property Builder',detail:'Own 2 residences.',points:1,rank:'Hustler'},
  {id:'business-3',metric:'businessesOwned',target:3,label:'Business Portfolio',detail:'Own 3 businesses.',points:2,rank:'Operator'},
  {id:'rent-10k',metric:'rentCollected',target:10000,label:'Landlord Income',detail:'Collect $10,000 in residential rent.',points:2,rank:'Mogul'}
];
const RANKS = [
  {name:'New Arrival',points:0},{name:'Starter',points:1},{name:'Hustler',points:3},
  {name:'Operator',points:7},{name:'Mogul',points:12},{name:'Block Legend',points:20}
];
const CATEGORIES={cashEarned:'Wealth',missionsCompleted:'Missions',gangstersHired:'Crew',fightsWon:'Combat',homesOwned:'Property',businessesOwned:'Business',rentCollected:'Property'};
function milestoneDefinitions(metrics={}){const all=DEFINITIONS.map(d=>({...d,category:CATEGORIES[d.metric]||'Career'}));for(const metric of Object.keys(CATEGORIES)){const rows=DEFINITIONS.filter(d=>d.metric===metric).sort((a,b)=>a.target-b.target);if(!rows.length)continue;let target=rows.at(-1).target,tier=1,value=Math.max(0,Number(metrics[metric])||0);while(target<=value){target=Math.max(target+1,Math.ceil(target*1.5));all.push({id:`career-${metric}-${tier}`,metric,target,label:`${CATEGORIES[metric]} Milestone ${tier}`,detail:`Reach ${target.toLocaleString('en-US')} ${metric.replace(/([A-Z])/g,' $1').toLowerCase()}.`,points:Math.min(8,Math.max(1,Math.floor(tier/2)+1)),rank:'Career',category:CATEGORIES[metric]});tier++;}const nextTarget=Math.max(target+1,Math.ceil(target*1.5));all.push({id:`career-${metric}-${tier}`,metric,target:nextTarget,label:`${CATEGORIES[metric]} Milestone ${tier}`,detail:`Reach ${nextTarget.toLocaleString('en-US')} ${metric.replace(/([A-Z])/g,' $1').toLowerCase()}.`,points:Math.min(8,Math.max(1,Math.floor(tier/2)+1)),rank:'Career',category:CATEGORIES[metric]});}return all.sort((a,b)=>a.category.localeCompare(b.category)||a.target-b.target);}
function careerRank(points){const base=[...RANKS].reverse().find(x=>points>=x.points)||RANKS[0];if(points<20)return {...base,next:RANKS.find(x=>x.points>points)||null};const tier=Math.floor((points-20)/10),roman=['','II','III','IV','V','VI','VII','VIII','IX','X'];const label=t=>t===0?'Block Legend':`Block Legend ${roman[t]||`+${t}`}`;return {name:label(tier),points:20+tier*10,next:{name:label(tier+1),points:30+tier*10}};}
export function ensureMilestones(s){
  const p=s.player.progression ||= {};
  const ownedHomes=(s.housing?.properties||[]).filter(x=>x.owner==='player').length;
  const ownedBusinesses=(s.businessAssets||[]).length+(s.business&&!s.businessAssets?.some(x=>x.id==='corner-store')?1:0);
  const defaults={cashEarned:Math.max(0,Number(s.player.statistics?.economy?.cashEarned)||0),missionsCompleted:Math.max(0,Number(s.missions?.totalCompleted)||Number(s.missions?.completed?.length)||0),gangstersHired:(s.gangs?.roster||[]).length,fightsWon:Math.max(0,Number(s.player.statistics?.combat?.rivalDefeats)||Number(s.gangs?.campaign?.totalStreetDefeats)||0),homesOwned:ownedHomes,businessesOwned:ownedBusinesses,rentCollected:0};
  p.milestones ||= {metrics:defaults,claimed:[],history:[]};
  p.milestones.metrics ||= {};
  for(const d of DEFINITIONS)p.milestones.metrics[d.metric] ??= defaults[d.metric]??0;
  p.milestones.claimed ||= [];p.milestones.history ||= [];
  return p.milestones;
}
export function recordMilestoneProgress(s,metric,amount=1){
  const state=ensureMilestones(s);const value=Number(amount)||0;if(value<=0)return [];
  state.metrics[metric]=Math.max(0,Number(state.metrics[metric])||0)+value;
  const earned=[];
  for(const d of milestoneDefinitions(state.metrics)){if(d.metric!==metric||state.metrics[metric]<d.target||state.claimed.includes(d.id))continue;
    state.claimed.push(d.id);state.history.unshift({id:d.id,label:d.label,at:Date.now(),points:d.points,category:d.category||CATEGORIES[d.metric]||'Career'});
    s.player.progression.skillPoints=(Number(s.player.progression.skillPoints)||0)+d.points;s.player.busTokens=(Number(s.player.busTokens)||0)+1;
    const entry={...d,at:Date.now()};earned.push(entry);
    s.events ||= [];s.events.unshift({at:Date.now(),text:`MILESTONE UNLOCKED: ${d.label}. +${d.points} skill point${d.points===1?'':'s'}.`});
  }
  return earned;
}
export function milestoneOverview(s){
  const m=ensureMilestones(s),points=m.history.reduce((n,x)=>n+(Number(x.points)||0),0),rank=careerRank(points),definitions=milestoneDefinitions(m.metrics);
  return {metrics:m.metrics,claimed:m.claimed,history:m.history,points,rank:rank.name,next:rank.next,definitions:definitions.map(d=>({...d,progress:Math.min(d.target,Number(m.metrics[d.metric])||0),unlocked:m.claimed.includes(d.id)}))};
}
