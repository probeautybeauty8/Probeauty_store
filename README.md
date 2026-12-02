# Pro Beauty

Tienda en línea de maquillaje y cuidado de la piel: página de presentación + bolsa de compras, con **cada pedido enviado por WhatsApp** en un mensaje ya redactado. Incluye una página de inicio de sesión y un panel para que la dueña lo maneje todo sola.

- **Tienda** (`/`): portada con carátulas que pasan solas (barrita de tiempo estilo iOS), cartelera de categorías, novedades, catálogo con búsqueda y filtros, favoritos de las clientas, «Conóceme», cómo comprar con un chat de WhatsApp que se reproduce solo, banner de la dueña, preguntas frecuentes de vidrio líquido y franja de contacto. Logo animado al entrar y en el pie.
- **Inicio de sesión** (`/login`): en computadora, formulario de vidrio y panel ciruela con frases; en el celular, un labial que sube y pinta la pantalla. Se puede cambiar y recuperar la contraseña.
- **Panel** (`/admin`): Productos, Categorías, Sitio web (secciones con interruptor, editor y vista previa en computadora y celular) y Configuración (logo y contactos). Botón «Ver la tienda».

Hecho con Astro 7, React 19 y TypeScript estricto. Datos e inicio de sesión en Supabase; fotos y videos en Cloudinary.

## Empezar

Requiere Node 22.12 o más nuevo.

```bash
git clone https://github.com/probeautybeauty8/Probeauty_store.git
cd Probeauty_store
npm install
npm run dev
```

- Tienda: http://localhost:4321
- Inicio de sesión: http://localhost:4321/login
- Panel: http://localhost:4321/admin

Sin configurar nada, funciona en **modo demostración**: entra al panel con cualquier correo y una contraseña de 4 caracteres o más. Los cambios se guardan solo en ese navegador y se ven en la tienda al momento. Los productos de ejemplo están marcados como «Marca de ejemplo».

Para la tienda real, sigue [docs/CONEXION.md](docs/CONEXION.md) (Supabase y Cloudinary, unos 15 minutos).

**¿Vas a trabajar en el proyecto con el equipo?** Lee [CONTRIBUTING.md](CONTRIBUTING.md): ramas, pull requests, quién publica y las reglas del proyecto.

## Comandos

| Comando                | Qué hace                                                                   |
| ---------------------- | -------------------------------------------------------------------------- |
| `npm run dev`          | Servidor de desarrollo en el puerto 4321.                                  |
| `npm run build`        | Genera la página publicable en `dist/`.                                    |
| `npm run preview`      | Sirve `dist/` para revisarla antes de publicar.                            |
| `npm run verify`       | Tipos, formato, pruebas y compilación. **Correr antes de cada commit.**    |
| `npm test`             | Solo las pruebas (dominio, arquitectura y base de datos).                  |
| `npm run respaldo`   | Respaldo de la tienda publicada: datos, fotos, videos y código (ver GUIA-EQUIPO). |
| `npm run format`       | Da formato a todo el código con Prettier.                                  |

## Documentación

- [docs/TEXTOS-POR-DEFECTO.md](docs/TEXTOS-POR-DEFECTO.md): todos los textos de la página y cómo volver a lo de fábrica.
- [docs/GUIA-EQUIPO.md](docs/GUIA-EQUIPO.md): levantar el proyecto y entender sus conexiones (Supabase, Cloudinary, Cloudflare, WhatsApp).
- [CONTRIBUTING.md](CONTRIBUTING.md): cómo trabajar en equipo (ramas, pull requests, reglas).
- [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md): capas, carpetas, datos, logo, fotos, seguridad y cómo extender.
- [docs/CONEXION.md](docs/CONEXION.md): conectar Supabase y Cloudinary y publicar.
- [DESIGN.md](DESIGN.md): el sistema visual (colores, letras, vidrio, componentes y reglas).
- [PRODUCT.md](PRODUCT.md): para quién es, qué resuelve y los compromisos de marca.

## Supuestos

La tienda opera en **Guatemala** (quetzales, WhatsApp con +502). Los textos de la página son propuestas que la dueña puede cambiar desde Sitio web. El número de WhatsApp, las redes y los productos reales se cargan desde el panel.
