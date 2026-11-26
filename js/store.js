/* Supabase back end for the Viscan YouthMappers site.
   Exposes the same small interface the app uses (window.claude.use('db' | 'user' | 'assets' | 'auth' | 'roles')),
   backed by Supabase tables `docs` and `profiles` and the `media` storage bucket. */
(function () {
  'use strict';
  const cfg = window.VYM_CONFIG || {};
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !window.supabase) { window.VYM_SETUP_MISSING = true; return; }
  window.VYM_BACKEND = 'supabase';
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true } });
  const ROLES = ['super', 'website', 'content'];
  const PUBLIC_INSERT = ['applications', 'messages'];
  let session = null, profile = null;

  const fail = (e, code) => { const m = (e && e.message) || String(e); const o = new Error(m); o.code = code || (/row-level security|permission|42501|not allowed|JWT/i.test(m + ' ' + (e && e.code)) ? 'invalid_argument' : 'unavailable'); return o; };
  const split = p => { const i = p.lastIndexOf('/'); return [p.slice(0, i), p.slice(i + 1)]; };

  const ready = (async () => {
    try {
      const { data } = await sb.auth.getSession();
      session = data.session;
      if (session) { const r = await sb.from('profiles').select('id,email,full_name,role').eq('id', session.user.id).maybeSingle(); profile = r.data || null; }
    } catch (e) { console.warn('auth', e); }
    // clean ?code= left by email links
    if (/[?&]code=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
  })();
  sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') { window.__vymRecovery = true; location.hash = '#admin'; } });

  /* ---- documents ---- */
  const listeners = new Set();
  async function fetchDoc(path) { const { data, error } = await sb.from('docs').select('path,data').eq('path', path).maybeSingle(); if (error) throw fail(error); return data; }
  async function fetchCol(col) { const { data, error } = await sb.from('docs').select('path,data,updated_at').eq('collection', col).limit(2000); if (error) throw fail(error); return data || []; }
  const snapDoc = (path, row) => ({ id: split(path)[1], exists: !!row, data: () => (row ? row.data : undefined), metadata: { fromCache: false, hasPendingWrites: false } });
  const snapCol = rows => { const docs = rows.map(r => snapDoc(r.path, r)); return { docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false, hasPendingWrites: false }, docChanges: () => [] }; };
  async function refresh(l) { try { l.next(l.kind === 'doc' ? snapDoc(l.path, await fetchDoc(l.path)) : snapCol(await fetchCol(l.path))); } catch (e) { l.error && l.error(e); } }
  function touched(path) { const [col] = split(path); for (const l of listeners) if (l.path === path || l.path === col) refresh(l); }
  let lastFocus = 0;
  window.addEventListener('focus', () => { if (Date.now() - lastFocus < 30000) return; lastFocus = Date.now(); listeners.forEach(refresh); });

  function doc(path) {
    const [col, id] = split(path);
    return {
      id, path,
      get: async () => snapDoc(path, await fetchDoc(path)),
      set: async data => {
        const row = { path, collection: col, data, updated_at: new Date().toISOString() };
        const anonSubmit = PUBLIC_INSERT.includes(col) && !ROLES.includes(profile && profile.role);
        const r = anonSubmit ? await sb.from('docs').insert(row) : await sb.from('docs').upsert(row).select('path');
        if (r.error) throw fail(r.error);
        if (!anonSubmit && r.data && !r.data.length) throw fail('not allowed', 'invalid_argument');
        touched(path);
      },
      update: async patch => {
        const cur = await fetchDoc(path); if (!cur) throw fail('Document not found', 'invalid_argument');
        const r = await sb.from('docs').update({ data: { ...cur.data, ...patch }, updated_at: new Date().toISOString() }).eq('path', path).select('path');
        if (r.error) throw fail(r.error); if (!r.data.length) throw fail('not allowed', 'invalid_argument');
        touched(path);
      },
      delete: async () => { const r = await sb.from('docs').delete().eq('path', path).select('path'); if (r.error) throw fail(r.error); touched(path); },
      onSnapshot: (next, error) => { const l = { kind: 'doc', path, next, error }; listeners.add(l); refresh(l); return () => listeners.delete(l); },
      collection: sub => collection(path + '/' + sub)
    };
  }
  function collection(path) {
    return {
      path,
      doc: id => doc(path + '/' + (id || (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)))),
      add: async data => { const d = doc(path + '/' + crypto.randomUUID()); await d.set(data); return d; },
      get: async () => snapCol(await fetchCol(path)),
      onSnapshot: (next, error) => { const l = { kind: 'col', path, next, error }; listeners.add(l); refresh(l); return () => listeners.delete(l); }
    };
  }
  const db = { doc, collection };

  /* ---- user, roles, auth, assets ---- */
  const isOfficer = () => ROLES.includes(profile && profile.role);
  const user = {
    isOwner: async () => (profile && profile.role) === 'super',
    canEdit: async () => isOfficer(),
    can: async () => isOfficer(),
    id: async () => (session ? session.user.id : null),
    me: async () => (session ? { id: session.user.id, name: (profile && profile.full_name) || session.user.email } : { id: null, name: '' }),
    role: () => (profile && profile.role) || null,
    profiles: async ids => { if (!ids.length) return {}; const { data } = await sb.from('profiles').select('id,full_name,email').in('id', ids); return Object.fromEntries((data || []).map(p => [p.id, { name: p.full_name || p.email || '' }])); },
    search: async q => { let req = sb.from('profiles').select('id,full_name,email,role').order('created_at', { ascending: false }).limit(12); if (q) req = req.or(`full_name.ilike.%${q.replace(/[%,()]/g, '')}%,email.ilike.%${q.replace(/[%,()]/g, '')}%`); const { data } = await req; return (data || []).map(p => ({ id: p.id, name: `${p.full_name || ''} ${p.email ? '(' + p.email + ')' : ''}`.trim(), role: p.role })); }
  };
  const roles = {
    list: async () => { const { data, error } = await sb.from('profiles').select('id,full_name,email,role').order('created_at'); if (error) throw fail(error); return data || []; },
    set: async (id, role) => { const r = await sb.from('profiles').update({ role: role || null }).eq('id', id).select('id'); if (r.error) throw fail(r.error); if (!r.data.length) throw fail('not allowed', 'invalid_argument'); }
  };
  const site = location.origin + location.pathname;
  const auth = {
    session: () => session, profile: () => profile,
    signIn: async (email, password) => { const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw error; },
    signUp: async (email, password, full_name) => { const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name }, emailRedirectTo: site + '#admin' } }); if (error) throw error; return data; },
    signOut: async () => { await sb.auth.signOut(); },
    resetPassword: async email => { const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: site + '#admin' }); if (error) throw error; },
    updatePassword: async password => { const { error } = await sb.auth.updateUser({ password }); if (error) throw error; window.__vymRecovery = false; }
  };
  const assets = {
    upload: async blob => {
      const ext = (blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg').replace(/[^a-z0-9]/g, '');
      const name = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from('media').upload(name, blob, { contentType: blob.type || 'image/jpeg', cacheControl: '31536000', upsert: false });
      if (error) throw fail(error);
      const url = sb.storage.from('media').getPublicUrl(name).data.publicUrl;
      return { id: url, url, contentType: blob.type };
    }
  };

  window.claude = {
    use: async name => {
      await ready;
      if (name === 'db') return db;
      if (name === 'user') return user;
      if (name === 'auth') return auth;
      if (name === 'roles') return profile && profile.role === 'super' ? roles : null;
      if (name === 'assets') return isOfficer() ? assets : null;
      return null;
    }
  };
})();
