/* 여린교회 월례 감사·기도 나눔
 * - 나눔 피드 상단 "이번 달 감사 나눔" 카드 (매달 마지막 토요일 자동 계산)
 * - 월별 지난 나눔 목록 / 월 상세 (사람별 카드, 감사·기도 필터)
 * - 올리기: 사람 선택 → 사람별 항목 입력, 지난달 내 감사·기도 보기
 * - 기존 "* 이름 / - 이름: 내용" 텍스트도 사람별 카드로 보기 좋게 표시
 * 저장 형식은 기존과 같은 텍스트(prayer_posts.situation)라서 DB 변경이 없습니다.
 */
(function(){
'use strict';
if(window.__YEORIN_MONTHLY_THANKS__)return;window.__YEORIN_MONTHLY_THANKS__=true;

const WD=['일','월','화','수','목','금','토'];
const DATA_TTL=60*1000;
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const mkey=(y,m)=>y+'-'+pad(m+1);
function me(){try{return CU&&CU.id?String(CU.id):''}catch(e){return''}}
function myName(){try{return CU&&CU.name||''}catch(e){return''}}
function users(){try{return(AD&&AD.users)||[]}catch(e){return[]}}
function toast(m,t){try{showToast(m,t)}catch(e){}}
function face(u){try{return typeof YA==='function'?YA(u):''}catch(e){return''}}
function ptypes(){try{return PTYPES.slice()}catch(e){return['건강','가정','직장/사업','학업/진로','관계','영적 성장','감사','기타']}}
function parseISO(v){const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]):null}
function lastSaturday(y,m){const d=new Date(y,m+1,0);d.setDate(d.getDate()-((d.getDay()+1)%7));return d}
function today(){const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())}
function dayLabel(d){return(d.getMonth()+1)+'월 '+d.getDate()+'일 '+WD[d.getDay()]+'요일'}
function shortDay(d){return(d.getMonth()+1)+'월 '+d.getDate()+'일'}

/* ---------- 스타일 ---------- */
function inject(){
  if(document.getElementById('yeorin-monthly-thanks-style'))return;
  const s=document.createElement('style');s.id='yeorin-monthly-thanks-style';
  s.textContent=`
.mt-entry{display:flex;align-items:center;gap:13px;width:100%;margin:2px 0 4px;padding:14px 15px;border:1px solid #EEE3C9;border-radius:18px;background:linear-gradient(135deg,#FFFBF1,#FFF6E2);text-align:left;font-family:inherit;color:var(--ink);cursor:pointer}
.mt-entry:active{transform:scale(.99)}
.mt-entry-ico{width:42px;height:42px;flex:0 0 42px;border-radius:14px;background:#fff;display:flex;align-items:center;justify-content:center;font-size:21px;box-shadow:0 2px 8px rgba(199,154,60,.15)}
.mt-entry-main{flex:1;min-width:0}
.mt-entry-t{font-size:14.5px;font-weight:850;letter-spacing:-.2px}
.mt-entry-s{font-size:11.5px;color:#8C7A52;font-weight:700;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mt-dday{flex:0 0 auto;font-size:11.5px;font-weight:900;color:#fff;background:var(--gold);border-radius:999px;padding:5px 10px}
.mt-dday.today{background:var(--brand)}
.mt-dday.past{background:#B9B2A0}
body.mt-open{overflow:hidden}
body.mt-open .toast{z-index:2400!important}
.mt-layer{position:fixed;inset:0;z-index:1260;background:#F6F7F5;display:flex;justify-content:center;animation:mtIn .2s ease-out}
.mt-layer.compose{z-index:1270;background:#fff}
.mt-frame{width:100%;max-width:var(--max);height:100%;overflow-y:auto;-webkit-overflow-scrolling:touch;background:inherit;padding-bottom:calc(40px + env(safe-area-inset-bottom))}
.mt-bar{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:6px;padding:calc(10px + env(safe-area-inset-top)) 10px 10px;background:rgba(246,247,245,.94);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.mt-layer.compose .mt-bar{background:rgba(255,255,255,.95);border-bottom:1px solid #F0F2EF}
.mt-back{width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:var(--ink);font-size:26px;line-height:1;display:flex;align-items:center;justify-content:center}
.mt-bar h2{flex:1;margin:0;font-size:16.5px;font-weight:850;letter-spacing:-.3px;color:var(--ink)}
.mt-body{padding:6px 16px 0}
.mt-hero{border-radius:22px;padding:20px 18px 18px;background:linear-gradient(150deg,#FFF9EB,#FDF0D2);border:1px solid #F1E4C4;margin-bottom:20px}
.mt-hero small{display:block;font-size:11.5px;font-weight:800;color:#A08550;margin-bottom:6px}
.mt-hero h3{margin:0;font-size:21px;font-weight:900;letter-spacing:-.5px;color:#2B2617}
.mt-hero-date{margin-top:6px;font-size:13px;font-weight:750;color:#6F6243;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.mt-hero-who{margin-top:14px;display:flex;align-items:center;gap:9px;font-size:12.5px;font-weight:700;color:#7B6D4C;min-height:30px}
.mt-stack{display:flex}
.mt-stack .mt-av{margin-left:-8px;border:2px solid #FFF7E4}
.mt-stack .mt-av:first-child{margin-left:0}
.mt-av{width:28px;height:28px;flex:0 0 28px;border-radius:50%;background:#EEF1EE;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;font-size:13px;font-weight:850;color:#5C6A61}
.mt-av img{width:100%;height:100%;object-fit:cover}
.mt-av.lg{width:38px;height:38px;flex-basis:38px;font-size:15px}
.mt-av.init{background:#F3EAD6;color:#8A6D2F}
.mt-cta{display:block;width:100%;margin-top:16px;border:0;border-radius:15px;background:var(--brand);color:#fff;padding:15px;font-size:14.5px;font-weight:850;font-family:inherit;box-shadow:0 6px 16px rgba(47,107,71,.22)}
.mt-cta.ghost{background:#fff;color:var(--brand);box-shadow:none;border:1px solid #DCE8DF;margin-top:8px}
.mt-sec{font-size:12.5px;font-weight:850;color:#6B776F;margin:4px 4px 10px;display:flex;justify-content:space-between;align-items:center}
.mt-months{background:#fff;border-radius:18px;border:1px solid #EDF0EC;overflow:hidden}
.mt-month{display:flex;align-items:center;gap:12px;width:100%;padding:15px 15px;border:0;border-top:1px solid #F1F3F0;background:#fff;text-align:left;font-family:inherit}
.mt-month:first-child{border-top:0}
.mt-month-main{flex:1;min-width:0}
.mt-month-t{font-size:14.5px;font-weight:850;color:var(--ink)}
.mt-month-s{font-size:11.5px;font-weight:700;color:var(--ink3);margin-top:2px}
.mt-chev{color:#B8C0BA;font-size:20px}
.mt-empty{padding:34px 18px;text-align:center;color:var(--ink3);font-size:13px;line-height:1.6}
.mt-filter{display:flex;gap:7px;margin:0 0 14px}
.mt-chip{border:1px solid #E4E9E5;border-radius:999px;background:#fff;color:#4F5D54;padding:8px 14px;font-size:12.5px;font-weight:800;font-family:inherit;white-space:nowrap}
.mt-chip.on{background:var(--brand);border-color:var(--brand);color:#fff}
.mt-chip .n{opacity:.7;margin-left:3px}
.mt-card{background:#fff;border:1px solid #EDF0EC;border-radius:18px;padding:16px 16px 12px;margin-bottom:12px}
.mt-card-head{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.mt-card-name{font-size:14.5px;font-weight:850;color:var(--ink)}
.mt-card-date{font-size:11px;color:var(--ink3);font-weight:700;margin-top:1px}
.mt-post+.mt-post{margin-top:14px;padding-top:14px;border-top:1px dashed #E8ECE8}
.mt-pills{display:flex;gap:5px;margin-bottom:8px;align-items:center}
.mt-pill{font-size:10.5px;font-weight:850;border-radius:999px;padding:3px 9px;color:#fff;background:var(--gold)}
.mt-pill.pr{background:var(--purple)}
.mt-pill.cat{background:var(--brand-soft);color:var(--brand2)}
.mt-edit{margin-left:auto;border:0;background:none;color:var(--ink3);font-size:12px;font-weight:800;padding:2px 4px;font-family:inherit}
.mt-acts{display:flex;gap:16px;margin-top:10px}
.mt-act{border:0;background:none;padding:4px 0;font-size:12.5px;font-weight:750;color:var(--ink2);font-family:inherit}
.mt-cmts{margin-top:6px}
.mt-cmt{font-size:12.5px;line-height:1.5;padding:3px 0;color:var(--ink)}
.mt-cmt b{margin-right:5px}
.mt-cbox{display:flex;gap:7px;margin-top:8px;background:#F4F6F4;border-radius:16px;padding:5px 6px 5px 11px}
.mt-cbox input{flex:1;border:0;background:none;outline:0;font-size:12.5px;font-family:inherit;min-width:0}
.mt-cbox button{border:0;border-radius:12px;background:var(--brand);color:#fff;font-size:11px;font-weight:800;padding:7px 10px}
.mt-prev{display:block;width:100%;margin:6px 0 10px;border:0;background:none;color:var(--brand);font-size:13px;font-weight:850;padding:12px;font-family:inherit}
/* 사람별 서식 */
.mt-fmt{white-space:normal!important}
.mt-fmt .mt-p{font-size:14.5px;line-height:1.72;color:var(--ink);white-space:pre-wrap;word-break:break-word;margin:0 0 10px}
.mt-fmt .mt-p:last-child{margin-bottom:0}
.mt-person{border-radius:14px;background:#FBFAF6;border:1px solid #F1EDE2;padding:11px 13px 10px;margin:0 0 9px}
.mt-person.pr{background:#F8F7FC;border-color:#ECE9F5}
.mt-person.solo{background:none;border:0;padding:0}
.mt-person:last-child{margin-bottom:0}
.mt-person-h{display:flex;align-items:center;gap:7px;margin-bottom:7px;font-size:13px;font-weight:850;color:#3B3526}
.mt-person.pr .mt-person-h{color:#3A3550}
.mt-person-h .mt-av{width:22px;height:22px;flex-basis:22px;font-size:11px}
.mt-items{list-style:none;margin:0;padding:0}
.mt-items li{position:relative;padding-left:16px;font-size:14px;line-height:1.66;color:#2A332D;white-space:pre-wrap;word-break:break-word}
.mt-items li+li{margin-top:5px}
.mt-items li:before{content:'';position:absolute;left:3px;top:.7em;width:6px;height:6px;border-radius:50%;background:var(--gold);opacity:.8}
.mt-person.pr .mt-items li:before{background:var(--purple)}
/* 올리기 */
.mt-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:15px;background:#F1F4F1;margin:6px 0 16px}
.mt-seg button{border:0;border-radius:12px;background:transparent;padding:11px;font-size:13.5px;font-weight:850;color:#6B776F;font-family:inherit}
.mt-seg button.on{background:#fff;color:var(--ink);box-shadow:0 2px 8px rgba(0,0,0,.07)}
.mt-last{border-radius:16px;border:1px solid #EEE7D6;background:#FFFCF4;margin-bottom:18px;overflow:hidden}
.mt-last>button{display:flex;align-items:center;width:100%;gap:8px;border:0;background:none;padding:13px 14px;font-size:13px;font-weight:850;color:#6F6243;text-align:left;font-family:inherit}
.mt-last>button span{flex:1}
.mt-last-body{padding:0 14px 14px}
.mt-last-meta{font-size:11.5px;color:#A29573;font-weight:700;margin-bottom:9px}
.mt-label{font-size:13px;font-weight:850;color:var(--ink);margin:0 2px 9px;display:flex;justify-content:space-between;align-items:baseline}
.mt-label small{font-size:11px;color:var(--ink3);font-weight:700}
.mt-people{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:16px}
.mt-pchip{display:inline-flex;align-items:center;gap:6px;min-height:38px;border:1px solid #E4E9E5;border-radius:999px;background:#F7F9F7;color:#4F5D54;padding:5px 13px 5px 5px;font-size:12.5px;font-weight:800;font-family:inherit}
.mt-pchip.on{background:var(--brand);border-color:var(--brand);color:#fff}
.mt-pchip .mt-av{width:26px;height:26px;flex-basis:26px;font-size:11px}
.mt-pchip.add{padding:5px 14px;border-style:dashed;background:#fff;color:var(--brand)}
.mt-picker{border:1px solid #E6EBE7;border-radius:16px;padding:12px;margin:-6px 0 16px;background:#FAFBFA}
.mt-picker input{width:100%;border:1px solid #E1E7E3;border-radius:12px;padding:11px 12px;font-size:14px;font-family:inherit;background:#fff;outline:0}
.mt-picker input:focus{border-color:var(--brand2)}
.mt-picker-list{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;max-height:170px;overflow-y:auto}
.mt-picker-hint{font-size:11.5px;color:var(--ink3);margin-top:9px;line-height:1.5}
.mt-block{border:1px solid #EDF0EC;border-radius:18px;padding:13px 13px 10px;margin-bottom:12px;background:#fff}
.mt-block-h{display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:14px;font-weight:850}
.mt-block-h .nm{flex:1}
.mt-block-h button{border:0;background:none;color:var(--ink3);font-size:12px;font-weight:800;font-family:inherit}
.mt-item{display:flex;gap:6px;align-items:flex-start;margin-bottom:7px}
.mt-item:before{content:'';flex:0 0 6px;height:6px;border-radius:50%;background:var(--gold);margin-top:17px}
.mt-item.pr:before{background:var(--purple)}
.mt-item textarea{flex:1;border:1px solid #E4E9E5;border-radius:12px;padding:10px 12px;font-size:14.5px;line-height:1.6;font-family:inherit;resize:none;outline:0;min-height:44px;background:#fff;color:var(--ink)}
.mt-item textarea:focus{border-color:var(--brand2)}
.mt-item .x{flex:0 0 30px;height:30px;margin-top:7px;border:0;border-radius:50%;background:#F2F4F2;color:#8A958E;font-size:16px;line-height:1}
.mt-additem{border:0;background:none;color:var(--brand);font-size:12.5px;font-weight:850;padding:6px 2px 4px;font-family:inherit}
.mt-cats{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
.mt-cat{border:1px solid #E4E9E5;border-radius:999px;background:#fff;color:#4F5D54;padding:7px 12px;font-size:12px;font-weight:800;font-family:inherit}
.mt-cat.on{background:var(--purple);border-color:var(--purple);color:#fff}
.mt-custom{width:100%;border:1px solid #E1E7E3;border-radius:12px;padding:10px 12px;font-size:14px;font-family:inherit;margin-bottom:8px;outline:0}
.mt-submit{position:sticky;bottom:0;padding:12px 0 calc(12px + env(safe-area-inset-bottom));background:linear-gradient(to bottom,rgba(255,255,255,0),#fff 28%)}
.mt-submit .mt-cta{margin-top:0}
.mt-submit .mt-cta:disabled{opacity:.55}
.mt-note{font-size:11.5px;color:var(--ink3);text-align:center;margin-top:8px;font-weight:650}
@keyframes mtIn{from{opacity:.6;transform:translateY(10px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.mt-layer{animation:none}}
`;
  document.head.appendChild(s);
}

/* ---------- 이름 → 교인 매칭 ---------- */
function findMember(name){
  const n=String(name||'').trim();if(!n)return null;
  const list=users();
  return list.find(u=>u.name===n)||(n.length>=2?list.find(u=>String(u.name||'').length>n.length&&String(u.name).endsWith(n)):null)||null;
}
function personAv(name,cls){
  const u=findMember(name);
  if(u)return '<span class="mt-av '+(cls||'')+'">'+face(u)+'</span>';
  const ch=String(name||'?').trim().slice(0,1)||'?';
  return '<span class="mt-av init '+(cls||'')+'">'+esc(ch)+'</span>';
}
function userAv(u,cls){return '<span class="mt-av '+(cls||'')+'">'+face(u)+'</span>'}

/* ---------- 텍스트 파서 / 직렬화 ---------- */
const BULLET=/^(?:[\*\-•·▪◦●○✓✔︎]+|\d{1,2}[.,)]|\(\d{1,2}\))\s*/;
const BRACKET=/^[\[【<〈(（]\s*([가-힣A-Za-z]{1,8})\s*[\]】>〉)）]\s*$/;
const SENT_END=/(다|요|니다|[.!?~…]|\p{Extended_Pictographic})\s*$/u;
const stripLead=s=>String(s).replace(/^[^\p{L}\p{N}\[【<〈(（]+/u,'');
const INLINE_RE=/^([가-힣A-Za-z]{1,8})\s*[:：]\s*(.+)$/;
const NOT_NAMES=['감사','기도','기도제목','감사제목','제목','참고','추신','결론','요약','적용','말씀','묵상','오늘','이번주','이번달'];
function inlineName(s){const m=stripLead(s).match(INLINE_RE);return m&&NOT_NAMES.indexOf(m[1])<0?m:null}
function headerLike(line){
  const l=line.trim();
  return l.length>0&&l.length<=10&&!/[.!?~,…:：()]/.test(l)&&/^[가-힣A-Za-z\s]+$/.test(l);
}
/* 결과: [{type:'p',text}|{type:'person',name,items:[]}] 또는 서식이 없으면 null */
function parseBody(text){
  const lines=String(text||'').replace(/\r/g,'').split('\n');
  const out=[];let cur=null,blank=false,bullets=0;
  const nextNonBlank=i=>{for(let j=i+1;j<lines.length;j++)if(lines[j].trim())return lines[j].trim();return''};
  for(let i=0;i<lines.length;i++){
    const l=lines[i].trim();
    if(!l){blank=true;continue}
    if(BULLET.test(l)){
      bullets++;
      const c=l.replace(BULLET,'').trim();if(!c){blank=false;continue}
      const m=inlineName(c);
      if(m){cur={type:'person',name:m[1],items:[m[2].trim()]};out.push(cur)}
      else if(cur&&cur.type==='person')cur.items.push(c);
      else{cur={type:'person',name:'',items:[c]};out.push(cur)}
      blank=false;continue;
    }
    const im=inlineName(l);
    if(im&&im[1].length<=5&&!/\s/.test(im[1])){bullets++;cur={type:'person',name:im[1],items:[im[2].trim()]};out.push(cur);blank=false;continue}
    const bm=stripLead(l).match(BRACKET);
    if(bm&&NOT_NAMES.indexOf(bm[1])<0){bullets++;cur={type:'person',name:bm[1],items:[],head:true};out.push(cur);blank=false;continue}
    if(headerLike(l)&&BULLET.test(nextNonBlank(i))){cur={type:'person',name:l,items:[],head:true};out.push(cur);blank=false;continue}
    if(cur&&cur.type==='person'&&cur.name&&(cur.head||!blank)){
      const last=cur.items.length?cur.items[cur.items.length-1]:'';
      if(!cur.items.length||blank||SENT_END.test(last))cur.items.push(l);
      else cur.items[cur.items.length-1]+='\n'+l;
      blank=false;continue;
    }
    if(cur&&cur.type==='person'&&cur.items.length&&!blank){cur.items[cur.items.length-1]+='\n'+l;continue}
    cur={type:'p',text:l};out.push(cur);
    if(!blank&&out.length>1&&out[out.length-2].type==='p'){out.pop();out[out.length-1].text+='\n'+l;cur=out[out.length-1]}
    blank=false;
  }
  if(!bullets)return null;
  return out.filter(b=>b.type==='p'||b.items.length);
}
function formatHtml(text,postType){
  const blocks=parseBody(text);
  if(!blocks)return null;
  const pr=postType==='prayer';
  const named=blocks.some(b=>b.type==='person'&&b.name);
  return '<div class="mt-fmt">'+blocks.map(b=>{
    if(b.type==='p')return '<p class="mt-p">'+esc(b.text)+'</p>';
    const solo=!b.name&&!named;
    return '<div class="mt-person'+(pr?' pr':'')+(solo?' solo':'')+'">'
      +(b.name?'<div class="mt-person-h">'+personAv(b.name)+esc(b.name)+'</div>':'')
      +'<ul class="mt-items">'+b.items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>';
  }).join('')+'</div>';
}
function plainHtml(text){return '<div class="mt-fmt"><p class="mt-p">'+esc(text)+'</p></div>'}
/* 작성 상태 → 저장 텍스트 (기존 형식과 호환) */
function serialize(people){
  const filled=people.map(p=>({name:p.name,self:p.self,items:p.items.map(x=>String(x||'').trim()).filter(Boolean)})).filter(p=>p.items.length);
  if(!filled.length)return'';
  if(filled.length===1&&filled[0].self){
    const it=filled[0].items;
    return it.length===1?it[0]:it.map(x=>'- '+x).join('\n');
  }
  return filled.map(p=>p.name+'\n'+p.items.map(x=>'- '+x).join('\n')).join('\n\n');
}
/* 저장 텍스트 → 작성 상태 (수정용) */
function deserialize(text){
  const blocks=parseBody(text),mine=myName();
  if(!blocks)return[{name:mine,self:true,items:[String(text||'').trim()]}];
  const people=[];
  blocks.forEach(b=>{
    if(b.type==='p'){
      let self=people.find(p=>p.self);if(!self){self={name:mine,self:true,items:[]};people.unshift(self)}
      self.items.push(b.text);return;
    }
    if(!b.name){let self=people.find(p=>p.self);if(!self){self={name:mine,self:true,items:[]};people.unshift(self)}self.items.push(...b.items);return}
    const isMe=b.name===mine||(b.name.length>=2&&mine.endsWith(b.name));
    people.push({name:b.name,self:isMe,items:b.items.slice()});
  });
  return people.length?people:[{name:mine,self:true,items:['']}];
}

/* ---------- 피드 데이터 가로채기 (원문·종류 확보) ---------- */
const postCache=new Map();
function remember(list){(list||[]).forEach(p=>{if(p&&p.kind==='prayer')postCache.set(String(p.id),p)})}
function hookRpc(){
  const N=window.YeorinNative;if(!N||N.__mtHooked||typeof N.directRpc!=='function')return;
  const orig=N.directRpc;
  N.directRpc=function(name){
    const pr=orig.apply(this,arguments);
    if(name==='yeorin_social_feed'&&pr&&typeof pr.then==='function')pr.then(r=>{remember(r&&r.posts);schedule()}).catch(()=>{});
    return pr;
  };
  N.__mtHooked=true;
}

/* ---------- 월별 데이터 ---------- */
let data={posts:[],at:0,loading:null};
async function loadAll(force){
  if(!force&&data.at&&Date.now()-data.at<DATA_TTL)return data.posts;
  if(data.loading)return data.loading;
  data.loading=(async()=>{
    const all=[];
    for(let page=0;page<20;page++){
      const r=await window.YeorinNative.directRpc('yeorin_social_feed',{p_kind:'prayer',p_author_ids:null,p_page:page,p_per_page:30,p_date:null});
      const list=(r&&r.posts)||[];all.push(...list);
      if(!r||!r.hasMore||!list.length)break;
    }
    remember(all);
    data.posts=all;data.at=Date.now();
    return all;
  })().finally(()=>{data.loading=null});
  return data.loading;
}
function byMonth(posts){
  const m=new Map();
  posts.forEach(p=>{const d=parseISO(p.date);if(!d)return;const k=mkey(d.getFullYear(),d.getMonth());if(!m.has(k))m.set(k,[]);m.get(k).push(p)});
  return m;
}
function monthInfo(k){const [y,mm]=k.split('-').map(Number);return{y,m:mm-1,label:mm+'월',meet:lastSaturday(y,mm-1)}}
function curKey(){const t=today();return mkey(t.getFullYear(),t.getMonth())}
function authorsOf(list){const seen=new Map();list.forEach(p=>{if(!seen.has(p.authorId))seen.set(p.authorId,p.author||{id:p.authorId})});return[...seen.values()]}
function countType(list){let th=0,pr=0;list.forEach(p=>{if((p.postType||'prayer')==='thanks')th++;else pr++});return{th,pr}}
function stack(list,max){return '<span class="mt-stack">'+list.slice(0,max||5).map(u=>userAv(u)).join('')+'</span>'}
function ddayInfo(){
  const t=today(),meet=lastSaturday(t.getFullYear(),t.getMonth()),diff=Math.round((meet-t)/86400000);
  if(diff>0)return{meet,cls:'',text:'D-'+diff};
  if(diff===0)return{meet,cls:'today',text:'오늘'};
  return{meet,cls:'past',text:'지남'};
}

/* ---------- 피드 상단 카드 + 피드 본문 서식 ---------- */
function entryHtml(){
  const t=today(),dd=ddayInfo(),list=(byMonth(data.posts).get(curKey())||[]),n=authorsOf(list).length;
  const sub=dayLabel(dd.meet)+(data.at?(n?' · '+n+'명 참여':' · 아직 올린 사람이 없어요'):'');
  return '<button type="button" class="mt-entry" id="mtEntry" onclick="openMonthlyThanks()">'
    +'<span class="mt-entry-ico">🙏</span>'
    +'<span class="mt-entry-main"><div class="mt-entry-t">'+(t.getMonth()+1)+'월 감사·기도 나눔</div><div class="mt-entry-s">'+esc(sub)+'</div></span>'
    +'<span class="mt-dday '+dd.cls+'">'+dd.text+'</span></button>';
}
function paintEntry(){
  const head=document.querySelector('#nanum-social-root .ys-head');if(!head)return;
  if(!data.at&&!data.loading&&!data.failed&&me()&&window.YeorinNative&&YeorinNative.session)loadAll(false).then(schedule).catch(()=>{data.failed=true});
  let el=document.getElementById('mtEntry');
  const html=entryHtml();
  if(el&&el.parentNode===head){if(el.outerHTML!==html)el.outerHTML=html;return}
  if(el)el.remove();
  const strip=head.querySelector('.ys-stories');
  const holder=document.createElement('div');holder.innerHTML=html;
  if(strip&&strip.nextSibling)head.insertBefore(holder.firstChild,strip.nextSibling);else head.appendChild(holder.firstChild);
}
function paintFeed(){
  document.querySelectorAll('#nanum-social-root article.ys-post[id^="social-prayer-"]').forEach(a=>{
    if(a.dataset.mt==='1')return;
    a.dataset.mt='1';
    const id=a.id.slice('social-prayer-'.length),p=postCache.get(id);
    const type=a.querySelector('.ys-type');
    const thanks=p?(p.postType==='thanks'):false;
    if(type&&p)type.textContent=thanks?'감사':'기도';
    if(type&&p&&thanks){type.style.background='#FBF1DC';type.style.color='#9A7426'}
    const body=a.querySelector('.ys-body');if(!body)return;
    const text=p?p.situation:body.innerText;
    const html=formatHtml(text,p?p.postType:'prayer');
    if(html){body.innerHTML=html;body.classList.add('mt-fmt')}
  });
}
let raf=0;
function schedule(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;try{paintEntry();paintFeed()}catch(e){console.warn('[monthly thanks paint]',e)}})}
let mo=null;
function watchRoot(){
  const r=document.getElementById('nanum-social-root');
  if(!r){setTimeout(watchRoot,600);return}
  if(mo)return;
  mo=new MutationObserver(schedule);
  mo.observe(r,{childList:true,subtree:true});
  schedule();
}

/* ---------- 레이어 공통 ---------- */
function layer(id,cls){
  let el=document.getElementById(id);
  if(!el){el=document.createElement('div');el.id=id;el.className='mt-layer'+(cls?' '+cls:'');el.innerHTML='<div class="mt-frame"></div>';document.body.appendChild(el)}
  document.body.classList.add('mt-open');
  return el.querySelector('.mt-frame');
}
function closeLayer(id){
  document.getElementById(id)?.remove();
  if(!document.querySelector('.mt-layer'))document.body.classList.remove('mt-open');
}
function bar(title,back){return '<div class="mt-bar"><button type="button" class="mt-back" aria-label="뒤로" onclick="'+back+'">‹</button><h2>'+esc(title)+'</h2></div>'}

/* ---------- 월례 허브 ---------- */
let view={month:null,filter:'all',openCmt:{}};
window.openMonthlyThanks=async function(month){
  inject();
  view.month=month||null;view.filter='all';
  renderPage();
  try{await loadAll(false)}catch(e){console.error('[monthly thanks]',e);toast('감사 나눔을 불러오지 못했어요','error')}
  renderPage();schedule();
};
window.closeMonthlyThanks=function(){closeLayer('mtPage');view.month=null};
window.mtBack=function(){if(view.month){view.month=null;renderPage();scrollTop('mtPage')}else window.closeMonthlyThanks()};
window.mtOpenMonth=function(k){view.month=k;view.filter='all';view.openCmt={};renderPage();scrollTop('mtPage')};
window.mtFilter=function(f){view.filter=f;renderPage()};
function scrollTop(id){const f=document.querySelector('#'+id+' .mt-frame');if(f)f.scrollTop=0}

function renderPage(){
  const frame=layer('mtPage');
  const months=byMonth(data.posts);
  if(view.month){frame.innerHTML=bar(monthInfo(view.month).label+' 감사·기도 나눔','mtBack()')+'<div class="mt-body">'+monthDetail(view.month,months)+'</div>';return}
  frame.innerHTML=bar('감사·기도 나눔','mtBack()')+'<div class="mt-body">'+hub(months)+'</div>';
}
function hub(months){
  const t=today(),dd=ddayInfo(),k=curKey(),list=months.get(k)||[],people=authorsOf(list),mine=list.filter(p=>String(p.authorId)===me());
  const loading=!data.at;
  let h='<div class="mt-hero"><small>매달 마지막 토요일, 한 달의 감사를 나눠요</small>'
    +'<h3>'+(t.getMonth()+1)+'월 감사·기도 나눔</h3>'
    +'<div class="mt-hero-date">'+esc(dayLabel(dd.meet))+' <span class="mt-dday '+dd.cls+'">'+dd.text+'</span></div>'
    +'<div class="mt-hero-who">'+(loading?'불러오는 중…':people.length?stack(people,6)+'<span>'+people.length+'명이 올렸어요</span>':'<span>아직 아무도 올리지 않았어요</span>')+'</div>'
    +'<button type="button" class="mt-cta" onclick="openThanksCompose()">'+(mine.length?'하나 더 올리기':'내 감사·기도 올리기')+'</button>'
    +(list.length?'<button type="button" class="mt-cta ghost" onclick="mtOpenMonth(\''+k+'\')">이번 달 나눔 보기</button>':'')
    +'</div>';
  const past=[...months.keys()].filter(x=>x!==k).sort().reverse();
  h+='<div class="mt-sec"><span>지난 나눔</span></div>';
  if(loading)h+='<div class="mt-months"><div class="mt-empty">불러오는 중…</div></div>';
  else if(!past.length)h+='<div class="mt-months"><div class="mt-empty">아직 지난 나눔이 없어요</div></div>';
  else{
    h+='<div class="mt-months">'+past.map(x=>{
      const l=months.get(x),c=countType(l),info=monthInfo(x),last=l.map(p=>parseISO(p.date)).sort((a,b)=>b-a)[0];
      const bits=[c.th?'감사 '+c.th:'',c.pr?'기도 '+c.pr:''].filter(Boolean).join(' · ');
      return '<button type="button" class="mt-month" onclick="mtOpenMonth(\''+x+'\')">'
        +'<span class="mt-month-main"><div class="mt-month-t">'+(info.y!==t.getFullYear()?info.y+'년 ':'')+info.label+' 감사 나눔</div>'
        +'<div class="mt-month-s">'+esc(shortDay(last||info.meet)+' · '+bits)+'</div></span>'
        +stack(authorsOf(l),4)+'<span class="mt-chev">›</span></button>';
    }).join('')+'</div>';
  }
  return h;
}
function monthDetail(k,months){
  const list=(months.get(k)||[]).slice().sort((a,b)=>String(a.createdAt||'').localeCompare(String(b.createdAt||'')));
  const c=countType(list),people=authorsOf(list);
  const shown=list.filter(p=>view.filter==='all'||(view.filter==='thanks'?(p.postType==='thanks'):(p.postType!=='thanks')));
  let h='<div class="mt-sec" style="margin-top:6px"><span>'+people.length+'명 참여</span>'+stack(people,6)+'</div>';
  h+='<div class="mt-filter">'
    +'<button type="button" class="mt-chip'+(view.filter==='all'?' on':'')+'" onclick="mtFilter(\'all\')">전체<span class="n">'+list.length+'</span></button>'
    +'<button type="button" class="mt-chip'+(view.filter==='thanks'?' on':'')+'" onclick="mtFilter(\'thanks\')">감사<span class="n">'+c.th+'</span></button>'
    +'<button type="button" class="mt-chip'+(view.filter==='prayer'?' on':'')+'" onclick="mtFilter(\'prayer\')">기도<span class="n">'+c.pr+'</span></button></div>';
  if(!shown.length)h+='<div class="mt-card"><div class="mt-empty">이 달에 올라온 글이 없어요</div></div>';
  const groups=new Map();shown.forEach(p=>{if(!groups.has(p.authorId))groups.set(p.authorId,[]);groups.get(p.authorId).push(p)});
  groups.forEach((posts,aid)=>{
    const a=posts[0].author||{id:aid};
    const dates=[...new Set(posts.map(p=>{const d=parseISO(p.date);return d?shortDay(d):''}))].filter(Boolean).join(', ');
    h+='<div class="mt-card"><div class="mt-card-head">'+userAv(a,'lg')+'<div><div class="mt-card-name">'+esc(a.name||'')+'</div><div class="mt-card-date">'+esc(dates)+'</div></div></div>'
      +posts.map(postBlock).join('')+'</div>';
  });
  const keys=[...months.keys()].sort(),i=keys.indexOf(k);
  if(i>0)h+='<button type="button" class="mt-prev" onclick="mtOpenMonth(\''+keys[i-1]+'\')">‹ '+monthInfo(keys[i-1]).label+' 나눔 보기</button>';
  return h;
}
function postBlock(p){
  const th=p.postType==='thanks',cat=p.prayerType==='기타'?(p.customType||'기타'):p.prayerType;
  const r=p.reactions||{},n=Object.values(r).reduce((a,x)=>a+(Array.isArray(x)?x.length:0),0),liked=Object.values(r).some(x=>Array.isArray(x)&&x.includes(me()));
  const cm=p.comments||[],open=!!view.openCmt[p.id];
  return '<div class="mt-post" id="mtp-'+esc(p.id)+'"><div class="mt-pills"><span class="mt-pill'+(th?'':' pr')+'">'+(th?'감사':'기도')+'</span>'
    +(!th&&cat&&cat!=='감사'?'<span class="mt-pill cat">'+esc(cat)+'</span>':'')
    +(String(p.authorId)===me()?'<button type="button" class="mt-edit" onclick="openThanksCompose(\''+esc(p.id)+'\')">수정</button>':'')+'</div>'
    +(formatHtml(p.situation,p.postType)||plainHtml(p.situation))
    +'<div class="mt-acts"><button type="button" class="mt-act" onclick="mtReact(\''+esc(p.id)+'\')">'+(liked?'❤️':'♡')+' '+n+'</button>'
    +'<button type="button" class="mt-act" onclick="mtToggleCmt(\''+esc(p.id)+'\')">댓글 '+cm.length+'</button></div>'
    +(open?'<div class="mt-cmts">'+cm.map(c=>'<div class="mt-cmt"><b>'+esc(c.author&&c.author.name||'')+'</b>'+esc(c.text)+'</div>').join('')
      +'<div class="mt-cbox"><input id="mtc-'+esc(p.id)+'" placeholder="댓글 남기기" maxlength="500"><button type="button" onclick="mtComment(\''+esc(p.id)+'\')">등록</button></div></div>':'')
    +'</div>';
}
function findPost(id){return data.posts.find(x=>String(x.id)===String(id))}
window.mtToggleCmt=function(id){view.openCmt[id]=!view.openCmt[id];renderPage();if(view.openCmt[id])setTimeout(()=>document.getElementById('mtc-'+id)?.focus(),30)};
window.mtReact=async function(id){
  const p=findPost(id);if(!p)return;
  try{
    await gas('toggleReaction','prayer',id,'heart',me());
    const r=p.reactions||(p.reactions={}),arr=Array.isArray(r.heart)?r.heart:(r.heart=[]),i=arr.indexOf(me());
    if(i>=0)arr.splice(i,1);else arr.push(me());
    renderPage();
  }catch(e){console.error(e);toast('공감 저장 실패','error')}
};
window.mtComment=async function(id){
  const input=document.getElementById('mtc-'+id),text=input&&input.value.trim();if(!text)return;
  input.disabled=true;
  try{
    await gas('addComment','prayer',id,me(),text);
    const p=findPost(id);
    if(p){(p.comments||(p.comments=[])).push({id:'local_'+Date.now(),authorId:me(),author:{id:me(),name:myName()},text,date:iso(new Date()),createdAt:new Date().toISOString()})}
    renderPage();
  }catch(e){console.error(e);toast('댓글 저장 실패','error');input.disabled=false}
};

/* ---------- 올리기 / 수정 ---------- */
let cmp=null;
function draftKey(){return 'yeorin_mt_draft_'+me()}
function recentKey(){return 'yeorin_mt_people_'+me()}
function recentNames(){try{return JSON.parse(localStorage.getItem(recentKey())||'[]').filter(Boolean).slice(0,12)}catch(e){return[]}}
function saveRecent(names){try{const cur=recentNames();const next=[...names,...cur.filter(x=>names.indexOf(x)<0)].slice(0,12);localStorage.setItem(recentKey(),JSON.stringify(next))}catch(e){}}
function saveDraft(){if(!cmp||cmp.editId)return;try{localStorage.setItem(draftKey(),JSON.stringify({type:cmp.type,cat:cmp.cat,custom:cmp.custom,people:cmp.people,at:Date.now()}))}catch(e){}}
function loadDraft(){try{const d=JSON.parse(localStorage.getItem(draftKey())||'null');if(d&&Date.now()-d.at<14*86400000&&Array.isArray(d.people))return d}catch(e){}return null}
function clearDraft(){try{localStorage.removeItem(draftKey())}catch(e){}}

window.openThanksCompose=async function(editId,type){
  inject();
  const p=editId?findPost(editId):null;
  if(p){
    cmp={editId:p.id,type:p.postType==='thanks'?'thanks':'prayer',cat:p.prayerType||'',custom:p.customType||'',people:deserialize(p.situation),picker:false,q:'',lastOpen:false,saving:false};
  }else{
    const d=loadDraft();
    cmp=d?{editId:null,type:d.type||'thanks',cat:d.cat||'',custom:d.custom||'',people:d.people,picker:false,q:'',lastOpen:false,saving:false}
      :{editId:null,type:type||'thanks',cat:'',custom:'',people:[{name:myName(),self:true,items:['']}],picker:false,q:'',lastOpen:false,saving:false};
  }
  if(!cmp.people.length)cmp.people=[{name:myName(),self:true,items:['']}];
  renderCompose();
  if(!data.at){try{await loadAll(false);if(cmp&&document.getElementById('mtCompose'))renderCompose()}catch(e){}}
};
window.closeThanksCompose=function(){if(cmp&&cmp.saving)return;saveDraft();closeLayer('mtCompose');cmp=null};
function lastMine(){
  const k=curKey(),months=byMonth(data.posts.filter(p=>String(p.authorId)===me()));
  const keys=[...months.keys()].filter(x=>x<k).sort().reverse();
  if(!keys.length)return null;
  return{key:keys[0],posts:months.get(keys[0])};
}
function prevKey(){const t=today(),d=new Date(t.getFullYear(),t.getMonth()-1,1);return mkey(d.getFullYear(),d.getMonth())}
function renderCompose(){
  const frame=layer('mtCompose','compose'),pr=cmp.type==='prayer';
  const focus=document.activeElement&&document.activeElement.id;
  let h=bar(cmp.editId?'감사·기도 수정':'감사·기도 올리기','closeThanksCompose()')+'<div class="mt-body">';
  h+='<div class="mt-seg"><button type="button" class="'+(!pr?'on':'')+'" onclick="mtType(\'thanks\')">🙌 감사</button><button type="button" class="'+(pr?'on':'')+'" onclick="mtType(\'prayer\')">🙏 기도제목</button></div>';
  if(!cmp.editId){
    const last=lastMine();
    if(last){
      const info=monthInfo(last.key),title=(last.key===prevKey()?'지난달':info.label)+' 내 감사·기도';
      const dates=[...new Set(last.posts.map(p=>{const d=parseISO(p.date);return d?shortDay(d):''}))].filter(Boolean).join(', ');
      h+='<div class="mt-last"><button type="button" onclick="mtToggleLast()"><span>📖 '+esc(title)+'</span>'+(cmp.lastOpen?'접기':'펼치기')+'</button>'
        +(cmp.lastOpen?'<div class="mt-last-body"><div class="mt-last-meta">'+esc(dates)+'에 올린 글이에요</div>'
          +last.posts.map(p=>'<div style="margin-bottom:10px"><div class="mt-pills"><span class="mt-pill'+(p.postType==='thanks'?'':' pr')+'">'+(p.postType==='thanks'?'감사':'기도')+'</span></div>'+(formatHtml(p.situation,p.postType)||plainHtml(p.situation))+'</div>').join('')
          +'</div>':'')+'</div>';
    }
  }
  // 사람 선택
  const selected=cmp.people.map(p=>p.name);
  h+='<div class="mt-label">누구의 '+(pr?'기도제목':'감사')+'인가요?<small>가족 몫도 함께 올릴 수 있어요</small></div><div class="mt-people">';
  const mine=myName(),isSelf=n=>n===mine||(n.length>=2&&mine.endsWith(n));
  const fromLast=[];(lastMine()||{posts:[]}).posts.forEach(p=>(parseBody(p.situation)||[]).forEach(b=>{if(b.type==='person'&&b.name&&!isSelf(b.name)&&fromLast.indexOf(b.name)<0)fromLast.push(b.name)}));
  const chips=[mine];recentNames().concat(fromLast).forEach(n=>{if(n&&!isSelf(n)&&chips.indexOf(n)<0)chips.push(n)});
  cmp.people.forEach(p=>{if(chips.indexOf(p.name)<0)chips.push(p.name)});
  chips.forEach(n=>{const on=selected.indexOf(n)>=0;h+='<button type="button" class="mt-pchip'+(on?' on':'')+'" data-person="'+esc(n)+'" onclick="mtTogglePerson(this.dataset.person)">'+personAv(n)+esc(n===myName()?n+' (나)':n)+'</button>'});
  h+='<button type="button" class="mt-pchip add" onclick="mtPicker()">＋ 사람 추가</button></div>';
  if(cmp.picker){
    h+='<div class="mt-picker"><input id="mtPickQ" placeholder="교인 검색 또는 이름 직접 입력" value="'+esc(cmp.q)+'" oninput="mtPickQ(this.value)" onkeydown="if(event.key===\'Enter\'&&!event.isComposing){event.preventDefault();mtAddName(this.value)}">'
      +'<div class="mt-picker-list" id="mtPickList">'+pickerList()+'</div><div class="mt-picker-hint">앱에 없는 가족(자녀 등)은 이름을 입력하고 추가하세요. 다음부터는 위에 바로 보여요.</div></div>';
  }
  // 사람별 항목
  cmp.people.forEach((p,pi)=>{
    h+='<div class="mt-block"><div class="mt-block-h">'+personAv(p.name)+'<span class="nm">'+esc(p.name||'나')+'</span>'+(cmp.people.length>1?'<button type="button" onclick="mtRemovePerson('+pi+')">빼기</button>':'')+'</div>';
    p.items.forEach((it,ii)=>{
      h+='<div class="mt-item'+(pr?' pr':'')+'"><textarea id="mti-'+pi+'-'+ii+'" rows="1" placeholder="'+(pr?'기도제목을 적어주세요':'감사한 일을 적어주세요')+'" oninput="mtItem('+pi+','+ii+',this)">'+esc(it)+'</textarea>'
        +(p.items.length>1?'<button type="button" class="x" aria-label="항목 삭제" onclick="mtRemoveItem('+pi+','+ii+')">×</button>':'')+'</div>';
    });
    h+='<button type="button" class="mt-additem" onclick="mtAddItem('+pi+')">＋ 항목 추가</button></div>';
  });
  if(pr){
    const cats=ptypes().filter(x=>x!=='감사');const cur=cmp.cat&&cats.indexOf(cmp.cat)>=0?cmp.cat:cats[0];cmp.cat=cur;
    h+='<div class="mt-label" style="margin-top:6px">분류</div><div class="mt-cats">'+cats.map(c=>'<button type="button" class="mt-cat'+(c===cur?' on':'')+'" data-cat="'+esc(c)+'" onclick="mtCat(this.dataset.cat)">'+esc(c)+'</button>').join('')+'</div>'
      +(cur==='기타'?'<input class="mt-custom" id="mtCustom" placeholder="분류 직접 입력" value="'+esc(cmp.custom)+'" oninput="mtCustom(this.value)">':'');
  }
  h+='<div class="mt-submit"><button type="button" class="mt-cta" id="mtSubmit" onclick="mtSubmit()"'+(cmp.saving?' disabled':'')+'>'+(cmp.saving?'저장 중…':cmp.editId?'수정 저장':'올리기')+'</button>'
    +'<div class="mt-note">'+(cmp.editId?'수정한 내용은 바로 반영돼요':'오늘 날짜로 나눔에 올라가요')+'</div></div></div>';
  frame.innerHTML=h;
  frame.querySelectorAll('.mt-item textarea').forEach(grow);
  if(focus){const el=document.getElementById(focus);if(el){el.focus();if(el.setSelectionRange&&typeof el.value==='string'){const n=el.value.length;try{el.setSelectionRange(n,n)}catch(e){}}}}
}
function grow(t){t.style.height='auto';t.style.height=Math.max(44,t.scrollHeight+2)+'px'}
window.mtType=t=>{cmp.type=t;if(t==='thanks')cmp.cat='';saveDraft();renderCompose()};
window.mtToggleLast=()=>{cmp.lastOpen=!cmp.lastOpen;renderCompose()};
window.mtTogglePerson=function(name){
  const i=cmp.people.findIndex(p=>p.name===name);
  if(i>=0){
    if(cmp.people.length===1){toast('한 명 이상 선택해 주세요');return}
    const has=cmp.people[i].items.some(x=>String(x).trim());
    if(has&&!confirm(name+'님 칸에 적은 내용이 지워져요. 뺄까요?'))return;
    cmp.people.splice(i,1);
  }else cmp.people.push({name,self:name===myName(),items:['']});
  saveDraft();renderCompose();
};
window.mtPicker=()=>{cmp.picker=!cmp.picker;cmp.q='';renderCompose();if(cmp.picker)setTimeout(()=>document.getElementById('mtPickQ')?.focus(),30)};
function pickerList(){
  const selected=cmp.people.map(p=>p.name),q=cmp.q.trim();
  const list=users().filter(u=>u.name&&u.name!==myName()&&selected.indexOf(u.name)<0&&(!q||String(u.name).indexOf(q)>=0)).sort((a,b)=>String(a.name).localeCompare(String(b.name),'ko'));
  return (q&&!list.some(u=>u.name===q)?'<button type="button" class="mt-pchip add" data-person="'+esc(q)+'" onclick="mtAddName(this.dataset.person)">＋ "'+esc(q)+'" 추가</button>':'')
    +list.slice(0,40).map(u=>'<button type="button" class="mt-pchip" data-person="'+esc(u.name)+'" onclick="mtAddName(this.dataset.person)">'+userAv(u)+esc(u.name)+'</button>').join('');
}
/* 입력칸은 그대로 두고 목록만 갱신해서 한글 조합(IME)이 끊기지 않게 합니다. */
window.mtPickQ=v=>{cmp.q=v;const el=document.getElementById('mtPickList');if(el)el.innerHTML=pickerList()};
window.mtAddName=function(name){
  const n=String(name||'').trim().slice(0,12);if(!n)return;
  if(!cmp.people.some(p=>p.name===n))cmp.people.push({name:n,self:n===myName(),items:['']});
  cmp.picker=false;cmp.q='';saveDraft();renderCompose();
  setTimeout(()=>{const pi=cmp.people.findIndex(p=>p.name===n);document.getElementById('mti-'+pi+'-0')?.focus()},30);
};
window.mtRemovePerson=function(pi){const p=cmp.people[pi];if(!p)return;window.mtTogglePerson(p.name)};
window.mtItem=function(pi,ii,el){cmp.people[pi].items[ii]=el.value;grow(el);saveDraft()};
window.mtAddItem=function(pi){cmp.people[pi].items.push('');saveDraft();renderCompose();setTimeout(()=>document.getElementById('mti-'+pi+'-'+(cmp.people[pi].items.length-1))?.focus(),30)};
window.mtRemoveItem=function(pi,ii){cmp.people[pi].items.splice(ii,1);saveDraft();renderCompose()};
window.mtCat=c=>{cmp.cat=c;saveDraft();renderCompose()};
window.mtCustom=v=>{cmp.custom=v;saveDraft()};
window.mtSubmit=async function(){
  if(!cmp||cmp.saving)return;
  const text=serialize(cmp.people);
  if(!text){toast('내용을 입력해 주세요','error');return}
  const pt=cmp.type==='prayer'?'prayer':'thanks';
  const ty=pt==='thanks'?'감사':(cmp.cat||ptypes().find(x=>x!=='감사'));
  const ct=ty==='기타'?String(cmp.custom||'').trim():'';
  cmp.saving=true;renderCompose();
  try{
    let r;
    if(cmp.editId){
      r=await gas('updatePrayerPost',cmp.editId,me(),pt,ty,ct,text);
      if(r&&r.success===false)throw new Error('save_rejected');
      const p=findPost(cmp.editId);if(p)Object.assign(p,{postType:pt,prayerType:ty,customType:ct,situation:text});
      const c=postCache.get(String(cmp.editId));if(c)Object.assign(c,{postType:pt,prayerType:ty,customType:ct,situation:text});
    }else{
      r=await gas('addPrayerPost',me(),pt,ty,ct,text);
      clearDraft();
      try{if(typeof bumpPostDate==='function')bumpPostDate('prayer',td(),1)}catch(e){}
    }
    saveRecent(cmp.people.filter(p=>!p.self).map(p=>p.name));
    const wasEdit=!!cmp.editId;
    cmp.saving=false;closeLayer('mtCompose');cmp=null;
    toast(wasEdit?'수정한 내용을 저장했어요':'감사·기도를 올렸어요','success');
    try{if(window.YeorinNative&&YeorinNative.clearCaches)YeorinNative.clearCaches()}catch(e){}
    try{if(typeof window.refreshSocialFeed==='function')window.refreshSocialFeed()}catch(e){}
    await loadAll(true).catch(()=>{});
    if(document.getElementById('mtPage')){if(!wasEdit)view.month=curKey();renderPage()}
    schedule();
  }catch(e){
    console.error('[monthly thanks save]',e);
    if(cmp){cmp.saving=false;renderCompose()}
    toast('저장하지 못했어요. 적은 내용은 그대로 있어요','error');
  }
};

/* ---------- 기존 작성 진입점 연결 ---------- */
function wireWrite(){
  const legacy=window.socialLegacyWrite;
  if(typeof legacy==='function'&&!legacy.__mt){
    const w=function(kind){if(kind==='prayer'){document.getElementById('ysWrite')?.remove();window.openThanksCompose(null,'thanks');return}return legacy.apply(this,arguments)};
    w.__mt=true;window.socialLegacyWrite=w;
  }
  const open=window.openSocialWrite;
  if(typeof open==='function'&&!open.__mt){
    const w=function(){const r=open.apply(this,arguments);document.querySelectorAll('#ysWrite button.choice span').forEach(s=>{if(s.textContent==='기도 작성')s.textContent='감사·기도 작성'});return r};
    w.__mt=true;window.openSocialWrite=w;
  }
}

/* ---------- 뒤로가기: 레이어만 닫고 현재 탭 유지 ---------- */
let bounce=false;
window.addEventListener('popstate',function(e){
  if(bounce){bounce=false;e.stopImmediatePropagation();return}
  if(document.querySelector('#ysStoryView,#ysUpload,#ysWrite,#ysEdit,#ysFilter,#ynUnifiedFilter'))return;
  if(document.getElementById('mtCompose'))window.closeThanksCompose();
  else if(document.getElementById('mtPage'))window.mtBack();
  else return;
  e.stopImmediatePropagation();
  bounce=true;
  try{history.forward()}catch(err){bounce=false}
},true);

/* ---------- 시작 ---------- */
function start(){
  inject();hookRpc();wireWrite();watchRoot();
  // 상단 카드에 참여 인원을 보여주기 위해 가볍게 한 번 불러옵니다.
  setTimeout(()=>{try{if(window.YeorinNative&&YeorinNative.session&&me())loadAll(false).then(schedule).catch(()=>{})}catch(e){}},1500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.YeorinMonthlyThanks={parseBody,serialize,deserialize,lastSaturday,formatHtml};
console.log('[Yeorin] monthly thanks ready');
})();
