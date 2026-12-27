'use strict';
if(location.origin==='https://playerc0419.github.io'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
window.addEventListener('load',()=>{
 setTimeout(()=>{
 if(window.formaReady||document.querySelector('#app button'))return;
 document.body.classList.remove('arriving');
 const p=document.createElement('p');
 p.style.cssText='padding:24px;text-align:center;line-height:1.6;color:#233651';
 p.textContent='工作台未加载，请联网后刷新。如使用 iPhone，建议更新系统后在 Safari 中打开。';
 const link=document.createElement('a');link.href='https://forma-pocket.wjciajackson.chatgpt.site/';link.textContent='打开 Forma 原站';link.rel='noreferrer';p.append(' ',link);document.body.prepend(p)
 },9500)
});
