/**
 * Marca la página cuando la dueña tiene su propio logo: el logo animado se oculta (logo.css) para que
 * no aparezca un instante antes que su foto, y la bienvenida animada no se muestra.
 */
export function markOwnLogo(hasOwnLogo: boolean): void {
  document.documentElement.classList.toggle('logo-propio', hasOwnLogo);
}
