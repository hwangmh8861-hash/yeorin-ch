/* 여린교회 UI/UX 개편 v3
 * - 밝은 상단 영역(초록은 강조에만), 카드 톤 정리
 * - 하단 탭: 홈 · 성경 · 나눔 · 교회 · 나 (사이드 메뉴 버튼 숨김)
 * - 메인홈과 홈을 하나로: 앱을 열면 바로 홈, 맨 위 '오늘의 걸음'
 * - 나눔: 전체/QT/감사·기도/일상 칩, 댓글창은 눌렀을 때만, 글쓰기 버튼 위치
 * - 성경: 읽기표에서 장을 누르면 본문이 열림(체크는 본문의 '읽음 완료'로)
 * - 교회: 일정 · 공지 · 주소록 전환, 달력 칸은 점으로
 * 데이터와 저장 로직은 바꾸지 않고 기존 함수만 감쌉니다.
 */
(function(){
'use strict';
if(window.__YEORIN_V3__)return;
window.__YEORIN_V3__=true;

const BG='#F6F4EE';
const CSS=`
:root{--bg:${BG}}
html body{background:${BG}}
html body .hero{background:${BG}!important;color:#1B2620!important;padding:calc(10px + env(safe-area-inset-top)) 0 4px!important}
html body .hero .hero-logo img{filter:none!important;height:40px!important}
html body .hero .hero-btn{width:44px!important;height:44px!important;background:#fff!important;color:#1B2620!important;backdrop-filter:none!important;box-shadow:0 1px 0 #E6E3D9}
html body .hero .hero-btn[title="메뉴"]{display:none!important}
html body .hero .hero-dot{border-color:#fff!important;background:#D2553C!important}
html body .hero .hero-sub{color:#5B6860!important;font-size:13px!important;letter-spacing:0!important;font-weight:600!important}
html body .hero .hero-title{color:#1B2620!important;margin-top:4px!important;font-size:26px}
html body .hero .hero-desc{color:#5B6860!important}
html body .hero button:not(.hero-btn){background:#fff!important;color:#1B2620!important;box-shadow:0 1px 0 #E6E3D9}
html body .hero .dchip{color:#3D4A42!important}
html body .hero .dchip.sel{background:#2F6B47!important;color:#fff!important}
html body .sheet{background:${BG}!important;margin-top:0!important;border-radius:0!important}
html body .content{padding-top:12px!important}
html body .card,html body .verse-card{border-radius:22px;box-shadow:0 1px 0 #E6E3D9}

html body .bottom-bar{border-color:#ECE9E0!important;border-radius:22px!important}
html body .btab{color:#7A857E!important;background:transparent!important;font-size:11.5px!important}
html body .btab.active{color:#2F6B47!important;background:transparent!important;font-weight:900!important}
html body .btab.active .bico{transform:scale(1.08)}

.v3-steps{background:#fff;border-radius:22px;padding:16px 16px 6px;margin-bottom:14px;box-shadow:0 1px 0 #E6E3D9}
.v3-steps-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}
.v3-steps-h b{font-size:16px;font-weight:900;color:#1B2620}
.v3-steps-n{font-size:12.5px;font-weight:800;color:#2F6B47;background:#E6F0E9;border-radius:999px;padding:4px 10px}
.v3-step{display:flex;align-items:center;gap:12px;min-height:58px;border-top:1px solid #EFEDE6}
.v3-step:first-of-type{border-top:0}
.v3-dot{width:28px;height:28px;flex:0 0 28px;box-sizing:border-box;border-radius:50%;border:2px solid #CBD6CE;display:flex;align-items:center;justify-content:center;color:#fff}
.v3-step.done .v3-dot{background:#2F6B47;border-color:#2F6B47}
.v3-step-main{flex:1;min-width:0}
.v3-step-t{font-size:15px;font-weight:800;color:#1B2620}
.v3-step.done .v3-step-t{color:#5B6860}
.v3-step-s{font-size:12.5px;color:#5B6860;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.v3-go{flex:0 0 auto;min-height:38px;padding:0 16px;border:0;border-radius:999px;font-size:13.5px;font-weight:800;font-family:inherit;background:#2F6B47;color:#fff}
.v3-go.soft{background:#E6F0E9;color:#2F6B47}
.v3-step.done .v3-go{background:transparent;color:#5B6860;padding:0 6px}

.v3-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:4px 0 10px}
.v3-chips::-webkit-scrollbar{display:none}
.v3-chip{flex:0 0 auto;height:38px;padding:0 16px;border-radius:999px;border:1px solid #E1DED3;background:#fff;color:#3D4A42;font-size:14px;font-weight:700;font-family:inherit}
.v3-chip.on{background:#2F6B47;border-color:#2F6B47;color:#fff}
#page-community .v3-chips{padding:12px 16px 6px}

html body .ys-post:not(.v3-cmt) .ys-commentbox{display:none!important}
.v3-cmt-btn{border:0;background:transparent;color:#3D4A42;font-size:13.5px;font-weight:700;min-height:40px;padding:0 10px;border-radius:12px;font-family:inherit}
html body .ys-write,html body .community-fab{width:auto!important;height:50px!important;padding:0 20px 0 16px!important;border-radius:999px!important;font-size:15px!important;font-weight:900!important;gap:6px;display:flex;align-items:center;bottom:calc(96px + env(safe-area-inset-bottom))!important;right:max(18px,calc(50% - var(--max)/2 + 18px))!important;background:#2F6B47!important}
html body .community-fab:not([style*="flex"]){display:none!important}

.v3-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:#ECE9E0;border-radius:14px;padding:4px;margin-bottom:14px}
.v3-seg button{min-height:40px;border:0;border-radius:11px;background:transparent;color:#5B6860;font-size:14px;font-weight:700;font-family:inherit}
.v3-seg button.on{background:#fff;color:#1B2620;box-shadow:0 1px 3px rgba(27,38,32,.08)}

#page-mypage > .detail-nav{display:none!important}
#page-main .verse-card{background:#2F6B47!important;color:#fff;text-align:left;padding:22px 20px 18px!important}
#page-main .verse-card .verse-label{color:#CFE5D7!important;text-align:left}
#page-main .verse-card .verse-text{color:#fff!important;font-size:20px;line-height:1.55;text-align:left}
#page-main .verse-card .verse-ref{color:#CFE5D7!important;text-align:left}
#page-main .verse-card > div[style*="brand-soft"]{background:rgba(255,255,255,.1)!important;color:#EAF3ED!important}
#page-main .verse-card .btn-pill{background:rgba(255,255,255,.14)!important;color:#fff!important}
html body #nanum-social-root{background:transparent!important}
html body #nanum-social-root .ys-feed{border-top:0!important;padding:0 14px}
html body #nanum-social-root .ys-post{background:#fff;border-radius:22px;margin-bottom:12px;border:0!important;box-shadow:0 1px 0 #E6E3D9}
html body .cal-grid{grid-template-columns:repeat(7,minmax(0,1fr))!important}
html body .cal-hdr{grid-template-columns:repeat(7,minmax(0,1fr))!important}
html body .cal-cell{min-height:52px!important;display:flex;flex-direction:column;align-items:center;gap:3px;background:transparent!important}
html body .cal-cell.today{background:#E6F0E9!important}
html body .cal-ev{font-size:0!important;width:6px;height:6px;padding:0!important;margin:0!important;border-radius:50%!important;background:currentColor!important;line-height:0!important}
html body .cal-ev svg{display:none}
`;

function inject(){
  if(document.getElementById('yv3-style'))return;
  const s=document.createElement('style');s.id='yv3-style';s.textContent=CSS;document.head.appendChild(s);
}
function icon(n,s){try{return typeof ico==='function'?ico(n,s):''}catch(e){return''}}
function tab(){try{return String(curTab||'main')}catch(e){return'main'}}
function today(){try{return td()}catch(e){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}

/* ---------- 하단 탭 ---------- */
const TABS=[['main','홈','home'],['bible','성경','book'],['nanum','나눔','heart'],['church','교회','church'],['me','나','user']];
function navKey(){
  const t=tab();
  if(t==='main'||t==='home')return'main';
  if(t==='nanum'||t==='community')return'nanum';
  if(t==='calendar'||t==='notice'||t==='addressbook')return'church';
  if(t==='mypage')return'me';
  return t;
}
function buildNav(){
  const inner=document.querySelector('.bottom-inner');
  if(!inner||inner.dataset.v3)return;
  const badge=document.getElementById('badge-nanum');
  inner.dataset.v3='1';
  inner.innerHTML=TABS.map(([k,l,i])=>'<button class="btab" data-v3tab="'+k+'" onclick="v3Tab(\''+k+'\')"><span class="bico">'+icon(i,21)+'</span>'+l+'</button>').join('');
  if(badge)inner.querySelector('[data-v3tab="nanum"]').appendChild(badge);
  syncNav();
}
function syncNav(){
  const k=navKey();
  document.querySelectorAll('.bottom-inner .btab').forEach(b=>b.classList.toggle('active',b.dataset.v3tab===k));
}
window.v3Tab=function(k){
  if(k==='church'){window.switchTab(tab()==='addressbook'?'addressbook':'calendar');return}
  if(k==='me'){if(typeof window.showMyPage==='function')window.showMyPage();return}
  window.switchTab(k);
};

/* ---------- 홈: 메인홈 자리에 홈 화면 + 오늘의 걸음 ---------- */
function nextChapter(){
  const set=new Set((typeof AD!=='undefined'&&AD&&AD.myBibleProgress)||[]);
  let last=null;try{last=JSON.parse(store('yeorin_bible_reader_last')||'null')}catch(e){}
  if(last&&BIBLE[last.bookIndex]){
    let bi=Number(last.bookIndex),ch=Number(last.chapter)||1;
    if(set.has(bi+'-'+(ch-1))){if(ch<BIBLE[bi].c)ch++;else if(bi<BIBLE.length-1){bi++;ch=1}}
    return{bi,ch};
  }
  for(let bi=0;bi<BIBLE.length;bi++)for(let c=0;c<BIBLE[bi].c;c++)if(!set.has(bi+'-'+c))return{bi,ch:c+1};
  return{bi:0,ch:1};
}
function readToday(){
  const n=new Set((typeof AD!=='undefined'&&AD&&AD.myBibleProgress)||[]).size;
  const key='yeorin_v3_bp_'+today();
  const base=store(key);
  if(base===null){
    try{Object.keys(localStorage).filter(k=>k.indexOf('yeorin_v3_bp_')===0&&k!==key).forEach(k=>localStorage.removeItem(k))}catch(e){}
    store(key,String(n));return false;
  }
  return n>Number(base);
}
function qtToday(){
  try{
    const me=String(CU&&CU.id||''),t=today();
    return (recentQt||[]).some(p=>String(p.authorId||p.userId||(p.author&&p.author.id)||'')===me&&String(p.date||p.createdAt||'').slice(0,10)===t);
  }catch(e){return false}
}
function stepsHtml(){
  const v=store('yeorin_v3_verse_'+today())==='1',r=readToday(),q=qtToday(),n=nextChapter();
  const ref=(typeof _yeorinDailyVerseCache!=='undefined'&&_yeorinDailyVerseCache&&_yeorinDailyVerseCache.reference)||'';
  const check=icon('check',15)||'✓';
  const row=(done,t,s,btn,cls,act)=>'<div class="v3-step'+(done?' done':'')+'"><span class="v3-dot">'+(done?check:'')+'</span><div class="v3-step-main"><div class="v3-step-t">'+t+'</div><div class="v3-step-s">'+s+'</div></div><button type="button" class="v3-go'+(cls?' '+cls:'')+'" onclick="v3Step(\''+act+'\')">'+(done?'완료':btn)+'</button></div>';
  const count=[v,r,q].filter(Boolean).length;
  return '<section class="v3-steps" id="v3Steps"><div class="v3-steps-h"><b>오늘의 걸음</b><span class="v3-steps-n">'+count+' / 3</span></div>'
    +row(v,'오늘의 말씀 묵상',esc(ref||'아래 말씀 카드'),'보기','soft','verse')
    +row(r,'오늘 읽을 장',esc((BIBLE[n.bi]&&BIBLE[n.bi].n||'')+' '+n.ch+'장'),'읽기','','read')
    +row(q,'QT 나누기','오늘 묵상을 짧게 남겨요','쓰기','soft','qt')
    +'</section>';
}
function decorateHome(el){
  if(!el)return;
  el.querySelectorAll('.community-main-link').forEach(x=>x.remove());
  const old=el.querySelector('#v3Steps');if(old)old.remove();
  if(typeof AD!=='undefined'&&AD){const verse=el.querySelector('.verse-card');if(verse)verse.insertAdjacentHTML('afterend',stepsHtml());else el.insertAdjacentHTML('afterbegin',stepsHtml());}
}
window.v3Step=function(k){
  if(k==='verse'){
    store('yeorin_v3_verse_'+today(),'1');
    const card=document.querySelector('#page-main .verse-card');
    if(card)card.scrollIntoView({behavior:'smooth',block:'center'});
    decorateHome(document.getElementById('page-main'));
    return;
  }
  if(k==='read'){
    const n=nextChapter();window.switchTab('bible');
    setTimeout(()=>{if(typeof window.openBibleReaderChapter==='function')window.openBibleReaderChapter(n.bi,n.ch)},60);
    return;
  }
  if(k==='qt'){
    window.switchTab('nanum');
    setTimeout(()=>{if(typeof window.openSocialWrite==='function')window.openSocialWrite()},120);
  }
};
let baseHome=null;
function renderHomeIntoMain(){
  const home=document.getElementById('page-home'),main=document.getElementById('page-main');
  if(!home||!main||typeof baseHome!=='function')return;
  home.id='page-home-v3';main.id='page-home';
  try{baseHome()}catch(e){console.error('[v3 home]',e)}
  finally{main.id='page-main';home.id='page-home'}
  decorateHome(main);
}

/* ---------- 나눔: 종류 칩 · 댓글 · 글쓰기 버튼 ---------- */
let kind='all';
function chips(active){
  return '<div class="v3-chips">'+[['all','전체'],['qt','QT'],['prayer','감사·기도'],['daily','일상']]
    .map(([k,l])=>'<button type="button" class="v3-chip'+(k===active?' on':'')+'" onclick="v3Kind(\''+k+'\')">'+l+'</button>').join('')+'</div>';
}
window.v3Kind=function(k){
  if(k==='daily'){if(tab()!=='community')window.switchTab('community');return}
  kind=k;
  if(tab()!=='nanum')window.switchTab('nanum');
  if(typeof window.socialKind==='function')window.socialKind(k);
  paintNanum();
};
window.v3Cmt=function(btn){
  const a=btn.closest('.ys-post');if(!a)return;
  a.classList.add('v3-cmt');
  const i=a.querySelector('.ys-commentbox input');if(i)setTimeout(()=>i.focus(),30);
};
function paintNanum(){
  const root=document.getElementById('nanum-social-root');
  if(root){
    const head=root.querySelector('.ys-head');
    if(head){
      const c=head.querySelector('.v3-chips'),html=chips(kind);
      if(!c)head.insertAdjacentHTML('afterbegin',html);
      else if(!c.querySelector('.v3-chip.on')||c.querySelector('.v3-chip.on').getAttribute('onclick').indexOf("'"+kind+"'")<0)c.outerHTML=html;
    }
    root.querySelectorAll('.ys-post').forEach(a=>{
      const acts=a.querySelector('.ys-actions');
      if(acts&&!acts.querySelector('.v3-cmt-btn'))acts.insertAdjacentHTML('beforeend','<button type="button" class="v3-cmt-btn" onclick="v3Cmt(this)">댓글 쓰기</button>');
    });
    const w=root.querySelector('.ys-write');
    if(w&&w.textContent!=='＋ 글쓰기')w.textContent='＋ 글쓰기';
  }
  const cp=document.getElementById('page-community');
  if(cp&&cp.firstElementChild&&!cp.querySelector('.v3-chips'))cp.insertAdjacentHTML('afterbegin',chips('daily'));
  const f=document.getElementById('communityFab');
  if(f&&f.textContent!=='＋ 글쓰기')f.textContent='＋ 글쓰기';
}
let raf=0;
function schedule(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;try{paintNanum()}catch(e){console.warn('[v3 nanum]',e)}})}
function watch(){
  ['nanum-social-root','page-community'].forEach(id=>{
    const el=document.getElementById(id);
    if(el&&!el.__v3){el.__v3=true;new MutationObserver(schedule).observe(el,{childList:true,subtree:true})}
  });
  if(!document.getElementById('nanum-social-root')||!document.getElementById('page-community'))setTimeout(watch,700);
  schedule();
}

/* ---------- 교회: 일정 · 공지 · 주소록 ---------- */
function segHtml(on){
  return '<div class="v3-seg" role="tablist">'
    +'<button type="button" class="'+(on==='calendar'?'on':'')+'" onclick="switchTab(\'calendar\')">일정</button>'
    +'<button type="button" class="'+(on==='notice'?'on':'')+'" onclick="switchTab(\'notice\')">공지</button>'
    +'<button type="button" class="'+(on==='addressbook'?'on':'')+'" onclick="switchTab(\'addressbook\')">주소록</button></div>';
}
function addSeg(id,on){
  const el=document.getElementById(id);
  if(el&&!el.querySelector(':scope > .v3-seg'))el.insertAdjacentHTML('afterbegin',segHtml(on));
}

/* 공지: 팝업 대신 교회 탭 안의 페이지 */
function ensureNoticePage(){
  if(document.getElementById('page-notice'))return;
  const cal=document.getElementById('page-calendar');
  if(cal)cal.insertAdjacentHTML('afterend','<div class="page" id="page-notice"></div>');
}
function renderNoticePage(){
  ensureNoticePage();
  const el=document.getElementById('page-notice');
  if(!el||typeof AD==='undefined'||!AD)return;
  const list=(AD.notices||[]).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  if(list.length)store('yeorin_lastNotice',list[0].id);
  const dot=document.getElementById('noticeDot');if(dot)dot.style.display='none';
  const me=(typeof CU!=='undefined'&&CU)?CU.id:null;
  const items=list.map(n=>{
    const body=String(n.content||'');
    const long=body.length>140||body.split('\n').length>5;
    let who='';try{who=typeof gm==='function'?(gm(n.authorId)||{}).name||'':''}catch(e){}
    return '<article class="v3-nt">'
      +'<div class="v3-nt-h"><b>'+esc(n.title||'')+'</b><span>'+esc(n.date||'')+(who?' · '+esc(who):'')+'</span></div>'
      +'<div class="v3-nt-body'+(long?' clamp':'')+'">'+esc(body)+'</div>'
      +(long?'<button type="button" class="v3-nt-more" onclick="this.previousElementSibling.classList.remove(\'clamp\');this.remove()">더 보기</button>':'')
      +(n.authorId===me?'<div class="v3-nt-act"><button type="button" onclick="editNotice(\''+esc(n.id)+'\')">수정</button><button type="button" onclick="delNotice(\''+esc(n.id)+'\')">삭제</button></div>':'')
      +'</article>';
  }).join('');
  el.innerHTML=segHtml('notice')
    +'<button type="button" class="btn-dashed v3-nt-new" onclick="showNoticeForm()">새 공지 작성</button>'
    +'<div class="v3-nt-list">'+(items||'<div class="v3-nt-empty">아직 등록된 공지가 없어요</div>')+'</div>';
}

/* ---------- 성경: 읽기표의 장 → 본문 열기 ---------- */
document.addEventListener('click',function(e){
  const b=e.target&&e.target.closest&&e.target.closest('#page-bible .ch-btn');
  if(!b||typeof window.openBibleReaderChapter!=='function')return;
  const m=String(b.getAttribute('onclick')||'').match(/toggleCh\((\d+),\s*(\d+)\)/);
  if(!m)return;
  e.preventDefault();e.stopImmediatePropagation();
  window.openBibleReaderChapter(Number(m[1]),Number(m[2])+1);
},true);

/* ---------- 감싸기 ---------- */
function wrap(name,after,before){
  const base=window[name];
  if(typeof base!=='function')return null;
  window[name]=function(){
    const args=before?before.apply(this,arguments):arguments;
    const r=base.apply(this,args);
    try{after&&after.apply(this,args)}catch(e){console.warn('[v3 '+name+']',e)}
    return r;
  };
  return base;
}
function install(){
  inject();
  baseHome=window.renderHome;
  window.renderMain=function(){renderHomeIntoMain()};
  if(typeof baseHome==='function')window.renderHome=function(){if(tab()==='main'){renderHomeIntoMain();return}return baseHome.apply(this,arguments)};
  const baseVerse=window.loadYeorinDailyVerse;
  if(typeof baseVerse==='function')window.loadYeorinDailyVerse=async function(){
    const before=typeof _yeorinDailyVerseCache!=='undefined'?_yeorinDailyVerseCache:null;
    const r=await baseVerse.apply(this,arguments);
    const now=typeof _yeorinDailyVerseCache!=='undefined'?_yeorinDailyVerseCache:null;
    if(now!==before&&tab()==='main')renderHomeIntoMain();
    return r;
  };
  wrap('switchTab',function(){syncNav();schedule()},function(id){return[id==='home'?'main':id]});
  wrap('showMyPage',syncNav);
  wrap('renderAll',function(){syncNav();schedule()});
  wrap('renderHero',function(){
    const t=tab(),sub=document.querySelector('#hero .hero-sub');
    if(sub&&(t==='calendar'||t==='addressbook'))sub.textContent='교회';
    if(sub&&t==='mypage')sub.textContent='나';
    const inner=document.querySelector('#hero .hero-inner');
    if(t==='notice'&&inner&&!inner.querySelector('.hero-title'))inner.insertAdjacentHTML('beforeend','<div class="hero-title">교회</div>');
    const ti=inner&&inner.querySelector('.hero-title');
    if(ti&&['bible','calendar','notice','addressbook','mypage'].indexOf(t)>=0)ti.classList.add('v4-page-title');
  });
  wrap('renderCalendar',function(){addSeg('page-calendar','calendar')});
  ensureNoticePage();
  window.showNoticeList=function(){if(tab()==='notice')renderNoticePage();else window.switchTab('notice')};
  wrap('renderAll',function(){if(tab()==='notice')renderNoticePage()});
  const baseSubmit=window.submitNotice;
  if(typeof baseSubmit==='function')window.submitNotice=async function(){const r=await baseSubmit.apply(this,arguments);if(tab()==='notice')renderNoticePage();return r};
  wrap('renderAddressBook',function(){addSeg('page-addressbook','addressbook')});
  buildNav();watch();
  try{if(typeof CU!=='undefined'&&CU&&typeof AD!=='undefined'&&AD)window.renderAll()}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
console.log('[Yeorin] redesign v3 ready');
})();
