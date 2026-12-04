/* 여린교회 챌린지 참여자별 알림 설정 */
(function(){
'use strict';
if(window.__YEORIN_CHALLENGE_REMINDER__)return;window.__YEORIN_CHALLENGE_REMINDER__=true;
const rpc=(name,body)=>window.YeorinNative.directRpc(name,body||{});
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;').replace(/'/g,'&#39;');
let challengeLoad=null,challengeLastAttempt=0,challengeRetryTimer=null,challengeRetryCount=0;
const CHALLENGE_RETRY_LIMIT=4;
function current(){try{return CU&&CU.id||''}catch(e){return''}}
function challengeData(){try{return AD&&Array.isArray(AD.challenges)?AD.challenges:[]}catch(e){return[]}}
function joinedChallenges(){try{return challengeData().filter(c=>challengeStatus(c)==='active'&&Array.isArray(c.memberIds)&&c.memberIds.includes(current()))}catch(e){return[]}}
function inject(){if(document.getElementById('challenge-reminder-style'))return;const s=document.createElement('style');s.id='challenge-reminder-style';s.textContent=`
.cr-card{background:#fff;border-radius:20px;padding:17px 16px;margin:14px 0;box-shadow:var(--shadow)}.cr-head{display:flex;align-items:flex-start;gap:10px;margin-bottom:10px}.cr-head-icon{width:38px;height:38px;border-radius:13px;background:var(--brand-soft);display:flex;align-items:center;justify-content:center;font-size:18px}.cr-head-main{flex:1}.cr-title{font-size:14px;font-weight:850;color:var(--ink)}.cr-sub{font-size:11px;color:var(--ink3);font-weight:650;line-height:1.55;margin-top:2px}.cr-row{display:flex;align-items:center;gap:9px;border-top:1px solid var(--line);padding:11px 0}.cr-row:last-child{padding-bottom:0}.cr-row-name{flex:1;font-size:13px;font-weight:750;color:var(--ink2)}.cr-btn{border:0;border-radius:12px;background:var(--brand-soft);color:var(--brand);font-size:11.5px;font-weight:850;padding:8px 10px}.cr-modal{position:fixed;inset:0;z-index:1350;background:rgba(20,30,24,.5);display:flex;align-items:flex-end;justify-content:center}.cr-sheet{width:100%;max-width:var(--max);background:#fff;border-radius:24px 24px 0 0;padding:20px 18px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -12px 35px rgba(0,0,0,.14)}.cr-sheet-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.cr-sheet-title{font-size:18px;font-weight:900}.cr-close{width:34px;height:34px;border:0;border-radius:50%;background:var(--b0);font-size:20px}.cr-desc{font-size:12.5px;color:var(--ink2);line-height:1.65;margin-bottom:14px}.cr-toggle-row{display:flex;align-items:center;justify-content:space-between;background:var(--b0);border-radius:15px;padding:13px 14px;margin-bottom:10px}.cr-toggle-label{font-size:13px;font-weight:800}.cr-switch{width:46px;height:27px;border:0;border-radius:999px;background:#cfd5d1;padding:3px;transition:.2s}.cr-switch i{display:block;width:21px;height:21px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 4px rgba(0,0,0,.2)}.cr-switch.on{background:var(--brand)}.cr-switch.on i{transform:translateX(19px)}.cr-time-wrap{display:flex;align-items:center;gap:10px;margin:12px 0}.cr-time-wrap label{font-size:13px;font-weight:800;flex:1}.cr-time{border:1px solid var(--line2);border-radius:12px;padding:10px 12px;font-size:14px;background:#fff}.cr-save{width:100%;border:0;border-radius:14px;background:var(--brand);color:#fff;padding:14px;font-size:14px;font-weight:850}.cr-note{font-size:11px;color:var(--ink3);line-height:1.55;margin-top:10px}
`;document.head.appendChild(s)}
async function openModal(id){inject();const ch=challengeData().find(x=>x.id===id);if(!ch||challengeStatus(ch)!=='active')return;let settings={joined:true,enabled:false,time:'21:00'};try{settings=await rpc('yeorin_challenge_reminder_settings',{p_challenge_id:id})}catch(e){};if(!settings.time)settings.time='21:00';const m=document.createElement('div');m.className='cr-modal';m.id='challengeReminderModal';m.onclick=e=>{if(e.target===m)m.remove()};m.innerHTML='<div class="cr-sheet"><div class="cr-sheet-head"><div class="cr-sheet-title">챌린지 알림</div><button class="cr-close" onclick="challengeReminderModal.remove()">×</button></div><div style="font-size:14px;font-weight:850;margin-bottom:3px">'+esc(ch.title)+'</div><div class="cr-desc">챌린지 기간 동안 오늘 인증을 하지 않았다면 설정한 시간에 알려드려요.</div><div class="cr-toggle-row"><span class="cr-toggle-label">매일 알림 받기</span><button id="crToggle" class="cr-switch '+(settings.enabled?'on':'')+'" onclick="toggleChallengeReminderUI()"><i></i></button></div><div class="cr-time-wrap"><label>알림 시간</label><input id="crTime" class="cr-time" type="time" value="'+esc(settings.time)+'" '+(settings.enabled?'':'disabled')+'></div><button class="cr-save" onclick="saveChallengeReminder(\''+esc(id)+'\')">저장</button><div class="cr-note">휴대폰 알림이 꺼져 있으면 시간은 저장되지만 알림은 도착하지 않습니다.</div></div>';document.body.appendChild(m)}
window.openChallengeReminder=openModal;
window.toggleChallengeReminderUI=function(){const b=document.getElementById('crToggle'),t=document.getElementById('crTime');if(!b||!t)return;b.classList.toggle('on');t.disabled=!b.classList.contains('on')};
window.saveChallengeReminder=async function(id){const b=document.getElementById('crToggle'),t=document.getElementById('crTime'),save=document.querySelector('#challengeReminderModal .cr-save');if(!b||!t)return;const enabled=b.classList.contains('on');if(enabled&&!t.value){showToast('알림 시간을 선택해주세요');return}save.disabled=true;save.textContent='저장 중...';try{await rpc('yeorin_set_challenge_reminder',{p_challenge_id:id,p_enabled:enabled,p_time:enabled?t.value:null});showToast(enabled?'챌린지 알림을 설정했어요':'챌린지 알림을 껐어요','success');document.getElementById('challengeReminderModal')?.remove();if(enabled&&('Notification' in window)&&Notification.permission!=='granted'&&typeof window.openYeorinPushSettings==='function'){setTimeout(()=>window.openYeorinPushSettings(),180)}}catch(e){console.error('[challenge reminder save]',e);showToast('알림 설정 저장 실패','error');save.disabled=false;save.textContent='저장'}};
function appendCard(){try{inject();if(typeof bsub==='undefined'||bsub!=='challenge'||(typeof chFilter!=='undefined'&&chFilter==='completed'))return;const page=document.getElementById('page-bible');if(!page||page.querySelector('[data-challenge-reminder-card]'))return;const list=joinedChallenges();if(!list.length)return;const d=document.createElement('div');d.className='cr-card';d.dataset.challengeReminderCard='1';d.innerHTML='<div class="cr-head"><div class="cr-head-icon">'+(typeof ico==='function'?ico('bell',20):'')+'</div><div class="cr-head-main"><div class="cr-title">내 챌린지 알림</div><div class="cr-sub">참여 중인 챌린지마다 원하는 시간을 따로 설정할 수 있어요.</div></div></div>'+list.map(c=>'<div class="cr-row"><div class="cr-row-name">'+esc(c.title)+'</div><button class="cr-btn" onclick="openChallengeReminder(\''+esc(c.id)+'\')">알림 설정</button></div>').join('');page.appendChild(d)}catch(e){console.warn('[challenge reminder card]',e)}}
function ensureChallengeTab(){try{const tabs=document.querySelector('#page-bible .sub-tabs');if(!tabs)return;const exists=[...tabs.querySelectorAll('button')].some(b=>(b.textContent||'').includes('챌린지'));if(exists)return;const b=document.createElement('button');b.className='sub-tab'+((typeof bsub!=='undefined'&&bsub==='challenge')?' active':'');b.innerHTML=(typeof ico==='function'?ico('trophy',15):'🏆')+' 챌린지';b.onclick=()=>{bsub='challenge';selBook=null;viewChId=null;challengeRetryCount=0;renderBible();ensureChallengeData(false)};tabs.appendChild(b)}catch(e){console.warn('[challenge tab]',e)}}
function scheduleChallengeRetry(){
  if(challengeRetryTimer||challengeRetryCount>=CHALLENGE_RETRY_LIMIT||challengeData().length)return;
  challengeRetryCount++;
  const delay=700+(challengeRetryCount*700);
  challengeRetryTimer=setTimeout(()=>{
    challengeRetryTimer=null;
    if(challengeData().length)return;
    ensureChallengeData(false);
  },delay);
}
async function ensureChallengeData(force){
  try{
    const existing=challengeData();
    if(existing.length&&!force){challengeRetryCount=0;return existing}
    if(challengeLoad)return challengeLoad;
    const now=Date.now();
    if(!force&&now-challengeLastAttempt<700){scheduleChallengeRetry();return existing}
    challengeLastAttempt=now;
    challengeLoad=rpc('yeorin_full_extra_payload',{}).then(full=>{
      if(!AD||!full){scheduleChallengeRetry();return challengeData()}
      AD.allBibleProgress=full.allBibleProgress||AD.allBibleProgress||{};
      AD.challenges=Array.isArray(full.challenges)?full.challenges:challengeData();
      AD.challengeCerts=Array.isArray(full.challengeCerts)?full.challengeCerts:(AD.challengeCerts||[]);
      const rows=challengeData();
      if(rows.length){challengeRetryCount=0;clearTimeout(challengeRetryTimer);challengeRetryTimer=null}
      else scheduleChallengeRetry();
      if(typeof curTab!=='undefined'&&curTab==='bible'&&typeof renderBible==='function')setTimeout(()=>renderBible(),0);
      return rows;
    }).catch(e=>{console.warn('[challenge reload]',e);scheduleChallengeRetry();return challengeData()}).finally(()=>{challengeLoad=null});
    return challengeLoad;
  }catch(e){console.warn('[challenge ensure]',e);scheduleChallengeRetry();return challengeData()}
}
const baseRenderBible=window.renderBible;if(typeof baseRenderBible==='function')window.renderBible=function(){const r=baseRenderBible.apply(this,arguments);setTimeout(()=>{ensureChallengeTab();appendCard();if(typeof bsub!=='undefined'&&bsub==='challenge'&&!challengeData().length)ensureChallengeData(false)},0);return r};
const baseSwitchTab=window.switchTab;if(typeof baseSwitchTab==='function')window.switchTab=function(tab){const r=baseSwitchTab.apply(this,arguments);if(tab==='bible'){challengeRetryCount=0;setTimeout(()=>ensureChallengeData(false),50);setTimeout(()=>{if(!challengeData().length)ensureChallengeData(false)},1300)}return r};
const baseJoin=window.joinCh;if(typeof baseJoin==='function')window.joinCh=async function(id){const selected=challengeData().find(x=>x.id===id);if(!selected||challengeStatus(selected)!=='active')return baseJoin.apply(this,arguments);const r=await baseJoin.apply(this,arguments);setTimeout(()=>{const ch=challengeData().find(x=>x.id===id);if(ch&&Array.isArray(ch.memberIds)&&ch.memberIds.includes(current()))openModal(id)},120);return r};
window.refreshChallengeData=()=>{challengeRetryCount=0;return ensureChallengeData(true)};
setTimeout(()=>{ensureChallengeTab();appendCard();ensureChallengeData(false)},800);
setTimeout(()=>{if(!challengeData().length)ensureChallengeData(false)},2200);
// 열린 화면도 한국 시간 자정 이후에는 완료 상태로 새로 그립니다.
let lastChallengeDay=challengeToday();
function refreshChallengeDay(){
  const today=challengeToday();
  if(today===lastChallengeDay)return;
  lastChallengeDay=today;
  if(typeof curTab!=='undefined'&&curTab==='bible'&&typeof bsub!=='undefined'&&bsub==='challenge')renderBible();
}
setInterval(refreshChallengeDay,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshChallengeDay()});
console.log('[Yeorin] challenge reminder settings ready');
})();