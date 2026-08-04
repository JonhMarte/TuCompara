# CLAUDE.md — contexto del proyecto TúCompara

## Qué es
Web de comparación de precios (Amazon, MercadoLibre, AliExpress) con modelo
de afiliados. Cubre compra minorista y mayorista. Nombre de marca: TúCompara.
Estudio: mismo dueño que Caracolas Games (que ya tiene infraestructura en
AWS: S3 + CloudFront + Route 53).

## Estado del proyecto
Ver el checklist en `README.md` — está actualizado con lo que falta.

## Convenciones de este repo
- `frontend/` — por ahora es un mockup HTML estático de una sola página
  (sin build step, sin framework). Cuando se conecte a datos reales, el
  plan es migrar a Next.js, pero NO lo hagas todavía sin que se pida
  explícitamente — primero hay que validar el negocio.
- `backend/lambda/index.js` — función Lambda (Node.js 20.x) que consulta
  la API pública de MercadoLibre (`https://api.mercadolibre.com/sites/{SITE}/search`)
  y normaliza los resultados. El `SITE` viene de la variable de entorno
  `ML_SITE` (ej. "MLA" para Argentina). No uses scraping directo de las
  webs de las tiendas — solo APIs oficiales, por temas de ToS y baneos.
- `automation/n8n/*.json` — workflows exportados de n8n. Cualquier
  contenido para publicar (imagen, video, texto) DEBE pasar por el
  workflow de aprobación en Telegram antes de publicarse. No armar un
  camino que publique directo sin ese paso intermedio.
- Todo el código y contenido está en español (mensajes de usuario,
  nombres de campos visibles). El código interno (nombres de variables,
  comentarios técnicos) puede estar en inglés o español, mantené
  consistencia con lo que ya hay en el archivo que estés editando.

## Cosas que este proyecto explícitamente NO hace (por ahora)
- No usa scraping — solo APIs oficiales de las tiendas
- No publica contenido en redes sin aprobación humana por Telegram
- No genera video con modelos generativos desde cero — usa plantillas
  (Creatomate/Shotstack) para que sea rápido y consistente
- No tiene base de datos "real" todavía — usa Google Sheets como
  almacenamiento temporal mientras se valida el negocio

## Cuentas y credenciales
Ninguna credencial va commiteada a este repo. Las variables de entorno
sensibles (tokens de Telegram, IDs de afiliado, credenciales de AWS)
viven en la configuración de Lambda / n8n, nunca en el código.
