import * as T from './three.js';
import {ink, random, display, label, walnut, vista, paper, notebook} from './ink.js?v=2';
const {PI:pi,sin,cos}=Math, vec=(...a)=>new T.Vector3(...a), rnd=random();
const cache=new Map();
function paint(color,roughness=.55,metalness=0,map=null){
  const key=[color,roughness,metalness].join('/');
  if(!map&&cache.has(key))return cache.get(key);
  const m=new T.MeshStandardMaterial({color,roughness,metalness,map});
  if(!map)cache.set(key,m);return m;
}
function glow(color,map=null,alpha=false) {
  return new T.MeshBasicMaterial({color,map,transparent:alpha,toneMapped:false,depthWrite:!alpha});
}
const brass=paint(0xe6aa59,.26,.58),black=paint(0x15202a,.4,.24),beige=paint(0xffe3b6,.43),
  coral=paint(0xf65020,.31,.12),rim=paint(0x785132,.4,.5), dark=paint(0x182329,.45), page=paint(0xf7e3be),
  timber=paint(0xf8debe,.56,.02,walnut());
const led=glow(0x8affd9), light=glow(0xffdda1);
function add(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
const group=(p,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z);
function shape(p,geo,mat,x,y,z,solid=true){
  const m=add(p,new T.Mesh(geo,mat),x,y,z);
  m.castShadow=solid;m.receiveShadow=solid;return m;
}
function box(p,m,x,y,z,w,h,d,r=0) {
  return shape(p,r?new T.RoundedBoxGeometry(w,h,d,r>.06?3:1,r):new T.BoxGeometry(w,h,d),m,x,y,z);
}
function cyl(p,m,x,y,z,r,h,b=r,n=40) {
  return shape(p,new T.CylinderGeometry(r,b,h,n),m,x,y,z);
}
function ball(p,m,x,y,z,w,h=w,d=w) {
  const a=shape(p,new T.SphereGeometry(1,24,14),m,x,y,z); a.scale.set(w,h,d);return a;
}
function ring(p,m,x,y,z,r,d){
  const a=shape(p,new T.TorusGeometry(r,d,8,48),m,x,y,z);a.rotation.x=pi/2;return a;
}
function curve(p,m,arr,r,n=24){
  const path=new T.CatmullRomCurve3(arr.map(a=>vec(...a)));
  return shape(p,new T.TubeGeometry(path,n,r,8),m,0,0,0);
}
function lathe(p,m,arr,x,y,z){
  return shape(p,new T.LatheGeometry(arr.map(a=>new T.Vector2(...a)),56),m,x,y,z);
}
function flat(p,m,x,y,z,w,h,top=false){
  const o=shape(p,new T.PlaneGeometry(w,h),m,x,y,z,false);
  if(top)o.rotation.x=-pi/2;
  return o;
}
function print(p,texture,x,y,z,w,h,top=false,backlit=false){
  const m=backlit?glow(0xffffff,texture,true):new T.MeshStandardMaterial({map:texture,transparent:true,alphaTest:.015,roughness:.58});
  const a=flat(p,m,x,y,z,w,h,top);a.receiveShadow=!backlit;return a;
}
const soft=ink(128,128,c=>{
  const r=c.createRadialGradient(64,64,0,64,64,64);
  for(const [x,a] of [[0,1],[.4,.74],[.7,.26],[1,0]])r.addColorStop(x,'rgba(255,255,255,'+a+')');
  c.fillStyle=r;c.fillRect(0,0,128,128);
});
function shadow(p,x,y,z,w,h,a=.9){
  const m=glow(0x0b080a,soft,true);m.opacity=a;
  return flat(p,m,x,y+.004,z,w,h,true);
}
function halo(p,x,y,z,c,size,a=.45) {
  const m=new T.SpriteMaterial({map:soft,color:c,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const o=add(p,new T.Sprite(m),x,y,z);o.scale.set(size,size,1);return o;
}
// Batch stationary components, keeping each interactive object a separate raycasting target.
function batch(p){
  const buckets=new Map();
  for(const o of p.children)if(o.isMesh&&!o.material.transparent&&o.castShadow){
    const key=o.material;if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(o);
  }
  for(const [mat,parts] of buckets)if(parts.length>1){
    const a=parts.map(o=>{
      o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
      g.applyMatrix4(o.matrix);p.remove(o);return g;
    });
    shape(p,T.mergeGeometries(a),mat,0,0,0);
    a.forEach(g=>g.dispose());
  }
}
function computer(p){
  shadow(p,0,0,0,3.9,2.22);
  for(const x of [-1,1])box(p,black,x,.065,0,.25,.13,1.32,.04);
  box(p,beige,0,.28,0,2.71,.41,1.71,.07);
  box(p,rim,0,.24,.86,2.53,.032,.018,.008);
  for(let i=0;i<13;i++)box(p,black,-1.17+i*.062,.358,.856,.031,.112,.014,.005);
  box(p,black,.62,.356,.857,.93,.086,.023,.008);
  box(p,brass,.7,.357,.871,.52,.016,.01);
  box(p,led,1.19,.358,.865,.081,.042,.018,.008);
  cyl(p,dark,0,.53,0,.79,.12);
  const crt=group(p,0,1.545,-.025);crt.rotation.x=-.077;
  box(crt,beige,0,0,-.28,2.32,1.74,1.05,.21);
  box(crt,paint(0x524838),0,0,.26,2.62,1.915,.47,.135);
  box(crt,beige,0,0,.43,2.68,1.98,.76,.157);
  box(crt,paint(0xb19774),0,.1,.784,2.426,1.58,.125,.062);
  box(crt,paint(0x25292a,.31),0,.1,.83,2.365,1.522,.104,.05);
  const screen=display();
  print(crt,screen,0,.1,.886,2.29,1.43,false,true);
  for(let i=0;i<5;i++)box(crt,paint(0x4d463d),-.592+i*.047,-.786,.813,.021,.097,.01,.003);
  for(let i=0;i<3;i++){
    const stripe=box(crt,[coral,brass,paint(0x298973)][i],-1.112+i*.052,-.785,.815,.047,.11,.012);
    stripe.rotation.z=-.17;
  }
  print(crt,label('X Y   •   0 1','#423426'),-.846,-.785,.818,.44,.094);
  box(crt,black,.89,-.787,.817,.48,.125,.043,.017);
  for(let i=0;i<3;i++)box(crt,i===2?coral:beige,.754+i*.14,-.787,.844,.115,.084,.047,.012);
  ball(crt,led,.528,-.784,.829,.025);halo(crt,.529,-.784,.87,0x6effbb,.19);
  for(const s of [-1,1])for(let j=0;j<7;j++)box(crt,rim,s*1.16,.24-j*.07,-.43,.016,.022,.47);
  batch(crt);batch(p);
  return screen;
}
function keys(p) {
  shadow(p,0,0,0,3.32,1.55);
  const b=group(p,0,.109,0);b.rotation.x=.092;
  box(b,beige,0,0,0,2.6,.135,.912,.046);
  box(b,dark,0,.063,0,2.474,.043,.815,.023);
  const green=paint(0x267e77),grey=paint(0xb8ae97);
  const rows=['~1234567890-=⌫','QWERTYUIOP[]\\','ASDFGHJKL;\'↵','ZXCVBNM,./↑','       '];
  const legends=ink(1536,506,c=>{
    c.font='bold 37px monospace';c.textAlign='center'; c.textBaseline='middle';
    rows.forEach((str,j)=>{
      const lengths=[[1,1,1,1,1,1,1,1,1,1,1,1,1,2],[1.6,1,1,1,1,1,1,1,1,1,1,1,2.4],[1.85,1,1,1,1,1,1,1,1,1,1,3.15],[2.3,1,1,1,1,1,1,1,1,1,3.7],[1.3,1.3,1.3,7.2,1.3,1.3,1.3]][j];
      let pos=0;
      lengths.forEach((n,i)=>{
        let f=(j===0&&i===0)||(j===2&&i===11)?coral:(j===4&&i===3||j===3&&i===10)?green:
          (j===0||j===4||n>1)?grey:beige;
        const x=(pos+n/2)/15;
        box(b,f,2.414*(x-.5),.114,.157*(j-2),n*.161-.011,.106,.146,.018);
        c.fillStyle=f===coral||f===green?'#fff8dc':'#302b24';c.fillText(str[i],x*1536,101.2*(j+.5)); pos+=n;
      });
    });
  });
  print(b,legends,0,.168,0,2.414,.785,true);
  curve(p,black,[[-.92,.08,-.4],[-1,.07,-.54],[-1.44,.07,-.64],[-1.52,.07,-.99],[-1.18,.13,-1.3]],.023);
  batch(b);
}
function radio(p) {
  shadow(p,0,0,0,2.74,1.6);
  box(p,black,0,.093,0,1.52,.18,.85,.065);
  box(p,timber,0,.646,0,1.797,1.076,.967,.093);
  box(p,brass,0,.641,.484,1.695,.975,.037,.018);
  box(p,paint(0x424136),0,.641,.503,1.65,.933,.039,.018);
  box(p,black,-.239,.656,.524,1.072,.778,.061,.028);
  const screen=display(true);
  print(p,screen,-.239,.656,.558,.991,.665,false,true);
  print(p,label('OSC    /    02'),.555,.995,.533,.454,.115);
  for(let i=0;i<2;i++){
    const y=.77-i*.354;
    for(let k=0;k<15;k++){
      const a=k*.34-.82;
      box(p,brass,.558+.166*cos(a),y+.166*sin(a),.525,.012,.036,.016).rotation.z=a-pi/2;
    }
    cyl(p,black,.558,y,.559,.147,.118).rotation.x=pi/2;
    cyl(p,brass,.558,y,.622,.113,.029).rotation.x=pi/2;
    const dial=group(p,.558,y,.644);dial.rotation.z=i?-.7:.53;
    box(dial,black,0,.063,0,.019,.086,.016);
  }
  for(const x of [-.778,.778])for(const y of [.227,1.05])ball(p,brass,x,y,.535,.021);
  box(p,light,-.551,.228,.524,.302,.019,.025);
  curve(p,black,[[-.3,.2,-.4],[-.65,.11,-.74],[.75,.07,-.9],[1.3,.1,-.22]],.037);
  batch(p);return screen;
}
function library(frame) {
  const p=frame,books=[];
  shadow(p,0,0,0,2.8,1.735);
  box(p,timber,0,.084,0,1.987,.161,1.049,.049);
  const names=['AGENTS','LLMs','POST-TRAINING','RL','INFRA'];
  const colors=[0xb7472c,0x235d66,0xf0bd65,0x4d698d,0x336456],h=[1.43,1.76,1.59,1.414,1.65];
  for(const side of [-1,1]){
    box(p,brass,.898*side,.652,0,.047,.992,.68,.02);
    box(p,black,.924*side,.519,0,.026,.729,.548,.011);
  }
  for(let i=0;i<5;i++){
    const p=group(frame);p.userData.volume=i;books.push(p);
    const x=(i-2)*.35,m=paint(colors[i]),z=.04*sin(i*3.94),a=h[i];
    box(p,page,x,.166+a/2,z,.303,a-.06,.807,.012);
    for(const t of [-1,1])box(p,m,x+t*.157,.166+a/2,z,.025,a,.891,.011);
    box(p,m,x,.166+a/2,z+.432,.336,a,.097,.045);
    for(const k of [.246,.285,a+.065])box(p,brass,x,k,z+.482,.286,.013,.006);
    const spine=label(names[i],i===2?'#482c20':'#fff0bb',null,'bold '+(i===2?74:89)+'px Georgia, serif');
    print(p,spine,x,.303+a/2,z+.485,i===2?1.03:.947,.144).rotation.z=-pi/2;
    print(p,label('0'+(i+1),i===2?'#482c20':'#fff0bb',null,'bold 84px monospace'),x,.368,z+.489,.79,.087);
    batch(p);
  }
  batch(p);return books;
}
function papers(p){
  shadow(p,0,0,0,2.16,2.507);
  box(p,timber,0,.049,0,1.363,.089,1.733,.042);
  box(p,page,0,.111,.031,1.24,.043,1.574,.013).rotation.y=.038;
  print(p,paper(),0,.138,.041,1.197,1.56,true);
  box(p,black,0,.153,-.737,.464,.043,.132,.014);
  curve(p,brass,[[-.173,.179,-.73],[-.148,.213,-.811],[0,.236,-.83],[.14,.21,-.81],[.175,.179,-.73]],.018);
  const pen=group(p,.569,.184,.126);pen.rotation.y=.164;
  cyl(pen,coral,0,0,0,.043,1.087,.043,6).rotation.x=pi/2;
  cyl(pen,brass,0,0,-.519,.044,.111).rotation.x=pi/2;
  cyl(pen,beige,0,0,.605,.003,.14,.043,6).rotation.x=pi/2;
  ball(pen,dark,0,0,.673,.009);batch(p);
}
function journal(p){
  const leather=paint(0x174d56,.65);
  shadow(p,0,0,0,2.157,2.59);
  for(const y of [.037,.19])box(p,leather,0,y,0,1.241,.049,1.638,.024);
  box(p,page,.019,.111,0,1.152,.124,1.57,.033);
  box(p,leather,-.554,.109,0,.137,.199,1.629,.045);
  print(p,notebook(),0,.216,0,1.19,1.57,true);
  box(p,coral,.425,.119,0,.053,.22,1.645,.015);
  box(p,paint(0xffc256),.144,.075,.861,.101,.018,.277);
  const pen=group(p,.822,.059,-.07);pen.rotation.y=.066;
  cyl(pen,black,0,0,0,.052,1.305).rotation.x=pi/2;
  for(const z of [-.566,-.16,.558])cyl(pen,brass,0,0,z,.055,.048).rotation.x=pi/2;
  box(pen,brass,0,.059,-.385,.033,.025,.355,.01);shadow(pen,0,-.06,0,.231,1.753);batch(p);
}
function friend(p) {
  const apple=paint(0x9ade5b,.31),lime=paint(0x65ad46,.38),eye=paint(0x0c2222,.2);
  shadow(p,0,0,0,1.53,1.22);
  cyl(p,black,0,.077,0,.473,.15,.498);ring(p,brass,0,.133,0,.47,.021);
  cyl(p,paint(0x3c7053),0,.156,0,.429,.029);
  const body=group(p,0,.151,0);
  for(const s of [-1,1]){
    box(body,lime,s*.177,.138,.026,.281,.262,.37,.076);
    ball(body,apple,s*.308,.326,.017,.103,.187,.115).rotation.z=s*.32;
  }
  box(body,apple,0,.34,0,.511,.35,.412,.108);
  box(body,coral,0,.483,0,.655,.161,.542,.079);
  box(body,coral,.328,.445,.113,.365,.12,.11,.05).rotation.z=-.65;
  box(body,coral,.36,.472,-.056,.472,.145,.113,.048).rotation.z=.206;
  const mask=group(body,0,.81,.017);
  box(mask,apple,0,0,0,.922,.613,.617,.201);
  box(mask,apple,0,.228,0,.606,.337,.515,.132);
  box(mask,apple,0,.414,0,.154,.216,.162,.053);
  for(const s of [-1,1])box(mask,lime,s*.443,0,0,.118,.212,.207,.047);
  box(mask,dark,0,-.024,.252,.812,.468,.216,.104);
  box(mask,paint(0xfff4ce,.39),0,-.024,.282,.749,.407,.199,.095);
  const eyes=group(mask,0,-.014,.384);
  for(const s of [-1,1]){
    box(eyes,eye,s*.143,0,0,.066,.146,.035,.017);
    ball(eyes,light,s*.143-.011,.038,.019,.012);
    ball(mask,paint(0xff906a),s*.239,-.112,.384,.051,.017,.01);
  }
  batch(body);batch(mask);
  return (t,hover,look)=>{
    mask.rotation.y=.22*sin(t*1.6)+.32*look;
    mask.rotation.z=.055*sin(t*1.92)+(hover?.155:0);
    eyes.scale.y=.07+.93*Math.min(1,Math.abs((t+1.5)%4-2)*11);
    body.position.y=.15+(hover?.053*Math.abs(sin(5*t)):0);
  };
}
function lightFixture(p){
  shadow(p,0,0,0,1.72,1.56);
  cyl(p,black,0,.052,0,.467,.105,.482);cyl(p,coral,0,.124,0,.31,.103,.475);
  ring(p,brass,0,.1,0,.458,.023);
  const joints=[[0,.16,0],[-.238,1.58,0],[.815,2.801,.04]];
  for(const j of joints) {
    cyl(p,black,...j,.139,.14).rotation.x=pi/2;
    cyl(p,brass,j[0],j[1],j[2]+.07,.079,.045).rotation.x=pi/2;
  }
  for(const s of [-1,1])for(const [a,b] of [[0,1],[1,2]])curve(p,s===1?brass:black,[a,b].map(i=>[joints[i][0]+.072*s,joints[i][1],joints[i][2]-.014]),.032,4);
  curve(p,black,[[.812,2.785,0],[-.337,1.707,0],[-.527,1.31,0],[-.27,.23,-.24],[-.72,.082,-.72]],.021);
  const head=group(p,.853,2.689,.052);head.rotation.z=.367;head.rotation.x=-.207;
  cyl(head,coral,0,.025,0,.117,.33);cyl(head,brass,0,-.086,0,.157,.057);
  lathe(head,coral,[[.589,-.568],[.574,-.501],[.496,-.393],[.353,-.23],[.209,-.144],[.13,-.114],[.002,-.114]],0,0,0);
  ring(head,brass,0,-.567,0,.58,.024);
  const bulb=glow(0xffefbb);
  cyl(head,bulb,0,-.562,0,.55,.015);
  ball(head,bulb,0,-.589,0,.183,.148,.183);
  const shine=halo(head,0,-.705,.109,0xffbf57,2.13,.66);
  const pool=halo(head,0,-.796,.148,0xffde94,1.22,.45);
  batch(p);batch(head);
  return k=>{shine.material.opacity=.68*k;pool.material.opacity=.55*k;bulb.color.setRGB(.55+.9*k,.29+.59*k,.1+.42*k)};
}
function plant(p){
  shadow(p,0,0,0,1.94,1.52);
  const pot=paint(0x668686,.44);
  cyl(p,pot,0,.44,0,.508,.88,.362);
  ring(p,brass,0,.821,0,.501,.025);
  cyl(p,paint(0x2d261c),0,.877,0,.473,.03);
  for(let i=0;i<28;i++){
    const a=2.39*i,r=.407+.65*rnd(),h=.548+rnd()*1.039,d=vec(sin(a)*r,0,cos(a)*r);
    const mid=vec(.49*d.x,.85+h*.87,.49*d.z);
    curve(p,paint(0x355337),[[0,.862,0],[d.x*.22,mid.y-.167,d.z*.22],mid.toArray()],.012,7);
    const leaf=group(p,...mid.toArray());leaf.rotation.y=a;leaf.rotation.x=-.46+rnd()*.75;
    const g=new T.PlaneGeometry(.361,.817,6,11),b=g.attributes.position;
    for(let k=0;k<b.count;k++){
      const x=b.getX(k),t=b.getY(k)+.408;
      b.setXYZ(k,x*Math.pow(Math.max(0,sin(t*pi/.817)),.7),-.83*t*t+.6*t+.52*Math.abs(x),t);
    }
    g.computeVertexNormals();const m=paint([0x39724a,0x5f9152,0x358064,0x215442][i%4],.44);m.side=T.DoubleSide;
    shape(leaf,g,m,0,0,0);
  }
  batch(p);
}
function coffee(p) {
  shadow(p,0,0,0,1.26,1.15);
  cyl(p,rim,0,.03,0,.442,.051);ring(p,brass,0,.047,0,.413,.015);
  const m=paint(0xffe5b3,.22);
  lathe(p,m,[[.063,.067],[.24,.069],[.29,.115],[.312,.204],[.321,.57],[.299,.57],[.284,.163],[0,.161]],0,0,0);
  ring(p,m,0,.566,0,.31,.015);
  ring(p,paint(0x397171),0,.521,0,.321,.019);
  ring(p,m,-.398,.346,0,.139,.04).rotation.x=0;
  cyl(p,paint(0x431d0d,.21),0,.521,0,.299,.017);batch(p);
  const steam=Array.from({length:7},()=>halo(p,0,.7,0,0xfffde9,.28,.03));
  return t=>steam.forEach((s,k)=>{
    const y=(k/7+t*.363)%1;
    s.position.set(.071*sin(8*y+2*t)+.054*cos(k),.556+y*.677,0);
    s.material.opacity=.078*sin(y*pi);
  });
}
function cabin(p){
  const frame=paint(0x252831,.4,.22);
  box(p,timber,0,-.18,.026,28,.36,8.44,.041);
  box(p,frame,0,-1,-2.513,27,3,.256);
  box(p,timber,0,.516,-2.411,27,.154,.719,.036);
  box(p,rim,0,.417,-2.172,27,.025,.065);
  for(let x of [-8.9,-5.14,-1.94,2.392,5.32,8.73]){
    box(p,frame,x,3.284,-2.53,.149,6,.213);
    box(p,rim,x+.062,3.284,-2.403,.012,6,.022);
    box(p,frame,x,1.058,-2.43,.222,1.014,.079,.02);
  }
  for(const x of [-8.35,-4.94,4.95,8.35]) box(p,frame,x,4,-2.52,.034,8,.186);
  box(p,frame,0,4.585,-2.51,27,.097,.221);
  for(let i=0;i<7;i++){
    const z=1.99-i*.632;
    box(p,paint(0x462214),0,.0005,z,27,.001,.013);
  }
  box(p,paint(0x153338,.87),0,.007,1.107,3.227,.036,1.566,.018);
  const stitching=ink(1024,512,c=>{
    c.strokeStyle='#dda771';c.lineWidth=1.8;c.setLineDash([10,6]);c.beginPath();c.roundRect(13,13,998,486,17);c.stroke();
  });
  print(p,stitching,0,.028,1.107,3.18,1.54,true);
  batch(p);
}
export function room(scene){
  const night=flat(scene,glow(0xffffff,vista(false)),0,.6,-8,34,12.75);
  const sky=flat(scene,glow(0xffffff,vista(true),true),0,.601,-7.99,34,12.75);
  const stars=[];
  for(let k=0;k<39;k++){
    const s=halo(scene,rnd()*18-9,1.65+rnd()*3.9,-7.91,0xd4e8ff,.066+.085*rnd(),.6);
    stars.push(s);
  }
  const sceneBase=group(scene);cabin(sceneBase);
  const parts={};
  function item(name,x,z,angle=0){
    const p=group(scene,x,0,z);p.rotation.y=angle;p.userData.topic=name;parts[name]=p;return p;
  }
  const crt=computer(item('playground',0,-.838));
  const keyset=group(parts.playground,0,.028,1.949);keys(keyset);
  const scope=radio(item('source',-2.569,-.6,.245));
  const books=library(item('shelf',2.564,-.964,-.205));
  journal(item('systems',2.426,1.182,-.244));
  papers(item('research',-2.435,1.16,.209));
  const buddy=friend(item('about',3.48,.381,-.334));
  const shade=lightFixture(item('lamp',-4.155,-1.281));
  const leaves=group(scene,4.217,0,-1.465);plant(leaves);
  const mug=group(scene,-3.684,0,.659); const steam=coffee(mug);
  const hemi=add(scene,new T.HemisphereLight(0xbbdbff,0xf3b386,1),0,4,0);
  const sun=add(scene,new T.DirectionalLight(0x93cfff,2),4,5,-5);
  const fill=add(scene,new T.DirectionalLight(0xffe9cd,.7),3,4,5);
  const lamp=add(scene,new T.SpotLight(0xffb464,23,7.8,1.135,.86,1.68),-3.014,2.037,-1.149);
  lamp.target=add(scene,new T.Object3D(),-2.346,0,.28);
  lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.0002;
  lamp.shadow.normalBias=.007;lamp.shadow.camera.near=.08;lamp.shadow.camera.far=8;
  const warm=add(scene,new T.PointLight(0xffa064,4.25,5,1.75),-2.641,2.078,-.421);
  add(scene,new T.PointLight(0x65ffec,1.085,2.77,1.81),0,1.07,.737);
  add(scene,new T.PointLight(0xffb06e,2.1,4.8,1.65),3.557,1.941,1.495);
  const sunBlue=new T.Color(0x90c9ff),sunGold=new T.Color(0xffecc4);
  let last=-1;
  let chosen=0,shown=-1;
  function pattern(n){chosen=n}
  function animate(t,day,topic,mouse){
    if(t-last>1/20||t<last||shown!==chosen){
      crt.select(chosen);shown=chosen;
      crt.update(t);scope.update(t);last=t;
    }
    steam(t);buddy(t,topic==='about',mouse);shade(1-day);
    stars.forEach((s,i)=>s.material.opacity=(1-day)*(.56+.42*sin(t*2+i*7.1)));
    sky.material.opacity=day;sky.visible=day>.001;
    hemi.intensity=1.01+day*.96;
    sun.color.copy(sunBlue).lerp(sunGold,day);
    sun.intensity=2.08+day*1.26;fill.intensity=.66+day*.63;
    warm.intensity=4.1*(1-day);lamp.intensity=19*(1-day);
  }
  return {parts,animate,pattern,leaves,mug,keyset,books,crt,scope};
}
