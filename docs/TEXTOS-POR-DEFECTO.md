# Textos y diseño de fábrica de Pro Beauty

Todo lo que la página dice y muestra **antes de que la dueña cambie nada**. Sirve para volver a lo de fábrica si ella lo pide, sin tocar sus productos ni sus fotos.

Hay dos clases de textos:

1. **Editables desde el panel** (parte 1): los que la dueña puede cambiar en **Sitio web** y **Configuración**. Aquí están como salen de fábrica.
2. **Fijos** (parte 2): viven en el código y el panel no los cambia. Si alguien los cambió, se recuperan con Git (parte 4).

> En los textos, lo que va entre *asteriscos* se ve resaltado en lila. `{whatsapp}`, `{telefono}`, `{correo}`, `{instagram}`, `{facebook}` y `{tiktok}` se reemplazan solos por los contactos de la dueña.

---

## Parte 1. Textos y diseño editables (de fábrica)

Cada sección sale **visible**, salvo que se diga otra cosa. Van en el orden de la página.

### Cinta de avisos

Panel: Sitio web → Cinta de avisos. Visible: sí. Pasan uno a uno, arriba del menú.

1. Arma tu bolsa y envía tu pedido por WhatsApp
2. Te ayudo a elegir tu tono ideal
3. Labios, ojos, rostro y cuidado de la piel
4. Novedades seleccionadas una por una

### Portada

Panel: Sitio web → Portada. Visible: sí. Tres carátulas que pasan solas, **sin foto ni video** (cada diseño trae su propio fondo).

**Carátula 1** · diseño **Lila editorial**

- Título: Maquillaje que *resalta* lo que ya eres
- Texto: Labiales, sombras y cuidado de la piel elegidos uno por uno. Arma tu bolsa aquí y envíame tu pedido por WhatsApp: te respondo personalmente.
- Botón: «Ver la tienda», lleva a *La tienda*

**Carátula 2** · diseño **Negro elegante**

- Título: Labios que *dejan huella*
- Texto: Labiales, glosses y tonos para cada ocasión. Encuentra el tuyo y agrégalo a tu bolsa.
- Botón: «Ver novedades», lleva a *Recién llegados*

**Carátula 3** · diseño **Romance**

- Título: Tu *belleza*, a tu manera
- Texto: ¿No sabes qué tono elegir? Escríbeme y te ayudo a armar tu pedido, sin prisas.
- Botón: «Escríbeme», lleva a *Escribirte por WhatsApp*

Título de la vitrina de favoritos (junto a la portada): **Favoritos de la semana**

### Categorías

Panel: Sitio web → Categorías. Visible: sí.

- Título: Encuentra lo que *buscas*
- Subtítulo: Toca una categoría y te muestro solo esos productos.

### Recién llegados

Panel: Sitio web → Recién llegados. Visible: sí.

- Título: Recién *llegados*
- Subtítulo: Lo último que entró a la tienda.

### La tienda

Panel: Sitio web → La tienda. Visible: sí.

- Título: La *tienda*
- Subtítulo: Filtra por categoría, elige tu tono y agrega a tu bolsa.

### Favoritos

Panel: Sitio web → Favoritos. Visible: sí.

- Título: Los favoritos de *mis clientas*
- Subtítulo: Los que más se repiten en los pedidos.

### Video o foto

Panel: Sitio web → Video o foto. Visible: sí. De fábrica **no tiene archivo** (solo se ve un aviso en la vista previa) ni textos.

- Descripción para lectores de pantalla: *(vacía)*
- El video suena al pasar por la sección: sí

### Conóceme

Panel: Sitio web → Conóceme. Visible: sí. De fábrica **sin foto**.

- Título: Detrás de *Pro Beauty*
- Nombre: *(vacío)*
- Texto:

> Pro Beauty nació de algo muy sencillo: me encanta el maquillaje y me encanta ver a otras mujeres sentirse seguras y bonitas.
>
> Cada producto de la tienda lo elijo pensando en ti: en tu tono, en tu piel y en cómo lo vas a usar. Si no sabes cuál te queda mejor, escríbeme y lo vemos juntas.

### Cómo comprar

Panel: Sitio web → Cómo comprar. Visible: sí.

- Título: Comprar es *así de fácil*
- Subtítulo: Sin registrarte y sin pagar en línea: terminamos tu pedido conversando.

Pasos:

1. **Elige tus favoritos**: Agrega a tu bolsa los productos que te gustan, con su tono y la cantidad.
2. **Revisa tu bolsa**: Escribe tu nombre y, si quieres, una nota: regalo, tono, día de entrega.
3. **Envía tu pedido por WhatsApp**: Se abre el chat con tu pedido ya escrito. Te confirmo disponibilidad y entrega.

La conversación de ejemplo de WhatsApp que acompaña esta sección es fija (parte 2).

### Banner

Panel: Sitio web → Banner. Visible: sí. De fábrica **sin imagen**: se ve el banner armado con el texto fijo de la parte 2, sin enlace ni descripción.

### Preguntas frecuentes

Panel: Sitio web → Preguntas frecuentes. Visible: sí.

- Título: Preguntas *frecuentes*
- Subtítulo: ¿Tienes otra duda? Escríbeme al {whatsapp}.

1. **¿Cómo hago mi pedido?**
   Agrega tus productos a la bolsa, revisa tonos y cantidades y toca «Enviar pedido por WhatsApp». Se abre el chat con tu pedido escrito; solo envíalo y te respondo.

2. **¿Cómo pago?**
   Al confirmar tu pedido por WhatsApp te comparto las formas de pago disponibles.

3. **¿Cómo recibo mi compra?**
   Coordinamos la entrega por WhatsApp según tu ubicación. Te confirmo el costo y el tiempo antes de que pagues.

4. **¿Me ayudas a elegir mi tono?**
   ¡Claro! Escríbeme al {whatsapp} y cuéntame tu tono de piel y cómo te gusta maquillarte.

### Contacto

Panel: Sitio web → Contacto. Visible: sí.

- Título: ¿Dudas con tu tono? *Escríbeme*
- Texto: Te respondo personalmente y te ayudo a armar tu pedido.

### Marca y contactos

Panel: Configuración.

- Logo: **el logo animado de Pro Beauty** (la dueña puede subir uno propio).
- WhatsApp, teléfono, correo, Instagram, Facebook, TikTok, dirección y horario: **vacíos**. Los llena la dueña. Sin número de WhatsApp los botones de pedido no se muestran.

---

## Parte 2. Textos fijos de la tienda

Viven en el código. Entre `{llaves}` va lo que cambia según el caso.

### Menú y encabezado

| Dónde | Texto |
| ----- | ----- |
| Menú (`features/storefront/navigation.ts`) | Tienda · Categorías · Conóceme · Preguntas (cada uno solo si su sección está visible) |
| Botón de WhatsApp | Escríbeme |
| Ícono de persona | Solo ícono. Al pasar el mouse: «Iniciar sesión» (o «Mi cuenta» si ya entró) |
| Menú del celular | Menú |

### Portada y secciones

| Dónde | Texto |
| ----- | ----- |
| Botón de la carátula si falta el WhatsApp | Ver la tienda |
| Botón de «Conóceme» | Escríbeme |
| Botón de «Contacto» | Escríbeme por WhatsApp |
| Video | Activar sonido · Silenciar |
| Aviso en la vista previa si no hay video | Aquí va tu video o tu foto, de lado a lado. Tócalo para subirlo. |
| Banner (sin imagen) | **Belleza que *se siente tuya*** · Maquillaje y cuidado de la piel elegidos uno por uno. Mira lo nuevo y arma tu bolsa en un minuto. · Ver la tienda |
| Descripción del banner sin imagen | Banner de Pro Beauty |
| Descripción del video sin texto | Video de Pro Beauty |

### Catálogo, tarjetas y ficha de producto

| Dónde | Texto |
| ----- | ----- |
| Buscador | Busca un producto o tono |
| Filtro de todas las categorías | Todo |
| Búsqueda sin resultados | No encontré productos con «{búsqueda}». · Ver todos |
| Categoría sin productos | Muy pronto habrá productos en esta categoría. |
| Etiquetas de la tarjeta | Nuevo · Agotado · {N} disponibles · ¡Quedan {N}! · ¡Queda 1! · −{N} % · {N} tonos |
| Precio sin definir | Precio por confirmar |
| Ficha: datos | Tono: · Contenido · Acabado · Tipo de piel · Categoría · Beneficios · Modo de uso · Cantidad |
| Ficha: existencias | {N} disponibles · ¡Quedan solo {N}! · ¡Queda solo 1! · Agotado por ahora |
| Ficha: botones | Agregar a mi bolsa (si está agotado: Agotado; si ya tiene todas en la bolsa: Ya tienes todas las disponibles) · Preguntar por WhatsApp (si está agotado: Avísame cuando regrese) |
| Aviso al agregar | {producto} está en tu bolsa · Ver bolsa |

### La bolsa

| Dónde | Texto |
| ----- | ----- |
| Título | Mi bolsa · {N} piezas |
| Vacía | **Tu bolsa está vacía** · Elige tus favoritos y aquí armamos tu pedido. · Ver la tienda |
| Total | Total (estimado) · ({N} piezas) |
| Productos sin precio | Un producto tiene precio por confirmar: te lo digo por WhatsApp. (varios: {N} productos tienen…) |
| Datos del pedido | ¿A nombre de quién? («Tu nombre») · Nota para tu pedido (opcional) («Es para regalo, prefiero entrega el sábado…») |
| Botón | Enviar pedido por WhatsApp |
| Sin WhatsApp configurado | Muy pronto podrás enviar tu pedido por WhatsApp. Mientras tanto, guarda tu bolsa: aquí te espera. |
| Después de enviar | **¡Tu pedido va en camino!** Si WhatsApp no se abrió, toca de nuevo el botón. · Abrir de nuevo · Vaciar mi bolsa |

### Mensajes de WhatsApp (los escribe la tienda por la clienta)

Pedido (`src/core/whatsapp.ts`):

```text
¡Hola, Pro Beauty! 💜

Me encantaron estos productos y quiero hacer mi pedido:

🛍️ *Mi pedido*
1. *{producto}* · tono {tono}
    {N} × Q {precio} = *Q {subtotal}*

✨ *Total:* Q {total}

👤 *A nombre de:* {nombre}
📝 *Nota:* {nota}

¿Me confirmas la disponibilidad y cómo hacemos la entrega? ¡Muchas gracias! 🌸
```

Pregunta por un producto: `¡Hola, Pro Beauty! 💜` + `Me interesa *{producto}* en el tono *{tono}*. ¿Me cuentas un poco más? ✨`

Saludo (botón «Escríbeme»): `¡Hola, Pro Beauty! 💜 Quiero que me ayudes a elegir unos productos. ✨`

### Conversación de ejemplo en «Cómo comprar»

Se reproduce sola (`features/storefront/components/WhatsAppChat.tsx`). Encabezado: **Pro Beauty** · en línea / escribiendo…

1. Clienta: el pedido (con los productos reales de la tienda).
2. Tienda: ¡Hola, {nombre}! 💜 Gracias por tu pedido.
3. Tienda: Sí lo tengo disponible. (con dos productos: Sí tengo los dos productos disponibles.) ¿Te lo envío a domicilio o prefieres recogerlo?
4. Clienta: A domicilio, por favor 🙌
5. Tienda: ¡Perfecto! Te confirmo el costo del envío y la forma de pago. ✨

### Pie de página, carga y errores

| Dónde | Texto |
| ----- | ----- |
| Pie: columnas | La tienda · Recién llegados · Ayuda · Cómo comprar · Preguntas frecuentes · Contacto |
| Pie: derechos | © {año} Pro Beauty · Maquillaje y cuidado de la piel, elegidos con cariño. |
| Pie en modo demostración | Tienda en modo demostración |
| Cargando la tienda (primera visita) | Cargando la tienda… |
| La tienda no carga | No pudimos cargar la tienda. {motivo} · Intentar de nuevo |
| Página no encontrada | **Esta página *no existe*** · Quizá el enlace está incompleto o el producto ya no está publicado. En la tienda te espera todo lo demás. · Volver a la tienda · Pregúntame por WhatsApp |
| Título de la pestaña y buscadores | Pro Beauty · Maquillaje y cuidado de la piel |
| Descripción para buscadores | Maquillaje y cuidado de la piel, elegidos con cariño. |

### Inicio de sesión

Sin mencionar lo que hay adentro, a propósito.

| Dónde | Texto |
| ----- | ----- |
| Saludo | ¡Hola de nuevo! · Qué gusto verte otra vez. |
| Campos y botón | Correo · Contraseña · ¿Olvidaste tu contraseña? · Entrar |
| Recuperar | Recupera tu contraseña · Escribe tu correo y te enviamos un enlace para elegir una nueva. · Enviarme el enlace · Volver a entrar |
| Correo enviado | Revisa tu correo |
| Contraseña nueva | Elige tu nueva contraseña · Escríbela dos veces. Con ella vas a entrar desde ahora. · Guardar y entrar |
| Mientras carga | Un momento… |
| Frases del panel de la computadora | Tu brillo empieza *aquí*. · Belleza que se *siente*. · Hoy también *brillas*. · Lo bonito se *comparte*. · (y la firma «feel & look beautiful») |

---

## Parte 3. Volver a lo de fábrica

### Opción A: desde el panel (sección por sección)

En **Sitio web**, abre cada sección, copia los textos de la parte 1 y vuelve a elegir el diseño de cada carátula. Sirve para cambiar una sola cosa.

### Opción B: de una vez (recomendada)

1. **Haz un respaldo antes:** `npm run respaldo` (ver [GUIA-EQUIPO.md](GUIA-EQUIPO.md)).
2. En Supabase → **SQL Editor**, pega el contenido de [`supabase/utilidades/restaurar-textos-de-fabrica.sql`](../supabase/utilidades/restaurar-textos-de-fabrica.sql) y presiona **Run**.
3. Recarga la tienda: los textos, los diseños de las carátulas y las secciones visibles quedan como en la parte 1.

**Se conserva:** los productos y las categorías, el logo y los contactos, y **todas las fotos y videos**: el video, la foto de «Conóceme», el banner con su descripción y enlace, y la foto de cada una de las tres primeras carátulas (por posición).

**Se pierde** (queda en el respaldo): cualquier texto o diseño que la dueña haya cambiado, las carátulas de más (de la cuarta en adelante), sus preguntas y pasos propios, y las secciones que haya apagado.

Para volver **solo** a los textos de una sección, mejor la opción A.

## Parte 4. Textos fijos y diseño del código

Los textos de la parte 2 y el diseño (colores, letras, vidrio, animaciones) están en el código, no en la base de datos. Si alguien los cambió, la versión anterior sigue en Git:

```bash
git log --oneline            # busca la versión buena
git switch -c recuperar <versión>   # o: git diff <versión> -- src/ para ver qué cambió
```

La versión con la que se hizo el primer respaldo está marcada con la etiqueta `respaldo-2026-12-01`.
