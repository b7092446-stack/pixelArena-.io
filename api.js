/**
 * PixelArena Frontend API Client
 * Production - RTL Persian
 */
const API_BASE = (window.PIXELARENA_CONFIG?.API_URL) || 'https://pixelarena.com/api/v1';
let accessToken = localStorage.getItem('pa_access') || null;

async function api(path, {method='GET', body, auth=true} = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && accessToken) headers['Authorization'] = 'Bearer ' + accessToken;
  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include'
  });
  const data = await res.json().catch(()=>({}));
  if (res.status === 401 && auth) {
    // try refresh
    const r = await fetch(API_BASE + '/auth/refresh', { method:'POST', credentials:'include' });
    if (r.ok) {
      const j = await r.json();
      accessToken = j.accessToken;
      localStorage.setItem('pa_access', accessToken);
      return api(path, {method, body, auth});
    }
  }
  if (!res.ok) throw new Error(data.message || 'API error');
  return data;
}

const PixelArenaAPI = {
  setToken(t){ accessToken=t; localStorage.setItem('pa_access', t); },
  auth: {
    login: (email,password)=> api('/auth/login',{method:'POST',body:{email,password},auth:false}),
    register: (d)=> api('/auth/register',{method:'POST',body:d,auth:false}),
    walletLogin: (address,signature,message)=> api('/auth/wallet-login',{method:'POST',body:{address,signature,message},auth:false}),
    me: ()=> api('/auth/me')
  },
  pixels: {
    get: (x1,y1,x2,y2,team)=> api(`/pixels?x1=${x1}&y1=${y1}&x2=${x2}&y2=${y2}${team?`&team=${team}`:''}`,{auth:false}),
    getOne: (x,y)=> api(`/pixels/${x}/${y}`,{auth:false}),
    update: (x,y,meta)=> api(`/pixels/${x}/${y}`,{method:'PATCH', body:meta}),
    my: ()=> api('/pixels/my'),
    stats: ()=> api('/pixels/stats/map',{auth:false}),
    leaderboard: ()=> api('/pixels/leaderboard',{auth:false})
  },
  payment: {
    verify: (txHash, pixels, wallet)=> api('/payment/verify',{method:'POST', body:{txHash,pixels,wallet}}),
    status: (txHash)=> api(`/payment/status/${txHash}`)
  },
  upload: {
    pixelImage: async (x,y,file)=>{
      const fd = new FormData(); fd.append('image', file);
      const res = await fetch(`${API_BASE}/upload/pixel/${x}/${y}`, { method:'POST', body:fd, credentials:'include', headers: accessToken?{Authorization:'Bearer '+accessToken}:{} });
      return res.json();
    }
  }
};

window.PixelArenaAPI = PixelArenaAPI;
