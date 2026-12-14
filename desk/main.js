import {labels,entries} from './content.js?v=2';
const $=id=>document.getElementById(id);
const body=document.body, keys=Object.keys(labels), pins={}, short=matchMedia('(max-width:680px),(max-height:540px)');
const arrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>';
const sun=$('light').innerHTML,moon='<svg viewBox="0 0 24 24"><path d="M21 13A9.5 9.5 0 0 1 11 3 9.5 9.5 0 1 0 21 13z"/></svg>';
let pattern=0;
let zh=navigator.language.startsWith('zh'), view='', day=false, engine, offline=false,quiet=false;
try{zh=({en:false,zh:true})[localStorage.getItem('desk-language')]??zh}catch{}
const t=(en,cn)=>zh?cn:en, name=id=>labels[id][+zh];
const outbound=(url,label,cls='jump')=>'<a class="'+cls+'" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+(cls==='jump'?arrow:'')+'</a>';
function go(id){
  if(!id&&offline)id='index';
  const url=location.pathname+location.search+(id?'#'+id:'');
  if(id&&!view)history.pushState({desk:true},'',url);
  else if(!id&&history.state?.desk){history.back();return}
  else history.replaceState(history.state,'',url);
  route(true);
}
function route(focus=false){
  const id=location.hash==='#paper'?'research':location.hash.slice(1),prev=view;
  view=keys.includes(id)||id==='index'?id:offline?'index':'';
  render();engine?.select(view);
  if(focus===true&&view&&body.matches(':has(:focus-visible)')&&!offline) $('back').focus({preventScroll:true});
  if(!view&&prev&&pins[prev]&&document.activeElement===$('back'))pins[prev].focus({preventScroll:true});
}
function hint(){
  $('hint').textContent=short.matches?t('Tap to explore · Drag to look','轻触探索 · 拖动视角'):t('Click an object to explore   ·   Drag to look around','点击物件探索　·　拖动查看四周');
}
function render(){
  document.documentElement.lang=zh?'zh-CN':'en';
  const detail=keys.includes(view),list=view==='index',all=entries(zh);
  document.title=(detail?name(view):t('Interactive desk','互动书桌'))+' · Xinjian Yi';
  body.classList.toggle('detail',detail);body.classList.toggle('list',list);
  const back=$('back'), info=$('info'), catalog=$('catalog');
  back.hidden=!view; back.lastElementChild.textContent=offline?t('Index','目录'):t('Desk','书桌');
  $('subtitle').textContent=t('Agents · LLMs · Systems','智能体 · 大模型 · 系统');
  $('index').hidden=list||offline;$('index').lastElementChild.textContent=t('Index','目录');
  $('lang').textContent=t('中','EN');$('lang').title=t('切换到中文','Switch to English');$('lang').ariaLabel=$('lang').title;
  $('light').title=t(day?'Switch to night':'Switch to daylight',day?'切换为夜晚':'切换为白天');
  $('light').ariaLabel=$('light').title;$('light').innerHTML=day?moon:sun;
  $('labels').lastElementChild.textContent=t('Labels','标签');
  $('labels').title=t(quiet?'Show labels':'Hide labels',quiet?'显示标签':'隐藏标签');
  $('labels').ariaLabel=$('labels').title;$('labels').setAttribute('aria-pressed',String(!quiet));
  body.classList.toggle('quiet',quiet);hint();
  $('pins').hidden=!!view||offline;
  $('pins').ariaLabel=t('Desk objects','桌上物件');
  keys.forEach(id=>{pins[id].innerHTML='<span><i></i>'+name(id)+'</span>'});
  info.hidden=!detail; catalog.hidden=!list;
  if(detail){
    const {title,text,links=[],patterns}=all[view], n=keys.indexOf(view);
    const items=patterns&&!offline?patterns.map((label,i)=>'<li><button class="jump effect" data-pattern="'+i+'" aria-pressed="'+(pattern===i)+'"><span>'+label+'</span><i></i></button></li>').join(''):links.map(([label,url,src,orig])=>'<li>'+outbound(url,label)+(src?outbound(orig,src,'upstream'):'')+'</li>').join('');
    const description=offline&&patterns?t('This browser is using the text index. All links are available below.','当前正在使用文字版目录，仍可访问其他内容。'):text;
    info.innerHTML='<div><div class="meta">0'+(n+1)+' &nbsp;/&nbsp; '+name(view)+'</div><h2>'+title+'</h2><p>'+description+'</p><ul>'+items+'</ul><div class="sequence"><button class="step" aria-label="'+t('Previous','上一个')+'" data-go="'+keys[(n+5)%6]+'"><svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6"/></svg></button><button class="step" aria-label="'+t('Next','下一个')+'" data-go="'+keys[(n+1)%6]+'"><svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6"/></svg></button><span>'+t('Next','下一项')+' · '+name(keys[(n+1)%6])+'</span></div></div>';
    if(view==='shelf') info.querySelectorAll('li').forEach((li,i)=>{
      li.onpointerenter=()=>engine?.setBook(i);
      li.onpointerleave=()=>engine?.setBook(-1);
      li.onfocusin=()=>engine?.setBook(i);
      li.onfocusout=()=>engine?.setBook(-1);
    });
    info.scrollTop=0;
  }
  if(list){
    catalog.innerHTML='<div><div class="meta">Xinjian Yi</div><h2>'+t('Desk index','书桌目录')+'</h2><ul>'+keys.map((key,i)=>'<li><button class="jump" data-go="'+key+'"><span><small>0'+(i+1)+'</small> '+name(key)+'</span>'+arrow+'</button></li>').join('')+'</ul>'+outbound('https://github.com/xinjian-Yi','GitHub · @xinjian-Yi','upstream')+'</div>';
    catalog.scrollTop=0;
  }
}
function choose(n){
  pattern=n;
  engine?.pattern(n);
  document.querySelectorAll('.effect').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===n)));
}
function toggleDay(){
  day=!day;engine?.light(day);render();
}
function highlight(id){
  for(const [k,b] of Object.entries(pins))b.classList.toggle('active',id===k);
  if(id==='lamp')$('hint').textContent=$('light').title;else hint();
}
for(const id of keys){
  const b=pins[id]=document.createElement('button');
  b.className='pin'+(['systems','research'].includes(id)?' lower':'');
  b.dataset.go=id;b.onpointerenter=()=>engine?.hover(id);b.onpointerleave=()=>engine?.hover('');
  $('pins').appendChild(b);
}
$('lang').onclick=()=>{zh=!zh;try{localStorage.setItem('desk-language',zh?'zh':'en')}catch{}render()};
$('labels').onclick=()=>{quiet=!quiet;render()};
$('light').onclick=toggleDay;
$('index').onclick=()=>go('index');$('back').onclick=()=>go('');
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(btn?.dataset.go)go(btn.dataset.go);
  else if(btn?.dataset.pattern)choose(Number(btn.dataset.pattern));
});
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  if(e.key==='Escape'&&view)go('');
  if(/^[1-6]$/.test(e.key))go(keys[+e.key-1]);
  if(keys.includes(view)&&['ArrowLeft','ArrowRight'].includes(e.key))go(keys[(keys.indexOf(view)+(e.key==='ArrowRight'?1:5))%6]);
});
window.addEventListener('hashchange',route);short.addEventListener('change',hint);
function fallback(){
  offline=true;body.classList.add('offline');$('loading').hidden=true;engine=null;route();
}
route();
try{
  const {start}=await import('./camera.js?v=2');
  engine=start(pins,highlight,id=>id==='lamp'?toggleDay():go(id),fallback,()=>choose((pattern+1)%3));
  engine.light(day);engine.select(view);
  body.classList.add('ready');$('loading').hidden=true;
}catch(e){console.warn('3D desk unavailable. Opening the index.',e);fallback()}
