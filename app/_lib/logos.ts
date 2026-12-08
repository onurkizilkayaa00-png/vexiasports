// ESPN'deki eski logoların yerine güncel olanlar (ör. Galatasaray 5 yıldızlı arma).
const OWN: [RegExp, string][] = [
  [/https?:\/\/a\.espncdn\.com\/(?:combiner\/i\?img=\/)?i\/teamlogos\/soccer\/500(?:-dark)?\/432\.png(?:[^"\\]*)?/g, '/logos/galatasaray.png'],
];
export const fixLogos = (text: string) => OWN.reduce((t, [re, to]) => t.replace(re, to), text);
export const fixLogo = (u?: string) => (u ? fixLogos(u) : u);
