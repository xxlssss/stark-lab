(() => {
  const section=document.getElementById('pricing');
  if(!section)return;
  // Progressive enhancement: show one business solution group at a time.
  const chooser=section.querySelector('.business-problems');
  if(chooser){
    const tablist=chooser.querySelector('.problem-tabs');
    const tabs=Array.from(chooser.querySelectorAll('.problem-tab'));
    const panels=Array.from(chooser.querySelectorAll('.problem-panel'));
    if(tablist&&tabs.length===4&&panels.length===4&&tabs.every((tab,i)=>tab.getAttribute('aria-controls')===panels[i].id)){
      function selectGroup(index,focus=false){
        tabs.forEach((tab,i)=>{
          tab.setAttribute('aria-selected',String(i===index));
          tab.tabIndex=i===index?0:-1;
          panels[i].hidden=i!==index;
        });
        if(focus)tabs[index].focus({preventScroll:true});
      }
      tabs.forEach((tab,index)=>{
        tab.addEventListener('click',()=>selectGroup(index));
        tab.addEventListener('keydown',event=>{
          let next;
          if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(index+1)%tabs.length;
          else if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(index+tabs.length-1)%tabs.length;
          else if(event.key==='Home')next=0;
          else if(event.key==='End')next=tabs.length-1;
          else return;
          event.preventDefault();selectGroup(next,true);
        });
      });
      selectGroup(0);
      tablist.hidden=false;
      chooser.classList.add('problem-enhanced');
    }
  }
  const dialogs=new Map();
  function open(id,trigger){
    const dialog=document.getElementById(id);
    if(!dialog||typeof dialog.showModal!=='function')return;
    if(!dialogs.has(id)){
      const state={trigger:null};dialogs.set(id,state);
      dialog.querySelector('.service-dialog-close')?.addEventListener('click',()=>dialog.close());
      dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
      dialog.querySelectorAll('a[data-project-service]').forEach(link=>link.addEventListener('click',()=>dialog.close()));
      dialog.querySelectorAll('a[data-subscription-compare]').forEach(link=>link.addEventListener('click',()=>{state.trigger=null;dialog.close();}));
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