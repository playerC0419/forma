// No script, account token, or external resource is ever embedded on this page.
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const messages={
 storage_invalid:'本机登记文件内容异常，已保留原文件。请勿删除或发送文件，可将下方错误码反馈给我们。',
 storage_denied:'本机登记文件无法读写。请关闭其他 Forma 伴侣，用当前 Windows 用户重新打开新版。',
 storage_busy:'本机登记文件被占用。请关闭其他伴侣窗口，稍后再点一次登录。',
 storage_full:'保存本机登记信息的磁盘空间不足。请先腾出一些空间，再重试。',
 storage_path:'本机登记目录不可用。请检查当前用户的 Forma 文件夹是否存在同名文件。',
 storage_error:'读写本机登记信息失败。请重新打开伴侣，若仍失败请反馈下方错误码。',
 prepare:'未能生成安全的登录链接。请重新启动伴侣再试。',
 network:'连接中断，请检查网络后重试。',upstream:'服务暂时无法处理请求，请稍后重试。',
 grant_expired:'这次授权已失效。请在此页重新登录，不要刷新旧的回调页面。',
 login_denied:'登录服务拒绝了请求。请确认当前网络和账户可正常使用 OpenAI 服务。',
 login_network:'本机伴侣无法连接登录服务。可以先检查登录网络，再重新授权。',
 refused:'网络连接被拒绝。请检查本机网络和已有代理是否可用。',dns:'无法解析服务地址，请检查网络连接。',
 tls:'无法验证安全连接。请核对电脑日期和时间，或联系网络管理员检查证书。',
 state:'本次登录已过期或不匹配，请重新开始。',profile:'上次使用的账户已不可用，请选择其他账户。',
 declined:'你没有允许使用套餐，仍可在工作台使用本地模板。',authorize:'未完成授权，请重新登录。',
 registration:'授权返回的登记信息不完整或不匹配。请从此页重新登录。',exchange:'无法完成授权交换，请重新登录。',
 scope:'当前账户没有授予套餐使用权限，请重新登录并确认权限。',signin:'当前授权失效，请重新登录。',
 identity:'账户身份核验失败，请重新登录。',signature:'登录签名核验失败，请重新登录。',
 plan_limit:'套餐或 Forma 的用量已达到上限。请在 ChatGPT 中管理用量，恢复后重新验证。',
 rate_limit:'请求频率过高或用量达到限制，请稍后再试。',plan_unavailable:'暂时无法确认套餐用量，请稍后重试。',
 ineligible:'所选账户、工作区或所在地区暂不支持这项操作。',capability:'当前模型不支持此类输入，请换用兼容模型。',
 model:'请从可用列表中选择模型。',catalog:'当前账户没有可用模型。',mismatch:'模型未返回约定的验证结果，请选择其他模型。',
 incomplete:'未收到完整回复，请检查后手动重试。',timeout:'连接超时，请检查网络后重试。',
 input:'请检查输入内容和长度。',size:'内容过长，请缩短输入或缩小图片。',format:'回复格式不符合要求，请重试。'
};
export function explain(code){
 return Object.hasOwn(messages,code)?messages[code]:'暂时无法完成连接，请稍后重试。';
}
const usage='<a class="link" target="_blank" rel="noopener noreferrer" href="https://chatgpt.com/settings/usage">在 ChatGPT 管理用量</a>';
const css=[
 '*{box-sizing:border-box}body{margin:0;min-height:100svh;font:16px/1.7 system-ui,"Microsoft YaHei",sans-serif;color:#162846;background:radial-gradient(ellipse at 20% 0%,#dbf6fb,transparent 58%),radial-gradient(ellipse at 90% 100%,#e8e8ff,transparent 60%),#f6f9ff;display:grid;place-items:center;padding:clamp(14px,4vw,38px)}',
 'main,dialog{width:min(100%,494px);background:#fff;border-radius:28px;border:1px solid #d9e4f6;box-shadow:0 22px 66px #213d7516;padding:clamp(20px,6vw,40px);overflow-wrap:anywhere;color:inherit}',
 'header{display:flex;align-items:center;gap:9px;font-size:24px;font-weight:730;letter-spacing:-1px}header span{margin-left:auto;background:#eaf4ff;color:#315b91;font-size:14px;font-weight:500;letter-spacing:0;padding:4px 12px;border-radius:16px}',
 'h1,h2{margin:25px 0 8px;font-size:25px;line-height:1.4}p{margin:0 0 16px;color:#455b79}strong{display:block;margin-bottom:8px;font-size:16px}',
 'label{display:block;color:#304463;font-weight:600;font-size:14px}button,select,.action{cursor:pointer;border:1px solid transparent;border-radius:13px;padding:12px 14px;font:inherit;line-height:1.45;width:100%;display:block;min-height:47px;margin:8px 0;text-align:center;color:#fff;background:#2356ce;text-decoration:none;font-weight:600}button:hover,.action:hover{filter:brightness(.94)}',
 'button:focus-visible,a:focus-visible,select:focus-visible{outline:3px solid #72a8ff;outline-offset:2px}select,button.plain{background:#f4f7ff;color:#29456d;border-color:#cfdef7;font-weight:500}.link{color:#244eb5;display:inline-block;margin:2px 0;font-size:15px;text-underline-offset:3px}',
 '.note{font-size:14px;line-height:1.65;border-top:1px solid #e5ecf6;margin:19px 0 0;padding-top:15px}.alert{color:#9c390a;background:#fff6eb;padding:11px 14px;border-radius:12px}.account{color:#1a664d;font-size:15px;margin:10px 0}dialog{margin:auto;position:fixed;inset:0;height:fit-content;max-width:calc(100% - 30px);box-shadow:0 0 0 150vmax #24335270}dialog h2{margin-top:0}'
].join('');
export function connectPage({status:s,profiles,formKey,running,revoked,invalid}){
 const form=(action,label,fields='',cls='')=>'<form method="post" action="/auth/'+action+'"><input type="hidden" name="formKey" value="'+esc(formKey)+'">'+fields+'<button class="'+cls+'" type="submit"'+(action==='login'?' data-oai-siwc-button':'')+'>'+label+'</button></form>';
 const opt=(value,label,on)=>'<option value="'+esc(value)+'"'+(on?' selected':'')+'>'+esc(label)+'</option>';
 const checking=running&&s.check==='checking';
 const title=checking?'正在检查登录网络':running?'正在核验连接':s.available?'已连接 ChatGPT 套餐':s.signed?'请验证套餐':'使用自己的 ChatGPT 套餐';
 const info=invalid?explain('state'):checking?'正在读取 OpenAI 公开登录配置，不会发送账号资料或调用模型。':running?({exchange:'正在交换授权…',identity:'正在核验账户身份…',models:'正在读取账户的模型列表…',testing:'正在等待模型回复…'}[s.step]||'正在完成操作…'):s.error?explain(s.error):s.available?'切回原来的本机工作台即可继续，或在这里管理模型。':'在 OpenAI 页面登录并允许 Forma 使用套餐。验证会向所选模型发送一次固定测试，只要求回复 FORMA_OK。';
 const stages={storage:'本机登记',prepare:'准备登录',consent:'接收授权',exchange:'交换授权',identity:'核验身份',models:'读取模型',testing:'验证套餐',ok:'使用套餐'};
 const stage=Object.hasOwn(stages,s.failureStage)?s.failureStage:'login';
 const detail=!invalid&&!running&&s.error?'<strong>'+esc(stages[stage]||'登录')+'遇到问题</strong>':'';
 const code=detail?'<br><small>错误码 '+esc(('AUTH-'+stage+'-'+s.error.replace(/^storage_/,'')).toUpperCase().replaceAll('_','-'))+'</small>':'';
 const route=({direct:'直接连接',system:'系统代理',environment:'环境代理',unavailable:'未能采用系统网络配置'})[s.network]||'';
 const result=!running&&s.check?'<p role="status" class="'+(s.check==='ok'?'account':'alert')+'">'+(s.check==='ok'?'已读到 OpenAI 公开登录配置。请继续登录或验证套餐。':esc(explain(s.check))+' · NET-'+esc(s.check.toUpperCase()))+'<br><small>'+esc(route)+'</small></p>':'';
 const diagnose=detail&&!['storage','prepare'].includes(stage)?form('diagnose','检查登录网络 · 不消耗套餐','','plain')+result:'';
 const account=s.signed?'<strong class="account">'+esc(s.account||'ChatGPT 账户')+(s.model?' · '+esc(s.model):'')+'</strong>':'';
 const retry=s.retryId&&!profiles.includes(s.retryId)?opt(s.retryId,'重试刚才的授权',true):'';
 const login=form('login','使用 ChatGPT 继续',profiles.length||retry?'<label>账户<select name="profile">'+retry+profiles.map((id,i)=>opt(id,'已登记的账户 '+(i+1),id===s.retryId)).join('')+opt('','使用其他账户或工作区')+'</select></label>':'');
 const controls=form('test',s.available?'验证所选模型':'重新验证',s.models.length?'<label>可用模型<select name="model">'+s.models.map(m=>opt(m.slug,m.name,m.slug===s.model)).join('')+'</select></label>':'','plain')+form('logout','断开并退出','','plain');
 const note='<p class="note">登录仅用于本机 Forma。令牌仅保留在当前进程，关闭程序后需要重新登录。本机保留随机设备标识、注册编号和账户标识摘要，用于再次授权。验证和生成均占用套餐用量。创作时，相关输入、选项、已启用的偏好及所选图片会发送给 OpenAI。你可以随时断开。</p>';
 const welcome=s.welcome&&!running?'<dialog open aria-label="套餐已启用"><h2>已启用 ChatGPT 套餐</h2><p>符合条件的 AI 请求将使用你的套餐用量，可在 ChatGPT 中查看和管理限制。</p>'+usage+form('welcome','知道了')+'</dialog>':'';
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  (running?'<meta http-equiv="refresh" content="2;url=/connect">':'')+'<title>连接 ChatGPT · Forma</title><link rel="icon" href="/brand.svg"><style>'+css+'</style></head><body><main><header><img src="/brand.svg" alt="" width="34" height="34">Forma<span>本机伴侣 1.2.1</span></header>'+
  '<h1>'+title+'</h1>'+account+'<p role="status"'+((invalid||s.error)&&!running?' class="alert"':'')+'>'+detail+info+code+'</p>'+
  (!revoked?'<p class="alert">本机已退出，但未能确认远端撤销。请在 ChatGPT 设置中检查应用授权。</p>':'')+
  (running?'':s.signed?usage+(s.available?'<a class="action" href="/#use-plan">使用套餐进入工作台</a>':'')+controls:login+usage)+
  diagnose+note+(!running&&!s.available?'<a href="/" class="link">返回本机工作台</a>':'')+'</main>'+welcome+'</body></html>';
}

