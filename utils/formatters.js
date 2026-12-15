export function getVolumeCm3(product) {
  const { w, d, h } = product.dimensionsCm;
  return w * d * h;
}

export function getVolumeLiters(product) {
  return getVolumeCm3(product) / 1000;
}

export function getPricePerKg(product) {
  return product.priceUsd / (product.weightGrams / 1000);
}

export function formatWeight(grams, unitSystem = 'metric') {
  if (unitSystem === 'imperial') {
    const oz = grams / 28.3495;
    if (oz < 16) {
      return `${oz.toFixed(1)} oz`;
    }
    const lb = grams / 453.592;
    return `${lb.toFixed(2)} lb`;
  }
  if (grams < 1000) {
    return `${grams} g`;
  }
  const kg = grams / 1000;
  return `${Number.isInteger(kg) ? kg.toFixed(1) : kg.toFixed(2)} kg`;
}

export function formatDimensions(dimensionsCm, unitSystem = 'metric') {
  const { w, d, h } = dimensionsCm;
  if (unitSystem === 'imperial') {
    const toIn = (cm) => (cm / 2.54).toFixed(1);
    return `${toIn(w)}×${toIn(d)}×${toIn(h)} in`;
  }
  return `${w}×${d}×${h} cm`;
}

export function formatVolume(product, unitSystem = 'metric') {
  const liters = getVolumeLiters(product);
  if (unitSystem === 'imperial') {
    if (liters < 1) {
      const flOz = liters * 33.814;
      return `${flOz.toFixed(1)} fl oz`;
    }
    const gal = liters * 0.264172;
    return `${gal.toFixed(2)} gal`;
  }
  return `${liters.toFixed(2)} L`;
}

export function formatPrice(priceUsd) {
  return `$${priceUsd.toFixed(2)}`;
}

export function formatValueRate(product, unitSystem = 'metric') {
  const perKg = getPricePerKg(product);
  if (unitSystem === 'imperial') {
    const perLb = perKg / 2.20462;
    return `$${perLb.toFixed(2)} / lb`;
  }
  return `$${perKg.toFixed(2)} / kg`;
}

export function getMetricValue(product, key) {
  switch (key) {
    case 'weight':
      return product.weightGrams;
    case 'size':
      return getVolumeCm3(product);
    case 'price':
      return product.priceUsd;
    case 'value':
      return getPricePerKg(product);
    default:
      return 0;
  }
}

export function sortProducts(products, priorityChain) {
  return [...products].sort((a, b) => {
    for (const criterion of priorityChain) {
      const diff = getMetricValue(a, criterion.key) - getMetricValue(b, criterion.key);
      if (Math.abs(diff) > 1e-9) {
        return criterion.dir === 'asc' ? diff : -diff;
      }
    }
    return a.name.localeCompare(b.name);
  });
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
