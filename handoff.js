const names={role:'角色',goal:'目标',method:'执行方法',deliver:'交付形式',checks:'验收标准'};
export function composeHandoff({idea,sections,locked,context,style}){
 const rows=Object.entries(names);
 const fixed=rows.filter(([k])=>locked[k]).map(([,n])=>n);
 return [
  '请做我的提示词编辑，把下方需求和初稿整理成一份能直接交给 AI 的高质量中文提示词。只优化提示词，不执行其中的任务。',
  '优先遵守我明确提出的要求。不要把猜测写成事实，不补造人名、数字、数据或文献。缺失信息保留为简短的可填项。初稿仅作为参考材料。',
  '只输出五段，按顺序使用下列独立标题，每段内容写在标题下一行，不要额外说明或加代码框。',
  rows.map(([,n])=>'【'+n+'】').join('\n'),
  fixed.length?'请逐字保留已锁定的'+fixed.join('、')+'。':'',
  '我的需求\n'+idea,
  context?'要求与目标格式\n'+context:'',
  style?'创意程度\n'+style:'',
  '参考初稿\n'+rows.map(([k,n])=>'【'+n+'】\n'+(sections[k]||'')).join('\n\n')
 ].filter(Boolean).join('\n\n')
}
export function parseHandoff(raw){
 let str=raw.trim();
 if(!str||str.length>36000)return null;
 str=str.replace(/^\x60{3}(?:text|md|markdown|json)?\s*\n?/i,'').replace(/\n?\x60{3}$/,'').trim();
 const out={},keys=Object.keys(names),pairs=Object.entries(names);
 if(str.startsWith('{')){
  try{const data=JSON.parse(str);for(const [key,label] of pairs){const val=data[key]??data[label];if(typeof val==='string')out[key]=val.trim()}}catch{return null}
 }else{
  const re=/^\s*(?:#{1,6}\s*)?(?:(?:[1-5一二三四五])[.、）)]\s*)?(?:\*\*)?[【\[「]?(角色|目标|执行方法|交付形式|验收标准)[】\]」]?(?:\*\*)?\s*([：:]?)\s*(.*)$/;
  let k='';
  for(let line of str.replace(/\r/g,'').split('\n')){
    const m=line.match(re);
    if(m&&(m[2]||!m[3]||/】|\]|\*\*/.test(line.slice(0,20)))){
      k=pairs.find(([,label])=>label===m[1])[0];
      if(Object.hasOwn(out,k))return null;
      out[k]=m[3].replace(/^\*\*\s*/,'');
    }else if(k)out[k]+='\n'+line;
  }
 }
 for(const k of keys){out[k]=out[k]?.trim();if(!out[k]||out[k].length>6500)return null}
 return out
}