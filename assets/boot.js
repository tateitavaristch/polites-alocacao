// POLITES Vivo: dados por fetch de data/*.json (fonte da verdade versionada).
  // Fallback: arquivos data/*_data.js gerados pelos coletores (abrir do disco).
  window.POLITES_MANIFEST = null; window.POLITES_CARTEIRA = null; window.POLITES_MODO_DADOS = 'carregando';
  async function politesFetchJson(url){ const r = await fetch(url + '?t=' + Date.now()); if(!r.ok) throw new Error(url+' '+r.status); return r.json(); }
  function politesLoadScript(src){ return new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=src+'?t='+Date.now(); s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
  window.POLITES_BOOT = (async () => {
    try {
      const [manifest, radar, fund, fluxo, carteira] = await Promise.all([
        politesFetchJson('data/manifest.json'), politesFetchJson('data/radar.json'),
        politesFetchJson('data/fundamentus.json'), politesFetchJson('data/fluxo.json'),
        politesFetchJson('data/carteira.json')]);
      window.POLITES_MANIFEST = manifest;
      window.POLITES_RADAR_INTERMERCADOS = radar;
      window.FUNDAMENTUS_DATABASE = fund.papeis || fund;
      window.POLITES_FUNDAMENTUS_META = fund.meta || null;
      window.FLUXO_SOCIETARIO_DATABASE = fluxo;
      window.POLITES_CARTEIRA = carteira;
      window.POLITES_MODO_DADOS = 'json';
    } catch(e) {
      window.POLITES_MODO_DADOS = 'fallback-js';
      try { await politesLoadScript('data/fundamentus_data.js'); } catch(_){}
      try { await politesLoadScript('data/fluxo_data.js'); } catch(_){}
      try { await politesLoadScript('data/radar_data.js'); } catch(_){}
    }
  })();
