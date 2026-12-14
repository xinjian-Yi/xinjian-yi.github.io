// All artwork is drawn locally. A fixed seed keeps the mountain skyline and wood grain stable.
import {CanvasTexture, LinearFilter, SRGBColorSpace} from './three.js';
const pi=Math.PI, tau=pi*2, {sin,cos}=Math;
export function random(seed=331) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
export function ink(width,height,draw,dynamic=false) {
  const canvas=document.createElement('canvas');
  canvas.width=width; canvas.height=height;
  const ctx=canvas.getContext('2d');
  draw(ctx,0);
  const tex=new CanvasTexture(canvas);
  tex.colorSpace=SRGBColorSpace;
  if(dynamic){
    tex.generateMipmaps=false;
    tex.minFilter=LinearFilter;
    tex.update=t=>{ draw(ctx,t);tex.needsUpdate=true; };
  }else tex.anisotropy=4;
  return tex;
}
function ramp(g,...cols) {
  cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c));
  return g;
}
function disc(c,x,y,r,color) {
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function haze(c,x,y,r,color) {
  disc(c,x,y,r,ramp(c.createRadialGradient(x,y,0,x,y,r),color,color.slice(0,7)+'00'));
}
export function vista(day) {
  return ink(3072,1152,c=>{
    const rnd=random(54);
    c.fillStyle=ramp(c.createLinearGradient(0,130,0,580),...(day?
      ['#529bc4','#9ccef0','#ffefd5','#ffbe8e']:['#050e21','#102848','#285a80','#6c9da1']));
    c.fillRect(0,0,3072,1152);
    for(let i=0;i<3100;i++){
      const x=rnd()*3072,y=rnd()*530,r=.15+1.45*rnd()**5;
      if(!day){
        disc(c,x,y,r,'rgba(213,238,255,'+(.22+rnd()*.78)+')');
        if(i%40===0){haze(c,x,y,9,'#b2e3ff52');c.fillStyle='#d2f4ff';c.fillRect(x-.48,y-3,.96,6);c.fillRect(x-3,y-.48,6,.96)}
      }
    }
    const x=1734,y=397;
    haze(c,x,y,238,day?'#fffac875':'#75c6ff48');
    haze(c,x,y,88,day?'#ffbc75c0':'#b9e4ff78');
    disc(c,x,y,36,day?'#fff9cd':'#fff3d1');
    if(!day) for(let i=0;i<40;i++){
      const a=tau*rnd(),r=rnd()*30;
      disc(c,x+cos(a)*r,y+sin(a)*r,1+6*rnd(),'#d7b97925');
    }
    for(let i=0;i<145;i++){
      const x=rnd()*3072,y=360+rnd()*135;
      c.save();c.translate(x,y);c.scale(1,.035+rnd()*.09);
      haze(c,0,0,rnd()*211,day?'#fffad49c':'#9accf322');c.restore();
    }
    function ridge(layer,base,amp,stone,ice){
      const mountains=[];
      let prev=0;
      for(let x=0;x<3072;x++){
        prev=.94*prev+(rnd()-.5)*3.2;
        const wave=sin(.012*x+2*layer)+.68*cos(.023*x+layer*5)+.26*sin(.061*x+layer)+.1*cos(.135*x);
        const lo=base+amp*wave+prev;
        mountains.push(lo);
        c.fillStyle=stone;c.fillRect(x,lo,1,500);
      }
      if(ice)for(let x=1;x<3072;x++){
        let h=mountains[x],slope=mountains[Math.max(x-12,0)]-h;
        const snow=Math.max(0,base-h+slope*2+11*rnd());
        c.fillStyle=ice;c.globalAlpha=slope>1?.75:.32;
        c.fillRect(x,h,1,snow*(.2+.22*rnd()));
        if(slope>3) c.fillRect(x,h+snow*.54,1,9*rnd());
      }
      c.globalAlpha=1;
      if(layer>=3) for(let i=0;i<1200;i++){
        const x=Math.floor(rnd()*3072),y=mountains[x]+4,h=(.2+rnd()**2)*(layer-2)*41;
        c.fillStyle=stone;c.fillRect(x-.55,y-h,1.1,h);
        c.beginPath();c.moveTo(x,y-h);
        for(let s of [1,-1]){
          for(let k=1;k<13;k++){
            const hh=k/12,dx=s*h*hh*(.09+rnd()*.085);
            c.lineTo(x+dx,y-h+h*hh);c.lineTo(x+dx*.34,y-h+h*(hh-.036));
          }
          c.lineTo(x,y);c.lineTo(x,y-h);
        } c.fill();
      }
      if(layer===3&&!day)for(let i=0;i<105;i++){
        const x=Math.floor(rnd()*3072),y=mountains[x]+rnd()*48;
        haze(c,x,y,8,'#ffb85d77');disc(c,x,y,.8+rnd(), '#ffdf9f');
      }
    }
    ridge(0,477,30,day?'#a6b6c4':'#365f80',day?'#fffaf1':'#99cfe3');
    ridge(1,501,40,day?'#7393a7':'#20415f',day?'#fef4d9':'#83aec6');
    ridge(2,552,33,day?'#56858b':'#142f4a');
    ridge(3,600,24,day?'#356b68':'#0e2836');
    ridge(4,698,24,day?'#1f4c49':'#081922');
    c.fillStyle=day?'#1f4c49':'#081922'; c.fillRect(0,786,3072,366);
  });
}
export function walnut(){
  return ink(1536,768,c=>{
    const rnd=random(41);c.fillStyle='#985534'; c.fillRect(0,0,1536,768);
    for(let i=0;i<4700;i++){
      const y=rnd()*768,x=rnd()*1936-400,sz=20+rnd()*720;
      c.strokeStyle=i%3?'#351e13':'#ffe49d'; c.lineWidth=.28+rnd()**5*1.6;
      c.globalAlpha=.015+rnd()*.17;c.beginPath();
      for(let a=x;a<x+sz;a+=6) c.lineTo(a,y+3.5*sin(.009*a+y*.028)+7*sin(.003*a+y*.01)+.5*rnd());
      c.stroke();
    } c.globalAlpha=1;
  });
}
export function label(str,color='#ffe6b3',bg=null,font='bold 56px monospace'){
  return ink(768,104,c=>{
    if(bg){c.fillStyle=bg;c.fillRect(0,0,768,104)}
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.font=font;c.fillText(str,384,56,724);
  });
}
export function paper(){
  return ink(768,1024,c=>{
    const rnd=random(),dark='#273338';
    c.fillStyle='#fff6e1';c.fillRect(0,0,768,1024);c.fillStyle=dark;
    c.fillRect(55,81,658,4);
    c.font='21px monospace';c.fillText('X. YI   /  ML                                     01',56,68);
    c.font='bold 56px Georgia, serif';c.fillText('Research notes',55,157);
    c.font='31px Georgia, serif';c.fillText('How do agents learn new skills',55,208);
    c.fillText('and keep the old ones?',55,247);
    c.fillStyle='#ca663b';c.fillRect(55,283,657,3);
    c.font='bold 26px Georgia, serif';c.fillStyle=dark;c.fillText('Abstract',55,336);
    for(let j=0;j<2;j++) for(let i=0;i<34;i++){
      if(j===1&&i<10)continue;
      let x=55+j*347,y=361+i*18;
      while(x<333+j*347){
        const w=15+rnd()*52;c.fillStyle=rnd()>.8?'#60605b':'#84847b';
        c.fillRect(x,y,Math.min(356+j*347-x,w),6);x+=w+5;
      }
    }
    for(let i=0;i<8;i++){
      c.fillStyle=(i===2||i===6)?'#e07246':'#387867';c.fillRect(406+i*38,337,30,69);c.fillStyle='#387867';c.fillRect(406+i*38,413,30,69);
    }
    c.font='18px monospace';c.fillText('Fig. 1   Skill updates',407,508);
    c.strokeStyle='#ef5e35';c.lineWidth=5;c.beginPath();c.ellipse(501,372,29,49,.2,0,tau);c.stroke();
    c.fillStyle='#ffcf5f67';c.fillRect(54,563,313,16);c.fillRect(54,581,207,16);
  });
}
export function notebook(){
  return ink(640,860,c=>{
    const rnd=random(12);c.fillStyle='#174d56'; c.fillRect(0,0,640,860);
    for(let i=0;i<860;i+=2){c.fillStyle='rgba(255,255,255,'+(.06*rnd())+')';c.fillRect(0,i,640,1)}
    c.strokeStyle=c.fillStyle='#efc785'; c.lineWidth=3;c.strokeRect(30,30,580,800);
    c.font='bold 84px Georgia, serif';c.fillText('Systems',80,168);
    c.font='italic 66px Georgia, serif';c.fillText('notebook',84,247);
    c.font='25px monospace'; c.fillText('NETWORKS    /    01',85,764);
    c.lineWidth=1.7;
    for(let i=0;i<14;i++){c.beginPath();c.ellipse(300,498,170,73,pi*i/14,0,tau);c.stroke()}
  });
}
// Emulated phosphor, with an animated torus-knot projection and a separate signal trace.
export function display(scope=false){
  const w=scope?384:768,h=scope?256:480;
  let mode=0;
  const screen=ink(w,h,(c,t)=>{
    c.save();c.clearRect(0,0,w,h);c.beginPath();c.roundRect(0,0,w,h,scope?32:46);c.clip();
    c.fillStyle=ramp(c.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.63),...(scope?
      ['#57361d','#271b13','#0e1112']:['#103e42','#092930','#021019']));
    c.fillRect(0,0,w,h);
    const tint=scope?'#ffbd65':'#67ffdc';
    c.strokeStyle=scope?'#ffeec523':'#6ad9c71c';c.lineWidth=1.1;
    for(let i=0;i<w;i+=32){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke()}
    for(let i=0;i<h;i+=32){c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke()}
    c.shadowColor=tint;c.shadowBlur=12;c.fillStyle=tint;c.strokeStyle=tint;
    if(scope){
      c.font='bold 26px monospace';c.fillText('OPEN SOURCE',30,49);
      c.beginPath();c.lineWidth=4;
      for(let x=14;x<w-14;x++)c.lineTo(x,132+sin(.052*x+2*t)*(34+24*cos(x*.03-3*t)));
      c.stroke();c.font='19px monospace';c.fillText('CH 1     2.0 V     5 ms',30,229);
    }else{
      c.font='bold 24px monospace';c.fillText('>_   xinjian@desk',47,59);
      c.fillText(['01 / 03','02 / 03','03 / 03'][mode],611,59);
      c.font='bold 108px monospace';c.fillText('hello',48,268);
      if(t%1.3<.86)c.fillRect(374,257,38,12);
      c.font='26px monospace';c.fillText('~ / Xinjian Yi',56,320);
      const a=.48*t;
      c.shadowBlur=0;c.lineWidth=1.8;
      if(mode===0){
        for(let k=0;k<36;k++){
          const u=tau*k/36,r=84+24*cos(3*u+a);
          const x=r*cos(2*u),y=r*sin(2*u);
          const X=x*cos(a)+y*sin(a),Y=y*cos(a)-x*sin(a);
          c.beginPath();
          for(let j=0;j<=40;j++){
            const v=tau*j/40,xx=X+34*cos(v)*cos(2*u+a),yy=Y+34*cos(v)*sin(2*u+a),z=48*sin(3*u+a)+34*sin(v);
            c.lineTo(561+xx*1.09,237+yy*.65+z*.94);
          }
          c.strokeStyle='rgba(115,255,222,'+(.569+.39*cos(3*u+a))+')';c.stroke();
        }
      }else if(mode===1){
        for(let k=0;k<480;k++){
          const d=k/239.5-1,r=Math.sqrt(1-d*d),angle=a*1.9+k*2.4;
          const x=r*cos(angle),z=r*sin(angle),y=d*cos(.47)+z*sin(.47),depth=z*cos(.47)-d*sin(.47);
          const s=(depth+1)*.5;
          disc(c,562+x*137,240+y*137,1.4+s*2.3,'rgba(119,255,223,'+(.18+.82*s)+')');
        }
      }else{
        for(let k=0;k<25;k++){
          c.beginPath();
          for(let i=-70;i<=70;i++){
            const x=i*1.86,y=Math.exp(-i*i/1520)*(58*sin(.11*i+k*.16+3*t)+24*cos(.04*i-2*t));
            c.lineTo(563+x+(k-12)*1.6,241+(k-12)*5.81+y);
          }
          c.strokeStyle='rgba(115,255,222,'+(.29+.025*k)+')';c.stroke();
        }
      }
      c.shadowBlur=6;c.fillStyle=tint;c.fillRect(49,381,670,1);
      c.font='bold 25px monospace';c.fillText('AGENTS    /    LLMs    /    RL    /    SYSTEMS',53,427);
    }
    c.shadowBlur=0;c.fillStyle='#00000040';
    for(let i=0;i<h;i+=4)c.fillRect(0,i,w,1.15);
    c.fillStyle=ramp(c.createLinearGradient(0,0,w*.45,h),'#ffffff20','#f8ffe500','#8ef0ff04');
    c.fillRect(0,0,w,h);c.restore();
  },true);
  screen.select=n=>{mode=n};
  return screen;
}
