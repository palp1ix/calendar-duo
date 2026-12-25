import {illustration} from './Illustration';
import Phaser from 'phaser';
import type {Profile} from '../../types';
import type {RoomWorld} from '../../lib/room';
import {furnishings,plantSpot} from '../../lib/game/layout';
import {kitchenOf} from '../../lib/game/construction';

export type SceneBridge = {
  winter?:()=>import('../Winter').Season['items']|undefined;
  world: () => RoomWorld;
  profiles: () => Profile[];
  update: (time: number, delta: number) => void;
  tap: (x: number, y: number) => void;
  ready: () => void;
  reduced: () => boolean;
};

/** Phaser owns rendering, timing and pointer coordinates. Domain state stays outside the engine. */
export class HomeScene extends Phaser.Scene {
  private ink!: Phaser.GameObjects.Graphics;
  private bridge: SceneBridge;
  constructor(bridge: SceneBridge) {super('home'); this.bridge = bridge;}
  create() {
    this.ink = this.add.graphics();
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (pointer.getDistance() < 12) this.bridge.tap(pointer.worldX, pointer.worldY);
    });
    this.game.canvas.setAttribute('aria-label', 'Интерактивный дом. Выберите персонажа и место на полу.');
    this.game.canvas.setAttribute('data-engine', 'phaser');
    this.bridge.ready();
  }
  update(time: number, delta: number) {
    this.bridge.update(time, Math.min(delta, 100));
    this.paint();
  }
  private paint() {
    const w = this.bridge.world(), home = w.home, g = this.ink, kitchen = kitchenOf(home);
    const rect = (x:number,y:number,width:number,height:number,color:number,alpha=1) => {
      g.fillStyle(color,alpha); g.fillRect(Math.round(x),Math.round(y),width,height);
    };
    const tick=this.bridge.reduced()?0:this.time.now;
    const art=illustration(g,tick);
    const {panel,oval,glow}=art;
    const box = (x:number,y:number,width:number,height:number,color:number) => {
      panel(x+2,y+3,width,height,0x523534,3,.18);
      panel(x,y,width,height,0x795044);
      panel(x+1,y+1,width-2,height-3,color);
      panel(x+2,y+1,width-4,1,0xffefd0,1,.55);
    };
    g.clear();
    art.shell(home.location==='greenhouse');
    // The future kitchen occupies actual space from its first visible foundation.
    if(home.location==='living'&&kitchen.stage<3){
      rect(24,32,111,99,0xdbd1b8);
      for(let x=26;x<135;x+=12)rect(x,128,7,2,0xa88c63);
      if(kitchen.stage>=1){
        rect(24,32,5,99,0xb38c62);rect(130,32,5,99,0xb38c62);rect(24,32,111,5,0xb38c62);rect(76,37,4,94,0xb38c62);
        rect(26,125,107,6,0x947b5a);
      }
      if(kitchen.stage>=2){
        rect(29,37,101,85,kitchen.style==='clay'?0xe0b29b:0xc5cfaf);box(43,48,68,48,0xb7cfc5);
        rect(74,50,3,44,0xf2e6cf);rect(45,70,64,3,0xf2e6cf);
      }
      // Moving boxes make the starting room visibly unfinished.
      box(38,187,35,30,0xc3a176);rect(54,189,3,26,0xe6ca9b);
      box(77,202,25,24,0xc9aa80);rect(89,204,2,20,0xe6ca9b);
    }

    for(const f of furnishings(home)) {
      if(f.kind==='tree')continue;
      const {x,y,w:width,h:height}=f;
      if(f.id!=='window')panel(x-3,y+height-5,width+6,11,0x47282a,5,.18);
      if(f.id==='window'){
        art.windowView(x,y,w.night);
        if(this.bridge.winter?.())for(let j=0;j<20;j++)rect(x+13+j*23%73,y+4+(j*13+j*j+tick/75)%54,2,2,0xfffdf5);

      } else if(f.id==='lamp'){
        rect(x+12,y+15,3,height-15,0x897554);rect(x+2,y+height-4,width-4,4,0x897554);box(x,y,width,20,f.color);
        g.fillStyle(w.lamp?0xffdb85:0xe9a965).fillTriangle(x-3,y+20,x+14,y-11,x+31,y+20);
        oval(x+14,y+20,34,6,0xffdf99);
        if(w.lamp){g.fillStyle(0xffdf93,.14);g.fillCircle(x+14,y+30,38)}
      } else if(f.id==='sofa'&&home.location==='bedroom'){
        box(x,y,width,height,0xab7e72);rect(x-3,y-5,width+6,11,0x92715e);
        rect(x+6,y+8,width-12,height-14,0xe5c3b0);
        box(x+12,y+10,(width-32)/2,20,0xf2e3c4);box(x+width/2+4,y+10,(width-32)/2,20,0xf2e3c4);
        rect(x+6,y+35,width-12,height-41,0xb4bf9c);rect(x+width/2,y+36,2,height-43,0x99ab86);
        for(let i=0;i<width-20;i+=12)panel(x+10+i,y+37,3,height-48,0xe7d9bb,1,.44);
        panel(x+5,y+32,width-10,9,0xf6d7ab);
        panel(x+5,y+height-13,width-10,6,0x748f80);
        rect(x+8,y+height,7,6,0x826b53);rect(x+width-15,y+height,7,6,0x826b53);
      } else if(f.id==='sofa'){
        const offset=kitchen.stage<3?20:0;
        panel(x-9,y+height+8,width+18,57,0xab5344,9);
        panel(x-6,y+height+11,width+12,51,0xefbf86,7);
        panel(x-3,y+height+14,width+6,45,0xc96e52,5);
        for(let i=0;i<13;i++)for(const dy of [19,53])oval(x+7+i*12,y+height+dy,5,4,0xffdc9e);
        art.sofa(x,y+offset,width,height-offset);
      } else if(f.id.startsWith('plant')){
        box(x,y,width,height,0xac9972);rect(x+4,y+5,width-8,height-10,0x6f6047);
        if(home.location==='living'){rect(x+8,y+22,12,20,0x728b58);rect(x+4,y+31,20,5,0x728b58);rect(x+7,y+43,16,15,0xb77d5c)}
      } else if(f.id==='tv'){
        box(x,y,width,height,0x52604e);rect(x+5,y+5,width-10,height-12,w.tv?(w.gaming?0x91b2b1:0xe0cca1):0xaec2b3);rect(x+29,y+height,6,10,0x52604e);
        const mid=x+width/2;
        if(w.tv){
          oval(mid+width*.2,y+height*.3,12,12,0xffdf96);
          g.fillStyle(0x527a7e).fillTriangle(x+6,y+height-8,mid-6,y+11,x+width-7,y+height-8);
          g.fillStyle(0x384f61).fillTriangle(mid-5,y+height-8,mid+14,y+height*.46,x+width-6,y+height-8);
        }else panel(x+5,y+5,width-10,height-12,0x374151);
        g.fillStyle(0xffffff,.13).fillTriangle(x+6,y+6,mid,y+6,x+6,y+height-10);
        oval(x+width-8,y+height-4,2,2,0xff9078);
      } else if(f.id==='playstation'){
        box(x+17,y-15,13,30,0xf1eee4);rect(x+22,y-12,3,25,0x454d50);rect(x+20,y+12,9,2,w.gaming?0x94b8cf:0xa7aaa0);
        box(x,y+6,15,8,0xe8e6d9);rect(x+3,y+8,4,2,0x566059);rect(x+11,y+8,2,2,0x8da28a);
      } else if(f.id==='burger-machine'){
        box(x,y,width,height,0xb87e57);rect(x+3,y+3,width-6,14,0xe6bd72);rect(x+8,y+7,width-16,5,0x76553e);
        box(x+4,y+22,24,34,0x4e5c52);rect(x+8,y+29,16,5,0xe8bc72);rect(x+8,y+35,16,3,0x91a366);rect(x+8,y+39,16,4,0x84583b);rect(x+8,y+43,16,4,0xe8bc72);
        rect(x+31,y+28,4,6,0xa4bc86);rect(x+31,y+39,4,6,0xdab97a);rect(x+8,y+64,23,8,0x4c5145);
      } else if(f.id==='tea'){
        box(x,y,width,height,f.color);rect(x-2,y-4,width+4,7,0xf0e3cb);rect(x+width/2,y+5,2,height-7,0x748367);
        box(x+65,y-9,32,5,0x555c4c);rect(x+18,y-12,15,12,0xdfb373);rect(x+33,y-9,4,6,0xdfb373);
        box(x,y-54,width,27,f.color);rect(x+width/2,y-52,2,23,0x748367);
        for(const dx of [5,60]){
          for(const [dy,h] of [[-51,21],[7,32]]){
            panel(x+dx,y+dy,46,h,0x42372e,2,.19);
            panel(x+dx+2,y+dy+2,42,h-3,f.color);
            oval(x+dx+(dx===5?40:6),y+dy+h/2,4,4,0xffd48d);
          }
        }
        panel(x+5,y-26,100,2,0xffcd86);
        oval(x+25,y-9,17,15,0xf8bb68);panel(x+19,y-18,12,4,0x654739);
        for(let i=0;i<3;i++)oval(x+24+Math.sin(tick/440+i)*2,y-21-i*3,4,4,0xfff5dc,.65-i*.15);
        for(const dx of [46,53,60]){panel(x+dx,y-14,6,10,0xdbcda5);panel(x+dx,y-15,6,3,0xaf6248)}
      } else {
        box(x,y,width,height>40?13:height,f.color);rect(x+4,y+13,4,Math.max(10,height-13),0x927450);rect(x+width-8,y+13,4,Math.max(10,height-13),0x927450);
        if(f.id.startsWith('study')){
          box(x+15,y-21,35,24,0x443746);panel(x+18,y-18,29,17,0x69969c,1);
          oval(x+39,y-13,6,6,0xffde95);
          g.fillStyle(0x355d64).fillTriangle(x+18,y-1,x+28,y-13,x+43,y-1);
          panel(x+19,y+5,28,5,0xf4d9b8);panel(x+51,y+5,5,5,0xfff3d9);
        }
        if(f.id==='table'){
          for(let i=0;i<3;i++)panel(x+4,y+2+i*4,width-8,1,0x805242,0,.4);
          oval(x+width-19,y+6,21,7,0xf9dfb0);
          for(let i=0;i<3;i++)oval(x+width-24+i*5,y+3-i%2*3,7,7,0xe88d38);
        }
      }
    }
    const decor=this.bridge.winter?.();
    const lights=[0xffd074,0xe66c60,0x93d8cb,0xffefcf];
    if(decor?.lights){
      for(let i=0;i<56;i++){
        const x=16+i*8,y=9+Math.round(8*Math.abs(Math.sin(i*Math.PI/14)));
        rect(x,y,8,2,0x305b4b);
        if(i%2===0){
          const c=lights[(i/2)%4];
          g.fillStyle(c,.22+.1*Math.cos(i+tick/600));g.fillCircle(x+4,y+6,8);
          rect(x+2,y+2,4,6,c);rect(x+3,y+3,2,2,0xffffef);
        }
      }
    }
    if(home.location==='living'){
      if(decor?.tree){
        rect(366,87,9,21,0x845339);
        for(let n=2;n>=0;n--){
          for(let row=0;row<8;row++){
            const size=4+row*(2+n);
            rect(370-size,35+n*16+row*4,size*2,5,row===7?0x174435:n%2?0x36715b:0x295d50);
          }
          for(let i=-1;i<=1;i++)rect(368+i*(10+n*4),55+n*16-4*Math.abs(i),5,5,lights[(n+i+1)%4]);
        }
        rect(368,23,4,16,0xffca61);rect(362,29,16,4,0xffca61);rect(366,27,8,8,0xffe491);
      }
      if(decor?.gifts)for(let i=0;i<3;i++){
        const x=347+i*19,y=101+(i%2)*6;
        box(x,y,18,16,i===1?0x538684:0xb94641);rect(x+7,y-3,4,19,0xffda86);rect(x-1,y+3,20,3,0xffda86);
      }
    }
    // Earned decorations remain visible after the engine migration.
    home.items[home.location].forEach(item=>{
      if(item==='rug'){rect(158,230,145,27,0xb98c78);rect(162,234,137,19,0xe0c18c);for(let x=166;x<296;x+=16)rect(x,237,8,12,0xb98c78);return}
      if(item==='cushion'){box(215,122,29,23,0xd4a96d);rect(220,127,19,13,0xe7c78f);return}
      if(item==='picture'){
        box(293,35,44,36,0x87513b);rect(296,38,38,29,0xffe6bd);
        oval(324,46,8,8,0xe79055);
        g.fillStyle(0x9ab298).fillTriangle(296,67,310,45,327,67);
        g.fillStyle(0x507769).fillTriangle(308,67,323,53,334,67);
        return
      }
      if(item==='books'){box(47,174,31,6,0x899e77);box(51,168,28,6,0xb78066);box(49,162,26,6,0xd8bc82);return}
      if(item==='garland'){rect(146,17,198,2,0x75664e);for(let x=153;x<340;x+=31){rect(x,19,1,12,0x75664e);rect(x-7,28,16,4,0x595c4f);rect(x-3,25,7,11,0x595c4f)}return}
      if(item==='lantern'){
        rect(151,15,2,27,0x7a493a);box(142,41,20,24,0xffc274);
        panel(146,43,12,19,0xffedac);rect(150,42,2,22,0xe19952);glow(152,54,30);return
      }
      if(item==='candles'){for(let i=0;i<3;i++){rect(217+i*9,190-i%2*7,5,12+i%2*7,0xf6e7bd);rect(218+i*9,185-i%2*7,3,4,0xe5b75b)}return}
      if(item==='pumpkin'){rect(346,240,25,16,0xc98b47);rect(350,236,17,24,0xdba456);rect(358,232,4,6,0x768a58);rect(351,244,4,4,0x615d43);rect(362,244,4,4,0x615d43);rect(356,252,7,2,0xf6dfa6);return}
      if(item==='ghost'){rect(91,45,17,25,0xeee6d0);rect(94,41,11,5,0xeee6d0);rect(91,69,5,5,0xeee6d0);rect(103,69,5,5,0xeee6d0);rect(94,51,3,4,0x5f6554);rect(103,51,3,4,0x5f6554)}
    });
    const plants=home.location==='greenhouse'?home.plants.map((plant,i)=>{
      const tree=['sakura','lemon-tree','japanese-maple'].includes(plant.species);
      const {x,y}=plantSpot(home,i);
      return {y:y+(tree?20:15),draw:()=>{
      if(tree){
        const height=14+plant.growth*48,crown=10+plant.growth*27,top=y-height;
        box(x-7,y,27,20,0xaf8561);rect(x+4,top,6,height,0x8c7151);
        const color=plant.species==='sakura'?0xd89ab0:plant.species==='japanese-maple'?0xba7258:0x7b996b;
        rect(x+7-crown/2,top-10,crown,crown*.7,color);rect(x+12-crown/2,top-17,crown-10,crown,color);
        for(let i=0;i<11;i++){
          const cx=x+7+Math.sin(i*2.4)*crown*.52,cy=top+Math.cos(i*2.4)*crown*.42;
          oval(cx,cy,crown*.65,crown*.65,color);
          oval(cx-2,cy-3,crown*.48,crown*.44,0xffedc4,.2);
        }
        if(plant.growth>.45){for(let n=0;n<3;n++)rect(x-5+n*8,top-5+(n%2)*9,4,4,plant.species==='lemon-tree'?0xe5c15b:0xefc9cf)}
      }else{
        box(x,y,16,15,0xc87856);panel(x-2,y,20,5,0xed9f70);panel(x+3,y+7,2,6,0xffbf93);const size=4+plant.growth*25;
        rect(x+7,y-size,3,size,0x657f52);rect(x-2,y-size+4,12,5,0x81985f);rect(x+8,y-size,12,5,0x718e55);
        for(let n=0;n<4;n++)oval(x+8+(n%2?5:-5),y-6-n*size/5,10,5,n%2?0x46795a:0x91ac59);
        if(plant.species==='cactus'){rect(x+3,y-size,11,size,0x6c9369);rect(x-3,y-size+8,7,5,0x6c9369);rect(x-3,y-size+3,3,9,0x6c9369)}
        if(plant.growth>.6){
          const petal=plant.species==='lavender'?0xac8bb0:plant.species==='chamomile'?0xf5ebcb:plant.species==='marigold'||plant.species==='sunflower'?0xe0b457:null;
          if(petal!==null){rect(x+2,y-size-5,13,10,petal);rect(x+5,y-size-8,7,16,petal);rect(x+6,y-size-2,5,5,0xb78847)}
          if(plant.species==='pumpkin'){rect(x-1,y-12,18,12,0xd69a4f);rect(x+6,y-15,4,5,0x728b58)}
          if(plant.species==='monstera'){rect(x-5,y-size,13,15,0x527b59);rect(x+10,y-size-5,13,17,0x527b59)}
        }
      }
      }};
    }):[];
    const profiles=this.bridge.profiles();
    const actors=[...w.actors.map(a=>({y:a.y,draw:()=>{
      const p=profiles[a.id],x=a.x,walking=a.path.length>0;
      const step=walking?Math.sin(a.walkPhase*.42)*2:0, seated=!walking&&a.activity==='sofa', y=a.y-32-(seated?12:0);
      const shade=(value:string)=>Phaser.Display.Color.HexStringToColor(value).color;
      art.person(x,y,shade(p?.hair||(a.id?'#f2d784':'#252324')),shade(p?.outfit||(a.id?'#bf7e6f':'#71886a')),
        p?.hairstyle==='long'?36:p?.hairstyle==='bob'?25:18,step,seated,a.id===w.selected);
      if(w.snack?.actor===a.id&&w.time<w.snack.until){rect(x+10,y+14,12,4,0xe4b567);rect(x+10,y+18,12,2,0x8da565);rect(x+10,y+20,12,3,0x8d6142);rect(x+10,y+23,12,3,0xe4b567)}
      if(a.activity==='tv'&&w.gaming&&!walking){rect(x-6,y+18,14,6,0xebe5d4);rect(x-3,y+20,3,2,0x43534b);rect(x+4,y+20,2,2,0x819c8c)}
      if(a.activity==='tea'&&!walking){rect(x+9,y+18,7,6,0xf1dfbd);rect(x+12,y+12,1,4,0xf9eedb)}
    }})),{y:w.cat.y,draw:()=>{
      art.cat(w.cat.x,w.cat.y);
    }}];
    [...plants,...actors].sort((a,b)=>a.y-b.y).forEach(entity=>entity.draw());
    if(w.destination&&w.destination.until>w.time){const {x,y}=w.destination;rect(x-5,y,11,2,0xf8eac1);rect(x,y-5,2,11,0xf8eac1)}
    if(w.heartsUntil>w.time)for(const a of w.actors){rect(a.x-4,a.y-49,4,4,0xd88b7e);rect(a.x+2,a.y-49,4,4,0xd88b7e);rect(a.x-2,a.y-45,6,4,0xd88b7e)}
    if(w.partyUntil>w.time)for(let i=0;i<12;i++)rect(145+i*15,135+((this.bridge.reduced()?0:w.time/30)+i*19)%110,3,4,i%2?0xcf957f:0xa1b184);
    for(const d of home.damage.filter(d=>d.location===home.location)){const f=furnishings(home).find(f=>f.id===d.target);if(f){rect(f.x+8,f.y+20,18,2,0x755b46);rect(f.x+12,f.y+24,18,2,0x755b46)}}
    if(w.night)rect(0,0,480,300,0x242344,.15);
    if(w.lamp&&home.location!=='greenhouse')glow(333,122,81);
    if(decor?.tree&&home.location==='living')glow(370,31,34);
    if(decor?.lights)for(let i=0;i<7;i++)glow(43+i*65,19,32);
  }
}

export function startHomeGame(parent: HTMLElement, bridge: SceneBridge) {
  return new Phaser.Game({
    type: Phaser.AUTO, parent, width: 480, height: 300, backgroundColor: '#e9dfc8',
    pixelArt: true, antialias: false, banner: false, audio: {noAudio: true},
    input: {touch: {capture: false}},
    fps: {target: 30, forceSetTimeOut: false},
    scale: {mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH},
    scene: new HomeScene(bridge),
  });
}
