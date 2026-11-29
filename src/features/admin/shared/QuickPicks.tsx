/**
 * Opciones rápidas debajo de un campo de texto libre (acabado, tipo de piel…).
 * Reemplaza a <datalist>, que en Android abre la ventanita del sistema: aquí son cápsulas
 * con el estilo de Pro Beauty. Tocar una la escribe en el campo; tocarla otra vez lo vacía.
 * Va fuera de la <label> del campo para no mezclar su texto con el nombre del campo.
 */
export function QuickPicks({
  options,
  value,
  onPick,
  label,
}: {
  options: readonly string[];
  value: string;
  onPick: (value: string) => void;
  label: string;
}) {
  const current = value.trim().toLocaleLowerCase('es');
  return (
    <div className="qpicks" role="group" aria-label={label}>
      {options.map((o) => {
        const on = o.toLocaleLowerCase('es') === current;
        return (
          <button key={o} type="button" className="qpick" aria-pressed={on} onClick={() => onPick(on ? '' : o)}>
            {o}
          </button>
        );
      })}
    </div>
  );
}
