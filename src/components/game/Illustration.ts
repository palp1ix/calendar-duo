import type Phaser from 'phaser';

// Coordinates match the 480 × 300 world and its furniture hit areas.
export function illustration(g:Phaser.GameObjects.Graphics,time:number){
 const panel=(x:number,y:number,w:number,h:number,c:number,r=3,a=1)=>{
  g.fillStyle(c,a).fillRoundedRect(Math.round(x),Math.round(y),w,h,Math.min(w/2,h/2,r));
 };
 const oval=(x:number,y:number,w:number,h:number,c:number,a=1)=>{
  g.fillStyle(c,a).fillEllipse(x,y,w,h,16);
 };
 const wood=0x875645,cream=0xffedcd,ink=0x48363c;
 function glow(x:number,y:number,r:number){
  for(let i=1;i<=5;i++)oval(x,y,r*i/3,r*i/3,0xffcf73,.07);
 }
 function shell(garden:boolean){
  panel(0,0,480,300,garden?0x466459:0x584444,0);
  panel(6,7,468,279,wood,8);
  panel(11,12,458,263,garden?0xa9d2cc:0xf4dbb1,4);
  if(!garden){
   for(let x=14;x<466;x+=16){
    panel(x,14,7,82,0xecc99f,0);
    for(let y=24;y<90;y+=22){
     oval(x+3,y,4,4,0xb37959,.34);
     oval(x+3,y-4,2,4,cream);
    }
   }
   for(let x=12;x<464;x+=20){
    panel(x,76,19,21,0xad7153,1);
    panel(x+2,78,15,16,0xc98963,1);
   }
   panel(11,73,458,4,wood,0);panel(11,73,458,1,0xf6c48c,0);
  }else{
   for(let x=16;x<465;x+=28){
    const y=37+x%31;
    g.fillStyle(0x5c9481,.65).fillTriangle(x,y,x-17,99,x+17,99);
   }
   for(let x=17;x<467;x+=55){
    panel(x,13,5,85,0x45736a,0);panel(x+1,14,1,80,cream,0);
    g.fillStyle(0xffffff,.2).fillTriangle(x+6,15,x+40,15,x+6,79);
   }
   panel(11,43,458,4,0x638d79,0);
  }
  panel(11,96,458,179,garden?0x857663:0x976048,0);
  const tones=garden?[0xb3ab88,0xbcb794,0xcac09a]:[0xd99a70,0xe5ac7a,0xe9b483,0xe1a274];
  for(let row=0;row<10;row++){
   for(let i=0;i<7;i++){
    const left=12+i*83-(row*31%83),x=Math.max(12,left),w=Math.min(468,left+82)-x;
    if(w<2)continue;
    const y=99+17*row;
    panel(x,y,w,16,tones[(i*7+row*3+row%3)%tones.length],0);
    panel(x,y,w,1,cream,0,.45);
    if(w>38){
     panel(x+6,y+5,18+(row+i)%13,1,wood,0,.22);
     panel(x+w-30,y+11,23,1,wood,0,.18);
     oval(x+w-10,y+6,4,2,wood,.26);
    }
   }
  }
  panel(12,99,456,8,ink,0,.14);
  panel(11,269,458,6,0xc2845e,1);
  panel(11,275,458,2,0x71463d,0);
  for(let x=12;x<460;x+=57)panel(x,277,2,8,ink,0,.38);
  panel(11,9,458,6,wood,1);
  if(garden){
   for(const x of [30,319]){
    panel(x,172,130,64,wood,6);panel(x+4,176,122,53,0x624239);
    for(let i=0;i<6;i++)panel(x+10+i*19,182,12,40,0x815b44,6);
   }
  }
 }
 function windowView(x:number,y:number,night:boolean){
  panel(x-3,y-2,106,70,wood);
  panel(x+2,y+2,96,60,night?0x414870:0x89c4d6);
  oval(x+67,y+17,16,16,0xffe6a3);
  for(let i=0;i<9;i++){
   const l=x+9+i*10;
   g.fillStyle(night?0x303a57:0x618f89).fillTriangle(l,y+22+i*7%18,l-10,y+61,l+10,y+61);
  }
  panel(x+4,y+55,92,7,0xd4e6e9);
  panel(x+48,y+1,4,62,cream,0);panel(x+2,y+30,96,3,cream,0);
  for(const l of [x-4,x+83]){
   panel(l,y,21,65,0xac5440,5);
   panel(l+4,y,5,64,0xd47e59);
   panel(l+13,y,3,64,0xc76a4b);
   panel(l-1,y+38,23,5,0xf6c476);
  }
  panel(x-9,y-3,118,5,wood);panel(x-7,y+63,114,5,cream);
 }
 function sofa(x:number,y:number,w:number,h:number){
  panel(x-5,y+h-5,w+10,14,ink,6,.22);
  for(const dx of [7,w-16])panel(x+dx,y+h-6,9,11,wood);
  panel(x,y,w,h,0x415c54,9);
  for(let i=0;i<2;i++){
   const l=x+6+i*(w/2-6);
   panel(l,y+2,w/2-7,h-14,0x719888,7);
   panel(l+3,y+3,w/2-13,3,0x99b9a0);
   panel(l,y+h-23,w/2-7,17,0x9abb9d,5);
   panel(l,y+h-10,w/2-7,5,0x69917f);
  }
  for(const l of [x,x+w-15]){
   panel(l,y+h-29,15,27,0x54796d,5);panel(l,y+h-30,15,13,0xa6c8a9,5);
  }
  for(const l of [x+18,x+w-44]){
   panel(l,y+h-35,26,22,0xc88b65,6);panel(l+1,y+h-36,24,20,cream,5);
   for(let i=0;i<3;i++)panel(l+6+i*6,y+h-34,2,16,0xe9ab7f);
  }
 }
 function person(x:number,y:number,hair:number,shirt:number,length:number,step:number,sitting:boolean,selected:boolean){
  const feet=y+(sitting?24:32);
  oval(x,feet,32,8,ink,.25);
  if(selected)g.lineStyle(1.6,0xffeb9f).strokeEllipse(x,feet,34,10,20);
  for(const d of [-1,1]){
   const l=x+d*5;
   panel(l-3,y+19,7,feet-y-19+d*step,0x414258);
   panel(l-4,feet-4+d*step,9,5,ink);panel(l-3,feet-4+d*step,8,2,cream);
  }
  panel(x-13,y-12,26,length,hair,10);
  panel(x-10,y+5,20,19,shirt,6);
  panel(x-9,y+20,18,4,ink,2,.22);
  panel(x-4,y+6,8,6,cream);
  for(const d of [-1,1]){
   panel(x+d*10-3,y+9+d*step,6,11,shirt);
   oval(x+d*10,y+19+d*step,5,5,0xf6bc96);
  }
  const bob=Math.abs(step)*.7;
  y-=bob;
  oval(x,y-4,28,24,hair);
  panel(x-10,y-8,20,17,0xffcda5,7);
  for(let i=-2;i<=2;i++)oval(x+i*5,y-10+Math.abs(i)*2,8,9,hair);
  oval(x-5,y-12,10,3,cream,.19);
  const blink=time>0&&(time+x*7)%4000<105;
  for(const d of [-1,1]){
   oval(x+d*7,y+4,4,2,0xe98979);
   panel(x+d*5-1,y,2,blink?1:3,ink);
  }
  panel(x-1,y+5,3,1,0xb15b54);
 }
 function cat(x:number,y:number){
  oval(x,y,33,7,ink,.25);
  const fur=0x302b3c;
  for(let i=0;i<9;i++)oval(x-8-i-3*Math.sin(i*.48+time/500),y-6-i*1.6,5,5,fur);
  panel(x-12,y-14,24,14,fur,7);
  for(const d of [-1,1]){
   const l=x+6+d*6;
   g.fillStyle(fur).fillTriangle(l-4,y-15,l+4,y-15,l+d*2,y-25);
   oval(x+d*7,y-1,6,3,0x51485a);
  }
  oval(x+6,y-13,20,15,fur);
  for(const d of [-1,1])oval(x+6+d*4,y-13,3,4,0xefe490);
  oval(x+6,y-10,3,2,0xf4a195);
 }
 return {panel,oval,glow,shell,windowView,sofa,person,cat};
}
