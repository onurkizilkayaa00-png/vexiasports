const hs = ['beINSPORTSTurkiye','beinsportsturkiye','trtspor','TRTSpor','asporcomtr','aspor','Galatasaray','GalatasaraySK','Fenerbahce','FenerbahceSK','Besiktas','BJK','BesiktasJK','Trabzonspor','exxenspor','ExxenSpor','SSportTR','ssporttr','TFF','tff','ntvspor','NTVSpor','sporxtv','BeINSPORTSTR','TivibuSpor','tabiispor','TabiiSpor','GalatasarayTV','FBTV','fenerbahcetv','BJKTV','NBAonTNT','nbaontnt','NBATV','bleacherreport','ESPNNBA','espnnba','NBAonPrime'];
for (const h of hs) {
  try {
    const r = await fetch(`https://www.youtube.com/@${h}`, { headers: { 'accept-language': 'en' } });
    const x = await r.text();
    const id = x.match(/"externalId":"(UC[\w-]{22})"/)?.[1] || x.match(/channel\/(UC[\w-]{22})/)?.[1];
    const name = x.match(/<meta property="og:title" content="([^"]+)"/)?.[1];
    const subs = x.match(/"subscriberCountText":\{"accessibility":\{"accessibilityData":\{"label":"([^"]+)"/)?.[1] || x.match(/([\d.,]+[KMB]?) subscribers/)?.[1];
    console.log('Y', r.status, h, id, name, subs);
  } catch (e) { console.log('Y ERR', h, e.message); }
}
