// Mobile menu
const nav = document.getElementById('nav');
const menuBtn = document.getElementById('menuBtn');
if (nav && menuBtn) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', e => {
    if (e.target.matches('[data-nav]')) nav.classList.remove('open');
  });
}

// Active nav state on hash change
function syncNav() {
  const hash = location.hash || '#/';
  document.querySelectorAll('[data-nav]').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === hash);
  });
}
window.addEventListener('hashchange', syncNav);
syncNav();

// Newsletter validation (per-field, popup bubble)
const form = document.getElementById('newsForm');
const email = document.getElementById('email');
const err = document.getElementById('emailErr');
if (form && email && err) {
  const showError = msg => { err.textContent = msg; err.classList.add('show'); email.classList.add('err'); };
  const clearError = () => { err.classList.remove('show'); email.classList.remove('err'); };
  const validate = () => {
    const v = email.value.trim();
    if (!v) { showError('Enter your email address.'); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) { showError('Use a format like name@example.com.'); return false; }
    clearError(); return true;
  };
  email.addEventListener('input', clearError);
  email.addEventListener('blur', () => { if (email.value.trim()) validate(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) { email.focus(); return; }
    form.innerHTML = '<p style="font-family:\'Playfair Display\',serif;font-size:19px;margin:0">You are on the list. Check your inbox to confirm.</p>';
  });
}



// Testimonial carousel (contact page)
const quotes = [
  ['"Stackly\'s approach to beauty is exactly what the industry needed. It\'s sophisticated, transparent, and undeniably effective. My skin has never felt more nurtured."', 'Elena Vance', "Beauty Editor, L'Officiel Paris"],
  ['"The concierge found me a full routine in one sitting. Six months on, my skin has never been calmer, and I have not second-guessed a single purchase."', 'Priya Nair', 'Long-standing client'],
  ['"What sets them apart is restraint. They will talk you out of a product that is wrong for you, which is why I trust everything they recommend."', 'Camille Duret', 'Founder, Atelier Nine']
];
let qi = 0;
function renderQuote(){
  const body = document.getElementById('quoteBody');
  if (!body) return;
  const [text, name, role] = quotes[qi];
  body.innerHTML = '<p>' + text + '</p><cite><strong>' + name + '</strong><em>' + role + '</em></cite>';
}
const qPrev = document.getElementById('qPrev');
const qNext = document.getElementById('qNext');
if (qPrev && qNext) {
  qPrev.addEventListener('click', () => { qi = (qi - 1 + quotes.length) % quotes.length; renderQuote(); });
  qNext.addEventListener('click', () => { qi = (qi + 1) % quotes.length; renderQuote(); });
}

/* Offers countdown */
(function(){
  const h = document.getElementById('cdH');
  if (!h) return;
  const m = document.getElementById('cdM'), s = document.getElementById('cdS');
  let total = 2 * 3600 + 45 * 60 + 10;
  const pad = n => String(n).padStart(2, '0');
  setInterval(() => {
    if (total <= 0) return;
    total--;
    h.textContent = pad(Math.floor(total / 3600));
    m.textContent = pad(Math.floor((total % 3600) / 60));
    s.textContent = pad(total % 60);
  }, 1000);
})();

/* New Arrivals carousel nudge (fashion page) */
(function(){
  const grid = document.getElementById('arrGrid');
  if (!grid) return;
  const prev = document.getElementById('aPrev'), next = document.getElementById('aNext');
  const rotate = dir => {
    const cards = Array.from(grid.children);
    if (dir > 0) grid.appendChild(cards[0]);
    else grid.insertBefore(cards[cards.length - 1], cards[0]);
  };
  if (next) next.addEventListener('click', () => rotate(1));
  if (prev) prev.addEventListener('click', () => rotate(-1));
})();



/* ---------- Shared per-field validation ---------- */
function bubbleFor(el){ return document.querySelector('.bubble[data-err="' + el.id + '"]'); }
function fail(el, msg){
  const b = bubbleFor(el);
  if (b) { b.textContent = msg; b.classList.add('show'); }
  el.classList.add('err');
  return false;
}
function pass(el){
  const b = bubbleFor(el);
  if (b) b.classList.remove('show');
  el.classList.remove('err');
  return true;
}
const isEmail = v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v);

function checkField(el){
  const v = (el.value || '').trim();
  const kind = el.dataset.rule || '';
  if (kind === 'name') {
    if (!v) return fail(el, 'This field cannot be empty.');
    if (!/^[A-Za-z ]+$/.test(v)) return fail(el, 'Only alphabets are allowed.');
    if (v.length > 16) return fail(el, 'Maximum 16 characters allowed.');
    return pass(el);
  }
  if (kind === 'email') {
    if (!v) return fail(el, 'Enter your email address.');
    if (!isEmail(v)) return fail(el, 'Use a format like name@example.com.');
    return pass(el);
  }
  if (kind === 'phone') {
    if (!v) return fail(el, 'Enter your phone number.');
    if (!/^\d+$/.test(v)) return fail(el, 'Only numbers are allowed.');
    if (v.length !== 10) return fail(el, 'Enter exactly 10 digits.');
    return pass(el);
  }
  if (kind === 'number') {
    if (!v) return fail(el, 'This field cannot be empty.');
    if (!/^\d+$/.test(v)) return fail(el, 'Only numbers are allowed.');
    if (v.length > 16) return fail(el, 'Maximum 16 characters allowed.');
    return pass(el);
  }
  if (kind === 'select') {
    if (!v) return fail(el, 'Please choose an option.');
    return pass(el);
  }
  if (kind === 'text') {
    if (!v) return fail(el, 'This field cannot be empty.');
    if (v.length > 16) return fail(el, 'Maximum 16 characters allowed.');
    return pass(el);
  }
  if (kind === 'message') {
    if (!v) return fail(el, 'Tell us how we can help.');
    if (v.length < 10) return fail(el, 'Please add a little more detail.');
    return pass(el);
  }
  if (kind === 'password') {
    if (!v) return fail(el, 'Enter your password.');
    if (v.length < 8) return fail(el, 'Use at least 8 characters.');
    if (v.length > 16) return fail(el, 'Maximum 16 characters allowed.');
    return pass(el);
  }
  if (kind === 'confirm') {
    const p = document.getElementById('suPass');
    if (!v) return fail(el, 'Confirm your password.');
    if (p && v !== p.value) return fail(el, 'Passwords do not match.');
    return pass(el);
  }
  if (!v) return fail(el, 'This field cannot be empty.');
  return pass(el);
}

/* Live input masking per field type */
document.querySelectorAll('[data-rule]').forEach(el => {
  const kind = el.dataset.rule;
  if (kind === 'phone') {
    el.setAttribute('maxlength', '10');
    el.addEventListener('input', () => { el.value = el.value.replace(/\D/g, '').slice(0, 10); });
  }
  if (kind === 'number') {
    el.setAttribute('maxlength', '16');
    el.addEventListener('input', () => { el.value = el.value.replace(/\D/g, '').slice(0, 16); });
  }
  if (kind === 'name') {
    el.setAttribute('maxlength', '16');
    el.addEventListener('input', () => { el.value = el.value.replace(/[^A-Za-z ]/g, '').slice(0, 16); });
  }
  if (kind === 'text' || kind === 'password' || kind === 'confirm') {
    el.setAttribute('maxlength', '16');
  }
});

function wireForm(formId, fieldIds, extra){
  const form = document.getElementById(formId);
  if (!form) return;
  fieldIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => pass(el));
    el.addEventListener('change', () => pass(el));
    el.addEventListener('blur', () => { if (el.value.trim()) checkField(el); });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    let first = null;
    fieldIds.forEach(id => {
      const el = document.getElementById(id);
      if (el && !checkField(el) && !first) first = el;
    });
    if (first) { first.focus(); return; }
    if (extra && !extra()) return;
    form.innerHTML = '<p class="auth-lede" style="margin:0">Thanks — we have your details. We will be in touch shortly.</p>';
  });
}

wireForm('contactForm', ['cname','cmail','cphone','csub','cmsg']);

/* Sign in — role card decides the destination */
const signinForm = document.getElementById('signinForm');
if (signinForm) {
  const ids = ['siEmail','siPass'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => pass(el));
    el.addEventListener('blur', () => { if (el.value.trim()) checkField(el); });
  });
  signinForm.addEventListener('submit', e => {
    e.preventDefault();
    let first = null;
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el && !checkField(el) && !first) first = el;
    });
    const r = document.getElementById('siRemember');
    let remOk = true;
    if (r && !r.checked) { fail(r, 'Please tick Remember Me to continue.'); remOk = false; }
    else if (r) pass(r);
    if (first) { first.focus(); return; }
    if (!remOk) return;
    const admin = document.getElementById('siRoleAdmin');
    window.location.href = (admin && admin.checked) ? 'dashboard-admin.html' : 'dashboard-customer.html';
  });
}

/* Sign up — Terms required, then go to sign in */
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  const ids = ['suName','suEmail','suPhone','suRole','suPass','suConfirm'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => pass(el));
    el.addEventListener('change', () => pass(el));
    el.addEventListener('blur', () => { if (el.value.trim()) checkField(el); });
  });
  signupForm.addEventListener('submit', e => {
    e.preventDefault();
    let first = null;
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el && !checkField(el) && !first) first = el;
    });
    const t = document.getElementById('suTerms');
    let termsOk = true;
    if (t && !t.checked) { fail(t, 'Please accept the Terms & Conditions.'); termsOk = false; }
    else if (t) pass(t);
    if (first) { first.focus(); return; }
    if (!termsOk) return;
    window.location.href = 'signin.html';
  });
}

/* Password visibility */
const siEye = document.getElementById('siEye');
if (siEye) {
  siEye.addEventListener('click', () => {
    const p = document.getElementById('siPass');
    const showing = p.type === 'text';
    p.type = showing ? 'password' : 'text';
    siEye.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
  });
}

/* Dashboard forms */
wireForm('profileForm', ['pfName','pfPhone','pfEmail','pfSkin']);
wireForm('productForm', ['pdName','pdPrice','pdCat','pdStock']);

/* Scroll reveal animations */
(function(){
  const targets = document.querySelectorAll(
    '.reveal, .section, .cat, .card, .promo, .post, .feature, .member, .rev, .exp, .tr:not(.th), ' +
    '.pick, .flash, .occ, .guide, .lb, .s-card, .mini-card, .tm, .info, .col-card, .trust-item'
  );
  if (!('IntersectionObserver' in window)) {
    targets.forEach(t => t.classList.add('in'));
    return;
  }
  targets.forEach(t => t.classList.add('sr'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  targets.forEach(t => io.observe(t));
})();

/* Animate admin bar chart when scrolled into view */
(function(){
  const bars = document.querySelector('.bars');
  if (!bars || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(e => {
    if (e[0].isIntersecting) { bars.classList.add('go'); io.disconnect(); }
  }, { threshold: 0.3 });
  io.observe(bars);
})();


/* ---------- Logo click: "Initializing Stackly" splash, then home ---------- */
(function(){
  const splash = document.getElementById('splash');
  document.querySelectorAll('.brand, .foot-brand-link, .auth-logo, .nf-logo, #brandLink').forEach(link => {
    link.addEventListener('click', e => {
      if (!splash) return;                 // no splash markup on this page
      e.preventDefault();
      splash.hidden = false;
      requestAnimationFrame(() => splash.classList.add('show'));
      setTimeout(() => { window.location.href = 'index.html'; }, 1300);
    });
  });
})();

// Wishlist toggle — filled rose heart when liked
document.addEventListener('click', function (e) {
  var btn = e.target.closest('.wish');
  if (!btn) return;
  e.preventDefault();
  e.stopPropagation();
  var liked = btn.classList.toggle('on');
  btn.textContent = liked ? '\u2665' : '\u2661';
  btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
  btn.setAttribute('aria-label', liked ? 'Remove from wishlist' : 'Add to wishlist');
});
