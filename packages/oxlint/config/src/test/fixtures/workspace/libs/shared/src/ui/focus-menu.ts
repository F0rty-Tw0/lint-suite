export const focusMenu = (page: Document): void => {
  page.querySelector<HTMLElement>('app-menu button')?.focus();
};
