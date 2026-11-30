const mobileToggle = document.querySelector('.mobile-toggle');
const navigation = document.querySelector('.nav');
const servicesToggle = document.querySelector('.services-toggle');
const servicesMenu = document.querySelector('.service-menu');

function setServicesOpen(open) {
  servicesMenu.hidden = !open;
  servicesToggle.setAttribute('aria-expanded', String(open));
}

function setNavigationOpen(open) {
  navigation.classList.toggle('is-open', open);
  mobileToggle.setAttribute('aria-expanded', String(open));
  if (!open) setServicesOpen(false);
}

mobileToggle.addEventListener('click', () => {
  setNavigationOpen(mobileToggle.getAttribute('aria-expanded') === 'false');
});

servicesToggle.addEventListener('click', () => {
  setServicesOpen(servicesMenu.hidden);
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.services-nav')) setServicesOpen(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!servicesMenu.hidden) {
    setServicesOpen(false);
    servicesToggle.focus();
  } else if (navigation.classList.contains('is-open')) {
    setNavigationOpen(false);
    mobileToggle.focus();
  }
});

const inquiry = document.querySelector('.inquiry');
if (inquiry) {
  const fields = inquiry.elements;
  const topic = fields.namedItem('topic');
  const preferred = new URLSearchParams(location.search).get(inquiry.dataset.kind);
  if (preferred && [...topic.options].some((option) => option.value === preferred)) {
    topic.value = preferred;
  }

  const draft = inquiry.querySelector('.email-draft');
  const status = inquiry.querySelector('.draft-status');
  const draftText = draft.querySelector('textarea');
  const draftOpen = inquiry.querySelector('.draft-open');

  inquiry.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = new FormData(inquiry);
    const selectedTopic = topic.selectedOptions[0].textContent;
    const subject = inquiry.dataset.subject + ' – ' + selectedTopic;
    const lines = [
      'Guten Tag,',
      '',
      (inquiry.dataset.kind === 'stelle' ? 'Stelle: ' : 'Leistung: ') + selectedTopic,
      'Name: ' + values.get('name').trim(),
      'E-Mail: ' + values.get('email').trim()
    ];
    for (const [key, label] of [['phone','Telefon'],['vehicle','Fahrzeug'],['date','Wunschtermin']]) {
      const value = values.get(key)?.trim();
      if (value) lines.push(label + ': ' + value);
    }
    lines.push('', values.get('message').trim(), '', 'Freundliche Grüße', values.get('name').trim());
    const body = lines.join('\r\n');
    const address = 'info@clevagmbh.de';
    const link = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    draftText.value = 'An: ' + address + '\nBetreff: ' + subject + '\n\n' + body;
    draftOpen.href = link;
    draft.hidden = false;
    status.textContent = 'Der E-Mail-Entwurf ist bereit. Öffnen Sie ihn im E-Mail-Programm oder kopieren Sie den Text.';
    draftOpen.focus();
  });

  inquiry.querySelector('button[type=submit]').disabled = false;

  draft.querySelector('.draft-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draftText.value);
      status.textContent = 'Der Entwurf wurde kopiert.';
    } catch {
      draftText.focus();
      draftText.select();
      status.textContent = 'Der Text ist markiert und kann kopiert werden.';
    }
  });
}
