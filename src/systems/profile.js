export function renamePlayer(s,name){
 const clean=String(name??'').trim().replace(/\s+/g,' ');
 if(!clean)throw new Error('Enter a player name before saving.');
 if(clean.length>24)throw new Error('Player names must be 24 characters or fewer.');
 s.player.name=clean;
 return `Player name updated to ${clean}.`;
}
