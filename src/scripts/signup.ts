const form = document.querySelector<HTMLFormElement>('#signup-form')!;
const success = document.querySelector<HTMLElement>('#signup-success')!;
const nameInput = form.querySelector<HTMLInputElement>('#name')!;
const emailInput = form.querySelector<HTMLInputElement>('#email')!;

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

function nameError(): string {
  return nameInput.value.trim() ? '' : 'Enter your name.';
}

function emailError(): string {
  const value = emailInput.value.trim();
  if (!value) return 'Enter your email address.';
  return EMAIL.test(value) ? '' : 'Enter a valid email, like name@store.com.';
}

function show(input: HTMLInputElement, message: string): boolean {
  document.getElementById(`${input.id}-error`)!.textContent = message;
  if (message) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
  return !message;
}

// Once a field has an error, re-check it as the visitor types.
for (const [input, check] of [[nameInput, nameError], [emailInput, emailError]] as const) {
  input.addEventListener('input', () => {
    if (input.hasAttribute('aria-invalid')) show(input, check());
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (form.hidden) return;

  const nameOk = show(nameInput, nameError());
  const emailOk = show(emailInput, emailError());
  if (!nameOk) return nameInput.focus();
  if (!emailOk) return emailInput.focus();

  form.hidden = true;
  success.hidden = false;
  success.focus();
  window.dataLayer.push({event: "generate_lead", plan: "starter"});
});
