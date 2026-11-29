(() => {
  'use strict';
  const form = document.querySelector('#project-enquiry');
  if (!form) return;
  const method=form.elements.method,contact=form.elements.contact,button=form.querySelector('button[type=submit]'),status=form.querySelector('.lead-status');
  let token='',widget=null,busy=false;
  const endpoint=form.dataset.endpoint;
  const syncContact=()=>{
    const email=method.value==='Email',phone=['Телефон','WhatsApp'].includes(method.value);
    const type=email?'email':phone?'tel':'text';
    if(contact.type!==type)contact.type=type;
    contact.inputMode=email?'email':phone?'tel':'text';
    contact.placeholder=email?'name@example.com':phone?'+7 (___) ___-__-__':'@username или номер телефона';
    contact.autocomplete=email?'email':phone?'tel':'off';
    contact.autocapitalize='off';
    contact.spellcheck=false;
    contact.setAttribute('autocorrect','off');
  };
  const sync=()=>{button.disabled=busy||!endpoint||!token;};
  method.addEventListener('change',syncContact);syncContact();sync();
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
      form.reset();syncContact();status.textContent='Заявка отправлена! Спасибо, скоро свяжемся с вами.';
      try{const saved=JSON.parse(localStorage.getItem('stark.analytics-consent'));if(saved?.choice==='accepted'&&saved.version==='2026-11-15.3'&&Date.now()>=saved.time&&Date.now()-saved.time<180*86400000&&typeof window.ym==='function')window.ym(114258827,'reachGoal','project_enquiry_sent');}catch{}
    }catch(error){status.textContent=error.message==='Failed to fetch'||error.name==='TimeoutError'?'Не удалось подтвердить доставку. Попробуйте ещё раз или напишите в Telegram.':(error.message||'Не удалось отправить заявку.');}
    finally{busy=false;token='';sync();if(widget!==null&&window.turnstile)window.turnstile.reset(widget);}
  });
})();
