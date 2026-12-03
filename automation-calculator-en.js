(() => {
  const root=document.getElementById('calculator');if(!root)return;
  const ids=['workers','hours','days','rate','share','cost','support'];
  const get=id=>document.getElementById('roi-'+id);
  if(ids.some(id=>!get(id)||!get(id+'-value')))return;
  const fmt=n=>Math.round(n).toLocaleString('en-US');
  const money=n=>(n<0?'-$':'$')+fmt(Math.abs(n));
  const monthly=n=>money(n)+'/month';
  const set=(id,value)=>{const el=get(id);if(el)el.textContent=value;};
  function update(){
    const v={};for(const id of ids){const e=get(id);v[id]=Number(e.value);set(id+'-value',v[id].toLocaleString('en-US')+e.dataset.unit);}
    const total=v.workers*v.hours*v.days,before=total*v.rate,hours=total*v.share/100,labor=hours*v.rate,net=labor-v.support,after=before-net;
    const time=hours.toLocaleString('en-US',{maximumFractionDigits:2})+' h/month';
    set('time',time);set('cash-time',time);set('labor',monthly(labor));set('before',monthly(before));set('after',monthly(after));set('saved',monthly(net));set('payback',net>0?(v.cost/net).toLocaleString('en-US',{maximumFractionDigits:2})+' months':'Not reached');set('year',money(net*12-v.cost));
  }
  function select(mode){root.querySelectorAll('[data-roi-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.roiMode===mode)));root.querySelectorAll('[data-roi-capacity]').forEach(el=>el.hidden=mode!=='capacity');root.querySelectorAll('[data-roi-cash]').forEach(el=>el.hidden=mode!=='cash');update();}
  ids.forEach(id=>get(id).addEventListener('input',update));root.querySelectorAll('[data-roi-mode]').forEach(btn=>btn.addEventListener('click',()=>select(btn.dataset.roiMode)));select('capacity');
})();