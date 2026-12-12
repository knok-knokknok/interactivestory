import {arcadeShell} from './common.js?v=20261212-panels-v16';
const W=10,H=14,TARGET=2;
const SHAPES=[[[0,0],[1,0],[0,1],[1,1]],[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[1,1]],[[1,0],[2,0],[0,1],[1,1]]];
export function tower(root,options,done){const reality=options.mode==='reality';return arcadeShell(root,{...options,title:reality?'나의 목표까지 블록 쌓기':'공책 쌓기 · 고등학교까지',guideKey:reality?'reality':'tower',tower:true,allowExit:reality,description:reality?'공격으로 블록이 깨지면 위의 블록이 아래로 떨어져 빈칸을 채웁니다. 다시 쌓아 도전할 수 있습니다. 이 게임의 높이는 현실 조건의 점수가 아닙니다.': '초록 블록은 공부, 오른쪽에서 떨어지는 갈색 블록은 비용입니다. 블록이 바닥이나 다른 블록에 닿으면 쌓입니다. 줄은 사라지지 않습니다. 오른쪽 비용 블록이 경고한 뒤 붉은 공격을 발사합니다. 비용 공격이 잇따라 날아옵니다. 맞은 블록은 부서지고 위의 블록이 내려와 빈칸을 채웁니다.'},createTowerGame,done);}
export function rotateShape(shape){const max=Math.max(...shape.map(([x])=>x));const turned=shape.map(([x,y])=>[y,max-x]);const minX=Math.min(...turned.map(([x])=>x)),minY=Math.min(...turned.map(([,y])=>y));return turned.map(([x,y])=>[x-minX,y-minY]);}
// Pack each column down while retaining the order and type of surviving cells.
export function settleTowerColumns(grid){
 const moves=[],h=grid.length,w=grid[0]?.length||0;
 for(let x=0;x<w;x++){let target=h-1;for(let y=h-1;y>=0;y--){const value=grid[y][x];if(value===null)continue;if(y!==target){grid[target][x]=value;grid[y][x]=null;moves.push({x,fromY:y,y:target,value});}target--;}}
 return moves;
}
export function createTowerGame(ctx,status,opt){
 const reality=opt.mode==='reality',qualified=!!opt.enrolled;const supply=reality?8:12;const grid=Array.from({length:H},()=>Array(W).fill(null));const cell=21,ox=155,oy=45;
 let piece=null,index=0,t=0,fall=0,costTimer=0,cost=[],last=new Set(),settling=null,supportTimer=0,done,placed=0,damage=0,pushes=0,maxHeight=0,horizontalRepeat=0,attacks=[],particles=[],bursts=[],lastHit=0,gravityDrops=[];
 const labels=reality?(opt.studyLabels?.filter(Boolean).length?opt.studyLabels.filter(Boolean):['하루 15분','도움 요청','작은 행동']):['공부','복습','배움'];
 const costLabels=reality?(opt.costLabels?.filter(Boolean).length?opt.costLabels.filter(Boolean):['피로','시간 부족']):['통학비','하숙비','가족 생계'];
 cost.push({y:30,label:costLabels[0]});
 function valid(shape,x,y){return shape.every(([a,b])=>a+x>=0&&a+x<W&&b+y>=0&&b+y<H&&!grid[b+y][a+x]);}
 function height(){for(let y=0;y<H;y++)if(grid[y].some(Boolean))return H-y;return 0;}
 function spawn(){if(index>=supply){settling='costs';supportTimer=0;piece=null;return;}piece={x:3,y:0,shape:SHAPES[index%SHAPES.length].map(c=>[...c]),label:labels[index%labels.length]};if(!valid(piece.shape,piece.x,piece.y)){
  if(reality&&height()>=H-TARGET){done=true;piece=null;return;}settling='costs';supportTimer=0;piece=null;return;
 }index++;fall=0;}
 function lock(){for(const [a,b]of piece.shape)grid[piece.y+b][piece.x+a]='study';placed++;piece=null;maxHeight=Math.max(maxHeight,height());if(height()>=H-TARGET){if(reality)done=true;else{settling='costs';supportTimer=0;}return;}spawn();}
 function launchAttack(c){
  const cells=[];for(let y=0;y<H;y++)for(let x=W-1;x>=0;x--)if(grid[y][x])cells.push([x,y]);const targets=cells.slice(0,reality||qualified?2:4);
  const center=targets[0]||[W-1,H-1];attacks.push({label:c.label,age:0,targets,sx:452,sy:290,tx:ox+(center[0]+.5)*cell,ty:oy+(center[1]+.5)*cell,hit:false});
 }
 function visualDropY(d){const p=Math.min(1,d.elapsed/d.duration);return d.fromY+(d.y-d.fromY)*p*p;}
 function settleAfterImpact(){
  const oldVisual=new Map(gravityDrops.map(d=>[`${d.x},${d.y}`,visualDropY(d)])),survivors=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[y][x])survivors.push({x,y,value:grid[y][x],fromY:oldVisual.get(`${x},${y}`)??y});
  const moves=new Map(settleTowerColumns(grid).map(m=>[`${m.x},${m.fromY}`,m.y]));
  if(piece){while(piece.y>0&&!valid(piece.shape,piece.x,piece.y))piece.y--;}
  gravityDrops=survivors.flatMap(s=>{const y=moves.get(`${s.x},${s.y}`)??s.y;return Math.abs(y-s.fromY)>.001?[{x:s.x,y,fromY:s.fromY,value:s.value,elapsed:0,duration:Math.min(.5,.12+Math.sqrt(Math.max(0,y-s.fromY))*.07)}]:[];});
 }
 function impact(a){let count=0;for(const [x,y]of a.targets){if(!grid[y][x])continue;grid[y][x]=null;count++;damage++;for(let k=0;k<7;k++)particles.push({x:ox+(x+.5)*cell,y:oy+(y+.5)*cell,vx:-95+k*27,vy:-130+(k%3)*28,life:.95,color:k%2?'#e8bd75':'#438d78'});}
  if(count)settleAfterImpact();
  pushes++;lastHit=.25;bursts.push({x:a.tx,y:a.ty,life:1.25,text:count?(reality?`${a.label} 공격! 블록 ${count}개 파손`:`${a.label} 공격!`):`${a.label} 공격이 지나갔어요`});
 }

 spawn();
 return {
  pointer(px,py){if(!piece||settling||gravityDrops.length)return;const col=Math.floor((px-ox)/cell);const x=Math.max(0,Math.min(W-1,col));if(valid(piece.shape,x,piece.y))piece.x=x;},
  update(dt,held){if(done!==undefined)return done;t+=dt;costTimer+=dt;for(const d of gravityDrops)d.elapsed+=dt;gravityDrops=gravityDrops.filter(d=>d.elapsed<d.duration);lastHit=Math.max(0,lastHit-dt);
   const press=k=>held.has(k)&&!last.has(k);horizontalRepeat-=dt;if(!held.has('ArrowLeft')&&!held.has('ArrowRight'))horizontalRepeat=0;
   if(piece&&!settling&&!gravityDrops.length){if((press('ArrowLeft')||(held.has('ArrowLeft')&&horizontalRepeat<=0))&&valid(piece.shape,piece.x-1,piece.y)){piece.x--;horizontalRepeat=.12;}if((press('ArrowRight')||(held.has('ArrowRight')&&horizontalRepeat<=0))&&valid(piece.shape,piece.x+1,piece.y)){piece.x++;horizontalRepeat=.12;}
    if(press('ArrowUp')){const shape=rotateShape(piece.shape);for(const dx of [0,-1,1,-2,2])if(valid(shape,piece.x+dx,piece.y)){piece.shape=shape;piece.x+=dx;break;}}
    if(press('Space')){while(valid(piece.shape,piece.x,piece.y+1))piece.y++;lock();}
    else {fall+=dt;const interval=held.has('ArrowDown')?.055:reality?(opt.assist?.6:.44):(opt.assist?.42:.30);if(fall>=interval){fall=0;if(valid(piece.shape,piece.x,piece.y+1))piece.y++;else lock();}}
   }
   if((!settling||!reality&&settling==='costs'&&supportTimer<2)&&costTimer>(reality?(opt.assist?4.2:2.8):qualified?(opt.assist?2.8:1.8):(opt.assist?1.4:.95))){costTimer=0;cost.push({y:0,label:costLabels[(pushes+cost.length)%costLabels.length]});}
   for(const c of cost)c.y+=dt*160;
   for(const c of cost)if(!c.hit&&c.y>=230){c.hit=true;launchAttack(c);}cost=cost.filter(c=>!c.hit);
   for(const a of attacks){a.age+=dt;if(a.age>=.85&&!a.hit){a.hit=true;impact(a);}}attacks=attacks.filter(a=>a.age<1.05);
   for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=330*dt;}particles=particles.filter(p=>p.life>0);for(const b of bursts)b.life-=dt;bursts=bursts.filter(b=>b.life>0);
   if(settling==='costs'){supportTimer+=dt;if(supportTimer>(reality?3:4.2)&&attacks.length===0&&cost.length===0&&gravityDrops.length===0){cost=[];if(qualified&&!reality){settling='support';supportTimer=0;}else if(reality){index=0;settling=null;spawn();}else{done=false;}}}
   if(settling==='support'){supportTimer+=dt;if(supportTimer>.18){supportTimer=0;const column=4;for(let y=H-1;y>=TARGET;y--)if(!grid[y][column]){grid[y][column]='support';break;}if(height()>=H-TARGET)done=true;}}
   last=new Set(held);const remaining=Math.max(0,supply-index+(piece?1:0));
   const message=done===true?(reality?'오늘의 목표 표지에 닿았습니다.':'탑이 고등학교에 닿았습니다.'):done===false?'계속된 비용 공격을 버티지 못해 고등학교에 닿지 못했습니다.':settling==='support'?'장학금과 마을 지원이 남은 거리를 연결합니다.':!reality?`탑 ${height()} / ${H-TARGET}칸${settling==='costs'?' · 비용 공격을 견디는 중':''}`:`탑 ${height()} / ${H-TARGET}칸 · 남은 공부 블록 ${remaining} · 필요하면 새 블록이 이어집니다.`;
   if(status.textContent!==message)status.textContent=message;if(done!==undefined)return done;
  },
  snapshot(){return {gravityDrops:gravityDrops.map(d=>({...d})),grid:grid.map(r=>[...r]),piece:piece?{...piece,shape:piece.shape.map(c=>[...c])}:null,index,remaining:supply-index+(piece?1:0),settling,done,pushes,placed,maxHeight,damage,supply,qualified,reality,attacks:attacks.map(a=>({...a,targets:a.targets.map(x=>[...x])})),particles:particles.map(p=>({...p})),lastHit};},
  draw(){ctx.fillStyle='#eef1e5';ctx.fillRect(0,0,600,360);ctx.fillStyle='#fdfaf0';ctx.fillRect(ox,oy,W*cell,H*cell);ctx.strokeStyle='#dbe1d3';ctx.lineWidth=.5;for(let x=0;x<=W;x++){ctx.beginPath();ctx.moveTo(ox+x*cell,oy);ctx.lineTo(ox+x*cell,oy+H*cell);ctx.stroke();}for(let y=0;y<=H;y++){ctx.beginPath();ctx.moveTo(ox,oy+y*cell);ctx.lineTo(ox+W*cell,oy+y*cell);ctx.stroke();}
   ctx.fillStyle='#a57159';ctx.beginPath();ctx.moveTo(ox+30,57);ctx.lineTo(ox+W*cell/2,34);ctx.lineTo(ox+W*cell-30,57);ctx.closePath();ctx.fill();ctx.fillStyle='#f0ddac';ctx.fillRect(ox+30,57,W*cell-60,30);ctx.fillStyle='#244c41';ctx.font='bold 15px sans-serif';ctx.textAlign='center';let goal=reality?(opt.goalText||'나의 오늘 목표'):'고등학교';ctx.fillText(goal.length>16?goal.slice(0,15)+'…':goal,ox+W*cell/2,78);
   const block=(x,y,color)=>{ctx.fillStyle=color;ctx.fillRect(ox+x*cell+1,oy+y*cell+1,cell-2,cell-2);ctx.fillStyle='#ffffff35';ctx.fillRect(ox+x*cell+3,oy+y*cell+3,cell-6,3);};
   const dropping=new Set(gravityDrops.map(d=>`${d.x},${d.y}`));for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[y][x]&&!dropping.has(`${x},${y}`))block(x,y,grid[y][x]==='support'?'#bd9a4d':'#367e71');for(const d of gravityDrops)block(d.x,visualDropY(d),d.value==='support'?'#bd9a4d':'#367e71');
   if(piece){let ghost=piece.y;while(valid(piece.shape,piece.x,ghost+1))ghost++;for(const [x,y]of piece.shape)block(piece.x+x,ghost+y,'#c3d7c5');for(const [x,y]of piece.shape)block(piece.x+x,piece.y+y,'#278a7b');}
   ctx.fillStyle='#a67446';ctx.fillRect(410,45,85,294);ctx.fillStyle='#eed7ae';ctx.fillRect(415,50,75,284);ctx.fillStyle='#694529';ctx.font='13px sans-serif';ctx.fillText(reality?'방해 요소':'비용 블록',452,24);for(const c of cost){ctx.fillStyle='#a8794b';ctx.fillRect(421,45+c.y,63,29);ctx.fillStyle='#fff8e7';ctx.font='11px sans-serif';ctx.fillText(c.label.slice(0,5),452,65+c.y);}for(const a of attacks){if(a.age<.4){ctx.strokeStyle='#d89434';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(a.tx,a.ty);ctx.stroke();ctx.fillStyle='#9b472f';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('공격 준비!',452,320);for(const [x,y]of a.targets){ctx.strokeStyle='#bf6335';ctx.lineWidth=3;ctx.strokeRect(ox+x*cell,oy+y*cell,cell,cell);}}else if(!a.hit){const f=Math.min(1,(a.age-.4)/.45),px=a.sx+(a.tx-a.sx)*f,py=a.sy+(a.ty-a.sy)*f;ctx.strokeStyle='#d75b42';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(px+23,py+5);ctx.lineTo(px,py);ctx.stroke();ctx.fillStyle='#a52e42';ctx.fillRect(px-7,py-7,14,14);}}
   if(lastHit>0){ctx.strokeStyle='#bf3a47';ctx.lineWidth=4;ctx.strokeRect(ox-2,oy-2,W*cell+4,H*cell+4);}
   for(const p of particles){ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,5,5);}for(const b of bursts){ctx.textAlign='center';ctx.fillStyle='#9f3042';ctx.font='bold 13px sans-serif';ctx.fillText(b.text,300,Math.max(105,b.y-25-(1.25-b.life)*17));}

   ctx.fillStyle='#486553';ctx.font='13px sans-serif';ctx.textAlign='left';ctx.fillText(piece?(piece.label.length>9?piece.label.slice(0,8)+'…':piece.label):'',14,90);if(reality)ctx.fillText(`공부 ${Math.max(0,supply-index+(piece?1:0))}개`,14,115);ctx.font='11px sans-serif';ctx.fillText('다음 블록',14,155);if(index<supply)for(const [x,y]of SHAPES[index%SHAPES.length]){ctx.fillStyle='#73a08b';ctx.fillRect(15+x*15,166+y*15,13,13);}if(settling==='support'){ctx.fillStyle='#8f6b31';ctx.font='12px sans-serif';ctx.fillText('장학금',14,260);ctx.fillText(opt.church?'교회·마을 모금':'마을 모금',14,280);}
  }
 };
}
