// NurseVerse · cuentas de usuario y perfil (español / English)
// Inicio de sesión con correo y contraseña o Google (Firebase Authentication)
// y perfil privado en Firestore (colección users/{uid}). La foto se guarda comprimida
// dentro del perfil, así no se necesita Firebase Storage (plan pago).
// Usa T(), LANG, setLang() y langSwitch() de la app base (nurseverse.html).
import { FIREBASE_CONFIG } from './firebase-config.js';

const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
const CONFIGURED = !!(FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && !FIREBASE_CONFIG.apiKey.startsWith('PEGA'));
const DEMO_KEY = 'nv_demo_profile';

// Profesión y experiencia se guardan como códigos; el texto depende del idioma.
const PROFESIONES = [
  ['rn', 'Enfermera/o', 'Registered nurse'], ['tens', 'Técnico en enfermería (TENS)', 'Nursing technician / assistant'],
  ['student', 'Estudiante de enfermería', 'Nursing student'], ['midwife', 'Matrona / Matrón', 'Midwife'], ['other', 'Otro profesional de salud', 'Other health professional']];
const EXPERIENCIA = [
  ['lt1', 'Menos de 1 año', 'Less than 1 year'], ['1-3', '1 a 3 años', '1 to 3 years'], ['3-5', '3 a 5 años', '3 to 5 years'],
  ['5-10', '5 a 10 años', '5 to 10 years'], ['gt10', 'Más de 10 años', 'More than 10 years']];
const label = (list, code) => { const r = list.find((x) => x[0] === code); return r ? T(r[1], r[2]) : ''; };
// Perfiles guardados antes de existir los códigos tenían el texto en español.
const toCode = (list, v) => (list.find((x) => x[0] === v || x[1] === v) || [v])[0];
const PROVEEDOR = () => ({ 'google.com': 'Google', 'microsoft.com': 'Microsoft', password: T('Correo y contraseña', 'Email and password'), demo: T('Modo demostración', 'Demo mode') });
const MAX_FAV = 4;
// Métodos de acceso con botón propio. Para activar Microsoft más adelante: agrega 'microsoft'
// (y configúralo en Firebase con un registro de Azure, ver README).
const SSO = ['google'];

// Prueba gratuita y pases (los precios reales los fija el servidor: netlify/lib/comun.mjs)
const TRIAL_DAYS = 30;
const DAY = 86400000;
const PASES = [
  { id: 'dia', precio: 990, dias: 1, es: 'Pase de 1 día', en: '1-day pass', nota: ['Ideal para un turno', 'Ideal for one shift'] },
  { id: 'semana', precio: 2490, dias: 7, es: 'Pase de 7 días', en: '7-day pass', nota: ['Para una semana de turnos o una pasantía', 'For a week of shifts or a placement'] },
  { id: 'mes', precio: 4990, dias: 30, es: 'Pase de 30 días', en: '30-day pass', nota: ['Acceso completo durante un mes', 'Full access for a month'] },
  { id: 'anual', precio: 39990, dias: 365, es: 'Pase de 1 año', en: '1-year pass', nota: ['Todo el año al mejor precio', 'The whole year at the best price'], top: true },
];
// «Eliminar mi cuenta» queda oculto hasta probarlo con una cuenta desechable.
const BORRAR_CUENTA = false;
const clp = (n) => new Intl.NumberFormat(LOCALE(), { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n);
const fecha = (ms) => new Date(ms).toLocaleDateString(LOCALE(), { day: 'numeric', month: 'long', year: 'numeric' });

const ICON_USER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
const ICON_GOOGLE = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const ICON_MS = '<svg viewBox="0 0 21 21" width="18" height="18" aria-hidden="true"><path fill="#f25022" d="M1 1h9v9H1z"/><path fill="#00a4ef" d="M1 11h9v9H1z"/><path fill="#7fba00" d="M11 1h9v9h-9z"/><path fill="#ffb900" d="M11 11h9v9h-9z"/></svg>';

let fb = null;            // { A, F, auth, db } cuando Firebase está configurado
let user = null;          // { uid, email, displayName, photoURL, provider, verified, demo }
let profile = null;       // datos del perfil
let state = 'loading';    // loading | signedOut | signedIn
let mode = 'login';       // login | signup | reset
let flash = null;         // { type: 'ok' | 'err', text }
let busy = false;
let draft = null;         // cambios sin guardar del formulario de perfil (sobreviven a un re-render)
let loginDraft = {};      // nombre y correo escritos en el inicio de sesión (nunca la contraseña)
let pendingName = '';     // nombre escrito al crear la cuenta, mientras Firebase termina de registrarla
let trialEnd = 0;         // fin de la prueba gratuita (ms): fecha de creación de la cuenta + 30 días
let acceso = { hasta: 0 };// pase pagado (accesos/{uid}); solo lo escribe el servidor tras confirmar el pago
let unsubAcceso = null;
let payBusy = '';         // plan que se está abriendo en MercadoPago
let lastRoute = '';       // pantalla anterior (para limpiar mensajes al navegar)

// App de Android (Google Play): Google no permite vender ahí los pases con MercadoPago,
// así que en esa versión no se muestran precios, botones de pago ni enlaces para comprar.
// La app de Play abre /?source=twa; se recuerda solo en esta pestaña (Chrome normal no se ve afectado).
const ANDROID_APP = (() => {
  const viaPlay = new URLSearchParams(location.search).get('source') === 'twa' || document.referrer.startsWith('android-app://');
  try { if (viaPlay) sessionStorage.setItem('nv-android', '1'); return viaPlay || sessionStorage.getItem('nv-android') === '1'; }
  catch { return viaPlay; }
})();
const VER_PLANES = () => ANDROID_APP ? T('Ver mi acceso', 'See my access') : T('Ver planes', 'See plans');

const e = (s) => esc(s == null ? '' : String(s));   // esc() viene de la app base

function defaultProfile() {
  return { nombre: (user && user.displayName) || pendingName || '', foto: null, profesion: '', institucion: '', servicio: '', especialidad: '',
    experiencia: '', registro: '', pais: LANG === 'en' ? '' : 'Chile', ciudad: '', tema: 'system', texto: 'normal', favoritos: [], completado: false };
}
function normalize(p) { return { ...p, profesion: toCode(PROFESIONES, p.profesion), experiencia: toCode(EXPERIENCIA, p.experiencia) }; }

/* ---------- preferencias ---------- */
function applyPrefs() {
  const root = document.documentElement;
  const t = profile && profile.tema;
  if (t === 'light' || t === 'dark') root.dataset.theme = t; else delete root.dataset.theme;
  root.classList.toggle('nv-big', !!(profile && profile.texto === 'grande'));
}

/* ---------- arranque ---------- */
async function start() {
  if (!CONFIGURED) { state = 'signedOut'; refresh(); return; }
  try {
    const [{ initializeApp }, A, F] = await Promise.all([
      import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')
    ]);
    const app = initializeApp(FIREBASE_CONFIG);
    const auth = A.getAuth(app); auth.languageCode = LANG;
    fb = { A, F, auth, db: F.getFirestore(app) };
    A.getRedirectResult(auth).catch((err) => setFlash('err', authError(err)));
    A.onAuthStateChanged(auth, onUser);
  } catch (err) {
    state = 'signedOut';
    setFlash('err', T('No se pudo conectar con el servicio de cuentas. Revisa tu conexión a internet y recarga la página.', 'Could not connect to the account service. Check your internet connection and reload the page.'));
  }
}

function resetAssistant() {
  // Al cambiar de cuenta, el chat y el historial del asistente no deben quedar a la vista de otra persona.
  if (typeof AI === 'object') { if (AI.ctl) AI.ctl.abort(); AI.msgs = []; AI.hist = []; AI.store = null; AI.storeKey = null; AI.draft = ''; }
}

async function onUser(u) {
  resetAssistant();
  if (unsubAcceso) { unsubAcceso(); unsubAcceso = null; }
  acceso = { hasta: 0 }; trialEnd = 0;
  if (!u) { user = null; profile = null; state = 'signedOut'; mode = 'login'; flash = null; loginDraft = {}; applyPrefs(); refresh(); return; }
  mode = 'login';
  user = { uid: u.uid, email: u.email, displayName: u.displayName, photoURL: u.photoURL,
    provider: (u.providerData[0] || {}).providerId || 'password', verified: u.emailVerified };
  trialEnd = (Date.parse(u.metadata.creationTime) || Date.now()) + TRIAL_DAYS * DAY;
  // Escucha el pase pagado: cuando el servidor confirma un pago, la app se desbloquea sola.
  unsubAcceso = fb.F.onSnapshot(fb.F.doc(fb.db, 'accesos', u.uid), (s) => {
    const antes = hasAccess();
    acceso = s.exists() ? s.data() : { hasta: 0 };
    if (state === 'signedIn' && (antes !== hasAccess() || /^#(pago|planes)/.test(location.hash))) refresh();
  }, () => {});
  try {
    const snap = await fb.F.getDoc(fb.F.doc(fb.db, 'users', u.uid));
    profile = normalize(snap.exists() ? { ...defaultProfile(), ...snap.data() } : defaultProfile());
  } catch (err) {
    profile = defaultProfile();
    setFlash('err', T('No se pudo cargar tu perfil. Revisa tu conexión.', 'Could not load your profile. Check your connection.'));
  }
  enter();
}

function enter() {
  state = 'signedIn'; flash = null; applyPrefs();
  if (!profile.completado) { if (location.hash !== '#perfil') { location.hash = 'perfil'; return; } }
  refresh();
}

function startDemo() {
  user = { uid: 'demo', email: 'demo@nurseverse.app', displayName: '', photoURL: null, provider: 'demo', verified: true, demo: true };
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(DEMO_KEY) || 'null'); } catch (err) { saved = null; }
  profile = normalize({ ...defaultProfile(), ...(saved || {}) });
  enter();
}

/* ---------- guardar ---------- */
async function saveProfile(patch) {
  profile = { ...profile, ...patch };
  if (user.demo) { try { localStorage.setItem(DEMO_KEY, JSON.stringify(profile)); } catch (err) {} return; }
  const { F } = fb;
  await F.setDoc(F.doc(fb.db, 'users', user.uid), { ...patch, updatedAt: F.serverTimestamp() }, { merge: true });
}

/* ---------- vistas ---------- */
function bootHTML() {
  return `<div class="boot"><div class="hero"><div class="plate"><div class="mark" role="img" aria-label="NurseVerse AI"></div></div></div><p>${T('Cargando…', 'Loading…')}</p></div>`;
}

function flashHTML() {
  return flash ? `<div class="flash ${flash.type}" role="${flash.type === 'err' ? 'alert' : 'status'}">${e(flash.text)}</div>` : '';
}

function loginHTML() {
  const title = { login: T('Inicia sesión', 'Sign in'), signup: T('Crea tu cuenta', 'Create your account'), reset: T('Recupera tu contraseña', 'Reset your password') }[mode];
  const lead = { login: T('Entra para guardar tu perfil y tus preferencias.', 'Sign in to save your profile and preferences.'),
    signup: T('Tu perfil queda guardado en tu cuenta y solo tú puedes verlo.', 'Your profile is saved in your account and only you can see it.'),
    reset: T('Te enviaremos un enlace para crear una contraseña nueva.', 'We’ll send you a link to create a new password.') }[mode];
  const submit = { login: T('Iniciar sesión', 'Sign in'), signup: T('Crear cuenta', 'Create account'), reset: T('Enviar enlace', 'Send link') }[mode];
  return `<div class="auth">
    <div class="authtop">${langSwitch()}</div>
    <div class="hero"><div class="plate"><div class="mark" role="img" aria-label="NurseVerse AI"></div><div class="tag">${T('Tu kit clínico de turno', 'Your clinical shift kit')}</div></div></div>
    <div class="card authcard">
      <h2>${title}</h2><p class="lead">${lead}</p>
      ${flashHTML()}
      <form id="authForm" novalidate>
        ${mode === 'signup' ? `<label for="auName">${T('Nombre', 'Name')}</label><input id="auName" autocomplete="name" required value="${e(loginDraft.name)}">` : ''}
        <label for="auEmail">${T('Correo electrónico', 'Email')}</label><input id="auEmail" type="email" autocomplete="email" inputmode="email" required value="${e(loginDraft.email)}">
        ${mode !== 'reset' ? `<label for="auPass">${T('Contraseña', 'Password')}</label>
          <div class="pw"><input id="auPass" type="password" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" required minlength="8">
          <button type="button" class="pwtoggle" aria-label="${T('Mostrar contraseña', 'Show password')}" data-for="auPass">${T('Ver', 'Show')}</button></div>` : ''}
        ${mode === 'signup' ? `<label for="auPass2">${T('Repite la contraseña', 'Repeat the password')}</label><input id="auPass2" type="password" autocomplete="new-password" required>
          <p class="hint">${T('Mínimo 8 caracteres.', 'At least 8 characters.')}</p>` : ''}
        <button class="btn" type="submit" ${busy ? 'disabled' : ''}>${busy ? T('Un momento…', 'One moment…') : submit}</button>
      </form>
      ${mode === 'login' ? `<button class="linkbtn" data-mode="reset">${T('¿Olvidaste tu contraseña?', 'Forgot your password?')}</button>` : ''}
      ${mode !== 'reset' ? `<div class="or"><span>${T('o continúa con', 'or continue with')}</span></div>
        <div class="ssos${SSO.length === 1 ? ' one' : ''}">
          ${SSO.includes('google') ? `<button class="sso" data-p="google" ${busy ? 'disabled' : ''}>${ICON_GOOGLE}<span>${SSO.length === 1 ? T('Continuar con Google', 'Continue with Google') : 'Google'}</span></button>` : ''}
          ${SSO.includes('microsoft') ? `<button class="sso" data-p="microsoft" ${busy ? 'disabled' : ''}>${ICON_MS}<span>Microsoft</span></button>` : ''}
        </div>` : ''}
      <p class="switch">${mode === 'login' ? `${T('¿No tienes cuenta?', 'Don’t have an account?')} <button class="linkbtn" data-mode="signup">${T('Crear cuenta', 'Create account')}</button>`
        : `${T('¿Ya tienes cuenta?', 'Already have an account?')} <button class="linkbtn" data-mode="login">${T('Inicia sesión', 'Sign in')}</button>`}</p>
    </div>
    ${CONFIGURED ? '' : `<div class="card demo"><h2>${T('Modo demostración', 'Demo mode')}</h2>
      <p>${T('Las cuentas reales se activan al conectar tu proyecto de Firebase (archivo <code>firebase-config.js</code>). Mientras tanto puedes recorrer la app y el perfil; los datos quedan solo en este navegador.', 'Real accounts turn on once your Firebase project is connected (<code>firebase-config.js</code>). Meanwhile you can explore the app and the profile; data stays only in this browser.')}</p>
      <button class="btn ghost" id="demoBtn">${T('Entrar en modo demostración', 'Enter demo mode')}</button></div>`}
    <p class="foot">${T('NurseVerse es una herramienta de apoyo. No ingreses datos de pacientes.', 'NurseVerse is a support tool. Do not enter patient data.')} <a href="/privacidad.html">${T('Política de privacidad', 'Privacy policy')}</a> · <a href="/terminos.html">${T('Términos', 'Terms')}</a></p>
  </div>`;
}

function avatarHTML(cls, lbl) {
  const name = (profile && profile.nombre) || '';
  const ini = name.trim().split(/\s+/).slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || '·';
  return `<span class="avatar ${cls}" data-avatar role="img" aria-label="${e(lbl || T('Foto de perfil', 'Profile photo'))}">${e(ini)}</span>`;
}

function photoSrc() {
  const f = profile && profile.foto;
  if (typeof f === 'string' && f.startsWith('data:image/jpeg;base64,')) return f;
  const p = user && user.photoURL;
  if (typeof p === 'string' && p.startsWith('https://')) return p;
  return null;
}

function paintAvatars() {
  const src = photoSrc();
  document.querySelectorAll('[data-avatar]').forEach((el) => {
    if (src) { el.style.backgroundImage = `url("${src.replace(/"/g, '%22')}")`; el.classList.add('has-photo'); }
    else { el.style.backgroundImage = ''; el.classList.remove('has-photo'); }
  });
}

function profileHTML() {
  const p = { ...profile, ...(draft || {}) }, onboarding = !profile.completado;
  const opt = (list, val) => `<option value="">${T('Selecciona…', 'Select…')}</option>` + list.map((x) => `<option value="${x[0]}"${x[0] === val ? ' selected' : ''}>${e(T(x[1], x[2]))}</option>`).join('');
  const field = (id, lbl, val, extra = '') => `<label for="${id}">${lbl}</label><input id="${id}" value="${e(val)}" ${extra}>`;
  const radio = (name, val, opts) => `<div class="seg" role="radiogroup">${opts.map(([v, l]) =>
    `<label class="segopt"><input type="radio" name="${name}" value="${v}"${v === val ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
  const body = `
    ${onboarding ? `<div class="welcome"><h2>${T('¡Bienvenida/o a NurseVerse!', 'Welcome to NurseVerse!')}</h2><p>${T('Completa tu perfil para personalizar la app. Solo el nombre es obligatorio; lo demás puedes agregarlo cuando quieras.', 'Complete your profile to personalize the app. Only your name is required; you can add the rest whenever you like.')}</p></div>` : ''}
    ${flashHTML()}
    <div class="card pcard">
      ${avatarHTML('xl')}
      <div class="pinfo"><b>${e(p.nombre || T('Sin nombre', 'No name'))}</b><small>${e(user.email || '')}</small><small>${e(PROVEEDOR()[user.provider] || T('Cuenta', 'Account'))}</small>
        <div class="pactions"><label class="btn ghost small" for="pfFoto">${photoSrc() ? T('Cambiar foto', 'Change photo') : T('Agregar foto', 'Add photo')}</label>
        <input type="file" id="pfFoto" accept="image/*" hidden>
        ${profile.foto ? `<button class="linkbtn" id="pfQuitar" type="button">${T('Quitar foto', 'Remove photo')}</button>` : ''}</div></div>
    </div>
    <form id="pf" novalidate>
      <div class="card"><h2>${T('Información profesional', 'Professional information')}</h2>
        ${field('pfNombre', T('Nombre que quieres ver en la app *', 'Name to show in the app *'), p.nombre, 'autocomplete="name" required maxlength="80"')}
        <label for="pfProf">${T('Profesión o cargo', 'Profession or role')}</label><select id="pfProf">${opt(PROFESIONES, p.profesion)}</select>
        ${field('pfInst', T('Institución o centro de salud', 'Institution or health center'), p.institucion, 'maxlength="100"')}
        <div class="row"><div>${field('pfServ', T('Servicio o unidad', 'Unit or department'), p.servicio, `maxlength="60" placeholder="${T('UCI, Urgencia, APS…', 'ICU, ER, primary care…')}"`)}</div>
          <div>${field('pfEsp', T('Especialidad', 'Specialty'), p.especialidad, 'maxlength="60"')}</div></div>
        <label for="pfExp">${T('Años de experiencia', 'Years of experience')}</label><select id="pfExp">${opt(EXPERIENCIA, p.experiencia)}</select>
        ${field('pfReg', T('N.º de registro profesional (opcional)', 'Professional license number (optional)'), p.registro, 'maxlength="30" inputmode="numeric"')}
        <div class="row"><div>${field('pfPais', T('País', 'Country'), p.pais, 'maxlength="40" autocomplete="country-name"')}</div>
          <div>${field('pfCiudad', T('Ciudad', 'City'), p.ciudad, 'maxlength="40" autocomplete="address-level2"')}</div></div>
      </div>
      <div class="card"><h2>${T('Personaliza tu experiencia', 'Personalize your experience')}</h2>
        <label>${T('Idioma', 'Language')}</label>${radio('pfLang', LANG, [['es', 'Español'], ['en', 'English']])}
        <label>${T('Tema', 'Theme')}</label>${radio('pfTema', p.tema || 'system', [['system', T('Del sistema', 'System')], ['light', T('Claro', 'Light')], ['dark', T('Oscuro', 'Dark')]])}
        <label>${T('Tamaño del texto', 'Text size')}</label>${radio('pfTexto', p.texto || 'normal', [['normal', 'Normal'], ['grande', T('Grande', 'Large')]])}
        <label>${T('Accesos rápidos en el inicio', 'Quick links on the home screen')} (${T('hasta', 'up to')} ${MAX_FAV})</label>
        <div class="favs">${MODULES.map((m) => `<label class="fav"><input type="checkbox" name="pfFav" value="${m.id}"${(p.favoritos || []).includes(m.id) ? ' checked' : ''}><span>${e(m.name)}</span></label>`).join('')}</div>
      </div>
      <button class="btn" type="submit" ${busy ? 'disabled' : ''}>${busy ? T('Guardando…', 'Saving…') : onboarding ? T('Guardar y empezar', 'Save and start') : T('Guardar cambios', 'Save changes')}</button>
    </form>
    ${onboarding ? '' : `<div class="card"><h2>${T('Cuenta', 'Account')}</h2>
      ${user.provider === 'password' && !user.verified ? `<p>${T('Tu correo aún no está verificado.', 'Your email is not verified yet.')} <button class="linkbtn" id="pfVerify" type="button">${T('Reenviar correo de verificación', 'Resend verification email')}</button></p>` : ''}
      ${user.provider === 'password' ? `<button class="btn ghost" id="pfReset" type="button">${T('Cambiar contraseña', 'Change password')}</button>` : ''}
      <button class="btn ghost danger" id="pfLogout" type="button">${T('Cerrar sesión', 'Sign out')}</button>
      ${user.demo || !BORRAR_CUENTA ? '' : `<button class="linkbtn danger" id="pfDelete" type="button" ${busy ? 'disabled' : ''}>${T('Eliminar mi cuenta', 'Delete my account')}</button>`}</div>`}
    <div class="note">${T('Tu perfil es privado: solo tú puedes verlo. No guardes aquí datos de pacientes.', 'Your profile is private: only you can see it. Do not store patient data here.')} <a href="/privacidad.html">${T('Política de privacidad', 'Privacy policy')}</a></div>`;
  return shell(onboarding ? T('Tu perfil', 'Your profile') : T('Mi perfil', 'My profile'), T('Personaliza NurseVerse', 'Personalize NurseVerse'), body, !onboarding);
}

/* ---------- prueba gratuita y pases ---------- */
function paidUntil() { return Number(acceso && acceso.hasta) || 0; }
function hasAccess() { return !!(user && (user.demo || Date.now() < Math.max(trialEnd, paidUntil()))); }

function statusHTML() {
  if (!user || user.demo) return '';
  const now = Date.now(), paid = paidUntil();
  if (paid > now) return `<button class="planchip ok" onclick="go('planes')">${T('Pase activo hasta el', 'Pass active until')} ${fecha(paid)}</button>`;
  const left = Math.ceil((trialEnd - now) / DAY);
  if (left > 0) return `<button class="planchip${left <= 5 ? ' warn' : ''}" onclick="go('planes')">${T('Prueba gratis', 'Free trial')}: ${left} ${left === 1 ? T('día', 'day') : T('días', 'days')} ${T('restantes', 'left')} · ${VER_PLANES()}</button>`;
  return `<button class="planchip warn" onclick="go('planes')">${T('Tu acceso terminó', 'Your access ended')} · ${VER_PLANES()}</button>`;
}

function plansHTML(locked) {
  const now = Date.now(), paid = paidUntil(), left = Math.ceil((trialEnd - now) / DAY);
  let estado;
  if (user && user.demo) estado = T('En modo demostración los pagos no están activos.', 'Payments are not active in demo mode.');
  else if (paid > now) estado = `${T('Tienes un pase activo hasta el', 'You have an active pass until')} <b>${fecha(paid)}</b>. ${T('Si compras otro, los días se suman.', 'If you buy another, the days are added.')}`;
  else if (left > 0) estado = `${T('Te quedan', 'You have')} <b>${left} ${left === 1 ? T('día', 'day') : T('días', 'days')}</b> ${T('de prueba gratis (termina el', 'of free trial left (ends')} ${fecha(trialEnd)}${T(').', ').')}`;
  else estado = ANDROID_APP
    ? T('Tu prueba gratis de 30 días terminó y esta cuenta no tiene un pase activo.', 'Your 30-day free trial has ended and this account has no active pass.')
    : T('Tu prueba gratis de 30 días terminó. Elige un pase para seguir usando todas las secciones.', 'Your 30-day free trial has ended. Choose a pass to keep using every section.');
  if (ANDROID_APP) {
    // Sin precios, botones ni enlaces de compra (política de pagos de Google Play).
    const body = `
    ${locked ? `<div class="welcome"><h2>${T('Tu acceso', 'Your access')}</h2></div>` : ''}
    ${flashHTML()}
    <div class="card"><p style="color:var(--ink);margin:0">${estado}</p></div>
    <div class="note">${T('Si ya tienes un pase, entra con la misma cuenta con que lo obtuviste y se activará solo.', 'If you already have a pass, sign in with the same account you used to get it and it will activate by itself.')}</div>`;
    return shell(T('Tu acceso', 'Your access'), T('Prueba gratis de 30 días', '30-day free trial'), body, !locked);
  }
  const body = `
    ${locked ? `<div class="welcome"><h2>${T('Sigue usando NurseVerse', 'Keep using NurseVerse')}</h2></div>` : ''}
    ${flashHTML()}
    <div class="card"><p style="color:var(--ink);margin:0">${estado}</p></div>
    <div class="plans">${PASES.map((p) => `<div class="plan${p.top ? ' top' : ''}">
        ${p.top ? `<span class="badge">${T('Más conveniente', 'Best value')}</span>` : ''}
        <h3>${T(p.es, p.en)}</h3>
        <div class="price">${clp(p.precio)}</div>
        <p>${T(p.nota[0], p.nota[1])} · ${clp(Math.round(p.precio / p.dias))} ${T('por día', 'per day')}</p>
        <button class="btn" data-plan="${p.id}" data-via="klap" ${payBusy || (user && user.demo) ? 'disabled' : ''}>${payBusy === p.id + ':klap' ? T('Abriendo el pago…', 'Opening payment…') : T('Pagar con Google Pay, Apple Pay o tarjeta', 'Pay with Google Pay, Apple Pay or card')}</button>
        <button class="btn ghost" data-plan="${p.id}" data-via="mp" ${payBusy || (user && user.demo) ? 'disabled' : ''}>${payBusy === p.id + ':mp' ? T('Abriendo MercadoPago…', 'Opening MercadoPago…') : T('Pagar con MercadoPago', 'Pay with MercadoPago')}</button>
      </div>`).join('')}</div>
    <div class="note">${T('Pago único: no se renueva ni se cobra solo. Incluye todas las secciones: calculadoras, escalas, guías, fármacos y asistente. Pagas en el sitio seguro de Klap (Google Pay, Apple Pay o tarjeta de crédito, débito o prepago) o de MercadoPago; NurseVerse nunca ve los datos de tu tarjeta.', 'One-time payment: it does not renew or charge automatically. Includes every section: calculators, scales, guides, drugs and the assistant. You pay on Klap’s secure site (Google Pay, Apple Pay or credit, debit or prepaid card) or on MercadoPago’s; NurseVerse never sees your card details.')}</div>`;
  return shell(locked ? T('Planes', 'Plans') : T('Planes y acceso', 'Plans and access'), T('Prueba gratis de 30 días', '30-day free trial'), body, !locked);
}

function pagoHTML(b) {
  const paid = paidUntil(), activo = paid > Date.now();
  let card;
  if (b === 'ok') card = activo
    ? `<h2>${T('¡Pago confirmado!', 'Payment confirmed!')}</h2><p>${T('Tu acceso está activo hasta el', 'Your access is active until')} <b>${fecha(paid)}</b>.</p><button class="btn" onclick="go('home')">${T('Ir al inicio', 'Go to home')}</button>`
    : `<h2>${T('Confirmando tu pago…', 'Confirming your payment…')}</h2><p>${T('La pasarela de pago nos avisará en unos segundos y la app se desbloqueará sola. No cierres esta pantalla.', 'The payment provider will notify us in a few seconds and the app will unlock by itself. Keep this screen open.')}</p><div class="typing"><span></span><span></span><span></span></div>`;
  else if (b === 'pendiente') card = `<h2>${T('Pago pendiente', 'Payment pending')}</h2><p>${T('Tu pago se está procesando. Te daremos acceso apenas lo confirme; puedes cerrar esta pantalla.', 'Your payment is being processed. You will get access as soon as it is confirmed; you can close this screen.')}</p><button class="btn ghost" onclick="go('planes')">${VER_PLANES()}</button>`;
  else card = `<h2>${T('El pago no se completó', 'The payment was not completed')}</h2><p>${T('No se activó ningún pase. Puedes intentarlo de nuevo o usar otro medio de pago.', 'No pass was activated. You can try again or use another payment method.')}</p><button class="btn" onclick="go('planes')">${T('Volver a los planes', 'Back to plans')}</button>`;
  return shell(T('Pago', 'Payment'), T('Pase NurseVerse', 'NurseVerse pass'), `<div class="card paycard">${card}</div>`, false);
}

// Solo se abre la página de pago de una pasarela conocida (Klap / Multicaja o MercadoPago).
const PASARELA_OK = /^https:\/\/([a-z0-9-]+\.)*(mercadopago\.(cl|com)|klap\.cl|multicaja\.cl|mcdesaqa\.cl)\//i;

async function comprar(plan, via) {
  if (ANDROID_APP || payBusy || !fb || !fb.auth.currentUser) return;
  via = via === 'mp' ? 'mp' : 'klap';
  payBusy = plan + ':' + via; flash = null; refresh();
  try {
    const token = await fb.auth.currentUser.getIdToken();
    const r = await fetch('/.netlify/functions/crear-pago', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ plan, via }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.url || !PASARELA_OK.test(d.url)) throw new Error(d.error || String(r.status));
    location.href = d.url;   // pago en el sitio de la pasarela
  } catch (err) {
    payBusy = '';
    console.error('crear-pago', err);
    setFlash('err', T('No se pudo abrir el pago. Revisa tu conexión e inténtalo de nuevo; si sigue fallando, el servicio de pagos aún no está activo.', 'Could not open the payment. Check your connection and try again; if it keeps failing, the payment service is not active yet.') + ' (' + String(err && err.message || 'error').replace(/[^\w -]/g, '').slice(0, 40) + ')');
  }
}

function bindPlans() {
  document.querySelectorAll('[data-plan]').forEach((b) => b.addEventListener('click', () => comprar(b.dataset.plan, b.dataset.via)));
}

function homeTopHTML() {
  const p = profile || {};
  const first = (p.nombre || '').trim().split(/\s+/)[0];
  const meta = [label(PROFESIONES, p.profesion), p.servicio].filter(Boolean).join(' · ');
  const date = new Date().toLocaleDateString(LOCALE(), { weekday: 'long', day: 'numeric', month: 'long' });
  const favs = (p.favoritos || []).map((id) => MODULES.find((m) => m.id === id)).filter(Boolean);
  return `<div class="me">
      <button class="mebtn" onclick="go('perfil')" aria-label="${T('Abrir mi perfil', 'Open my profile')}">${avatarHTML('md')}</button>
      <div class="metext"><h2>${e(greeting())}${first ? ', ' + e(first) : ''}</h2><span>${e(meta || date)}</span></div>
      ${langSwitch()}
    </div>
    ${statusHTML()}
    ${favs.length ? `<div class="quick" aria-label="${T('Accesos rápidos', 'Quick links')}">${favs.map((m) =>
      `<button onclick="go('${m.id}')"><span class="chip" style="background:var(--${m.c});color:var(--${m.c}i)">${m.icon}</span>${e(m.name)}</button>`).join('')}</div>` : ''}`;
}

/* ---------- eventos ---------- */
function bindLogin() {
  const form = document.getElementById('authForm');
  if (form) form.addEventListener('submit', onAuthSubmit);
  document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; flash = null; refresh(); }));
  document.querySelectorAll('.sso').forEach((b) => b.addEventListener('click', () => ssoLogin(b.dataset.p)));
  document.querySelectorAll('.pwtoggle').forEach((b) => b.addEventListener('click', () => {
    const inp = document.getElementById(b.dataset.for); const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password'; b.textContent = show ? T('Ocultar', 'Hide') : T('Ver', 'Show');
    b.setAttribute('aria-label', show ? T('Ocultar contraseña', 'Hide password') : T('Mostrar contraseña', 'Show password'));
  }));
  const demo = document.getElementById('demoBtn');
  if (demo) demo.addEventListener('click', startDemo);
}

const NOT_ACTIVE = () => T('Las cuentas aún no están activas: falta conectar Firebase. Usa el modo demostración.', 'Accounts are not active yet: Firebase is not connected. Use demo mode.');

async function onAuthSubmit(ev) {
  ev.preventDefault();
  const v = (id) => ((document.getElementById(id) || {}).value || '').trim();
  const email = v('auEmail'), pass = (document.getElementById('auPass') || {}).value || '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setFlash('err', T('Escribe un correo electrónico válido.', 'Enter a valid email address.'));
  if (mode === 'signup') {
    if (!v('auName')) return setFlash('err', T('Escribe tu nombre.', 'Enter your name.'));
    if (pass.length < 8) return setFlash('err', T('La contraseña debe tener al menos 8 caracteres.', 'The password must be at least 8 characters.'));
    if (pass !== (document.getElementById('auPass2') || {}).value) return setFlash('err', T('Las contraseñas no coinciden.', 'The passwords do not match.'));
  } else if (mode === 'login' && !pass) return setFlash('err', T('Escribe tu contraseña.', 'Enter your password.'));
  if (!CONFIGURED) return setFlash('err', NOT_ACTIVE());
  const { A, auth } = fb;
  setBusy(true);
  try {
    if (mode === 'login') await A.signInWithEmailAndPassword(auth, email, pass);
    else if (mode === 'signup') {
      pendingName = v('auName');
      const cred = await A.createUserWithEmailAndPassword(auth, email, pass);
      await A.updateProfile(cred.user, { displayName: v('auName') });
      A.sendEmailVerification(cred.user).catch(() => {});
      // onAuthStateChanged puede llegar antes que el nombre: lo completamos en el perfil y en el borrador del formulario.
      pendingName = v('auName');
      if (user) user.displayName = pendingName;
      if (profile && !profile.nombre) { profile.nombre = pendingName; const pf = document.getElementById('pfNombre'); if (pf && !pf.value) pf.value = pendingName; if (draft && !draft.nombre) draft.nombre = pendingName; }
    } else {
      await A.sendPasswordResetEmail(auth, email);
      mode = 'login'; busy = false;
      return setFlash('ok', T('Si existe una cuenta con ese correo, te enviamos un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.', 'If an account exists for that email, we sent you a link to create a new password. Check your spam folder too.'));
    }
  } catch (err) { busy = false; setFlash('err', authError(err)); return; }
  busy = false;
}

async function ssoLogin(p) {
  if (!CONFIGURED) return setFlash('err', NOT_ACTIVE());
  const { A, auth } = fb;
  const provider = p === 'google' ? new A.GoogleAuthProvider() : new A.OAuthProvider('microsoft.com');
  provider.setCustomParameters({ prompt: 'select_account' });
  setBusy(true);
  try { await A.signInWithPopup(auth, provider); busy = false; }
  catch (err) {
    if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
      try { await A.signInWithRedirect(auth, provider); return; } catch (err2) { err = err2; }
    }
    busy = false;
    const m = authError(err); if (m) setFlash('err', m); else refresh();
  }
}

function bindProfile() {
  const form = document.getElementById('pf');
  if (!form) return;
  form.addEventListener('submit', onProfileSubmit);
  form.querySelectorAll('input[name="pfFav"]').forEach((c) => c.addEventListener('change', () => {
    const on = form.querySelectorAll('input[name="pfFav"]:checked');
    if (on.length > MAX_FAV) { c.checked = false; toast(T(`Puedes elegir hasta ${MAX_FAV} accesos rápidos`, `You can choose up to ${MAX_FAV} quick links`)); }
  }));
  // El idioma se aplica al instante y queda guardado en este dispositivo.
  form.querySelectorAll('input[name="pfLang"]').forEach((r) => r.addEventListener('change', () => { draft = readForm(form); setLang(r.value); }));
  form.querySelectorAll('input[name="pfTema"],input[name="pfTexto"]').forEach((r) => r.addEventListener('change', () => {
    const prev = { tema: profile.tema, texto: profile.texto };
    profile.tema = form.querySelector('input[name="pfTema"]:checked').value;
    profile.texto = form.querySelector('input[name="pfTexto"]:checked').value;
    applyPrefs(); profile.tema = prev.tema; profile.texto = prev.texto;   // vista previa; se guarda al pulsar Guardar
  }));
  const file = document.getElementById('pfFoto');
  if (file) file.addEventListener('change', onPhoto);
  const quitar = document.getElementById('pfQuitar');
  if (quitar) quitar.addEventListener('click', async () => { try { await saveProfile({ foto: null }); toast(T('Foto eliminada', 'Photo removed')); refresh(); } catch (err) { setFlash('err', T('No se pudo quitar la foto. Inténtalo de nuevo.', 'Could not remove the photo. Try again.')); } });
  const out = document.getElementById('pfLogout');
  if (out) out.addEventListener('click', logout);
  const del = document.getElementById('pfDelete');
  if (del) del.addEventListener('click', deleteAccount);
  const reset = document.getElementById('pfReset');
  if (reset) reset.addEventListener('click', async () => {
    try { await fb.A.sendPasswordResetEmail(fb.auth, user.email); setFlash('ok', T(`Te enviamos un enlace a ${user.email} para cambiar tu contraseña.`, `We sent a link to ${user.email} to change your password.`)); }
    catch (err) { setFlash('err', authError(err)); }
  });
  const verify = document.getElementById('pfVerify');
  if (verify) verify.addEventListener('click', async () => {
    try { await fb.A.sendEmailVerification(fb.auth.currentUser); setFlash('ok', T('Te reenviamos el correo de verificación.', 'We resent the verification email.')); }
    catch (err) { setFlash('err', authError(err)); }
  });
}

function readForm(f) {
  const v = (id) => (document.getElementById(id).value || '').trim();
  return {
    nombre: v('pfNombre'), profesion: v('pfProf'), institucion: v('pfInst'), servicio: v('pfServ'), especialidad: v('pfEsp'),
    experiencia: v('pfExp'), registro: v('pfReg'), pais: v('pfPais'), ciudad: v('pfCiudad'),
    tema: f.querySelector('input[name="pfTema"]:checked').value, texto: f.querySelector('input[name="pfTexto"]:checked').value,
    favoritos: [...f.querySelectorAll('input[name="pfFav"]:checked')].map((c) => c.value).slice(0, MAX_FAV)
  };
}

async function onProfileSubmit(ev) {
  ev.preventDefault();
  const patch = { ...readForm(ev.target), completado: true };
  if (!patch.nombre) { setFlash('err', T('Escribe tu nombre para continuar.', 'Enter your name to continue.')); const n = document.getElementById('pfNombre'); if (n) n.focus(); return; }
  const wasOnboarding = !profile.completado;
  setBusy(true);
  try { await saveProfile(patch); busy = false; flash = null; draft = null; applyPrefs(); toast(T('Perfil guardado', 'Profile saved')); if (wasOnboarding) go('home'); else refresh(); }
  catch (err) { busy = false; setFlash('err', T('No se pudo guardar tu perfil. Revisa tu conexión e inténtalo de nuevo.', 'Could not save your profile. Check your connection and try again.')); }
}

// Recorta la foto al centro, la reduce a 256 × 256 px y la comprime en JPEG (≈ 20–40 KB).
async function onPhoto(ev) {
  const file = ev.target.files && ev.target.files[0];
  ev.target.value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) return setFlash('err', T('Elige un archivo de imagen (JPG, PNG o similar).', 'Choose an image file (JPG, PNG or similar).'));
  if (file.size > 15 * 1024 * 1024) return setFlash('err', T('La imagen es muy grande. Elige una de menos de 15 MB.', 'The image is too large. Choose one under 15 MB.'));
  try {
    const url = URL.createObjectURL(file);
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const side = Math.min(img.naturalWidth, img.naturalHeight), size = 256;
    const c = document.createElement('canvas'); c.width = c.height = size;
    const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    URL.revokeObjectURL(url);
    let q = 0.85, data = c.toDataURL('image/jpeg', q);
    while (data.length > 200000 && q > 0.4) { q -= 0.15; data = c.toDataURL('image/jpeg', q); }
    await saveProfile({ foto: data });
    toast(T('Foto actualizada', 'Photo updated')); refresh();
  } catch (err) { setFlash('err', T('No se pudo usar esa imagen. Prueba con otra foto.', 'Could not use that image. Try another photo.')); }
}

async function logout() {
  if (user && user.demo) { resetAssistant(); user = null; profile = null; state = 'signedOut'; mode = 'login'; loginDraft = {}; applyPrefs(); go('home'); refresh(); return; }
  try { await fb.A.signOut(fb.auth); go('home'); } catch (err) { setFlash('err', T('No se pudo cerrar la sesión. Inténtalo de nuevo.', 'Could not sign out. Try again.')); }
}

// Elimina el perfil, el historial del asistente y la cuenta de Firebase.
// Los registros de pagos (pagos/, accesos/) los conserva el servidor por obligaciones tributarias.
async function deleteAccount() {
  const cu = fb && fb.auth.currentUser;
  if (!cu || busy) return;
  // Firebase solo permite borrar una cuenta con un inicio de sesión reciente: se revisa antes de borrar nada.
  const last = Date.parse(cu.metadata.lastSignInTime || '') || 0;
  if (Date.now() - last > 4 * 60 * 1000) {
    return setFlash('err', T('Por seguridad, cierra sesión, vuelve a entrar y luego toca «Eliminar mi cuenta» dentro de los 4 minutos siguientes.',
      'For security, sign out, sign in again and then tap “Delete my account” within the next 4 minutes.'));
  }
  if (!confirm(T('¿Eliminar tu cuenta de NurseVerse?\n\nSe borrarán para siempre tu perfil, tu foto y tu historial del asistente. Si tienes un pase activo, lo perderás. Esto no se puede deshacer.',
    'Delete your NurseVerse account?\n\nYour profile, photo and assistant history will be permanently deleted. If you have an active pass, you will lose it. This cannot be undone.'))) return;
  setBusy(true);
  try {
    const F = fb.F, col = F.collection(fb.db, 'users', cu.uid, 'historial');
    for (;;) {
      const s = await F.getDocs(F.query(col, F.limit(100)));
      if (s.empty) break;
      await Promise.all(s.docs.map((d) => F.deleteDoc(d.ref)));
    }
    await F.deleteDoc(F.doc(fb.db, 'users', cu.uid));
    await fb.A.deleteUser(cu);
    busy = false; resetAssistant(); flash = null; go('home');
    toast(T('Tu cuenta fue eliminada', 'Your account was deleted'));
  } catch (err) {
    busy = false;
    setFlash('err', err && err.code === 'auth/requires-recent-login'
      ? T('Por seguridad, cierra sesión, vuelve a entrar y toca «Eliminar mi cuenta» de nuevo.', 'For security, sign out, sign in again and tap “Delete my account” again.')
      : T('No se pudo eliminar la cuenta. Revisa tu conexión e inténtalo de nuevo.', 'Could not delete the account. Check your connection and try again.'));
  }
}

/* ---------- utilidades ---------- */
function setFlash(type, text) { flash = text ? { type, text } : null; refresh(); }
function setBusy(b) { busy = b; refresh(); }
function refresh() {
  const pf = document.getElementById('pf');
  if (pf && profile) draft = readForm(pf);
  const em = document.getElementById('auEmail'), nm = document.getElementById('auName');
  if (em) loginDraft.email = em.value;
  if (nm) loginDraft.name = nm.value;
  render();
}

function authError(err) {
  const code = (err && err.code) || '';
  const m = (es, en) => T(es, en);
  const map = {
    'auth/invalid-credential': m('Correo o contraseña incorrectos.', 'Incorrect email or password.'),
    'auth/wrong-password': m('Correo o contraseña incorrectos.', 'Incorrect email or password.'),
    'auth/user-not-found': m('Correo o contraseña incorrectos.', 'Incorrect email or password.'),
    'auth/invalid-email': m('Revisa el formato del correo.', 'Check the email format.'),
    'auth/email-already-in-use': m('Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.', 'An account with that email already exists. Sign in or reset your password.'),
    'auth/weak-password': m('La contraseña debe tener al menos 8 caracteres.', 'The password must be at least 8 characters.'),
    'auth/too-many-requests': m('Demasiados intentos. Espera unos minutos e inténtalo de nuevo.', 'Too many attempts. Wait a few minutes and try again.'),
    'auth/network-request-failed': m('Sin conexión. Revisa tu internet e inténtalo de nuevo.', 'No connection. Check your internet and try again.'),
    'auth/account-exists-with-different-credential': m('Ese correo ya está registrado con otro método. Entra con el método que usaste la primera vez.', 'That email is registered with another method. Sign in with the method you used the first time.'),
    'auth/unauthorized-domain': m('Este sitio no está autorizado en Firebase. Agrégalo en Authentication → Configuración → Dominios autorizados.', 'This site is not authorized in Firebase. Add it under Authentication → Settings → Authorized domains.'),
    'auth/operation-not-allowed': m('Este método de acceso no está habilitado en Firebase.', 'This sign-in method is not enabled in Firebase.'),
    'auth/configuration-not-found': m('Las cuentas aún no están activadas: en la consola de Firebase abre Authentication y pulsa "Comenzar".', 'Accounts are not activated yet: in the Firebase console open Authentication and click "Get started".'),
    'auth/user-disabled': m('Esta cuenta fue deshabilitada.', 'This account has been disabled.'),
    'auth/requires-recent-login': m('Por seguridad, vuelve a iniciar sesión e inténtalo de nuevo.', 'For security, sign in again and retry.')
  };
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return null;
  return map[code] || m('No se pudo completar. Inténtalo de nuevo.', 'Could not complete. Try again.');
}

/* ---------- conexión con la app ---------- */
window.NV_HOOKS = {
  get nav() { return [['perfil', T('Perfil', 'Profile'), ICON_USER]]; },
  view(a, b) {
    // Los mensajes pertenecen a la pantalla donde aparecieron: se limpian al cambiar de pantalla.
    const route = state + ':' + a + ':' + (b || '');
    if (route !== lastRoute) { if (lastRoute) flash = null; lastRoute = route; }
    if (state === 'loading') return bootHTML();
    if (state === 'signedOut') return loginHTML();
    if (a === 'perfil') return profileHTML();
    if (a === 'pago') return pagoHTML(b);
    if (a === 'planes') return plansHTML(false);
    if (!hasAccess() && profile && profile.completado) return plansHTML(true);   // prueba vencida y sin pase
    return null;
  },
  hideNav(a) { return state !== 'signedIn' || (a === 'perfil' && !profile.completado); },
  onLang(l) { flash = null; if (fb) fb.auth.languageCode = l; },
  // Historial del asistente en Firestore (users/{uid}/historial). En modo demostración se usa el del navegador.
  historyStore() {
    if (!user || user.demo || !fb) return null;
    const { F, db } = fb, uid = user.uid;
    const col = F.collection(db, 'users', uid, 'historial');
    return {
      key: 'firebase:' + uid,
      async list() { const s = await F.getDocs(F.query(col, F.orderBy('t', 'desc'), F.limit(100))); return s.docs.map((d) => ({ ...d.data(), id: d.id })); },
      async add(e) { const id = 'h' + e.t; await F.setDoc(F.doc(col, id), e); return id; },
      async remove(id) { await F.deleteDoc(F.doc(col, id)); },
      async clear(items) { for (const it of items) await F.deleteDoc(F.doc(col, it.id)); }
    };
  },
  homeTop() { return homeTopHTML(); },
  after(a) {
    if (state === 'signedOut') bindLogin();
    else if (state === 'signedIn') {
      if (a === 'perfil') bindProfile(); else { draft = null; if (a !== 'planes' && hasAccess()) flash = null; }
      bindPlans(); paintAvatars();
    }
  }
};
// Al volver de MercadoPago (…/?pago=ok&collection_id=…): mostrar la pantalla de pago y limpiar la dirección.
{
  const pv = new URLSearchParams(location.search).get('pago');
  if (pv === 'ok' || pv === 'pendiente' || pv === 'error') history.replaceState(null, '', location.pathname + '#pago-' + pv);
}
refresh();
start();
