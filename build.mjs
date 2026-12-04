import { readFile, writeFile, mkdir, readdir, copyFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const root=process.cwd();
const dist=join(root,'dist');
await mkdir(dist,{recursive:true});

async function copyDir(src,dst){
  await mkdir(dst,{recursive:true});
  for(const name of await readdir(src)){
    if(['.git','dist','node_modules'].includes(name))continue;
    const from=join(src,name),to=join(dst,name),info=await stat(from);
    if(info.isDirectory())await copyDir(from,to);
    else if(!['index.html','build.mjs','package.json','vercel.json','ui-patch.mjs','date-speed-patch.mjs','supabase-native.js','gas-zero-patch.js','community.js','community-image-fix.js','community-editor-fix.js','app-ux-fix.js','pwa-update.js','exit-hint-timeout.js','nanum-time-fix.js','notification-push.js','push-ios-story-fix.js','nanum-v2.js','bible-provider.js','bible-reader.js','bible-back-fix.js','bible-progress-sync-fix.js','bible-reader-link-fix.js','nanum-v2-compose-fix.js','nanum-range-patch.js','nanum-range-open-ended-fix.js','addressbook-fix.js','avatar.js','profile-edit-cleanup.js','social-feed.js','nanum-compose-isolation-fix.js','story-picker-ui.js','nanum-ui-refresh.js','filter-control-polish.js','challenge-reminder-ui.js','challenge-push-nav.js','monthly-thanks.js','redesign-v3.js'].includes(name))await copyFile(from,to);
  }
}
await copyDir(root,dist);

let html=await readFile(join(root,'index.html'),'utf8');

// 운영 번들에서는 기존 Google Apps Script 연결을 완전히 제거합니다.
html=html.replace(/<!-- GAS API URL -->\s*<script>[\s\S]*?<\/script>\s*/,'');
html=html.replace(/function gas\(fn,\.\.\.a\)\{[\s\S]*?\n\}\n(?=\n)/,'');
if(html.includes('script.google.com/macros/s/'))throw new Error('Legacy GAS URL is still present in index.html');
if(html.includes('function gas(fn,...a){'))throw new Error('Legacy gas() transport is still present in index.html');

// 설치형 PWA의 최상단 상태바를 hero와 자연스럽게 이어지게 합니다.
html=html.replace(
  /<meta name="apple-mobile-web-app-status-bar-style" content="[^"]*">/,
  '<meta name="apple-mobile-web-app-status-bar-style" content="default">'
);
html=html.replace(
  /<meta name="theme-color" content="[^"]*">/,
  '<meta name="theme-color" content="#FDFCFA">'
);

const yeorinUiPatch=`<style id="yeorin-ui-hotfix">
html{background:#FDFCFA!important;}
.hero{padding-top:calc(12px + env(safe-area-inset-top))!important;}
[id^="yeorin"] [style*="border-left"]{border-left:none!important;}
#yeorinQT .yeorin-img-lg,#yeorinBible .yeorin-img-lg{height:120px!important;width:auto!important;max-width:none!important;object-fit:contain!important;margin-right:14px!important;}
#yeorinQT .card>div:first-child,#yeorinBible .card>div:first-child{gap:14px!important;margin-bottom:14px!important;}
[id^="yeorinPr-"] .yeorin-img{height:90px!important;width:auto!important;max-width:none!important;object-fit:contain!important;margin-right:10px!important;}
</style>`;
const headAt=html.lastIndexOf('</head>');
if(headAt<0)throw new Error('index.html head close tag not found');
const designCss=await readFile(join(root,'design-v4.css'),'utf8');
if(/<\/style/i.test(designCss))throw new Error('Unexpected style closing tag in design-v4.css');
html=html.slice(0,headAt)+yeorinUiPatch+'\n<style id="yeorin-design-v4">'+designCss+'</style>\n'+html.slice(headAt);

// 네이티브 Supabase 엔진과 UI 패치를 본문에 직접 삽입합니다.
const native=await readFile(join(root,'supabase-native.js'),'utf8');
const gasZero=await readFile(join(root,'gas-zero-patch.js'),'utf8');
const community=await readFile(join(root,'community.js'),'utf8');
const communityEditor=await readFile(join(root,'community-editor-fix.js'),'utf8');
const bibleBack=await readFile(join(root,'bible-back-fix.js'),'utf8');
const appUx=await readFile(join(root,'app-ux-fix.js'),'utf8');
const pwaUpdate=await readFile(join(root,'pwa-update.js'),'utf8');
const exitHint=await readFile(join(root,'exit-hint-timeout.js'),'utf8');
const nanumTime=await readFile(join(root,'nanum-time-fix.js'),'utf8');
const push=await readFile(join(root,'notification-push.js'),'utf8');
const pushIosStoryFix=await readFile(join(root,'push-ios-story-fix.js'),'utf8');
const bibleProvider=await readFile(join(root,'bible-provider.js'),'utf8');
const bibleReader=await readFile(join(root,'bible-reader.js'),'utf8');
const bibleProgressSync=await readFile(join(root,'bible-progress-sync-fix.js'),'utf8');
const bibleReaderLinkFix=await readFile(join(root,'bible-reader-link-fix.js'),'utf8');
const nanumV2=await readFile(join(root,'nanum-v2.js'),'utf8');
const nanumV2ComposeFix=await readFile(join(root,'nanum-v2-compose-fix.js'),'utf8');
const nanumRangePatch=await readFile(join(root,'nanum-range-patch.js'),'utf8');
const nanumRangeOpenEndedFix=await readFile(join(root,'nanum-range-open-ended-fix.js'),'utf8');
const addressbookFix=await readFile(join(root,'addressbook-fix.js'),'utf8');
const avatar=await readFile(join(root,'avatar.js'),'utf8');
const profileEditCleanup=await readFile(join(root,'profile-edit-cleanup.js'),'utf8');
const socialFeed=await readFile(join(root,'social-feed.js'),'utf8');
const nanumComposeIsolation=await readFile(join(root,'nanum-compose-isolation-fix.js'),'utf8');
const storyPicker=await readFile(join(root,'story-picker-ui.js'),'utf8');
const nanumUiRefresh=await readFile(join(root,'nanum-ui-refresh.js'),'utf8');
const filterControlPolish=await readFile(join(root,'filter-control-polish.js'),'utf8');

const challengeReminder=await readFile(join(root,'challenge-reminder-ui.js'),'utf8');
const challengePushNav=await readFile(join(root,'challenge-push-nav.js'),'utf8');
const monthlyThanks=await readFile(join(root,'monthly-thanks.js'),'utf8');
const redesignV3=await readFile(join(root,'redesign-v3.js'),'utf8');

const inline=[native,gasZero,community].map(code=>code.replace(/<\/script/gi,'<\\/script')).join('\n\n')
  +'\n\n'+[communityEditor,bibleBack,appUx,pwaUpdate,addressbookFix,exitHint,bibleProvider,bibleReader,bibleProgressSync,bibleReaderLinkFix,nanumV2,nanumV2ComposeFix,nanumRangePatch,nanumRangeOpenEndedFix,nanumTime,avatar,profileEditCleanup,socialFeed,nanumComposeIsolation,storyPicker,nanumUiRefresh,filterControlPolish,challengeReminder,push,pushIosStoryFix,challengePushNav,monthlyThanks,redesignV3].map(code=>code.replace(/<\/script/gi,'<\\/script')).join('\n\n');
const tag='<script>\n'+inline+'\n</script>';
const at=html.lastIndexOf('</body>');
if(at<0)throw new Error('index.html body close tag not found');
html=html.slice(0,at)+tag+'\n'+html.slice(at);
await writeFile(join(dist,'index.html'),html,'utf8');
console.log('Yeorin Supabase-only build complete');