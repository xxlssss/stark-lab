(() => {
  'use strict';
  const form = document.querySelector('#project-enquiry');
  if (!form) return;
  const method = form.elements.method, contact = form.elements.contact;
  const button = form.querySelector('button[type=submit]'), status = form.querySelector('.lead-status');
  const endpoint = form.dataset.endpoint;
  const sync = () => {
    const email = method.value === 'Email', phone = ['Телефон','WhatsApp'].includes(method.value);
    contact.type = email ? 'email' : phone ? 'tel' : 'text';
    contact.inputMode = email ? 'email' : phone ? 'tel' : 'text';
    contact.placeholder = email ? 'name@example.com' : phone ? '+7 (___) ___-__-__' : '@username или номер телефона';
    contact.autocomplete = email ? 'email' : phone ? 'tel' : 'off';
  };
  method.addEventListener('change', sync); sync();
  button.disabled = !endpoint;
  if(endpoint) status.textContent = 'Поля со звёздочкой обязательны.';
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!endpoint || button.disabled || !form.reportValidity()) return;
    button.disabled = true; status.textContent = 'Отправляем заявку…';
    try {
      const data = Object.fromEntries(new FormData(form));
      data.consent = form.elements.consent.checked;
      data.consent_version = '2026-11-29.2';
      let analytics = false;
      try {
        const saved = JSON.parse(localStorage.getItem('stark.analytics-consent'));
        analytics = saved?.choice === 'accepted' && saved.version === '2026-11-15.3' && Date.now() >= saved.time && Date.now() - saved.time < 180*86400000;
      } catch {}
      if (analytics) {
        const params = new URLSearchParams(location.search);
        for (const k of ['utm_source','utm_medium','utm_campaign']) {
          const v = params.get(k);
          if(v && /^[a-zA-Z0-9_. -]{1,100}$/.test(v)) data[k] = v;
        }
      }
      const result = await fetch(endpoint, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(20000)});
      const json = await result.json();
      if (!result.ok || json.ok !== true) throw new Error('Submission rejected');
      form.reset(); sync();
      status.textContent = 'Заявка отправлена! Спасибо, скоро свяжемся с вами.';
      if(analytics && typeof window.ym === 'function') window.ym(114258827,'reachGoal','project_enquiry_sent');
    } catch {
      status.textContent = 'Не удалось подтвердить отправку. Пожалуйста, попробуйте позже или напишите нам в Telegram.';
    } finally { button.disabled = false; }
  });
})();
