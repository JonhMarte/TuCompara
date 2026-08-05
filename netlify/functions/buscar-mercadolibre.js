/**
 * Netlify Function: buscar-mercadolibre
 * ------------------------------------------------------------
 * Camino alterno al workflow de n8n en Railway (que queda semi-armado
 * para retomar más adelante). Misma lógica que backend/lambda/index.js,
 * adaptada al formato de handler de Netlify Functions.
 *
 * Recibe una búsqueda del frontend (ej. "audifonos inalambricos"),
 * consulta la API pública de MercadoLibre, normaliza los resultados
 * al formato que usa el ticket de comparación de TúCompara, y los
 * devuelve ordenados de menor a mayor precio.
 *
 * Variables de entorno (configurar en Netlify → Site configuration →
 * Environment variables):
 *   ML_SITE          -> código de país, ej: "MLA" (Argentina)
 *   ML_AFFILIATE_ID  -> ID de afiliado de MercadoLibre (opcional)
 * ------------------------------------------------------------
 */

const ML_SITE = process.env.ML_SITE || "MLA";
const ML_AFFILIATE_ID = process.env.ML_AFFILIATE_ID || "";
const RESULT_LIMIT = 12;

exports.handler = async (event) => {
  try {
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

async function searchMercadoLibre(query, category) {
  const url = new URL(`https://api.mercadolibre.com/sites/${ML_SITE}/search`);
  url.searchParams.set("q", query);
  url.searchParams.set("limit", String(RESULT_LIMIT));
  if (category) url.searchParams.set("category", category);

  const res = await fetch(url.toString());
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
