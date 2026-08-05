/**
 * Netlify Function: buscar-mercadolibre
 * ------------------------------------------------------------
 * Camino alterno al workflow de n8n en Railway (que queda semi-armado
 * para retomar más adelante). Misma lógica que backend/lambda/index.js,
 * adaptada al formato de handler de Netlify Functions.
 *
 * Recibe una búsqueda del frontend (ej. "audifonos inalambricos"),
 * consulta la API de MercadoLibre, normaliza los resultados al formato
 * que usa el ticket de comparación de TúCompara, y los devuelve
 * ordenados de menor a mayor precio.
 *
 * IMPORTANTE: la búsqueda de MercadoLibre da 403 sin autenticar (se
 * confirmó probando directo, sin pasar por Netlify) — hace falta un
 * token OAuth (grant_type=client_credentials), igual que en el workflow
 * de n8n. El texto viejo de este archivo asumía que no hacía falta;
 * era incorrecto.
 *
 * Variables de entorno (configurar en Netlify → Site configuration →
 * Environment variables):
 *   ML_CLIENT_ID     -> App ID de tu aplicación en developers.mercadolibre.com
 *   ML_CLIENT_SECRET -> Secret key de esa misma app
 *   ML_SITE          -> código de país, ej: "MLA" (Argentina)
 *   ML_AFFILIATE_ID  -> ID de afiliado de MercadoLibre (opcional)
 * ------------------------------------------------------------
 */

const ML_SITE = process.env.ML_SITE || "MLA";
const ML_CLIENT_ID = process.env.ML_CLIENT_ID || "";
const ML_CLIENT_SECRET = process.env.ML_CLIENT_SECRET || "";
const ML_AFFILIATE_ID = process.env.ML_AFFILIATE_ID || "";
const RESULT_LIMIT = 12;

exports.handler = async (event) => {
  try {
    if (!ML_CLIENT_ID || !ML_CLIENT_SECRET) {
      return respond(500, {
        error: "Faltan ML_CLIENT_ID / ML_CLIENT_SECRET en las variables de entorno de Netlify.",
      });
    }

    const query = event.queryStringParameters?.q;

    if (!query || query.trim().length < 2) {
      return respond(400, { error: "Falta el parámetro 'q' o es muy corto." });
    }

    const category = event.queryStringParameters?.category; // opcional

    const products = await searchMercadoLibre(query, category);

    return respond(200, {
      query,
      count: products.length,
      updatedAt: new Date().toISOString(),
      results: products,
    });
  } catch (err) {
    console.error("Error en buscar-mercadolibre:", err);
    return respond(500, { error: "No se pudo completar la búsqueda." });
  }
};

async function getAccessToken() {
  const res = await fetch("https://api.mercadolibre.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: ML_CLIENT_ID,
      client_secret: ML_CLIENT_SECRET,
    }),
  });
  if (!res.ok) {
    throw new Error(`Token de MercadoLibre respondió ${res.status}`);
  }
  const data = await res.json();
  return data.access_token;
}

async function searchMercadoLibre(query, category) {
  const accessToken = await getAccessToken();

  const url = new URL(`https://api.mercadolibre.com/sites/${ML_SITE}/search`);
  url.searchParams.set("q", query);
  url.searchParams.set("limit", String(RESULT_LIMIT));
  if (category) url.searchParams.set("category", category);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(`MercadoLibre respondió ${res.status}`);
  }
  const data = await res.json();

  const normalized = (data.results || []).map(normalizeProduct);

  normalized.sort((a, b) => a.price - b.price);
  if (normalized.length > 0) normalized[0].isBestPrice = true;

  return normalized;
}

function normalizeProduct(item) {
  return {
    id: item.id,
    store: "mercadolibre",
    storeName: "MercadoLibre",
    title: item.title,
    price: item.price,
    currency: item.currency_id,
    rating: item.seller?.seller_reputation?.transactions?.ratio ?? null,
    freeShipping: item.shipping?.free_shipping ?? false,
    image: item.thumbnail?.replace("http://", "https://"),
    category: item.category_id,
    url: buildAffiliateLink(item.permalink),
    isBestPrice: false,
  };
}

function buildAffiliateLink(permalink) {
  if (!ML_AFFILIATE_ID) return permalink;
  const separator = permalink.includes("?") ? "&" : "?";
  return `${permalink}${separator}matt_tool=${ML_AFFILIATE_ID}`;
}

function respond(statusCode, bodyObj) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
    body: JSON.stringify(bodyObj),
  };
}
