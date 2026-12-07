// Para gösterimi (istemci ve sunucu ortak): €1.2bn / €45m / €800k
export const money = (v?: number, cur = '€') => {
  if (!v) return '';
  if (v >= 1e9) return `${cur}${(v / 1e9).toFixed(2).replace(/\.?0+$/, '')}bn`;
  if (v >= 1e6) return `${cur}${(v / 1e6).toFixed(v >= 1e8 ? 0 : 1).replace(/\.0$/, '')}m`;
  if (v >= 1e3) return `${cur}${Math.round(v / 1e3)}k`;
  return `${cur}${v}`;
};
