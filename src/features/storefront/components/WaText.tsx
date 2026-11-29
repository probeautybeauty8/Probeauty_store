/** Muestra un texto con el formato de WhatsApp (*negrita* y _cursiva_). */
/** Muestra un texto de WhatsApp con su formato (*negrita* y _cursiva_). */
export function WaText({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => (
        <span key={i} className="wa-line">
          {line
            .split(/(\*[^*]+\*|_[^_]+_)/g)
            .filter(Boolean)
            .map((part, j) =>
              part.startsWith('*') && part.endsWith('*') ? (
                <strong key={j}>{part.slice(1, -1)}</strong>
              ) : part.startsWith('_') && part.endsWith('_') ? (
                <em key={j}>{part.slice(1, -1)}</em>
              ) : (
                <span key={j}>{part}</span>
              ),
            )}
          {line === '' ? ' ' : null}
        </span>
      ))}
    </>
  );
}
