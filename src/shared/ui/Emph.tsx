/** Títulos con énfasis: «Comprar es *así de fácil*» → la parte entre asteriscos toma el lila profundo. */
import { emphasisParts } from '@/core/format';

export function Emph({ text }: { text: string }) {
  return (
    <>
      {emphasisParts(text).map((p, i) =>
        p.em ? (
          <em key={i} className="em">
            {p.text}
          </em>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}
