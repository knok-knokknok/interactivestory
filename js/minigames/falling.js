import {arcadeShell} from './common.js?v=20261212-panels-v16';
export const FALLING={duration:40,target:16,bookCount:17,specialColor:'#2867c7'};
export function falling(root,options,done){return arcadeShell(root,{...options,title:'학교에 가고 싶어',guideKey:'falling',horizontal:true,dash:true,description:'초록 책은 1점, 파란 책 한 장은 2점입니다. 세 권 연속으로 받으면 추가 1점! 시간이 지날수록 일이 많아지고, 붉은 급한 일과 경고 구역이 등장합니다. ← →로 움직이고 Space로 짧게 집중 이동하세요. 공부 카드는 총 17장 나오며, 목표는 40초에 16점입니다. 연습은 12초, 보조는 48초에 11점이며 경고 구역을 끕니다.'},createFallingGame,done);}
export function createFallingGame(ctx,status,opt){
 let x=300,t=0,score=0,stun=0,combo=0,items=[],book=0,doubleBooks=0,work=0,nextWorkAt=.4,dashLeft=0,dashCooldown=0,lastSpace=false,pointerX=null,feedback='',feedbackLife=0,zoneContact=false;
 const duration=opt.training?12:opt.assist?48:40,target=opt.training?4:opt.assist?11:16;
 const bookCount=opt.training?6:FALLING.bookCount,interval=opt.assist?2.3:1.93,speed=opt.assist?125:185;
 const schedule=Array.from({length:bookCount},(_,i)=>({time:.7+i*interval,x:55+((i*3+1)%7)*81,value:i===Math.floor(bookCount/2)?2:1}));
 const avatar=new Image();avatar.src=new URL('../../assets/characters/maria-child.svg?v=20261212-panels-v16',import.meta.url);
 function zone(){const cycle=Math.floor((t-8)/7),phase=(t-8)%7;if(opt.assist||t<8||phase>2.6)return null;return {x:55+((cycle*3+2)%7)*81,width:68,active:phase>=1,remaining:2.6-phase};}
 function hit(loss){if(stun>0||dashLeft>0)return;score=Math.max(0,score-loss);combo=0;stun=opt.assist?.22:.55;feedback=`시간이 모자라요 · 공부 -${loss}`;feedbackLife=1.1;}
 return {
 pointer(px){pointerX=Math.max(23,Math.min(577,px));},
 update(dt,held){t+=dt;stun=Math.max(0,stun-dt);dashLeft=Math.max(0,dashLeft-dt);dashCooldown=Math.max(0,dashCooldown-dt);feedbackLife=Math.max(0,feedbackLife-dt);
  const dir=(held.has('ArrowRight')?1:0)-(held.has('ArrowLeft')?1:0);if(held.has('Space')&&!lastSpace&&dashCooldown<=0){dashLeft=.24;dashCooldown=3.5;}lastSpace=held.has('Space');
  if(!stun){const travel=(dashLeft>0?770:370)*dt;if(dir){pointerX=null;x+=dir*travel;}else if(pointerX!==null)x+=Math.max(-travel,Math.min(travel,pointerX-x));x=Math.max(23,Math.min(577,x));}
  while(book<schedule.length&&t>=schedule[book].time){const s=schedule[book];items.push({x:s.x,base:s.x,y:-23,book:true,value:s.value,width:43,speed});if(s.value===2)doubleBooks++;book++;}
  const stage=t<12?0:t<26?1:2,spawnInterval=opt.assist?1.18:stage===0?.92:stage===1?.74:.60;
  if(t>=nextWorkAt){nextWorkAt+=spawnInterval;const lane=(work*5+3)%7,urgent=!opt.assist&&stage>0&&work%5===3;items.push({x:55+lane*81,base:55+lane*81,y:-40,book:false,width:urgent?70:48,speed:opt.assist?130:urgent?285:200+stage*20,urgent,sway:opt.assist?0:stage?21:0,label:urgent?'급한 일':['농장','집안일','돌봄'][work%3],seed:work*.9});work++;}
  for(const it of items){it.y+=it.speed*dt;if(!it.book&&it.sway)it.x=Math.max(40,Math.min(560,it.base+Math.sin(t*2.2+it.seed)*it.sway));if(!it.hit&&Math.abs(it.x-x)<it.width/2+10&&Math.abs(it.y-309)<22){it.hit=true;if(it.book){score+=it.value;combo++;if(combo%3===0){score++;feedback='연속 학습 +1';feedbackLife=.9;}else if(it.value===2){feedback='집중 공부 +2';feedbackLife=.9;}}else hit(it.urgent?2:1);}}
  items=items.filter(it=>it.y<390&&!it.hit);const z=zone(),touch=!!z?.active&&Math.abs(z.x-x)<z.width/2+10;if(touch&&!zoneContact)hit(1);zoneContact=touch;
  const stageName=['수업과 일','늘어나는 요구','바쁜 수확기'][stage];const text=`${opt.training?'연습 · ':''}${stageName} · 남은 ${Math.max(0,Math.ceil(duration-t))}초 · 공부 ${score}/${target} · 집중 이동 ${dashCooldown>0?dashCooldown.toFixed(1)+'초':'준비'}`;if(status.textContent!==text)status.textContent=text;
  if(t>=duration)return score>=target;
 },
 snapshot(){return {x,t,score,target,combo,spawnedBooks:book,spawnedDoubleBooks:doubleBooks,totalBooks:bookCount,stun,dashLeft,dashCooldown,zone:zone(),items:items.map(i=>({...i}))};},
 draw(){ctx.fillStyle='#deeadf';ctx.fillRect(0,0,600,360);ctx.fillStyle='#c7d6bd';for(let a=0;a<7;a++)ctx.fillRect(20+a*81,0,1,330);const z=zone();if(z){ctx.fillStyle=z.active?'#ba3c4d55':'#c8993150';ctx.fillRect(z.x-z.width/2,20,z.width,312);ctx.fillStyle=z.active?'#8e2145':'#8c6a22';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(z.active?'일이 몰려요!':'곧 바빠져요',z.x,40);}
  ctx.fillStyle='#8c795d';ctx.fillRect(0,332,600,28);
  for(const it of items){ctx.fillStyle=it.book?(it.value===2?FALLING.specialColor:'#226b69'):it.urgent?'#a63c4d':'#b18f62';ctx.fillRect(it.x-it.width/2,it.y-16,it.width,30);ctx.fillStyle='#fffdf0';ctx.textAlign='center';ctx.font=it.book?'21px sans-serif':'12px sans-serif';ctx.fillText(it.book?(it.value===2?'▤²':'▤'):it.label,it.x,it.y+6);}
  if(dashLeft>0){ctx.fillStyle='#5bbaac88';ctx.fillRect(x-25,283,50,50);}if(avatar.complete&&avatar.naturalWidth)ctx.drawImage(avatar,x-16,281,32,53);else{ctx.fillStyle='#397e79';ctx.fillRect(x-14,292,28,40);}
  ctx.fillStyle=stun?'#8e2145':'#173c3d';ctx.font='bold 13px sans-serif';ctx.textAlign='left';ctx.fillText(`공부 ${score}/${target} · 연속 ${combo}`,12,351);ctx.textAlign='right';ctx.fillText(dashCooldown>0?'집중 이동 충전 중':'Space 집중 이동',586,351);if(feedbackLife>0){ctx.textAlign='center';ctx.fillStyle='#8e2145';ctx.font='bold 15px sans-serif';ctx.fillText(feedback,300,70);}
 }
 };
}
