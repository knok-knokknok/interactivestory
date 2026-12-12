import {el,button} from './common.js?v=20261212-panels-v16';
import {mountGuide} from './guides.js?v=20261212-panels-v16';
export function matching(root,options,done){
 const guide=mountGuide(root,'matching');const grid=el('div',undefined,'memory-grid');let deck=[],open=[],matched=new Set(),locked=false,timer=null,disposed=false,tries=0;
 const status=el('p','카드 한 장을 눌러 시작하세요.','game-status');status.setAttribute('role','status');
 const faces=[['book','책','BOOK'],['sun','해','SUN'],['heart','심장','HEART'],['ball','공','BALL']];
 deck=faces.flatMap(([pair,ko,en])=>[{pair,symbol:ko,label:'한국어 '+ko},{pair,symbol:en,label:'영어 '+en}]);for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 function paint(){grid.innerHTML='';deck.forEach((card,i)=>{const revealed=open.includes(i)||matched.has(i);const b=button(revealed?card.symbol:'?',()=>flip(i),'memory-card '+(matched.has(i)?'matched':revealed?'revealed':'face-down'));b.dataset.index=i;b.setAttribute('aria-label',matched.has(i)?`${card.label} 짝 맞춤`:revealed?card.label:`뒤집힌 카드 ${i+1}`);b.setAttribute('aria-pressed',String(revealed));b.disabled=matched.has(i);grid.append(b);});}
 function flip(i){if(disposed||locked||open.includes(i)||matched.has(i))return;guide.hidden=true;open.push(i);paint();if(open.length===1){status.textContent='같은 뜻의 다른 언어 카드를 찾아 주세요. 예: 책 ↔ BOOK';return;}
 tries++;if(deck[open[0]].pair===deck[open[1]].pair){open.forEach(x=>matched.add(x));open=[];paint();status.textContent=`${matched.size/2} / 4 쌍을 찾았어요.`;if(matched.size===deck.length){locked=true;const finish=button('모든 짝을 찾았어요 · 계속',()=>done(true),'primary wide');root.append(finish);finish.focus();}}
 else{locked=true;status.textContent='뜻이 다른 카드예요. 단어와 위치를 기억해 보세요. 잠시 뒤 다시 뒤집힙니다.';timer=setTimeout(()=>{if(disposed)return;open=[];locked=false;paint();status.textContent='다시 두 장을 골라 보세요. 시간 제한은 없어요.';},1000);}}
 root.append(grid,status);paint();return ()=>{disposed=true;clearTimeout(timer);};
}
