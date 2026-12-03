(() => {
  const root=document.getElementById('calculator');
  if(!root)return;
  if(!root.querySelector('.roi-mode-switch')){
    (() => {
  const root=document.getElementById('calculator');
  if(!root)return;
  const ids=['workers','hours','share','rate','days','cost','support'];
  const get=id=>document.getElementById('roi-'+id);
  if(ids.some(id=>!get(id)||!get(id+'-value')))return;
  const fmt=n=>Math.round(n).toLocaleString('ru-RU');
  const monthly=n=>fmt(n)+' ₽/мес.';
  const set=(id,value)=>{const el=get(id);if(el)el.textContent=value;};
  function update(){
    const v={};
    for(const id of ids){const e=get(id);v[id]=Number(e.value);set(id+'-value',v[id].toLocaleString('ru-RU')+e.dataset.unit);}
    const totalHours=v.workers*v.hours*v.days;
    const before=totalHours*v.rate;
    const hours=totalHours*v.share/100;
    const avoided=hours*v.rate;
    const after=before-avoided+v.support;
    const net=before-after;
    set('before',monthly(before));
    set('after',monthly(after));
    set('time',hours.toLocaleString('ru-RU',{maximumFractionDigits:2})+' ч/мес.');
    set('saved',monthly(get('before')?net:avoided));
    set('payback',net>0?(v.cost/net).toLocaleString('ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1})+' мес.':'Нет');
    set('year',fmt(net*12-v.cost)+' ₽');
  }
  ids.forEach(id=>get(id).addEventListener('input',update));
  update();
})();
    return;
  }
  const ids=['workers','hours','days','rate','share','cost','support'];
  // Respect the older control if an older cached page still has it.
  if(root.querySelector('#roi-real'))ids.push('real');
  const get=id=>document.getElementById('roi-'+id);
  if(ids.some(id=>!get(id)||!get(id+'-value')))return;
  const fmt=n=>Math.round(n).toLocaleString('ru-RU');
  const monthly=n=>fmt(n)+' ₽/мес.';
  const set=(id,value)=>{const el=get(id);if(el)el.textContent=value;};
  let mode='capacity';
  function update(){
    const v={};
    for(const id of ids){const e=get(id);v[id]=Number(e.value);set(id+'-value',v[id].toLocaleString('ru-RU')+e.dataset.unit);}
    const totalHours=v.workers*v.hours*v.days;
    const before=totalHours*v.rate;
    const hours=totalHours*v.share/100;
    const labor=hours*v.rate;
    const avoided=labor*(v.real??100)/100;
    const after=before-avoided+v.support;
    const net=avoided-v.support;
    const time=hours.toLocaleString('ru-RU',{maximumFractionDigits:2})+' ч/мес.';
    set('time',time);set('cash-time',time);set('labor',monthly(labor));
    set('before',monthly(before));set('after',monthly(after));set('saved',monthly(net));
    set('payback',net>0?(v.cost/net).toLocaleString('ru-RU',{maximumFractionDigits:2})+' мес.':'Не достигается');
    set('year',fmt(net*12-v.cost)+' ₽');
  }
  function select(next){
    mode=next==='cash'?'cash':'capacity';
    root.querySelectorAll('[data-roi-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.roiMode===mode)));
    root.querySelectorAll('[data-roi-capacity]').forEach(el=>el.hidden=mode!=='capacity');
    root.querySelectorAll('[data-roi-cash]').forEach(el=>el.hidden=mode!=='cash');
    update();
  }
  ids.forEach(id=>get(id).addEventListener('input',update));
  root.querySelectorAll('[data-roi-mode]').forEach(btn=>btn.addEventListener('click',()=>select(btn.dataset.roiMode)));
  select('capacity');
})();