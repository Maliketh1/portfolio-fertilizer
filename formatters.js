const faDigits = new Intl.NumberFormat('fa-IR', { useGrouping: false });
const faNumber = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 });

export function toPersianDigits(value) {
  return String(value).replace(/\d/g, (d) => faDigits.format(Number(d)));
}

export function formatFaNumber(value, fractionDigits) {
  if (typeof fractionDigits === 'number') {
    const fixed = Number(value).toFixed(fractionDigits);
    const cleaned = fixed.replace(/\.0+$/, '').replace(/(\.\d*?[1-9])0+$/, '$1');
    return toPersianDigits(cleaned.replace('.', '٫'));
  }
  return faNumber.format(value);
}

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
      return `${formatFaNumber(oz, 1)} اونس`;
    }
    const lb = grams / 453.592;
    return `${formatFaNumber(lb, 2)} پوند`;
  }
  if (grams < 1000) {
    return `${formatFaNumber(grams, 0)} گرم`;
  }
  const kg = grams / 1000;
  return `${formatFaNumber(kg, Number.isInteger(kg) ? 0 : 2)} کیلوگرم`;
}

export function formatDimensions(dimensionsCm, unitSystem = 'metric') {
  const { w, d, h } = dimensionsCm;
  if (unitSystem === 'imperial') {
    const toIn = (cm) => formatFaNumber(cm / 2.54, 1);
    return `${toIn(w)}×${toIn(d)}×${toIn(h)} اینچ`;
  }
  return `${formatFaNumber(w, 1)}×${formatFaNumber(d, 1)}×${formatFaNumber(h, 1)} سانتی‌متر`;
}

export function formatVolume(product, unitSystem = 'metric') {
  const liters = getVolumeLiters(product);
  if (unitSystem === 'imperial') {
    if (liters < 1) {
      const flOz = liters * 33.814;
      return `${formatFaNumber(flOz, 1)} اونس مایع`;
    }
    const gal = liters * 0.264172;
    return `${formatFaNumber(gal, 2)} گالن`;
  }
  return `${formatFaNumber(liters, 2)} لیتر`;
}

export function formatPrice(priceUsd) {
  return `${formatFaNumber(priceUsd, 2)} دلار`;
}

export function formatValueRate(product, unitSystem = 'metric') {
  const perKg = getPricePerKg(product);
  if (unitSystem === 'imperial') {
    const perLb = perKg / 2.20462;
    return `${formatFaNumber(perLb, 2)} دلار / پوند`;
  }
  return `${formatFaNumber(perKg, 2)} دلار / کیلوگرم`;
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
    return a.name.localeCompare(b.name, 'fa');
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
