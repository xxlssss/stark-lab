(() => {
  'use strict';
  const form = document.querySelector('#project-enquiry');
  if (!form) return;
  const method=form.elements.method,button=form.querySelector('button[type=submit]'),status=form.querySelector('.lead-status');
  const contactModes=form.querySelector('#lead-contact-modes');
  const contactFields=Array.from(form.querySelectorAll('[data-contact-field]'));
  const modeButtons=Array.from(contactModes.querySelectorAll('[data-contact-mode]'));
  let token='',widget=null,busy=false,telegramMode='phone';
  const endpoint=form.dataset.endpoint;
  const syncContact=()=>{
    const telegram=method.value==='Telegram';
    const active=method.value==='Email'?'email':telegram?telegramMode:'phone';
    contactModes.hidden=!telegram;
    modeButtons.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.contactMode===telegramMode)));
    contactFields.forEach(el=>{
      const enabled=el.dataset.contactField===active;
      el.hidden=!enabled;
      el.disabled=!enabled;
      el.required=enabled;
    });
  };
  const sync=()=>{button.disabled=busy||!endpoint||!token;};
  method.addEventListener('change',syncContact);
  modeButtons.forEach(el=>el.addEventListener('click',()=>{
    telegramMode=el.dataset.contactMode;
    syncContact();
    const input=contactFields.find(el=>!el.disabled);
    if(input)input.focus();
  }));
  syncContact();sync();
  window.initStarkLeadTurnstile=()=>{
    if(widget!==null||!window.turnstile)return;
    widget=window.turnstile.render('#lead-challenge',{
      sitekey:'0x4AAAAAAGYBdW6vRa2ZaxLL',action:'stark_lead',theme:'light',size:'flexible',
      callback:t=>{token=t;sync();if(status.dataset.challengeError){status.textContent='';delete status.dataset.challengeError;}},
      'expired-callback':()=>{token='';sync();},
      'error-callback':()=>{token='';sync();status.dataset.challengeError='1';status.textContent='Не удалось пройти проверку безопасности. Обновите страницу или напишите в Telegram.';}
    });
  };
  if(window.turnstile)window.initStarkLeadTurnstile();
  setTimeout(()=>{if(widget===null){status.dataset.challengeError='1';status.textContent='Не удалось загрузить проверку безопасности. Обновите страницу или напишите в Telegram.';}},12000);
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy||!token||!endpoint||!form.reportValidity())return;
    const d=Object.fromEntries(new FormData(form));
    if(d.website)return;
    const data={name:d.name.trim(),company:d.company.trim(),service:d.service,budget:d.budget,details:d.details.trim(),method:d.method,contact:d.contact.trim(),website:d.website,consent:form.elements.consent.checked,consent_version:'2026-11-29.4',token};
    busy=true;sync();status.textContent='Отправляем заявку…';
    try{
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',body:JSON.stringify(data),signal:AbortSignal.timeout(24000)});
      const result=await res.json();
      if(!res.ok||result.ok!==true)throw Error(result.error||'Не удалось отправить заявку. Попробуйте ещё раз.');
      form.reset();telegramMode='phone';syncContact();status.textContent='Заявка отправлена! Спасибо, скоро свяжемся с вами.';
      try{const saved=JSON.parse(localStorage.getItem('stark.analytics-consent'));if(saved?.choice==='accepted'&&saved.version==='2026-11-15.3'&&Date.now()>=saved.time&&Date.now()-saved.time<180*86400000&&typeof window.ym==='function')window.ym(114258827,'reachGoal','project_enquiry_sent');}catch{}
    }catch(error){status.textContent=error.message==='Failed to fetch'||error.name==='TimeoutError'?'Не удалось подтвердить доставку. Попробуйте ещё раз или напишите в Telegram.':(error.message||'Не удалось отправить заявку.');}
    finally{busy=false;token='';sync();if(widget!==null&&window.turnstile)window.turnstile.reset(widget);}
  });
})();

