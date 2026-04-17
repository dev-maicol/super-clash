# Super Clash

Aplicación **Next.js** (plantilla [Sakai / PrimeReact](https://github.com/primefaces/sakai-react)) con **Supabase** (auth email/contraseña + tablas) para administrar usuarios y clanes, y consultar la **API oficial de Clash of Clans** usando el **proxy de RoyaleAPI** (útil cuando no tienes IP fija para la whitelist de Supercell).

## ¿Es posible desplegarlo gratis?

Sí, con matices razonables:

| Pieza | Opción gratuita típica |
|--------|-------------------------|
| Frontend | [Vercel](https://vercel.com) (hobby) |
| Auth + base de datos | [Supabase](https://supabase.com) (tier free) |
| API CoC | Clave gratuita en [developer.clashofclans.com](https://developer.clashofclans.com); tráfico sujeto a límites de Supercell |
| Proxy IP | [RoyaleAPI proxy](https://docs.royaleapi.com/proxy.html): añades la IP que indiquen en la documentación a la whitelist del portal CoC y llamas a `https://cocproxy.royaleapi.dev` en lugar de `https://api.clashofclans.com` |

## Configuración rápida

1. Crea un proyecto en Supabase y ejecuta el SQL de `supabase/schema.sql` en el **SQL Editor**.
2. En **Authentication → Providers**, habilita email (y confirma si quieres confirmación por correo).
3. Copia `.env.example` a `.env.local` y rellena las variables.
4. Crea un usuario (registro en `/auth/register` o desde el panel de Supabase). Para el **primer super administrador**, en SQL:

```sql
update public.profiles
set role = 'super_admin'
where id = 'UUID_DEL_USUARIO';
```

5. Obtén un token en el [portal de desarrolladores de CoC](https://developer.clashofclans.com) y añade a la whitelist la IP del proxy según la [documentación de RoyaleAPI](https://docs.royaleapi.com/proxy.html).
6. Instalación y desarrollo:

```bash
npm install
npm run dev
```

Abre `http://localhost:3000` → te redirige al login si no hay sesión.

## Tema claro / oscuro y color Sakai

- En el **topbar** hay un atajo sol/luna (alterna par claro/oscuro del tema Lara actual).
- El botón **engranaje** abre el panel Sakai completo: escala, modo de menú y **múltiples paletas** (PrimeOne, Bootstrap, Material, etc.).
- La selección se guarda en `localStorage` (`superclash-layout`).

## Estructura relevante

- `middleware.ts` — sesión Supabase y rutas protegidas.
- `app/api/coc/query` — consultas CoC solo en servidor (token no expuesto).
- `app/api/admin/users` — CRUD de usuarios vía **service role** (solo `super_admin`).
- `supabase/schema.sql` — tablas `profiles`, `clans`, `wars`, `leagues`, `capitals` y RLS.

## Despliegue en Vercel

Importa el repo, define las mismas variables de entorno que en `.env.local` (incluidas `SUPABASE_SERVICE_ROLE_KEY` y `COC_API_TOKEN` como variables reservadas al servidor), y conecta el dominio de Supabase en **Authentication → URL configuration** con la URL de producción.
