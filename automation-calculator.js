(() => {
  const root=document.getElementById('calculator');
  if(!root)return;
  const ids=['workers','hours','share','rate','days','cost','support'];
  const get=id=>document.getElementById('roi-'+id);
  const fmt=n=>Math.round(n).toLocaleString('ru-RU');
  function update(){
    const v={};
    for(const id of ids){const e=get(id);v[id]=Number(e.value);get(id+'-value').textContent=v[id].toLocaleString('ru-RU')+e.dataset.unit;}
    const hours=v.workers*v.hours*v.days*v.share/100, value=hours*v.rate, net=value-v.support;
    get('time').textContent=hours.toLocaleString('ru-RU',{maximumFractionDigits:2})+' ч/мес.';
    get('saved').textContent=fmt(value)+' ₽/мес.';
    get('payback').textContent=net>0?(v.cost/net).toLocaleString('ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1})+' мес.':'Нет';
    get('year').textContent=fmt(net*12-v.cost)+' ₽';
  }
  ids.forEach(id=>get(id).addEventListener('input',update));
  update();
})();