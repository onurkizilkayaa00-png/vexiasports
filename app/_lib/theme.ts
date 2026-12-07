// Sayfa açılırken (boyamadan önce) kayıtlı temayı (koyu/açık) uygulayan küçük betik. Ana sayfayla aynı anahtar.
export const THEME_BOOT = `try{if(localStorage.getItem('sp-theme')==='dark'){var e=document.currentScript&&document.currentScript.parentElement;e&&e.classList.add('dk')}}catch(e){}`;
