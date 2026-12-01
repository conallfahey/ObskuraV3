const fields = [...document.querySelectorAll('[contenteditable]')];
for (const field of fields) {
  const placeholder = field.textContent;
  field.setAttribute('role', 'textbox');
  field.addEventListener('focus', () => {
    if (field.textContent !== placeholder) return;
    requestAnimationFrame(() => {
      if (document.activeElement !== field) return;
      window.getSelection()?.selectAllChildren(field);
    });
  });
  field.addEventListener('input', () => {
    const name = field.dataset.field;
    if (!name) return;
    const value = field.innerText.trim();
    for (const other of document.querySelectorAll(`[data-field="${name}"], [data-mirror="${name}"]`)) {
      if (other !== field) other.textContent = value || placeholder;
    }
  });
  field.addEventListener('blur', () => {
    if (!field.innerText.trim()) field.textContent = placeholder;
  });
}

for (const input of document.querySelectorAll('.reference input')) {
  const link = input.nextElementSibling;
  input.addEventListener('input', () => {
    const value = input.value.trim();
    let url;
    try { url = new URL(value); } catch { /* Leave incomplete URLs as plain text. */ }
    if (url && ['https:', 'http:'].includes(url.protocol)) {
      link.href = url.href;
      link.textContent = 'Watch the film ↗';
    } else {
      link.removeAttribute('href');
      link.textContent = value || '[Reference URL]';
    }
  });
}

document.querySelector('#print-proposal').addEventListener('click', () => window.print());
