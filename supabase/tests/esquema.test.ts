/**
 * Prueba de la base de datos: corre las migraciones de supabase/migrations en PGlite (PostgreSQL en
 * WebAssembly) con un entorno parecido a Supabase (roles anon/authenticated, auth.uid(), Vault) y
 * revisa los permisos, la función storefront() y la firma de Cloudinary. No necesita internet ni
 * un proyecto de Supabase.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const DIR = fileURLToPath(new URL('../migrations/', import.meta.url));
const MIGRATIONS = readdirSync(DIR)
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => readFileSync(DIR + f, 'utf8'))
  .join('\n');

/** Lo mínimo de Supabase que usan las migraciones. */
const SUPABASE = `
  create role anon nologin;
  create role authenticated nologin;
  create schema extensions;
  create schema auth;
  grant usage on schema auth to anon, authenticated;
  create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant execute on function auth.uid() to anon, authenticated;
  grant usage on schema public to anon, authenticated;
  -- Supabase da todo a anon y authenticated por defecto; las migraciones deben quitarlo
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
  create schema vault;
  create table vault.decrypted_secrets (name text, decrypted_secret text, created_at timestamptz default now());
  -- Función que Supabase crea en los proyectos nuevos (aquí, una imitación con la misma firma)
  create function public.rls_auto_enable() returns void language sql as $$ select $$;
`;

const ADMIN = '11111111-1111-1111-1111-111111111111';
const OTRA = '22222222-2222-2222-2222-222222222222';
const SIN_CONFIRMAR = '33333333-3333-3333-3333-333333333333';

interface StoreProduct {
  name: string;
  price: number | null;
  stock: number | null;
  images: string[];
  shades: { name: string; hex: string }[];
  [key: string]: unknown;
}
interface Storefront {
  brand: { contacts?: { whatsapp?: string } };
  site: object;
  categories: { name: string }[];
  products: StoreProduct[];
}
interface Signed {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  params: Record<string, string>;
}

let db: PGlite;

async function rows<T>(sql: string, params?: unknown[]): Promise<T[]> {
  return (await db.query<T>(sql, params)).rows;
}
async function value<T>(sql: string, params?: unknown[]): Promise<T> {
  const [row] = await rows<Record<string, T>>(sql, params);
  return Object.values(row ?? {})[0] as T;
}
/** Código de error de Postgres (o null si no falló). */
async function failure(sql: string, params?: unknown[]): Promise<{ code: string; message: string } | null> {
  try {
    await db.query(sql, params);
    return null;
  } catch (e) {
    const { code = '', message = '' } = e as { code?: string; message?: string };
    return { code, message };
  }
}
/** Ejecuta como un rol de Supabase (anon = visitante; authenticated + id = usuaria con sesión). */
async function as<T>(role: 'anon' | 'authenticated', userId: string | null, fn: () => Promise<T>): Promise<T> {
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [userId ?? '']);
  await db.exec(`set role ${role}`);
  try {
    return await fn();
  } finally {
    await db.exec('reset role');
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE);
  await db.exec(MIGRATIONS);
  await db.exec(MIGRATIONS); // se pueden volver a correr
  await db.exec(`
    insert into auth.users values
      ('${ADMIN}', 'Duena@ProBeauty.gt', now()),
      ('${OTRA}', 'otra@correo.com', now()),
      ('${SIN_CONFIRMAR}', 'pendiente@correo.com', null);
    insert into private.admins (email) values ('duena@probeauty.gt'), ('pendiente@correo.com');
  `);
}, 60_000);

afterAll(async () => {
  await db?.close();
});

describe('visitante (tienda)', () => {
  it('lee la tienda por storefront() aunque esté vacía', async () => {
    const sf = await as('anon', null, () => value<Storefront>('select public.storefront()'));
    expect(sf.products).toEqual([]);
    expect(sf.categories).toEqual([]);
  });

  it('no puede leer ni escribir las tablas, ni llamar funciones del panel', async () => {
    await as('anon', null, async () => {
      expect((await failure('select * from public.products'))?.code).toBe('42501');
      expect((await failure('select * from public.settings'))?.code).toBe('42501');
      expect((await failure(`insert into public.categories (name, slug) values ('X', 'x')`))?.code).toBe('42501');
      expect((await failure(`select public.cloudinary_signature('{}')`))?.code).toBe('42501');
      expect((await failure(`select public.reorder_categories('{}')`))?.code).toBe('42501');
      expect((await failure('select private.require_admin()'))?.code).toBe('42501');
      expect(await value('select public.soy_admin()')).toBe(false);
    });
  });
});

describe('cuentas sin permiso', () => {
  it('otra cuenta no es administradora y las políticas la frenan', async () => {
    await as('authenticated', OTRA, async () => {
      expect(await value('select public.soy_admin()')).toBe(false);
      expect((await failure(`insert into public.categories (name, slug) values ('Labios', 'labios')`))?.code).toBe(
        '42501',
      );
      expect(await rows('select * from public.products')).toEqual([]);
      const e = await failure(`select public.reorder_categories('{}')`);
      expect(e?.code).toBe('42501');
      expect(e?.message).toMatch(/permiso/);
    });
  });

  it('un correo de la lista sin confirmar no entra', async () => {
    expect(await as('authenticated', SIN_CONFIRMAR, () => value('select public.soy_admin()'))).toBe(false);
  });

  it('los correos de administradoras se guardan en minúsculas', async () => {
    expect(await failure(`insert into private.admins (email) values ('Mayus@Correo.com')`)).not.toBeNull();
  });
});

describe('administradora (panel)', () => {
  const ids: Record<string, string> = {};

  it('entra sin importar mayúsculas en su correo', async () => {
    expect(await as('authenticated', ADMIN, () => value('select public.soy_admin()'))).toBe(true);
  });

  it('crea categorías con slug único y nombre obligatorio', async () => {
    await as('authenticated', ADMIN, async () => {
      ids.labios = await value(
        `insert into public.categories (name, slug, sort) values ('Labios', 'labios', 0) returning id`,
      );
      ids.ojos = await value(
        `insert into public.categories (name, slug, sort) values ('Ojos', 'ojos', 1) returning id`,
      );
      await value(
        `insert into public.categories (name, slug, sort, visible) values ('Oculta', 'oculta', 2, false) returning id`,
      );
      expect((await failure(`insert into public.categories (name, slug) values ('Otra', 'labios')`))?.code).toBe(
        '23505',
      );
      expect((await failure(`insert into public.categories (name, slug) values ('  ', 'vacia')`))?.code).toBe('23514');
    });
  });

  it('crea productos: solo el nombre es obligatorio y hay máximo 30 fotos', async () => {
    await as('authenticated', ADMIN, async () => {
      ids.velvet = await value(
        `insert into public.products (name, category_id, price, show_quantity, stock, images, shades, created_at)
         values ('Labial mate Velvet', $1, 85, false, 7, '{a.webp,b.webp}', '[{"name":"Lila","hex":"#c9a3e6"}]',
                 now() - interval '2 days') returning id`,
        [ids.labios],
      );
      await value(
        `insert into public.products (name, category_id, price, track_stock, show_quantity, stock, created_at)
         values ('Máscara Lift', $1, 120, true, false, 3, now() - interval '1 day') returning id`,
        [ids.ojos],
      );
      await value(`insert into public.products (name, published) values ('Borrador', false) returning id`);
      expect((await failure(`insert into public.products (name) values ('  ')`))?.code).toBe('23514');
      const fotos = (n: number) => `{${Array.from({ length: n }, (_, i) => i + 1).join(',')}}`;
      expect(
        await failure(
          `insert into public.products (name, images, published) values ('Treinta', '${fotos(30)}', false)`,
        ),
      ).toBeNull();
      await value(`delete from public.products where name = 'Treinta' returning id`);
      expect(
        (await failure(`insert into public.products (name, images) values ('Treinta y una', '${fotos(31)}')`))?.code,
      ).toBe('23514');
      expect((await failure(`insert into public.products (name, price) values ('Neg', -1)`))?.code).toBe('23514');
      expect((await failure(`insert into public.products (name, shades) values ('T', '{"a":1}')`))?.code).toBe('23514');
    });
  });

  it('al editar, updated_at se actualiza solo', async () => {
    await as('authenticated', ADMIN, async () => {
      const antes = await value<string>('select updated_at from public.products where id = $1', [ids.velvet]);
      await new Promise((r) => setTimeout(r, 15));
      await rows('update public.products set price = 90 where id = $1', [ids.velvet]);
      const despues = await value<string>('select updated_at from public.products where id = $1', [ids.velvet]);
      expect(new Date(despues).getTime()).toBeGreaterThan(new Date(antes).getTime());
    });
  });

  it('reordena categorías', async () => {
    await as('authenticated', ADMIN, async () => {
      await rows('select public.reorder_categories($1::uuid[])', [[ids.ojos, ids.labios]]);
      const orden = await rows<{ name: string }>('select name from public.categories where visible order by sort');
      expect(orden.map((r) => r.name)).toEqual(['Ojos', 'Labios']);
    });
  });

  it('actualiza la configuración, pero no crea, borra ni vacía tablas', async () => {
    await as('authenticated', ADMIN, async () => {
      await rows(`update public.settings set brand = '{"logoUrl":"","contacts":{"whatsapp":"55551234"}}' where id = 1`);
      expect((await failure('insert into public.settings (id) values (2)'))?.code).toBe('42501');
      expect((await failure('delete from public.settings'))?.code).toBe('42501');
      expect((await failure('truncate public.products'))?.code).toBe('42501');
    });
  });
});

describe('storefront()', () => {
  it('muestra solo lo publicado y visible, en orden, con las columnas de ProductRow', async () => {
    const sf = await as('anon', null, () => value<Storefront>('select public.storefront()'));
    expect(sf.categories.map((c) => c.name)).toEqual(['Ojos', 'Labios']);
    expect(sf.products.map((p) => p.name)).toEqual(['Máscara Lift', 'Labial mate Velvet']);
    expect(sf.brand.contacts?.whatsapp).toBe('55551234');
    const velvet = sf.products[1]!;
    expect(velvet.price).toBe(90);
    expect(velvet.images).toEqual(['a.webp', 'b.webp']);
    expect(velvet.shades[0]?.hex).toBe('#c9a3e6');
    expect(Object.keys(velvet).sort()).toEqual(
      [
        'benefits',
        'brand',
        'category_id',
        'compare_at_price',
        'created_at',
        'description',
        'finish',
        'how_to_use',
        'id',
        'images',
        'is_featured',
        'is_new',
        'name',
        'price',
        'published',
        'shades',
        'show_quantity',
        'size',
        'skin_type',
        'sort',
        'stock',
        'track_stock',
        'updated_at',
      ].sort(),
    );
  });

  it('las piezas viajan solo si se lleva la cuenta; mostrarlas es otra opción', async () => {
    const sf = await as('anon', null, () => value<Storefront>('select public.storefront()'));
    expect(sf.products.find((p) => p.name === 'Labial mate Velvet')?.stock).toBeNull();
    const lift = sf.products.find((p) => p.name === 'Máscara Lift');
    expect(lift?.stock).toBe(3);
    expect(lift?.track_stock).toBe(true);
    expect(lift?.show_quantity).toBe(false);
  });

  it('la migración conserva la cuenta y deja apagado mostrar cuántas quedan', async () => {
    await as('authenticated', ADMIN, async () => {
      // Así quedaba un producto antes de separar las dos opciones
      await value(
        `update public.products set track_stock = false, show_quantity = true where name = 'Máscara Lift' returning id`,
      );
    });
    // Se vuelve a correr la migración completa (debe poder repetirse)
    const file = readdirSync(DIR).find((name) => name.includes('cantidad'))!;
    await db.exec(readFileSync(DIR + file, 'utf8'));
    const [r] = (
      await db.query<{ track_stock: boolean; show_quantity: boolean }>(
        `select track_stock, show_quantity from public.products where name = 'Máscara Lift'`,
      )
    ).rows;
    expect(r).toEqual({ track_stock: true, show_quantity: false });
  });
});

describe('firma de Cloudinary', () => {
  const sign = (params: object) =>
    as('authenticated', ADMIN, () => value<Signed>('select public.cloudinary_signature($1)', [params]));

  it('sin configurar avisa con un mensaje claro', async () => {
    const e = await as('authenticated', ADMIN, () => failure(`select public.cloudinary_signature('{}')`));
    expect(e?.message).toMatch(/no está configurado/);
  });

  it('firma igual que Cloudinary, sin dejar salir el secreto', async () => {
    await db.exec(`
      insert into private.cloudinary (cloud_name, api_key) values ('demo-cloud', '123456789012345');
      insert into vault.decrypted_secrets (name, decrypted_secret) values ('cloudinary_api_secret', 'secreto-de-prueba');
    `);
    const s = await sign({
      folder: 'productos',
      format: 'webp',
      transformation: 'c_limit,w_1800,h_1800',
      notification_url: 'https://otro-sitio.com',
    });
    expect(s.params).toEqual({
      folder: 'probeauty/productos',
      format: 'webp',
      transformation: 'c_limit,w_1800,h_1800',
      timestamp: String(s.timestamp),
    });
    const toSign = Object.keys(s.params)
      .sort()
      .map((k) => `${k}=${s.params[k]}`)
      .join('&');
    expect(s.signature).toBe(
      createHash('sha1')
        .update(toSign + 'secreto-de-prueba')
        .digest('hex'),
    );
    expect(s.apiKey).toBe('123456789012345');
    expect(s.cloudName).toBe('demo-cloud');
    expect(JSON.stringify(s)).not.toContain('secreto-de-prueba');
  });

  it('rechaza carpetas raras y descarta transformaciones que no son el límite de tamaño', async () => {
    const e = await as('authenticated', ADMIN, () =>
      failure(`select public.cloudinary_signature('{"folder":"../otra"}')`),
    );
    expect(e?.message).toMatch(/Carpeta no permitida/);
    const s = await sign({ transformation: 'e_blur:2000' });
    expect(s.params.folder).toBe('probeauty');
    expect(s.params.transformation).toBeUndefined();
  });
});

describe('funciones de Supabase', () => {
  it('nadie de afuera puede llamar a rls_auto_enable()', async () => {
    for (const role of ['anon', 'authenticated'])
      expect(await value(`select has_function_privilege('${role}', 'public.rls_auto_enable()', 'execute')`)).toBe(
        false,
      );
  });
});

describe('mantenimiento', () => {
  it('borrar una categoría deja sus productos sin categoría', async () => {
    await as('authenticated', ADMIN, async () => {
      await rows(`delete from public.categories where slug = 'labios'`);
      expect(await value(`select category_id from public.products where name = 'Labial mate Velvet'`)).toBeNull();
    });
  });

  it('volver a correr las migraciones no borra datos', async () => {
    await db.exec(MIGRATIONS);
    expect(await value('select count(*)::int from public.products')).toBe(3);
    expect(await value(`select brand->'contacts'->>'whatsapp' from public.settings where id = 1`)).toBe('55551234');
  });
});
