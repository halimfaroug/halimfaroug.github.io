/* Privacy-conscious visit counts: no progress or answers are sent.
   Cloudflare is used on GitHub Pages; Vercel Web Analytics is used on the Vercel site.
   Both are disabled when the browser requests Do Not Track. */
(function(){
  try{
    if(navigator.doNotTrack==='1'||window.doNotTrack==='1')return;
    var host=location.hostname,s=document.createElement('script');
    s.defer=true;
    if(host==='halimfaroug.github.io'){
      s.src='https://static.cloudflareinsights.com/beacon.min.js';
      s.setAttribute('data-cf-beacon',JSON.stringify({token:'05680218650941c5bf914010e6d312f7'}));
    }else if(host==='learning-journeys-sa.vercel.app'){
      window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
      s.src='/_vercel/insights/script.js';
    }else return;
    document.head.appendChild(s);
  }catch(e){}
})();
