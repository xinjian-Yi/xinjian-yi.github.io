import * as T from './three.js';
import {room} from './room.js?v=2';

const V=(...a)=>new T.Vector3(...a), clamp=T.MathUtils.clamp;
const details={
  // Object center, camera direction, desired width and height, label anchor.
  playground:[[0,1.32,.72],[-.11,.19,1],3.55,3.24,[0,2.614,.13]],
  shelf:[[0,.975,.34],[-.105,.25,1],2.63,2.55,[0,1.99,.11]],
  source:[[0,.643,.41],[.087,.2,1],2.17,1.78,[0,1.264,.2]],
  systems:[[0,.214,0],[.04,1,.42],1.98,2.25,[0,.17,.648]],
  research:[[0,.142,0],[-.02,1,.45],1.89,2.25,[0,.14,.704]],
  about:[[0,.84,0],[-.11,.16,1],1.97,2.05,[.075,1.60,0]]
};
export function start(pins,highlight,activate,fallback,cycle){
  const canvas=document.querySelector('canvas');
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const camera=new T.PerspectiveCamera(33,1,.05,52),scene=new T.Scene();
  scene.background=new T.Color(0x0c1929);
  const studio=room(scene),{parts,keyset,mug,leaves}=studio;
  const ray=new T.Raycaster(),ndc=new T.Vector2(),objects=Object.values(parts);
  const prefers=matchMedia('(prefers-reduced-motion:reduce)');
  let w,h,aspect,vertical,small,first=true,view='',hot='',targetDay=0,day=0,stamp=0,elapsed=0;
  let lost=false,drag=null,offsetX=0,offsetY=0,mouseX=0,mouseY=0,requested=false,dirty=true;
  let gaze=V(0,1.15,0),shift=0,rise=0;
  const target=V(),pos=V(),projection=V(),base=new Map();
  const anchors={},centers={};
  for(const o of [...objects,keyset,mug,leaves])base.set(o,[o.position.clone(),o.scale.clone()]);
  function layout(){
    for(const [o,[p,s]] of base){o.position.copy(p);o.scale.copy(s)}
    if(vertical){
      const place=(o,x,z,s)=>{o.position.x=x;o.position.z=z;o.scale.setScalar(s)};
      place(parts.playground,0,-1.49,.91);place(keyset,0,2.22,.6);
      place(parts.shelf,1.346,.028,.595);
      place(parts.source,-1.364,.106,.63);
      place(parts.systems,1.03,1.572,.774);place(parts.research,-1.064,1.594,.761);
      place(parts.about,0,2.132,.625);
      place(parts.lamp,-2.244,-1.531,.878);
      place(mug,-1.824,1.51,.492);place(leaves,1.979,-1.574,.74);
    }
    scene.updateMatrixWorld(true);
    for(const [key,d] of Object.entries(details)){
      centers[key]=parts[key].localToWorld(V(...d[0]));
      anchors[key]=parts[key].localToWorld(V(...d[4]));
    }
    renderer.shadowMap.needsUpdate=true;
  }
  function resize(){
    w=innerWidth;h=innerHeight;aspect=w/h;
    vertical=aspect<=1&&h>=520;small=w<840||h<540;
    renderer.setPixelRatio(Math.min(1.8,window.devicePixelRatio,Math.sqrt(2750000/(w*h))));
    renderer.setSize(w,h,false);layout();first=true;refresh();
  }
  function refresh(){
    dirty=true;
    if(!requested&&!document.hidden){requested=true;requestAnimationFrame(update)}
  }
  function pinPosition(){
    for(const [key,pin] of Object.entries(pins)){
      projection.copy(anchors[key]).project(camera);
      const x=clamp((1+projection.x)*w/2,pin.offsetWidth*.5+5,w-pin.offsetWidth*.5-5);
      let y=(1-projection.y)*h/2;
      y=pin.classList.contains('lower')?Math.min(y,h-(small?68:83)):Math.max(y,small?87:116);
      pin.style.translate=Math.round(x)+"px "+Math.round(y)+"px";
    }
  }
  function update(now){
    requested=false;
    if(document.hidden||lost)return;
    const dt=Math.min(.06,(now-stamp)/1000);
    if(!dirty&&dt<1/(small?31:55)){requested=true;requestAnimationFrame(update);return}
    stamp=now;
    if(!prefers.matches)elapsed+=dt;
    const close=!!details[view];
    let x=0,y=0,fov=33;
    const response=prefers.matches||first?1:1-Math.exp(-dt*(drag?14:6.9));
    if(close){
      const [,dir,span,height]=details[view],a=parts[view];
      const bh=vertical?.366:.796,bw=vertical?.857:(w<950?.45:.518);
      const d=Math.max(span/(bw*aspect),height/bh)*.5/Math.tan(fov*Math.PI/360)*a.scale.x;
      target.copy(centers[view]);pos.copy(target).add(V(...dir).applyQuaternion(a.quaternion).normalize().multiplyScalar(d));
      x=vertical?0:w<950?.243:.202;y=vertical?.232:.015;
    }else{
      const tx=prefers.matches?0:mouseX,ty=prefers.matches?0:mouseY;
      if(vertical){
        const height=Math.max(5.67,4.29/aspect);
        target.set(0,.89,.069);
        pos.set(offsetX+.127*tx,6.34+offsetY+.088*ty,7.67);
        fov=360/Math.PI*Math.atan(height/(2*target.distanceTo(pos)));
      }else{
        const height=Math.max(5.35,9.51/aspect);
        target.set(0,1.24,0);
        pos.set(offsetX+.31*tx,4.24+.131*ty+offsetY,8.6);
        fov=360/Math.PI*Math.atan(height/(2*target.distanceTo(pos)));
      }
    }
    if(first&&elapsed<.1&&!prefers.matches&&!close){
      camera.position.copy(pos).add(V(-.55,.74,1.24));
    }else camera.position.lerp(pos,response);
    gaze.lerp(target,response);shift+=(x-shift)*response;rise+=(y-rise)*response;
    camera.fov+=(fov-camera.fov)*response;
    camera.setViewOffset(w,h,shift*w,rise*h,w,h);
    camera.lookAt(gaze);camera.updateMatrixWorld();
    if(!close&&view!=='index')pinPosition();
    day+=(targetDay-day)*response;if(Math.abs(targetDay-day)<.002)day=targetDay;
    studio.animate(elapsed,day,hot||view,mouseX);
    studio.books.forEach((book,i)=>{
      const reading=i===volume&&view==='shelf';
      book.position.z+=((reading?.121:0)-book.position.z)*response;
      book.position.y+=((reading?.045:0)-book.position.y)*response;
    });
    renderer.render(scene,camera);
    first=false;dirty=false;
    if(!prefers.matches&&view!=='index'){requested=true;requestAnimationFrame(update)}
  }
  let volume=-1;
  function setBook(n){
    if(n===volume)return;
    volume=n;
    document.querySelectorAll('#info li').forEach((item,i)=>item.classList.toggle('chosen',view==='shelf'&&i===volume));
    if(view==='shelf')canvas.style.cursor=volume<0?'zoom-out':'pointer';
    refresh();
  }
  function point(e){
    ndc.set(e.clientX/w*2-1,1-e.clientY/h*2);
    ray.setFromCamera(ndc,camera);
    for(const hit of ray.intersectObjects(objects,true)){
      if(hit.object.isSprite||hit.object.material.map?.image?.width===128)continue;
      let obj=hit.object;
      if(view==='shelf'){
        while(obj&&obj.userData.volume===undefined)obj=obj.parent;
        return obj?.userData.volume??-1;
      }
      while(obj&&!obj.userData.topic)obj=obj.parent;
      if(obj)return obj.userData.topic;
    }
    return view==='shelf'?-1:'';
  }
  function hover(id){
    if(hot===id)return;
    hot=id;canvas.style.cursor=id?'pointer':view?'zoom-out':'';highlight(id);refresh();
  }
  canvas.onpointerdown=e=>{
    if(e.button||!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,sx:offsetX,sy:offsetY,move:false};
  };
  canvas.onpointermove=e=>{
    if(!e.isPrimary)return;
    if(drag){
      const a=e.clientX-drag.x,b=e.clientY-drag.y;
      if(Math.hypot(a,b)>6)drag.move=true;
      if(!view&&drag.move){
        offsetX=clamp(drag.sx-a/w*4.3,vertical?-.79:-1.41,vertical?.79:1.41);
        offsetY=clamp(drag.sy+b/h*2.8,-.7,.9);hover('');refresh();
      }
    }else if(view==='playground'&&e.pointerType==='mouse'){
      canvas.style.cursor=point(e)==='playground'?'pointer':'zoom-out';
    }else if(view==='shelf'&&e.pointerType==='mouse'){
      setBook(point(e));
    }else if(!view&&e.pointerType==='mouse'){
      mouseX=e.clientX/w*2-1;mouseY=e.clientY/h*2-1;hover(point(e));refresh();
    }
  };
  canvas.onpointerup=e=>{
    if(!drag||!e.isPrimary)return;
    const tap=!drag.move;drag=null;
    if(tap){
      if(view==='playground'&&point(e)==='playground'){cycle();return}
      if(view==='shelf'){
        const n=point(e);
        if(n>=0){
          setBook(n);
          document.querySelectorAll('#info .jump')[n]?.click();
          return;
        }
      }
      const id=view?'':point(e);
      if(id||view)activate(id);else{offsetX=0;offsetY=0}
    }
    refresh();
  };
  canvas.onpointercancel=()=>{drag=null;refresh()};
  canvas.onpointerleave=()=>{setBook(-1);hover('');mouseX=mouseY=0;refresh()};
  const select=id=>{setBook(-1);view=id;hover('');canvas.style.cursor=id?'zoom-out':'';refresh()};
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',refresh);
  prefers.addEventListener('change',refresh);
  canvas.addEventListener('webglcontextlost',()=>{lost=true;fallback()},{once:true});
  resize();
  return {select,hover,setBook,pattern:n=>{studio.pattern(n);refresh()},light:on=>{targetDay=on?1:0;refresh()}};
}
