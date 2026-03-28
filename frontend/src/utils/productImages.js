import fallbackCatalog from "../fallbackCatalog";

const FALLBACK_IMAGE_BY_TITLE = Object.fromEntries(
  fallbackCatalog.map((product) => [product.title, product])
);

export const getProductImageSrc = (product, side = "front") => {
  const fallbackProduct = FALLBACK_IMAGE_BY_TITLE[product?.title];

  if (side === "back") {
    if (product?.localBackImg) {
      return product.localBackImg;
    }

    if (fallbackProduct?.localBackImg) {
      return fallbackProduct.localBackImg;
    }

    if (product?.backImg) {
      return `${import.meta.env.VITE_API_IMAGE}/${product.backImg}`;
    }

    if (fallbackProduct?.backImg) {
      return `${import.meta.env.VITE_API_IMAGE}/${fallbackProduct.backImg}`;
    }

    return getProductImageSrc(product, "front");
  }

  if (product?.localFrontImg) {
    return product.localFrontImg;
  }

  if (fallbackProduct?.localFrontImg) {
    return fallbackProduct.localFrontImg;
  }

  if (product?.frontImg) {
    return `${import.meta.env.VITE_API_IMAGE}/${product.frontImg}`;
  }

  if (fallbackProduct?.frontImg) {
    return `${import.meta.env.VITE_API_IMAGE}/${fallbackProduct.frontImg}`;
  }

  return "";
};
