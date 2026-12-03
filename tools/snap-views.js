/* snap2.js／trial.js 共用：打開指定畫面 */
/* 畫面：home／today／prep／budget／tips／stay／map／more（分頁）；dN（行程頁第 N 日）；dNmap（行程頁第 N 日地圖模式）；
   budgetx（預算全部展開＋切換貨幣）；budgetedit（預算：改數量、剔第一個選項、改人數、focus 金額輸入框）；
   <畫面>@hover=<CSS>（喺該畫面 hover 第一個符合嘅元素）；<畫面>@click=<CSS>（喺該畫面撳一下該元素，例如 .sbtog 收起側欄） */
module.exports=async(p,v)=>{let clk;[v,clk]=v.split('@click=');const [base,hov]=v.split('@hover=');
  await p.evaluate(v=>{const $=s=>document.querySelector(s),c=e=>{try{e&&e.click()}catch(x){}};const open=()=>document.querySelectorAll('#budget details').forEach(d=>d.open=true);
    if(/^d\d+$/.test(v)){c($('#tab-trip'));c($('#mv-list'));c($('[data-tsub="trip"]'));c($(`#chips button[data-d="${v.slice(1)}"]`))}
    else if(/^d\d+map$/.test(v)){c($('#tab-trip'));c($('[data-tsub="trip"]'));c($(`#chips button[data-d="${v.slice(1,-3)}"]`));c($('#mv-map'))}
    else if(v==='budgetx'||v==='budgetedit'){c($('#tab-budget'));open();c([...document.querySelectorAll('#budget .bcur button')].find(x=>x.getAttribute('aria-pressed')!=='true'));
      if(v==='budgetedit'){open();const fire=(e,val)=>{if(!e)return;e.value=val;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};
        const q=$('#budget input.qty');fire(q,String((+(q&&q.value)||0)+1));open();c($('#budget input[type=checkbox]'));open();const ind=$('#budget input.ind');fire(ind,String((+(ind&&ind.value)||0)+1));open()}}
    else c($('#tab-'+v))},base);
  await p.waitForTimeout(600);
  if(base==='budgetedit')await p.evaluate(()=>{document.querySelectorAll('#budget details').forEach(d=>d.open=true);const i=document.querySelector('#budget .bctl input[type=number]');i&&i.focus()});
  if(clk){await p.click(clk,{timeout:3000});await p.waitForTimeout(400)}
  if(hov){await p.evaluate(()=>document.querySelectorAll('#budget details').forEach(d=>d.open=true));await p.hover(hov,{timeout:3000})}
  await p.waitForTimeout(200)};
