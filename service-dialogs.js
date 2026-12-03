(() => {
  const section=document.querySelector('[aria-labelledby="services-heading"]');
  if(!section)return;
  const dialogs=new Map();
  function open(id,trigger){
    const dialog=document.getElementById(id);
    if(!dialog||typeof dialog.showModal!=='function')return;
    if(!dialogs.has(id)){
      const state={trigger:null};dialogs.set(id,state);
      dialog.querySelector('.service-dialog-close')?.addEventListener('click',()=>dialog.close());
      dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
      dialog.querySelectorAll('a[data-project-service]').forEach(link=>link.addEventListener('click',()=>dialog.close()));
      dialog.addEventListener('close',()=>state.trigger?.focus({preventScroll:true}));
    }
    if(!dialog.open){dialogs.get(id).trigger=trigger;dialog.showModal();dialog.scrollTop=0;dialog.querySelector('.service-dialog-close')?.focus({preventScroll:true});}
  }
  section.querySelectorAll('.service-bento-card').forEach(card=>{
    const button=card.querySelector('.bento-more');
    if(!button)return;
    const show=()=>open(card.dataset.serviceDialog,button);
    button.addEventListener('click',show);
    card.addEventListener('click',e=>{if(!e.target.closest('button,a'))show();});
  });
  section.querySelectorAll('[data-solution-dialog]').forEach(button=>button.addEventListener('click',()=>open(button.dataset.solutionDialog,button)));
  section.querySelectorAll('[data-solution-expand]').forEach(link=>link.addEventListener('click',()=>{const el=document.getElementById(link.dataset.solutionExpand);if(el?.tagName==='DETAILS')el.open=true;}));
})();