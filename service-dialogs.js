(() => {
  const section=document.querySelector('[aria-labelledby="services-heading"]');
  if(!section)return;
  section.querySelectorAll('.service-bento-card').forEach(card=>{
    const button=card.querySelector('.bento-more'),dialog=document.getElementById(card.dataset.serviceDialog);
    if(!button||!dialog)return;
    const open=()=>{if(!dialog.open){dialog.showModal();dialog.scrollTop=0;dialog.querySelector('.service-dialog-close').focus({preventScroll:true});}};
    button.addEventListener('click',open);
    card.addEventListener('click',e=>{if(!e.target.closest('button,a'))open();});
    dialog.querySelector('.service-dialog-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
    dialog.querySelectorAll('a[data-project-service]').forEach(link=>link.addEventListener('click',()=>dialog.close()));
    dialog.addEventListener('close',()=>button.focus({preventScroll:true}));
  });
})();
