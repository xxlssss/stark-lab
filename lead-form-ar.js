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
  const serviceMap={"Website subscription":"Сайт по подписке","Landing page":"Лендинг","Corporate website":"Корпоративный сайт","Telegram bot":"Telegram-бот","Telegram Mini App":"Telegram Mini App","AI agents for business":"ИИ-агенты для бизнеса","Online store":"Интернет-магазин","Custom automation":"Индивидуальная автоматизация","Restaurant solutions":"Решения для ресторанов","Additional services":"Дополнительные услуги","Other / consultation":"Другое / нужна консультация"};
  const errorMap={"Приём заявок временно недоступен.":"استقبال الطلبات غير متاح مؤقتًا. يرجى المحاولة لاحقًا.","Проверьте заполнение формы и согласие.":"يرجى إكمال النموذج وتأكيد موافقتك.","Проверьте обязательные поля.":"يرجى التحقق من الحقول المطلوبة.","Проверьте email.":"يرجى التحقق من عنوان بريدك الإلكتروني.","Проверьте номер телефона.":"يرجى إدخال رقم هاتف صحيح مع رمز الدولة.","Проверка безопасности не пройдена. Повторите отправку.":"فشل التحقق الأمني. يرجى المحاولة مرة أخرى.","Проверка безопасности временно недоступна.":"التحقق الأمني غير متاح مؤقتًا.","Не удалось сохранить заявку. Попробуйте ещё раз.":"تعذر حفظ طلبك. يرجى المحاولة مرة أخرى."};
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
      sitekey:'0x4AAAAAAGYBdW6vRa2ZaxLL',action:'stark_lead',theme:'light',language:'ar',size:'flexible',
      callback:t=>{token=t;sync();if(status.dataset.challengeError){status.textContent='';delete status.dataset.challengeError;}},
      'expired-callback':()=>{token='';sync();},
      'error-callback':()=>{token='';sync();status.dataset.challengeError='1';status.textContent='فشل التحقق الأمني. أعد تحميل الصفحة أو تواصل معنا عبر Telegram.';}
    });
  };
  if(window.turnstile)window.initStarkLeadTurnstile();
  setTimeout(()=>{if(widget===null){status.dataset.challengeError='1';status.textContent='تعذر تحميل التحقق الأمني. أعد تحميل الصفحة أو تواصل معنا عبر Telegram.';}},12000);
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy||!token||!endpoint||!form.reportValidity())return;
    const d=Object.fromEntries(new FormData(form));
    if(d.website)return;
    // The intake API accepts a consultation category and a free-text brief.
    if(d.service==='AI project'){
      d.service='Other / consultation';
      d.details=['AI project',d.details.trim()].filter(Boolean).join('\n\n');
      const excess=d.details.length-form.elements.details.maxLength;
      if(excess>0){
        status.textContent='يرجى اختصار وصفك بمقدار '+excess+' حرفًا لإضافة موضوع المشروع.';
        form.elements.details.focus();
        return;
      }
    }
    const data={name:d.name.trim(),service:serviceMap[d.service]||'',details:('[AR] '+d.details.trim()).slice(0,1800),method:d.method,contact:d.contact.trim(),website:d.website,consent:form.elements.consent.checked,consent_version:'2026-11-29.4',language:'ar',token};
    busy=true;sync();status.textContent='جارٍ إرسال طلبك…';
    try{
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',body:JSON.stringify(data),signal:AbortSignal.timeout(24000)});
      const result=await res.json();
      if(!res.ok||result.ok!==true)throw Error(errorMap[result.error]||'تعذر إرسال طلبك. يرجى المحاولة مرة أخرى.');
      form.reset();telegramMode='phone';syncContact();status.textContent='تم إرسال طلبك! شكرًا لك، سنتواصل معك قريبًا.';
    }catch(error){status.textContent=error.message==='Failed to fetch'||error.name==='TimeoutError'?'تعذر تأكيد وصول الطلب. يرجى المحاولة مرة أخرى أو التواصل عبر Telegram.':(Object.values(errorMap).includes(error.message)?error.message:'تعذر إرسال طلبك. يرجى المحاولة مرة أخرى.');}
    finally{busy=false;token='';sync();if(widget!==null&&window.turnstile)window.turnstile.reset(widget);}
  });
})();

/* The blue glass layer has real transparent cutouts beneath the fields. */
(() => {
  const form=document.querySelector('#project-enquiry');
  const surface=form?.querySelector('.lead-tint-surface');
  if(!surface)return;
  const path=surface.querySelector('path');
  const gradient=surface.querySelector('linearGradient');
  const fields=Array.from(form.querySelectorAll('label.lead-field,.lead-contact-field'));
  const roundedRect=(x,y,w,h,r)=>{
    r=Math.min(r,w/2,h/2);
    return `M${x+r},${y} H${x+w-r} Q${x+w},${y} ${x+w},${y+r} V${y+h-r} Q${x+w},${y+h} ${x+w-r},${y+h} H${x+r} Q${x},${y+h} ${x},${y+h-r} V${y+r} Q${x},${y} ${x+r},${y} Z`;
  };
  function paint(){
    const base=surface.getBoundingClientRect(),w=base.width,h=base.height;
    if(!w||!h)return;
    surface.setAttribute('viewBox',`0 0 ${w} ${h}`);
    const dx=Math.sin(145*Math.PI/180),dy=-Math.cos(145*Math.PI/180),length=w*Math.abs(dx)+h*Math.abs(dy);
    gradient.setAttribute('x1',w/2-dx*length/2);
    gradient.setAttribute('y1',h/2-dy*length/2);
    gradient.setAttribute('x2',w/2+dx*length/2);
    gradient.setAttribute('y2',h/2+dy*length/2);
    const shapes=[roundedRect(0,0,w,h,parseFloat(getComputedStyle(form).borderTopLeftRadius)||24)];
    fields.forEach(field=>{
      const box=field.getBoundingClientRect();
      if(box.width&&box.height)shapes.push(roundedRect(box.left-base.left,box.top-base.top,box.width,box.height,parseFloat(getComputedStyle(field).borderTopLeftRadius)||18));
    });
    path.setAttribute('d',shapes.join(' '));
  }
  paint();
  if(typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(paint);
    observer.observe(form);
    fields.forEach(field=>observer.observe(field));
  }
  window.addEventListener('resize',paint,{passive:true});
  document.fonts?.ready.then(paint);
})();
