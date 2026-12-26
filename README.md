# Maleta Lista — Beta 0.7.3
Migración del prototipo V2.0.1 (Site original intacto, commit 11959df514570b3ed03421ec28648cd0943a9430). Se mantienen render WebGL, stickers, escenarios, efectos de audio y animaciones originales. Los ejemplos son exclusivamente ficticios y locales.

## Despliegue Cloudflare Workers (Free)
1. En Cloudflare, **Workers & Pages → Create application → Import a repository**. Autoriza GitHub para este repositorio y selecciona `cenovaconsultores/maleta-lista`.
2. Selecciona rama `main`, raíz del repositorio, sin build adicional y comando de despliegue `npx wrangler deploy`. Conserva Workers Free. El archivo wrangler.jsonc declara los archivos estáticos y Worker.
3. En el panel Turnstile crea un widget Managed gratuito, con hostname exacto de tu URL `maleta-lista.<subdomain>.workers.dev`. Si la URL aún no existe, créala antes de configurar el widget.
4. En Settings → Variables and Secrets del Worker, añade **SUPABASE_SECRET_KEY** (secret key de Supabase o legacy service_role), **TURNSTILE_SECRET_KEY** (secret del widget), **TURNSTILE_SITE_KEY** (site key público). Nunca guardar las claves en GitHub ni pegarlas en chats. La URL del proyecto está configurada en wrangler.jsonc.
5. Ejecuta deploy/redeploy. No compartas la URL antes de la prueba de punta a punta. La aplicación falla cerrada si faltan claves.
6. La base de datos conectada ya recibió schema.sql y hardening.sql; no volver a ejecutarlos sobre esa base. Para una base nueva, aplicar ambos en orden.

## Seguridad
- Sin registro: código público aleatorio de 10 caracteres y código privado de 26 caracteres (130 bits). Se guarda únicamente SHA-256 de la clave en DB; el navegador guarda la clave de propietario en sessionStorage por sesión. Guarda ambos códigos de forma segura; no existe recuperación automática. No incluir código privado en URL.
- Mensajes/remitentes sólo se devuelven a propietario autenticado tras medianoche local del 1 de enero de 2027 y apertura. Fecha calculada en Postgres; no depende del reloj del cliente. Cierre de envíos atómico con bloqueo de fila. La vista pública y el X-ray muestran sólo objetos y metadatos permitidos.
- DB: RLS + revocación de permisos directos a anon/authenticated; RPC invoker con permisos exclusivamente service_role y controles de acceso. Las claves de servidor quedan en Cloudflare, nunca en los assets. Un administrador de la base de datos tiene acceso privilegiado; esto no es cifrado de extremo a extremo.
- Turnstile server-side obligatorio en creación y envío; verificación en la pantalla de recuperación, hostname y acción vinculados al token. Las operaciones del propietario requieren una clave de alta entropía; no dependen de CAPTCHA como autenticación. Origin same-site, límites de entrada, respuestas API no-cache, CSP, sin telemetría de los mensajes.
- No se impone límite de regalos por tipo de equipaje. Free tiene cuotas y no debe considerarse protección ilimitada contra tráfico abusivo. Antes de difusión pública, monitorizar cuotas y considerar límites de solicitudes adicionales y políticas de privacidad/moderación.

## Pruebas
`node --test tests/worker.test.mjs` y `node tests/texture.test.cjs`.
`tests/database.sql` se ejecuta en SQL Editor como admin en transacción con rollback; prueba RLS, permisos, apertura por zonas horarias, envío y lectura prematura, cierre y aislamiento.
Prueba E2E final (requiere despliegue): crear maleta, copiar enlace público, abrirlo en incógnito/dispositivo B, enviar regalo, volver a dispositivo A, actualizar, confirmar sellado y que recuperación por código funciona. Nunca cambiar el reloj ni los datos de maletas reales; usar la prueba SQL para verificar la frontera de Año Nuevo.

## Beta 0.7.3
Interfaz ES/EN, regalos coherentes, exportación de recuerdos con fondo desenfocado a resolución completa, menú de compartir imagen y copiar enlace. La migración de nuevos tipos conserva las postales antiguas y no modifica las políticas RLS.

### Pages public address (Beta 0.7.4)
Create a Cloudflare Pages Git project named `maletalista`, repository `cenovaconsultores/maleta-lista`, production branch `main`, framework None, root `pages`, build command `node build.mjs`, output `dist`. The Pages Wrangler configuration binds `MALETA_API` to the existing `maleta-lista` Worker; no duplicate Supabase or Turnstile secrets are needed. Add `maletalista.pages.dev` to the existing Turnstile widget's allowed hostnames, retaining the old hostname. Disable preview builds; API access is restricted to the exact production hostname. Keep the original Worker and its old URL active for existing public and owner links. Verify the Pages site, /api/config, and a full create/send test before sharing the new domain.

### Anonymous country totals (administrative SQL)
For new suitcases, Cloudflare's edge country code is saved in `ml_cases.creator_country` (NULL when unknown). It is not included in the suitcase design or API responses. No IP, exact location, or city is added to the database. Country describes connection location, not nationality. In Supabase SQL Editor:

```sql
select coalesce(creator_country,'UNKNOWN') as country,
       count(*) as suitcases
from public.ml_cases
group by 1
order by 2 desc;
```
