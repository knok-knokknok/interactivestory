/** A recognisable pixel person with separate head, torso, arms and walking legs. */
export function drawPerson(ctx,cx,cy,size,{chaser=false,phase=0}={}){
 const unit=size/24,left=cx-size/2,top=cy-size*.76;
 const r=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(left+x*unit,top+y*unit,w*unit,h*unit);};
 const skin=chaser?'#b17f60':'#96613e',shirt=chaser?'#5b4a50':'#2f8d87',pants=chaser?'#342f35':'#23475b';const stride=Math.sin(phase)>0?1:-1;
 if(chaser){ctx.strokeStyle='#a02e4f';ctx.lineWidth=2;ctx.strokeRect(left-2,top-2,size+4,34*unit);}
 r(7,0,10,3,'#302c2b');r(5,3,14,3,'#302c2b');r(7,5,10,9,skin);r(8,8,2,2,'#302c2b');r(14,8,2,2,'#302c2b');r(11,12,3,1,'#deae85');r(10,14,4,3,skin);
 r(6,17,12,10,shirt);r(3,18,3,8,shirt);r(18,18,3,8,shirt);r(3,26,3,3,skin);r(18,26,3,3,skin);r(7,27,4,6+stride,pants);r(13,27,4,6-stride,pants);r(5,32+stride,6,2,'#282d30');r(13,32-stride,6,2,'#282d30');
 if(!chaser){r(4,7,3,8,'#302c2b');r(17,7,3,8,'#302c2b');r(11,17,2,7,'#d3e9df');}
}
