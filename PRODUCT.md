# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro 7 (páginas estáticas) + islas de React 19 + TypeScript estricto. Datos y sesión en Supabase; fotos y videos en Cloudinary con subida firmada desde Supabase. Sin Supabase configurado funciona en modo demostración (datos en el navegador) para revisar la tienda y el panel. Elegido por el desarrollador a pedido del cliente («Astro, React, TS y lo que creas conveniente»).

## Users

- **Clientas de la tienda:** mujeres que compran maquillaje y cuidado de la piel desde el celular, casi siempre llegando desde redes sociales. Eligen por la foto, el tono y el precio, y terminan la compra conversando por WhatsApp.
- **La dueña:** revende productos de belleza, es carismática y su color favorito es el lila. Usa el panel para cargar productos (hasta 30 fotos cada uno), ordenar categorías, encender o apagar secciones de la página y cambiar su logo y sus contactos.

## Product Purpose

Pro Beauty es una mezcla de página de presentación y carrito de compras. La clienta arma su bolsa y la envía por WhatsApp con un mensaje ya redactado, ordenado y cordial. Éxito: que la clienta encuentre su producto y su tono en segundos y mande el pedido sin escribir nada a mano. Para la dueña: actualizar todo sola, sin ayuda técnica.

## Positioning

La compra termina en una conversación personal con la dueña, no en una pasarela de pago. Cada pedido llega a su WhatsApp con productos, tonos, cantidades y total, listo para responder.

## Operating Context

- Compras por WhatsApp: no hay pagos en línea. El número de pedidos se toma de Configuración y se usa en toda la página.
- Panel con cuatro módulos (Productos, Categorías, Sitio web, Configuración) y un botón «Ver la tienda». Se entra por una página de inicio de sesión propia.
- El módulo Sitio web: lista de secciones con interruptor, editor por sección y vista previa en computadora y celular. Sin «Arma tu look».

## Capabilities and Constraints

- Producto: solo el nombre es obligatorio. Todo lo demás es opcional: marca, categoría, descripción, precio y precio anterior, tonos o colores, contenido (ml o g), acabado, tipo de piel, beneficios, modo de uso, etiquetas Nuevo y Favorito, y la cantidad, que se puede mostrar u ocultar. Máximo 5 fotos.
- Categorías: se crean, editan, ordenan, ocultan y llevan foto de portada.
- Sitio web: cada sección se enciende o apaga y se edita. La portada tiene de 1 a 5 carátulas que pasan solas, cada una con su diseño (Lila editorial, Negro elegante, Romance), textos, botón y fondo. Hay un banner de lado a lado debajo de «Cómo comprar» para una imagen de la dueña. Admiten video las carátulas y «Conóceme»; el resto, solo imagen o texto.
- Configuración: solo el logo y los contactos (WhatsApp, teléfono, correo, redes, dirección y horario). Con un logo subido, la imagen reemplaza al logo animado en toda la página y no se anima; al quitarla vuelve el logo animado.
- **Supuestos por confirmar:** la tienda opera en Guatemala (quetzales, +502). Los textos de fábrica de la página son propuestas editables. El número de WhatsApp, el nombre de la dueña, sus redes y sus precios no se conocen todavía.

## Brand Commitments

- Nombre: **Pro Beauty**. Logo: «pr» con unos labios en lugar de la «o» y «beauty» debajo, en ciruela (#461646) sobre lila (#EFDFFA). Se usa el trazo vectorizado del archivo original `Logo-probeauty.jpg`, sin redibujarlo.
- El logo se anima con código al entrar o recargar la tienda y el inicio de sesión. Al pie de la tienda va el logo animado.
- Colores pedidos por el cliente: **lila y blanco en su mayoría, lavanda en su minoría**.
- Estilo pedido: «una mezcla elegante de iPhone iOS Liquid Glass, con ese estilo tipo vidrio transparente elegante, pero no exagerado».
- Inicio de sesión: página completa, «estética de flores y rosas lilas» en colores que combinen con el lila, «entre las flores tienen que haber siluetas de productos de belleza».
- Mensaje de WhatsApp «bien bonito y profesional, no básico».
- Voz: cálida, cercana y elegante, en español, tuteando, como habla una dueña carismática.

## Evidence on Hand

- `Logo-probeauty.jpg` (logo original).
- No hay fotos de productos, precios, testimonios, nombre de la dueña ni número de WhatsApp. Las ilustraciones y los precios del modo demostración son de ejemplo y están marcados como tales; no se inventan testimonios ni cifras de ventas.

## Product Principles

1. La compra termina en una conversación: todo lleva a una bolsa clara y a un mensaje de WhatsApp impecable.
2. La dueña lo cambia todo sola: cada texto, foto, sección y contacto se edita desde el panel y se ve al instante.
3. El producto manda: su foto, su tono y su precio se entienden en el primer vistazo del celular.
4. Elegante sin estorbar: el vidrio y la animación acompañan; nunca tapan el producto ni retrasan la compra.

## Accessibility & Inclusion

Contraste AA sobre lila y vidrio, áreas táctiles de 44 px, respeto a «reducir movimiento», «reducir transparencia» y «más contraste», navegación con teclado y foco visible.
