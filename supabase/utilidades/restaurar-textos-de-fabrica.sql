-- =============================================================================
--  Volver los textos y el diseño de la página a como salen de fábrica
-- =============================================================================
-- NO es una migración (no corre con «npm run db:push»): se pega a mano en Supabase → SQL Editor.
--
--  1. Antes, haz un respaldo:  npm run respaldo
--  2. Pega este archivo completo en el SQL Editor y presiona Run.
--
-- Qué hace: deja `settings.site` con solo las fotos y los videos. La aplicación completa el resto con lo de
-- fábrica (src/core/site.ts, resumido en docs/TEXTOS-POR-DEFECTO.md): todos los textos, el diseño de las
-- carátulas (las tres de fábrica) y todas las secciones visibles.
--
-- Se conserva: productos, categorías, logo y contactos (`settings.brand` no se toca) y estas fotos y videos:
--   · Video o foto: el archivo de computadora, el de celular y su descripción.
--   · Conóceme: la foto o el video.
--   · Banner: la imagen, la de celular, la descripción y el enlace.
--   · Portada: la foto o el video de cada una de las tres primeras carátulas, según su posición.
-- Se pierde (queda en el respaldo): cualquier texto o diseño cambiado, las carátulas de la cuarta en adelante,
-- las preguntas y los pasos propios y las secciones apagadas.
--
-- Se puede correr más de una vez con el mismo resultado.

update public.settings
   set site = jsonb_build_object(
         'sections', jsonb_build_object(
           'video', jsonb_build_object(
             'media',       coalesce(site #> '{sections,video,media}', '{}'::jsonb),
             'mobileMedia', coalesce(site #> '{sections,video,mobileMedia}', '{}'::jsonb),
             'alt',         coalesce(site #>> '{sections,video,alt}', '')
           ),
           'conoceme', jsonb_build_object(
             'media', coalesce(site #> '{sections,conoceme,media}', '{}'::jsonb)
           ),
           'banner', jsonb_build_object(
             'image',       coalesce(site #>> '{sections,banner,image}', ''),
             'mobileImage', coalesce(site #>> '{sections,banner,mobileImage}', ''),
             'alt',         coalesce(site #>> '{sections,banner,alt}', ''),
             'link',        coalesce(site #>> '{sections,banner,link}', '')
           ),
           -- Siempre las tres carátulas de fábrica; de cada una solo se conserva su foto o video
           'inicio', jsonb_build_object(
             'slides', (
               select jsonb_agg(
                        case
                          when site #> array['sections', 'inicio', 'slides', n::text, 'media'] is null then '{}'::jsonb
                          else jsonb_build_object('media', site #> array['sections', 'inicio', 'slides', n::text, 'media'])
                        end
                        order by n
                      )
                 from generate_series(0, 2) as n
             )
           )
         )
       )
 where id = 1;
