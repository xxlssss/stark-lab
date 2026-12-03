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