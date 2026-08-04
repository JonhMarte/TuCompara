# Aprobación por Telegram — guía de configuración

## 1. Crear el bot

1. En Telegram, buscá **@BotFather** y abrile chat
2. Mandale `/newbot`
3. Ponele nombre (ej. "TúCompara Bot") y username (debe terminar en `bot`, ej. `tucompara_bot`)
4. Te va a dar un **token** tipo `123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ` — guardalo, es tu `TELEGRAM_API_TOKEN`

## 2. Crear el grupo y agregar el bot

1. Creá un grupo de Telegram (puede ser solo vos, o vos + tu equipo)
2. Agregá el bot al grupo como miembro
3. **Importante:** en @BotFather, mandale `/setprivacy` a tu bot → elegí tu bot → **Disable** (si no, el bot no puede leer mensajes/botones del grupo)

## 3. Obtener el ID del grupo (`TELEGRAM_GROUP_ID`)

1. Mandá cualquier mensaje en el grupo
2. Abrí en el navegador:
   `https://api.telegram.org/bot<TU_TOKEN>/getUpdates`
3. Buscá `"chat":{"id":-1001234567890` en la respuesta — ese número negativo es tu `TELEGRAM_GROUP_ID`

## 4. Configurar credencial en n8n

1. n8n → Credenciales → Nueva → **Telegram API**
2. Pegá el token de @BotFather
3. Guardá — esta es la credencial que reemplaza `TU_CREDENCIAL_TELEGRAM` en los dos workflows

## 5. Importar los workflows

1. n8n → Workflows → Import from File
2. Subí `n8n-01-enviar-aprobacion-telegram.json`
3. Repetí con `n8n-02-recibir-aprobacion-y-publicar.json`
4. En cada uno, reemplazá:
   - `TU_CREDENCIAL_TELEGRAM` → tu credencial real
   - `TU_ID_DE_GOOGLE_SHEET` → el ID de tu hoja (está en la URL del Sheet)
   - `TU_CREDENCIAL_GOOGLE` → tu credencial de Google Sheets
   - `TU-ENDPOINT-DE-PUBLICACION` → cuando tengas la API de Meta/TikTok lista

## 6. Variable de entorno

En la configuración de tu instancia de n8n, agregá:
`TELEGRAM_GROUP_ID = -1001234567890` (el que sacaste en el paso 3)

## 7. La hoja de Google Sheets necesita estas columnas

`id | tipo | producto | imagenUrl | estado | telegramMessageId | fecha`

## Cómo se prueba

1. Activá ambos workflows en n8n (toggle arriba a la derecha)
2. Mandale un POST de prueba al webhook del workflow 1:
```
POST https://TU-N8N/webhook/contenido-listo
{
  "id": "test-001",
  "tipo": "imagen",
  "productoNombre": "Audífonos ANC Pro",
  "imagenUrl": "https://via.placeholder.com/600x400",
  "texto": "Mejor precio de la semana"
}
```
3. Debería llegarte el mensaje al grupo de Telegram con los dos botones
4. Al tocar uno, el workflow 2 se dispara solo y te confirma en el mismo chat
