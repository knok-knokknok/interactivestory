import {arcadeShell} from './common.js?v=20261212-panels-v16';
import {drawPerson} from './people.js?v=20261212-panels-v16';
export function makeMaze(enrolled=false){
 const w=enrolled?19:23,h=enrolled?13:15,minPath=enrolled?44:72,maxPath=enrolled?70:118;
 const forbidden=new Set([`6,1`,`${w-2},4`,`1,6`,`${w-6},${h-2}`]);
 for(let attempt=0;attempt<600;attempt++){
  let seed=(enrolled?413:907)+attempt;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const grid=Array.from({length:h},()=>Array(w).fill(1)),stack=[[1,1]];grid[1][1]=0;
  while(stack.length){const [x,y]=stack.at(-1);const directions=[[2,0],[0,2],[-2,0],[0,-2]].filter(([dx,dy])=>x+dx>0&&x+dx<w-1&&y+dy>0&&y+dy<h-1&&grid[y+dy][x+dx]===1&&!forbidden.has(`${x+dx/2},${y+dy/2}`));
   if(!directions.length){stack.pop();continue;}const [dx,dy]=directions[Math.floor(random()*directions.length)];grid[y+dy/2][x+dx/2]=0;grid[y+dy][x+dx]=0;stack.push([x+dx,y+dy]);}
  const m={grid,w,h,goal:[w-2,h-2],pursuerStart:[1,1]},path=findPath(m,[1,1],m.goal);if(!path||path.length<minPath||path.length>maxPath)continue;
  // A few interior loops permit evasion; the outer lanes stay interrupted.
  let openings=0;for(let i=0;i<100&&openings<3;i++){const x=2+Math.floor(random()*(w-4)),y=2+Math.floor(random()*(h-4));if(!grid[y][x]||!((grid[y][x-1]===0&&grid[y][x+1]===0)||(grid[y-1][x]===0&&grid[y+1][x]===0)))continue;grid[y][x]=0;const p=findPath(m,[1,1],m.goal);if(p.length<minPath)grid[y][x]=1;else openings++;}
  const route=findPath(m,[1,1],m.goal);let x=1,y=1;for(const key of route.slice(0,3)){const [dx,dy]=({ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]})[key];x+=dx;y+=dy;}m.start=[x,y];return m;
 }
 throw Error('A connected maze could not be generated.');
}
export function findPath(m,from,to){const q=[[...from,[]]],seen=new Set([from.join(',')]);for(let i=0;i<q.length;i++){const [x,y,p]=q[i];if(x===to[0]&&y===to[1])return p;for(const [dx,dy,key]of [[1,0,'ArrowRight'],[0,1,'ArrowDown'],[-1,0,'ArrowLeft'],[0,-1,'ArrowUp']]){const a=x+dx,b=y+dy,k=a+','+b;if(m.grid[b]?.[a]===0&&!seen.has(k)){seen.add(k);q.push([a,b,[...p,key]]);}}}return null;}
export const shortestPath=m=>findPath(m,m.start,m.goal);
export const CHASE_SPEED=Object.freeze({player:.14,assistedPlayer:.10,pursuer:.30/1.15/(.95*.95*.72*1.03*1.07*1.10*1.15*1.10*.98*.95),assistedPursuer:.42/1.15/(.95*.95*.72*1.03*1.07*1.10*1.15*1.10*.98*.95)});
const DIR={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]};
export function escapeGame(root,options,done){return arcadeShell(root,{...options,title:'결혼에서 벗어나기',guideKey:'escape',preview:true,countdown:3,description:'초록 「도움」에 도착하면 성공, 추격자와 부딪히거나 시간이 끝나면 이번 시도가 끝납니다. 벽 사이의 갈림길을 이용하세요. 3·2·1 카운트다운이 끝나면 마리아와 추격자가 함께 출발합니다. 추격자는 통로 세 칸 뒤에서 시작합니다. 조작 보조는 이동 속도와 제한 시간을 조정합니다.'},createEscapeGame,done);}
export function createEscapeGame(ctx,status,opt){
 const m=makeMaze(opt.enrolled),cell=Math.min(29,550/m.w,330/m.h),ox=(600-m.w*cell)/2,oy=(360-m.h*cell)/2;let x=m.start[0],y=m.start[1],t=0,cool=0,chase=0,report=-1,pointer=null,queued=null,dir='ArrowRight',pursuer={x:m.pursuerStart[0],y:m.pursuerStart[1]},done;
 const release=0,duration=opt.training?18:opt.assist?75:50;const playerStep=opt.assist?CHASE_SPEED.assistedPlayer:CHASE_SPEED.player,pursuerStep=opt.assist?CHASE_SPEED.assistedPursuer:CHASE_SPEED.pursuer;
 function advance(actor,key){const d=DIR[key];if(!d)return false;const a=actor.x+d[0],b=actor.y+d[1];if(m.grid[b]?.[a]!==0)return false;actor.x=a;actor.y=b;return true;}
 return {pointer(a,b){pointer=[Math.floor((a-ox)/cell),Math.floor((b-oy)/cell)];},update(dt,held){if(done!==undefined)return done;t+=dt;cool-=dt;
  if(cool<=0){const direct=['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].find(k=>held.has(k));if(direct)queued=direct;else if(pointer){const dx=pointer[0]-x,dy=pointer[1]-y;queued=Math.abs(dx)>Math.abs(dy)?dx>0?'ArrowRight':'ArrowLeft':dy>0?'ArrowDown':'ArrowUp';if(!dx&&!dy){pointer=null;queued=null;}}else queued=null;
   const actor={x,y};if(queued&&advance(actor,queued)){x=actor.x;y=actor.y;dir=queued;}cool=playerStep;}
  if(t>=release&&x===pursuer.x&&y===pursuer.y)done=false;
  if(t>=release){chase+=dt;if(chase>=pursuerStep){chase-=pursuerStep;const p=findPath(m,[pursuer.x,pursuer.y],[x,y]);if(p?.length)advance(pursuer,p[0]);}if(x===pursuer.x&&y===pursuer.y)done=false;}
  if(x===m.goal[0]&&y===m.goal[1])done=true;if(t>=duration)done=false;
  const sec=Math.ceil(duration-t);if(sec!==report||done!==undefined){report=sec;status.textContent=done===true?'도움에 도착했어요.':done===false?'이번 시도는 여기서 끝납니다.':`남은 ${Math.max(0,sec)}초 · 추격자가 따라오고 있어요! · 초록 도움 칸으로 가세요`;}
  return done;
 },snapshot(){return {x,y,t,pursuer:{...pursuer},released:t>=release,done,grid:m.grid.map(r=>[...r]),goal:m.goal};},draw(){ctx.fillStyle='#edf1e6';ctx.fillRect(0,0,600,360);for(let b=0;b<m.h;b++)for(let a=0;a<m.w;a++){ctx.fillStyle=m.grid[b][a]?'#485c59':'#f8f0d8';ctx.fillRect(ox+a*cell,oy+b*cell,cell+.5,cell+.5);if(m.grid[b][a]){ctx.fillStyle='#668078';ctx.fillRect(ox+a*cell+2,oy+b*cell+2,cell-4,3);}}
  ctx.fillStyle='#298577';ctx.fillRect(ox+m.goal[0]*cell,oy+m.goal[1]*cell,cell,cell);ctx.fillStyle='#fff';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText('도움',ox+(m.goal[0]+.5)*cell,oy+(m.goal[1]+.65)*cell);
  drawPerson(ctx,ox+(x+.5)*cell,oy+(y+.51)*cell,cell*.72,{phase:t*12});if(t>=release)drawPerson(ctx,ox+(pursuer.x+.5)*cell,oy+(pursuer.y+.51)*cell,cell*.72,{chaser:true,phase:t*13});else{ctx.fillStyle='#8e2145';ctx.font='11px sans-serif';ctx.fillText(`${Math.ceil(release-t)}초 뒤 출발`,ox+cell*2.2,oy+cell*.8);}
 }};
}
