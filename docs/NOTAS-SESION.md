# Notas de sesión — para continuar

Última actualización: 2026-08-05

## Estado del repo
- Un solo commit inicial (`2b4a121`). No hay cambios de contenido pendientes
  sin commitear (el `git status` marca todos los archivos como "modified"
  pero el diff es de 0 líneas — solo fin de línea, nada real).
- Revisé `backend/lambda/index.js`: está bien armado (valida `q`, maneja
  errores, normaliza resultados de MercadoLibre, ordena por precio, soporta
  link de afiliado). No encontré nada urgente para arreglar antes de deploy.

## Pendientes (del checklist en README.md)
1. Conectar el Lambda real al frontend (reemplazar datos de ejemplo del mockup)
2. Generador de imagen-anuncio automático
3. Generador de video-anuncio por plantilla (Creatomate/Shotstack — no generativo)
4. Estructura de categorías y subcategorías
5. Accesos a Amazon PA-API, Meta Business API, TikTok for Business

## Sugerencia de próximo paso (de docs/PROMPT-CODE.md)
- Preparar el proyecto con Serverless Framework o AWS SAM para deploy del
  Lambda (en vez de subir a mano por consola AWS).
- Cuando se conecte Amazon como segunda fuente, replicar el mismo patrón
  de normalización que ya usa MercadoLibre, para que el frontend no cambie.

## Recordatorios de CLAUDE.md
- No migrar `frontend/` a Next.js todavía (sin pedido explícito).
- Solo APIs oficiales, nada de scraping.
- Nada se publica sin pasar por aprobación en Telegram (n8n).
- No tocar los JSON de `automation/n8n/*` a mano — se editan desde la
  interfaz de n8n.
- Sin credenciales en el repo.

## Avance — conectar Lambda al frontend
Se eligió esta opción y quedó hecha del lado del código:
- `frontend/tucompara-mockup.html` ahora tiene `buscarProductos()` y
  `renderTicket()`, conectadas al botón "COMPARAR" y a Enter, con estado
  "BUSCANDO…" y manejo de error.
- Falta un solo paso manual: desplegar el Lambda a AWS (Claude no tiene
  acceso a la cuenta de AWS) y pegar la URL de API Gateway en la constante
  `API_URL` (línea con `const API_URL = ""`) del mockup.
- Actualicé `backend/lambda/README.md` y el checklist de `README.md` para
  reflejar esto.

## Avance — n8n para testear antes de migrar a AWS
Decisión: en vez de desplegar el Lambda directo a AWS, primero se prueba
el flujo con un n8n self-hosted (gratis, incluye API — a diferencia del
trial de n8n Cloud que no la habilita). Cuando el negocio esté validado,
se migra a AWS.

- n8n desplegado en Railway (template "n8n Single Node"), proyecto
  **TuComparas**, servicio **n8n**. Deploy en estado SUCCESS.
- Dominio elegido: `n8n.tucomparas.com` (subdominio — se deja `www` libre
  para el sitio real más adelante).
- Conector de Railway conectado en esta sesión (cuenta jonhmarte /
  10jonathanmarte@gmail.com). Puedo ver/gestionar el proyecto directo.
- `WEBHOOK_URL` está *temporalmente* en el dominio que genera Railway
  (`https://n8n-production-6d86.up.railway.app/`) porque el dominio propio
  todavía no tiene el CNAME cargado en Route53.

### Pendiente (paso manual del usuario)
1. Railway → servicio n8n → Settings → Networking → Custom Domain →
   agregar `n8n.tucomparas.com` → copiar el target de CNAME que da Railway.
2. Route53 → crear registro CNAME `n8n` → ese target.
3. Avisar para que yo cambie `WEBHOOK_URL` a `https://n8n.tucomparas.com/`
   y dispare el redeploy.
4. Una vez n8n accesible, armar ahí el workflow que reemplaza al Lambda
   (webhook → HTTP Request a la API de MercadoLibre → normalizar →
   responder), mismo formato de salida que ya espera el frontend.

## Para retomar mañana
Seguir con los pasos 1–4 de arriba. Después de eso, decidir entre (a)
migrar esto a AWS Lambda una vez validado, o (b) avanzar en generador de
imagen/video-anuncio.

## Decisiones de negocio (para no perder el hilo)
- Lanzamiento multi-país desde el arranque: Argentina, España, Italia y
  Estados Unidos (no solo Argentina). Afecta a futuro: manejo de `ML_SITE`
  por país en MercadoLibre, y qué tiendas conviene sumar en cada mercado
  (Adidas/Nike/Reebok aplican a los 4; MercadoLibre solo tiene sentido en
  Argentina — para ES/IT/US habrá que evaluar otras fuentes locales).
- Inscripción en programa de afiliados de Adidas: **rechazada** (Adidas US
  vía Impact.com, auto-rechazo — probablemente por no tener sitio publicado
  y/o desajuste de país). Ningún otro programa da alta el mismo día
  (AliExpress 1-2 días, Amazon pide ventas previas) — MercadoLibre sigue
  siendo la única chance de tener algo funcionando "hoy".

## Estado del workflow "Buscador MercadoLibre" (n8n)
- Nodos: Webhook → Query válido (IF) → [true: Obtener token ML → Buscar en
  MercadoLibre → Normalizar resultados → Responder OK] / [false: Responder
  error].
- "Obtener token ML": POST a https://api.mercadolibre.com/oauth/token,
  grant_type=client_credentials, usa `$env.ML_CLIENT_ID` y
  `$env.ML_CLIENT_SECRET` (variables de Railway).
- "Buscar en MercadoLibre": header `Authorization: Bearer <access_token>`
  ya conectado al output del paso anterior.
- Probado end-to-end con datos simulados (pin data) — estructura OK.
- Prueba real (execution id 2) falló con 403 porque todavía no existe
  `ML_CLIENT_SECRET` en Railway — es el único paso manual que falta.
- Frontend: `API_URL` en `tucompara-mockup.html` ya apunta a
  `https://n8n-production-6d86.up.railway.app/webhook/buscador-mercadolibre`
  (cambiar a `https://n8n.tucomparas.com/...` cuando el dominio propio
  verifique).
- El alcance de tiendas se amplía más allá de Amazon/MercadoLibre/AliExpress:
  también tiendas verticales de indumentaria/deportivo (Adidas, Nike,
  Reebok, etc.). Mismo patrón que MercadoLibre: buscar si cada una tiene
  API/feed de afiliados oficial antes de integrar — nunca scraping directo
  (regla ya existente en CLAUDE.md).
- Monetización: NO se puede inflar el precio mostrado respecto al real de
  la tienda (sería publicidad engañosa — el checkout ocurre en la tienda,
  no en TúCompara). Vías válidas: comisión de afiliado (ya contemplada),
  publicidad en la página, y listados patrocinados (marcados como tales).
  La sección mayoreo es la única parte donde un margen propio tendría
  sentido, porque ahí TúCompara compraría al proveedor y revendería
  (negocio distinto al comparador minorista — implica facturación,
  logística, devoluciones). Sin decisión tomada, queda para más adelante.

## Frontend desplegado en Netlify
- Sitio publicado en `https://tucomparas.netlify.app` (deploy verificado
  OK — "Site is live").
- Pendiente: conectar dominio propio `tucomparas.com` cuando esté listo
  (hoy el foco de dominio propio está puesto en `n8n.tucomparas.com` para
  Railway — ver sección de arriba).

## Amazon Associates / API — ACTUALIZADO 2026-08-06 (investigado con WebSearch)
- Se puede pedir el alta en Amazon Associates dando la URL del sitio:
  `https://tucomparas.netlify.app`.
- **PA-API v5 (la API vieja) fue retirada por Amazon el 15 de mayo de 2026**
  — ya no existe. La reemplazó la **Creators API** (auth por OAuth con
  Client ID/Secret, ya no el viejo AWS Signature V4).
- Requisitos de la Creators API (más estrictos que antes):
  - Alta inicial: 3 ventas calificadas en los primeros 180 días (igual que
    antes).
  - **Requisito continuo nuevo**: 10 ventas calificadas en los últimos 30
    días para poder seguir usando la API. Si un mes no se llega, el acceso
    se revoca temporalmente (se restaura ~2 días después de la próxima
    venta enviada).
  - Es por país/marketplace separado — 10 ventas en amazon.com NO habilita
    amazon.es ni amazon.it. Hay que cumplir el umbral en cada mercado
    (relevante para el plan multi-país AR/ES/IT/US).
  - Sin costo de uso de la API en sí.
- Mientras no haya ventas: Amazon solo puede sumarse con enlaces de
  afiliado manuales (sin búsqueda automática de producto/precio) — el
  problema del huevo y la gallina (necesitás ventas para tener API, API
  para automatizar ventas) sigue vigente.
- **Alternativa evaluada**: **Canopy API** (canopyapi.co) — API de terceros,
  sin aprobación previa, sin requisito de ventas, $0.01/request (100
  gratis/mes), cubre 12+ marketplaces incluyendo Amazon. No es scraping
  (es una API), pero tampoco es la fuente oficial de Amazon — evaluar si
  vale la pena pagarla para tener Amazon ya funcionando en vez de esperar.
- Se gestiona en: Amazon Associates → Creators API
  (`affiliate-program.amazon.com/creatorsapi/docs`).

## Tiendas candidatas a sumar (para evaluar API/feed oficial antes de integrar)
Regla de siempre (CLAUDE.md): solo API o feed de afiliados oficial, nunca
scraping directo.

- **Fáciles / API pública en vivo:**
  - AliExpress Affiliate API (ya contemplada, alta rápida, cubre AR/ES/IT/US)
  - eBay Partner Network (EPN) + Browse/Finding API (cubre los 4 países)
  - Best Buy API (`developer.bestbuy.com`) — solo US, abierta sin exigir
    ventas previas
- **Con traba tipo Amazon (piden ventas u homologación previa):**
  - Amazon PA-API (ver aclaración arriba)
- **Vía redes de afiliados (dan datafeed CSV/XML descargable, NO API en
  vivo — requiere cron/workflow n8n que actualice el catálogo periódicamente,
  ej. guardado en el Google Sheets que ya se usa de storage temporal):**
  - Awin y CJ Affiliate — ahí suelen estar Adidas, Reebok, El Corte Inglés (ES)
  - Rakuten Advertising — Nike suele estar acá en varios mercados
  - Impact — mismo lugar donde Adidas US rechazó el alta
- **Por confirmar (sin certeza de si tienen API en vivo o solo datafeed —
  hay que revisar directo en su portal de afiliados antes de prometer nada):**
  - Temu — tiene programa de afiliados (directo y también vía Impact según
    región), fuerte en US y Europa, no tanto en Argentina
  - Zalando — programa de afiliados vía Awin/Partnerize, fuerte en ES/IT
  - El Corte Inglés (España) — vía Awin

## BLOQUEO NUEVO (2026-08-08): sin acceso a la cuenta de MercadoLibre
No se puede entrar a developers.mercadolibre.com para conseguir
`ML_CLIENT_SECRET` — la cuenta de MercadoLibre tiene 2FA/verificación por
un número de teléfono que ya no se usa. Hay que hacer recuperación de
cuenta (por email si MercadoLibre lo ofrece, o verificación de identidad
con foto de DNI) directamente en el sitio de MercadoLibre — esto es un
paso 100% manual del usuario, no se puede acelerar desde acá. Mientras
tanto, el buscador de MercadoLibre (vía Netlify Function o Railway/n8n)
sigue bloqueado. Retomar otra parte del proyecto mientras se resuelve.

## Para retomar mañana (2026-08-06) — EMPEZAR ACÁ
El buscador de MercadoLibre vía Netlify Functions está armado y desplegado,
pero da error 500 porque faltan las credenciales OAuth. Único paso pendiente:

1. Conseguir/confirmar `ML_CLIENT_ID` y `ML_CLIENT_SECRET` (app registrada en
   developers.mercadolibre.com). El `ML_CLIENT_ID` ya existe como variable en
   Railway (servicio n8n, proyecto TuComparas) pero Claude no pudo leer su
   valor real vía el conector de Railway (solo devuelve nombres de variables,
   no valores, con esta conexión OAuth) — hay que pasarlo directo en el chat,
   o copiarlo desde Railway → servicio n8n → Variables.
2. Con ambos valores, correr (desde `TuComparasWeb`, con `netlify` CLI ya
   logueado y la carpeta ya linkeada):
   ```
   netlify env:set ML_CLIENT_ID "valor"
   netlify env:set ML_CLIENT_SECRET "valor"
   ```
3. Redeploy (un `netlify deploy --prod` o cualquier push dispara uno nuevo,
   ya que el sitio está conectado al repo de GitHub).
4. Probar: `https://tucomparas.netlify.app/api/buscar-mercadolibre?q=auriculares`
   debería devolver JSON con resultados en vez de error 500.
5. Si funciona, probar el flujo completo desde el sitio (`tucomparas.netlify.app`,
   ya no da 404 en la raíz — se arregló con `netlify.toml`).

## Camino alterno al backend: Netlify Functions (Railway/n8n queda pausado)
Decisión: en vez de resolver el bloqueo de `ML_CLIENT_SECRET` en Railway, se
armó un camino alterno usando Netlify Functions para no tocar el setup de
Railway/n8n (queda semi-armado, para retomarlo más adelante si conviene).

- CORRECCIÓN (probado más tarde en la misma sesión): la API de búsqueda de
  MercadoLibre SÍ requiere OAuth — da 403 sin token, confirmado con curl
  directo (no era un tema de IP de Netlify). El Lambda original
  (`backend/lambda/index.js`) nunca se había probado en vivo, por eso no
  tenía el paso de token. La función de Netlify ya se corrigió para pedir
  el token OAuth igual que hacía n8n — ver sección "Para retomar mañana".
- Nueva función: `netlify/functions/buscar-mercadolibre.js` — misma lógica
  que el Lambda, adaptada al formato de handler de Netlify Functions
  (prácticamente el mismo formato que AWS Lambda, así que se reutilizó casi
  todo el código).
- `netlify.toml` agregado en la raíz: define `publish = "frontend"`,
  `functions = "netlify/functions"`, redirect de `/` → `/tucompara-mockup.html`
  (el sitio daba 404 en la raíz porque el archivo no se llama `index.html`),
  y redirect de `/api/*` → `/.netlify/functions/:splat`.
- `frontend/tucompara-mockup.html`: `API_URL` ahora apunta a
  `/api/buscar-mercadolibre` (relativo, mismo dominio del sitio).
- Sitio Netlify (`tucomparas`, id `95dab2a9-8bd1-47fb-8889-9ec70837d7f7`) está
  conectado al repo de GitHub → cada push a `master` dispara un deploy
  automático, no hace falta `netlify deploy` manual.
- Carpeta local enlazada con `netlify link` (cuenta CaracolasGames /
  caracolagames@gmail.com).
- Railway/n8n queda intacto tal como estaba (workflow armado, falta
  `ML_CLIENT_SECRET`) — no se tocó nada ahí, se retoma cuando se decida
  migrar a esa arquitectura o a AWS.

### Cobertura sugerida por país
- **Argentina:** MercadoLibre es la única fuente sólida hoy.
- **España/Italia:** AliExpress + evaluar Zalando y El Corte Inglés (Awin).
- **US:** AliExpress + Best Buy (fácil) + Walmart (vía Impact, datafeed) +
  Amazon a futuro (cuando se cumplan las 3 ventas).
