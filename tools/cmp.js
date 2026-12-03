#!/usr/bin/env node
/* 比較快照：node tools/cmp.js <baseline1> <baseline2> <修改後>
   baseline1 同 baseline2 要完全一樣（證明 baseline 穩定）；修改後要同 baseline1 完全一樣
   （截圖逐 pixel、所有元素 computed style），亦唔可以有 JS 錯誤。全部通過 exit 0，否則 exit 1。 */
const path=require('path');const L=d=>require(path.resolve(d,'r.json'));
const [a,b,c]=process.argv.slice(2,5).map(L);const cs=x=>(x&&x.css||[]).join('\n');
const res={畫面:Object.keys(a).length,baseline唔穩定:[],截圖差異:[],computed差異:[],JS錯誤:[],缺少畫面:[]};
for(const k in a){if(!c[k]){res.缺少畫面.push(k);continue}
  if(!b[k]||a[k].png!==b[k].png||cs(a[k])!==cs(b[k]))res.baseline唔穩定.push(k);
  if(c[k].png!==a[k].png)res.截圖差異.push(k);
  if(cs(c[k])!==cs(a[k])){const d=[];c[k].css.forEach((x,i)=>{if(x!==a[k].css[i]&&d.length<5)d.push(i+': '+(a[k].css[i]||'—')+' → '+x)});res.computed差異.push([k,`元素 ${a[k].css.length}→${c[k].css.length}`,d])}
  if((c[k].errs||[]).length||(a[k].errs||[]).length)res.JS錯誤.push([k,a[k].errs,c[k].errs])}
console.log(JSON.stringify(res,null,1));
process.exit(res.baseline唔穩定.length+res.截圖差異.length+res.computed差異.length+res.JS錯誤.length+res.缺少畫面.length?1:0);
