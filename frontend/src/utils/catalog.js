import fallbackCatalog from "../fallbackCatalog";

export const mergeCatalogWithFallback = (products = []) => {
  const merged = new Map();

  [...products, ...fallbackCatalog].forEach((product) => {
    const key = product.title;
    if (!merged.has(key)) {
      merged.set(key, product);
    }
  });

  return Array.from(merged.values());
};

export const findCatalogProductById = (id, products = []) => {
  const mergedCatalog = mergeCatalogWithFallback(products);
  return mergedCatalog.find((product) => String(product._id) === String(id)) || null;
};
