// Hero demo: switch the sample product card between languages.
const card = document.querySelector<HTMLElement>('#demo-card')!;
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-lang]');

buttons.forEach((button) =>
  button.addEventListener('click', () => {
    const { lang, dir, title, text, cta } = button.dataset;
    card.lang = lang!;
    card.dir = dir!;
    card.querySelector('[data-slot=title]')!.textContent = title!;
    card.querySelector('[data-slot=text]')!.textContent = text!;
    card.querySelector('[data-slot=cta]')!.textContent = cta!;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  }),
);
