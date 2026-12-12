(() => {
  'use strict';
  const contacts = document.getElementById('contacts');
  const form = document.getElementById('project-enquiry');
  const telegram = contacts?.querySelector('.contact-actions a');
  if (!contacts || !form || !telegram) return;
  const service = form.elements.service;
  const details = form.elements.details;
  const defaultTelegram = telegram.getAttribute('href');
  let inserted = '';
  let selectedService = '';
  function removeGeneratedDetail() {
    if (inserted && details.value.startsWith(inserted)) {
      details.value = details.value.slice(inserted.length).replace(/^\n\n/, '');
    }
    inserted = '';
  }
  function syncTelegram() {
    if (service.value === selectedService) return;
    removeGeneratedDetail();
    selectedService = service.value;
    telegram.href = service.value
      ? 'https://t.me/xxlssss?text=' + encodeURIComponent("مرحبًا! أود مناقشة مشروع مع STARK LAB. الخدمة المطلوبة: " + service.options[service.selectedIndex].textContent)
      : defaultTelegram;
  }
  service.addEventListener('change', syncTelegram);
  form.addEventListener('reset', () => {
    inserted = '';
    selectedService = '';
    telegram.href = defaultTelegram;
  });
  document.querySelectorAll('a[data-project-service]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const value = link.dataset.projectService;
      if (!Array.from(service.options).some(option => option.value === value)) return;
      event.preventDefault();
      removeGeneratedDetail();
      service.value = value;
      selectedService = value;
      if (link.dataset.projectDetail) {
        inserted = link.dataset.projectDetail;
        details.value = inserted + (details.value ? '\n\n' + details.value : '');
      }
      telegram.href = link.dataset.projectTelegram || defaultTelegram;
      if (location.hash !== '#contacts') history.pushState(null, '', '#contacts');
      contacts.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
    });
  });
})();
