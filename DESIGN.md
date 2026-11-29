---
name: Pro Beauty
description: Tienda de maquillaje con pedido por WhatsApp; lila y blanco, vidrio líquido sutil.
colors:
  ciruela-tinta: "#461646"
  ciruela-noche: "#2b0a2a"
  ciruela-hover: "#5a2259"
  lila-niebla: "#faf5fe"
  lila-velo: "#f5ecfc"
  lila-logo: "#efdffa"
  lila-petalo: "#e4ccf6"
  lila-aro: "#d3b0ee"
  lila-orquidea: "#bd90e2"
  lila-enfasis: "#935dc3"
  lavanda-bruma: "#eeebfd"
  lavanda-velo: "#dfdafb"
  lavanda-acento: "#a99de9"
  lavanda-foco: "#8b7cdb"
  lavanda-tinta: "#6c5cc2"
  blanco: "#ffffff"
  negro-elegante: "#120d14"
  negro-velo: "#1d1621"
  texto-sobre-negro: "#f6effa"
  texto-secundario: "#6a4467"
  texto-terciario: "#7b5975"
  error: "#b42357"
  exito: "#2f7d5b"
typography:
  display:
    fontFamily: "Gloock, Didot, 'Bodoni 72', Georgia, serif"
    fontSize: "clamp(2.7rem, 6vw, 5.3rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Gloock, Didot, 'Bodoni 72', Georgia, serif"
    fontSize: "clamp(2.1rem, 4.4vw, 3.5rem)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Gloock, Didot, 'Bodoni 72', Georgia, serif"
    fontSize: "21px"
    fontWeight: 400
    lineHeight: 1.2
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'Segoe UI', system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'Segoe UI', system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.06em"
  display-noir:
    fontFamily: "'Bodoni Moda Variable', 'Bodoni 72', Didot, Georgia, serif"
    fontWeight: 400
    lineHeight: 1
  display-fashion:
    fontFamily: "Italiana, Didot, 'Bodoni 72', Georgia, serif"
    fontWeight: 400
    lineHeight: 1.05
  accent-script:
    fontFamily: "'Pinyon Script', 'Snell Roundhand', cursive"
    fontWeight: 400
    lineHeight: 0.9
rounded:
  sm: "12px"
  md: "18px"
  lg: "26px"
  xl: "36px"
  pill: "999px"
spacing:
  gutter: "clamp(16px, 4vw, 40px)"
  section: "clamp(64px, 10vw, 128px)"
  max: "1240px"
components:
  button-primary:
    backgroundColor: "{colors.ciruela-tinta}"
    textColor: "{colors.blanco}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ciruela-hover}"
  button-soft:
    backgroundColor: "{colors.lila-logo}"
    textColor: "{colors.ciruela-tinta}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-soft-hover:
    backgroundColor: "{colors.lila-petalo}"
  button-pearl:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.negro-elegante}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-noir:
    backgroundColor: "{colors.negro-elegante}"
    textColor: "{colors.blanco}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  input:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.ciruela-tinta}"
    rounded: "14px"
    padding: "12px 15px"
    height: "48px"
  chip-nuevo:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.lavanda-tinta}"
    rounded: "{rounded.pill}"
    padding: "0 11px"
    height: "26px"
  chip-oferta:
    backgroundColor: "{colors.ciruela-tinta}"
    textColor: "{colors.blanco}"
    rounded: "{rounded.pill}"
    padding: "0 11px"
    height: "26px"
  cinta-avisos:
    backgroundColor: "{colors.ciruela-tinta}"
    textColor: "{colors.lila-velo}"
    height: "44px"
---

# Design System: Pro Beauty

## Overview

**Creative North Star: "El tocador lila"**

Pro Beauty se siente como el tocador de la dueña: un mueble claro, ordenado y luminoso, con frascos de vidrio, pétalos lila y su firma (el logo con labios) presidiendo todo. La página es mitad vitrina, mitad conversación: muestra los productos con calma y lleva cada compra a WhatsApp, donde la dueña atiende en persona. El lila es su color favorito y manda en todo el sitio; el blanco da aire y la lavanda solo aparece como acento.

El vidrio es el material, no el adorno, y hay dos: el vidrio claro (menú, vitrina de favoritos, hojas del panel, tarjeta del inicio de sesión) y el vidrio líquido estilo iOS 18, más transparente y con un borde de luz que se refracta (la ficha de producto y las preguntas frecuentes). Todo lo demás es papel lila o blanco, con toques de negro elegante: la carátula «Negro elegante», la franja de contacto, los velos de la cartelera de categorías, el iPhone del chat y los botones de las flechas. La tipografía de títulos (Gloock) pone la elegancia editorial de una revista de belleza; cada carátula de la portada tiene su propia voz (Bodoni Moda, Italiana con caligrafía Pinyon Script) y el texto usa la letra del sistema de Apple para que la lectura y los formularios se sientan nativos en el iPhone de las clientas.

El movimiento tiene un protagonista, el logo, que se dibuja trazo a trazo, se rellena, los labios dan un beso y un reflejo de luz lo recorre. La portada rota sus carátulas con una barrita de tiempo como la de iOS y el chat de WhatsApp se reproduce solo una vez por visita; el resto de la interfaz responde rápido y desacelera sin rebotes.

**Key Characteristics:**
- Lila y blanco dominantes; lavanda solo como acento; ciruela del logo como tinta; negro elegante en detalles de lujo.
- Dos vidrios: claro para lo que flota, líquido (transparente, borde de luz) para la ficha y las preguntas.
- Portada con tres carátulas, cada una con su tipografía, y barrita de tiempo estilo iOS.
- Títulos Gloock con una palabra en lila de énfasis (`*palabra*` en los textos editables).
- Un único momento animado de autor: el logo. La interfaz desacelera, no rebota.
- Táctil primero: áreas de toque de 44 px, hojas que se cierran arrastrando en el celular.

## Colors

Una paleta monocroma de lila que va del blanco perla a la ciruela del logo, con la lavanda como contrapunto frío.

### Primary
- **Ciruela tinta** (ciruela-tinta): el color del logo. Todo el texto principal, los botones de acción (Agregar, Ver la tienda, Enviar pedido), la cinta de avisos y el pie. Nunca se usa para fondos grandes de sección.
- **Lila de énfasis** (lila-enfasis): la palabra destacada de cada título y los detalles de marca en el panel. Calibrado para pasar 3:1 incluso sobre los fondos lila.

### Secondary
- **Lila logo** (lila-logo), **lila pétalo** (lila-petalo) y **lila aro** (lila-aro): los fondos de la bienvenida, de los carriles de productos y el aro de las categorías. Son el «papel» de color de la tienda.
- **Lila orquídea** (lila-orquidea): detalles al pasar el mouse.
- **Negro elegante** (negro-elegante, negro-velo, texto-sobre-negro): un negro con un susurro de ciruela para los detalles de lujo: la carátula «Negro elegante», la franja de contacto, el velo de las tarjetas de categoría, el iPhone del chat, las flechas de la cartelera y el marco central del collage del banner. Sobre negro, el texto va en perla y la palabra resaltada en lila aro.

### Tertiary
- **Lavanda acento** (lavanda-acento) y **lavanda tinta** (lavanda-tinta): contador de la bolsa, etiqueta «Nuevo», destellos del logo y la estrella de la cinta. Siempre en piezas pequeñas.
- **Lavanda foco** (lavanda-foco): el anillo de foco del teclado y la selección de texto.

### Neutral
- **Lila niebla** (lila-niebla): el fondo de la página.
- **Lila velo** (lila-velo): fondo de carriles y placeholders de imagen.
- **Blanco** (blanco): secciones claras, campos y la base del vidrio.
- **Texto secundario** (texto-secundario) y **texto terciario** (texto-terciario): textos de apoyo en ciruela suave, nunca gris.

### Named Rules
**La regla del lila que manda.** Lila y blanco cubren casi toda la pantalla; la lavanda nunca ocupa más que un detalle (un contador, una etiqueta, un destello).

**La regla de la tinta ciruela.** El texto y los botones de acción usan la ciruela del logo; el gris no existe en este sistema.

**La regla del negro joya.** El negro es un detalle, nunca el fondo de toda la página: aparece en bloques puntuales (una carátula, la franja de contacto) y en piezas pequeñas (flechas, marcos, numerales).

## Typography

**Display Font:** Gloock (con Didot, Bodoni 72 y Georgia de respaldo), servida desde el propio sitio.
**Body Font:** la letra del sistema de Apple (San Francisco) con Inter Variable de respaldo, servida desde el propio sitio.

**Carátulas de la portada:** Bodoni Moda (cursiva para la palabra resaltada) en «Negro elegante»; Italiana con la palabra resaltada en caligrafía Pinyon Script en «Romance». Todas servidas desde el propio sitio; solo se descargan si la página las usa.

**Character:** una didona de alto contraste para la voz de revista de belleza, junto a la letra nativa del iPhone para que comprar se sienta familiar. Las carátulas suman dos voces de moda (Bodoni en cursiva y la fina Italiana) y una caligrafía para una sola palabra.

### Hierarchy
- **Display** (400, clamp(2.7rem, 6vw, 5.3rem), 1): solo el título de la portada.
- **Headline** (400, clamp(2.1rem, 4.4vw, 3.5rem), 1.04): títulos de sección y la franja de contacto (que sube hasta 4.4rem).
- **Title** (400, 21px a 34px, 1.05 a 1.2): títulos de la vitrina, de las hojas y del inicio de sesión.
- **Body** (400, 16px a 18.5px, 1.55): textos de sección con un máximo de 46 a 52 caracteres de ancho; formularios a 16px para que el iPhone no haga zoom.
- **Label** (600, 12px, 0.06em, en mayúsculas): la marca del producto sobre su nombre. Es el único texto en mayúsculas.

### Named Rules
**La regla de la palabra lila.** Cada título lleva como máximo una palabra o frase corta en lila de énfasis, marcada con asteriscos en el panel. Nunca un título entero en lila ni texto con degradado.

**La regla de la caligrafía.** Pinyon Script solo para una palabra o frase corta y grande (la resaltada de «Romance», el remate del banner de fábrica). Nunca en párrafos, botones ni textos pequeños.

**La regla del espaciado que se cierra.** Los títulos grandes llevan espaciado negativo (-0.02em a -0.025em); el texto de lectura va en 0 o +0.01em.

## Layout

Contenido en una columna centrada de máximo 1240 px con márgenes fluidos (16 px a 40 px) y secciones separadas por 64 px a 128 px. La portada divide el título y la vitrina de vidrio en dos columnas en computadora y las apila en el celular. Los productos viven en carriles horizontales con desplazamiento por pasos (novedades, favoritos y categorías) y en una cuadrícula filtrable (la tienda).

En el celular los carriles llegan al borde de la pantalla y el siguiente elemento se asoma, para que se note que hay más. El menú se vuelve botón de hamburguesa por debajo de 960 px. Las hojas (producto, bolsa, editores del panel) se vuelven hojas inferiores por debajo de 760 px. Nada provoca desplazamiento horizontal de la página.

## Elevation & Depth

Profundidad por capas de vidrio y sombras suaves con desplazamiento: nunca halos de color sin desplazamiento ni sombras duras. Dos materiales:

- **Vidrio claro** (`.glass`): relleno blanco translúcido (74 % a 52 %), desenfoque de 22 px con saturación de 170 % y un borde de luz interior arriba.
- **Vidrio líquido** (`.liquid`, estilo iOS 18): más transparente (46 % a 20 %), desenfoque de 28 px con saturación de 185 %, un borde degradado que se refracta (brillante en las esquinas) y un brillo que entra por arriba detrás del contenido. La ficha de producto usa una versión con más blanco (74 % a 50 %) para leer aunque detrás haya negro, y la página detrás apenas se atenúa.

Con «reducir transparencia» o «más contraste», los dos vidrios se vuelven blanco sólido.

### Shadow Vocabulary
- **Reposo** (`box-shadow: 0 1px 2px rgb(70 22 70 / 0.06), 0 6px 16px -6px rgb(70 22 70 / 0.12)`): botones de vidrio, chips, tarjetas en reposo.
- **Flotante** (`box-shadow: 0 2px 6px rgb(70 22 70 / 0.06), 0 22px 44px -20px rgb(70 22 70 / 0.3)`): vidrio que flota (menú, vitrina, tarjeta de inicio de sesión).
- **Modal** (`box-shadow: 0 30px 80px -32px rgb(70 22 70 / 0.42)`): hojas y la 404.
- **Luz del vidrio** (`box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.95), inset 0 -1px 0 rgb(255 255 255 / 0.3)`): siempre junto al relleno de vidrio.

### Named Rules
**La regla de los dos vidrios.** Vidrio claro para lo que flota (menú, vitrina, hojas del panel); vidrio líquido estilo iOS para la ficha de producto, la bolsa, las preguntas, el panel de cada tarjeta de producto (lechoso, sobre la foto), los filtros de la tienda, los botones `.btn--glass` y los controles encima de un video (vidrio oscuro). Siempre con color detrás (foto o auras lila) para que se note. Nunca vidrio como fondo de una sección.

### Componentes nuevos (29 de noviembre de 2026)
- **Tarjeta de producto:** la foto 4:5 completa arriba, sin nada encima (ni nombre, ni precio, ni etiquetas). Debajo, un panel de vidrio líquido con el nombre, la marca, las etiquetas («Nuevo», «¡Quedan 3!», «−12 %»), el precio, los tonos y el «+» ciruela; detrás del vidrio va el reflejo de la misma foto (su miniatura volteada y difuminada), así el panel toma el color del producto. La miniatura difuminada también aparece al instante en el lugar de la foto mientras carga. En tarjetas angostas (≤200 px) solo lo esencial.
- **Video o foto:** sección sin textos, de lado a lado (16:9 en computadora, 9:16 opcional en celular). Al llegar, la ventana se abre de esquinas redondeadas a todo el ancho. El video se reproduce a la vista y suena en cuanto el navegador lo permite (después del primer toque de la clienta); botón de vidrio oscuro «Activar sonido».
- **Conóceme:** la foto ocupa el lado izquierdo desde la orilla de la pantalla hasta el texto, con esquinas rectas; se descubre desde la orilla al desplazarse.
- **Inicio de sesión:** sus textos no dicen qué hay adentro (saludo y frases de la marca, nada de «panel» ni «productos»); en la tienda el acceso es solo un ícono redondo. Computadora: el formulario en una tarjeta de vidrio claro sobre auras lila que derivan despacio y, a la derecha, el panel ciruela con flores, destellos y frases que se abre como cortina; una luz sigue al cursor y las capas se mueven a distinta profundidad; el formulario llega por partes y un brillo cruza «Entrar». Celular y tableta: «Labial que sube», un labial de estuche lila sube de su estuche, su color inunda la pantalla de ciruela desde la punta, aparecen el logo blanco y el saludo, y una hoja de vidrio claro sube desde abajo con el formulario y «Entrar» en la zona del pulgar; la barra del labial sube más con cada campo lleno y se guarda al entrar.
- **Movimiento al desplazarse** (`motion.css`, CSS ligado al desplazamiento): títulos palabra por palabra, carriles y cuadrícula escalonados, la portada se aleja al bajar, categorías que entran deslizándose sin perder su inclinación, el iPhone sube con un leve giro. Sin soporte o con «reducir movimiento», todo quieto y visible.
- **Listas desplegables del panel:** nunca la del sistema. En computadora, un menú de vidrio claro que nace del campo (se abre hacia arriba si no cabe); en el celular, una hoja con opciones grandes de 54 px. La opción elegida va en negrita con una palomita lila.
- **Opciones rápidas:** cápsulas de 36 px (44 px táctiles) bajo un campo libre, ciruela al 6 %; la elegida se rellena en ciruela con texto blanco. Tocarla otra vez la quita.
- **Selector de color del tono:** hoja «Color del tono» con muestra y código, gotero sobre la foto del producto (lupa de 64 px encima del dedo, con el código y un aro en el punto exacto), paleta de maquillaje en seis familias (Nudes, Rosas, Rojos y vinos, Corales y duraznos, Lilas y malvas, Cafés y básicos) y, para afinar, cuadro de saturación y barra de matiz.
- **Paginación:** números en píldora (el actual en ciruela), flechas de 44 px y «1–15 de 16 productos» debajo.
- **Cargador del labial:** un labial ciruela con aro lila y barra metálica que sube girando, brilla arriba con un destello lavanda y vuelve a guardarse (2.4 s). Aparece con un pequeño retraso para no parpadear. Se usa en la bienvenida del panel, al abrir el panel desde el inicio de sesión y como cápsula de vidrio en la tienda mientras llega el catálogo la primera vez. Con «reducir movimiento» solo respira.
- **Cantidad en la tienda:** solo si la dueña la enciende en el producto: «12 disponibles» y, con 3 o menos, «¡Quedan 3!» / «¡Queda 1!». «Agotado» se ve siempre que se lleve la cuenta y no queden piezas.

## Shapes

Formas blandas y generosas, como estuches de maquillaje: esquinas de 12 px (campos pequeños) a 36 px (tarjetas grandes y hojas), botones y chips en píldora completa, fotos de producto en 4:5 con esquinas de 24 px y categorías como tarjetas horizontales en diagonal (paralelogramo inclinado −9°, con la foto y el texto enderezados por dentro). Los labios del logo se repiten como silueta blanca en la portada y como marcador cuando falta una foto.

## Components

### Buttons
- **Shape:** píldora completa (999px), 48 px de alto (40 px en la versión pequeña), iconos de 19 px.
- **Primary:** ciruela tinta con texto blanco, borde de luz arriba y sombra ciruela suave. Para acciones que avanzan (Agregar a mi bolsa, Enviar pedido, Entrar a mi panel).
- **Hover / Focus:** la ciruela se aclara; al presionar, escala a 0.97 en 120 ms; anillo de foco lavanda de 3 px a 3 px de distancia.
- **Glass / Soft:** vidrio translúcido con texto ciruela (acciones secundarias sobre fotos o fondos lila) y lila logo (acciones secundarias sobre blanco).
- **Perla / Negro:** perla con texto negro para la acción principal sobre negro (carátula «Negro elegante», franja de contacto); negro con texto blanco como acento sobre claro (carátula «Romance»).

### Chips
- **Style:** píldoras de 26 px, 12 px en negrita.
- **State:** en la tarjeta de producto las etiquetas van dentro del vidrio, nunca sobre la foto: «Nuevo» en lavanda, la existencia baja en rojo vino, el descuento («−14 %») en ciruela con texto blanco. «Agotado» reemplaza al «+» y la foto se ve desaturada. Los filtros de la tienda usan la píldora con contador; la activa se rellena en ciruela.

### Cards / Containers
- **Corner Style:** 24 px en la foto del producto, 32 px a 36 px en la vitrina y las hojas.
- **Background:** la tarjeta de producto es una sola pieza: la foto arriba y el pie de vidrio sobre el reflejo difuminado de la foto (fondo lila velo mientras carga).
- **Shadow Strategy:** ver Elevation & Depth; solo el vidrio flotante lleva sombra «Flotante».
- **Internal Padding:** 18 px en la vitrina y 22 px a 28 px en las hojas.

### Inputs / Fields
- **Style:** blanco al 80 %, borde ciruela al 16 %, esquinas de 14 px, 48 px de alto, texto de 16 px.
- **Focus:** borde lavanda foco y halo lavanda de 4 px al 22 %; el fondo pasa a blanco sólido.
- **Error / Disabled:** aviso en rojo vino sobre rosa pálido (error), con texto que dice qué pasó y cómo arreglarlo.

### Navigation
- **Style:** barra de vidrio en píldora de 64 px, pegada arriba a 10 px del borde, con el logo a la izquierda, enlaces de 14.5 px en ciruela (fondo ciruela al 6 % al pasar el mouse) y la bolsa en un círculo ciruela con contador lavanda. En el celular, los enlaces pasan a una hoja con el botón de menú. En el panel: barra lateral de vidrio en computadora y cuatro pestañas abajo en el celular.

### Logo animado
El trazo vectorizado del logo original (nunca redibujado). Al cargar la tienda, el inicio de sesión o la 404, se dibuja cada letra con un trazo fino, se rellena, los labios dan un «beso» y un reflejo de luz cruza el logo (2.3 s). En el pie se anima al entrar en pantalla. Con «reducir movimiento» solo aparece. Si la dueña sube su propio logo, se muestra su imagen sin animar en todos esos lugares.

### Cinta de avisos
Barra ciruela arriba del menú con un aviso a la vez, entero y legible. Cambia sola cada 5 s, se pausa con el mouse o el foco encima y se detiene si la persona usa las flechas. En el celular reserva dos renglones de alto para que la página no salte.

### Carátulas de la portada
Hasta cinco carátulas (tres de fábrica: «Lila editorial» con la vitrina de favoritos, «Negro elegante» con un bodegón dibujado y «Romance» con caligrafía), cada una con fondo propio o la foto o video que suba la dueña. Pasan solas cada 6.5 s; el indicador es una cápsula de vidrio con puntos donde el activo se estira en píldora y se llena con el tiempo (negro sobre claro, blanco sobre negro), más un botón de pausa de 44 px. Se pausan con el mouse o el foco dentro, con la pestaña oculta, fuera de pantalla y durante la bienvenida del logo. El dedo arrastra 1:1 y la velocidad decide; el texto entra en ola (título, texto, botones) desde el lado hacia donde se avanza. Todas comparten la misma celda: la portada no cambia de alto.

### Cartelera de categorías
Tarjetas horizontales en diagonal (la firma de la sección) con la foto de la categoría y, abajo, una cápsula de vidrio líquido con el nombre en Gloock, el conteo y un botón redondo ciruela con flecha. Detrás de cada tarjeta, un resplandor del color de su propia foto. Al pasar el mouse la tarjeta crece un 6 %, el resplandor se aviva y un brillo la cruza; la elegida llena la cápsula de ciruela, cambia la flecha por una palomita lila y lleva doble aro blanco y lila. Flechas de vidrio de 46 px solo con mouse y cuando no caben; en el celular se desliza con el dedo y la siguiente se asoma. La animación de entrada mueve la tarjeta, nunca el elemento de la fila (si no, la fila arranca corrida por el enganche del desplazamiento).

### Conversación de WhatsApp
Un iPhone negro con un chat claro como el de WhatsApp en iOS: el pedido real armado con los productos de la tienda (burbuja verde con palomitas que se vuelven azules), «escribiendo…» y las respuestas de la tienda en burbujas blancas, sobre un fondo beige con dibujitos de maquillaje propios. Se reproduce sola al verla (unos 11 s), una vez por visita, con «Ver de nuevo»; con «reducir movimiento» se ve completa y quieta. Alto fijo: la página no salta.

### Banner
Imagen de la dueña de lado a lado (con versión para celular y enlace opcionales). Sin imagen, el banner de fábrica: título editorial con remate en caligrafía y un collage de tres productos de la tienda como sobre un tocador, entre dos hilos negros.

### Franja de contacto
Bloque negro de lado a lado antes del pie: título blanco con la palabra resaltada en lila aro, botón perla de WhatsApp, contactos y redes en vidrio oscuro y los labios del logo en lila luminoso; los destellos se encienden al entrar en pantalla.

## Do's and Don'ts

### Do:
- **Do** usar la ciruela del logo (#461646) para el texto y las acciones principales, y el lila de énfasis (#935dc3) para una sola palabra por título.
- **Do** usar vidrio claro para lo que flota (menú, vitrina, hojas del panel, tarjeta de inicio de sesión) y vidrio líquido para la ficha de producto y las preguntas, siempre con color detrás.
- **Do** usar el negro elegante (#120d14) en bloques puntuales y piezas pequeñas, con texto perla encima.
- **Do** mantener áreas de toque de 44 px y campos de 16 px en el celular.
- **Do** desacelerar con `cubic-bezier(0.22, 1, 0.36, 1)` y presionar con escala 0.97; las hojas entran y salen por el mismo camino.
- **Do** respetar «reducir movimiento», «reducir transparencia» y «más contraste».

### Don't:
- **Don't** usar grises: los textos de apoyo son ciruela suave (#6a4467, #7b5975).
- **Don't** poner degradados en texto ni en piezas pequeñas (aros, botones, chips): los degradados lila solo existen como atmósfera suave de fondo (la bienvenida, la portada, la franja de contacto y la 404). Tampoco títulos enteros en lila.
- **Don't** usar rebotes en la interfaz: el único rebote es el beso de los labios del logo.
- **Don't** poner etiquetas pequeñas encima de los títulos, ni tarjetas dentro de tarjetas como estructura.
- **Don't** animar contenido en bucle sin control: lo que rota (avisos, carátulas) muestra su avance, se pausa y se detiene al usarlo; el chat de ejemplo se reproduce una vez por visita.
- **Don't** usar la caligrafía fuera de una palabra o frase grande, ni poner el negro de fondo a toda la página.
