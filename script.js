let cur = 1;
let pkgData = { name: 'Luxury', price: 99 };

const today = new Date().toISOString().split('T')[0];
document.getElementById('checkin').min = today;
document.getElementById('checkout').min = today;
document.getElementById('checkin').addEventListener('change', function () {
  document.getElementById('checkout').min = this.value;
});

function selPkg(el) {
  document.querySelectorAll('.pk').forEach(c => { c.classList.remove('sel'); c.querySelector('.ck').textContent = ''; });
  el.classList.add('sel');
  el.querySelector('.ck').textContent = '✓';
  pkgData = { name: el.querySelector('.pk-name').textContent, price: parseInt(el.dataset.price) };
}

function togEx(el) { el.classList.toggle('sel'); }

function pickPkg(pkg, price) {
  const names = { basic: 'Basic', luxury: 'Luxury', vip: 'VIP' };
  document.querySelectorAll('.pk').forEach(c => {
    c.classList.remove('sel'); c.querySelector('.ck').textContent = '';
    if (c.dataset.pkg === pkg) { c.classList.add('sel'); c.querySelector('.ck').textContent = '✓'; }
  });
  pkgData = { name: names[pkg], price: price };
  cur = 1; updateUI();
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
}

function calcT() {
  const ci = document.getElementById('checkin').value;
  const co = document.getElementById('checkout').value;
  if (!ci || !co) return null;
  const n = Math.max(1, Math.round((new Date(co) - new Date(ci)) / 86400000));
  let ex = 0;
  document.querySelectorAll('.ex.sel').forEach(e => ex += parseInt(e.dataset.price));
  return { nights: n, total: pkgData.price * n + ex };
}

function chk(id, fid) {
  const el = document.getElementById(id);
  const f = document.getElementById(fid);
  const bad = !el.value.trim();
  f.classList.toggle('has-e', bad);
  el.classList.toggle('er', bad);
  return !bad;
}

function validate(s) {
  let ok = true;
  if (s === 1) {
    ['dogName,fdn', 'breed,fbr', 'age,fag', 'size,fsz'].forEach(p => {
      const [i, f] = p.split(',');
      if (!chk(i, f)) ok = false;
    });
  }
  if (s === 2) {
    const ci = document.getElementById('checkin');
    const co = document.getElementById('checkout');
    const bc = !ci.value, bo = !co.value || co.value <= ci.value;
    document.getElementById('fci').classList.toggle('has-e', bc); ci.classList.toggle('er', bc);
    document.getElementById('fco').classList.toggle('has-e', bo); co.classList.toggle('er', bo);
    if (bc || bo) ok = false;
  }
  if (s === 3) {
    ['fname,ffn', 'lname,fln', 'phone,fph', 'emergency,feg'].forEach(p => {
      const [i, f] = p.split(',');
      if (!chk(i, f)) ok = false;
    });
    const em = document.getElementById('email');
    const fe = document.getElementById('fem');
    const bad = !em.value.match(/^[^@]+@[^@]+\.[^@]+$/);
    fe.classList.toggle('has-e', bad); em.classList.toggle('er', bad);
    if (bad) ok = false;
  }
  return ok;
}

function fillSum() {
  const t = calcT();
  document.getElementById('s-dog').textContent = document.getElementById('dogName').value;
  document.getElementById('s-breed').textContent = document.getElementById('breed').value;
  document.getElementById('s-ci').textContent = document.getElementById('checkin').value;
  document.getElementById('s-co').textContent = document.getElementById('checkout').value;
  document.getElementById('s-nights').textContent = t ? t.nights + ' nights' : '—';
  document.getElementById('s-pkg').textContent = pkgData.name + ' ($' + pkgData.price + '/day)';
  const ex = [...document.querySelectorAll('.ex.sel')].map(e => e.querySelector('.ex-name').textContent);
  document.getElementById('s-extras').textContent = ex.length ? ex.join(', ') : 'None';
  document.getElementById('s-owner').textContent = document.getElementById('fname').value + ' ' + document.getElementById('lname').value;
  document.getElementById('s-phone').textContent = document.getElementById('phone').value;
  document.getElementById('s-total').textContent = t ? '$' + t.total : '—';
}

function next() {
  if (!validate(cur)) return;
  if (cur === 3) fillSum();
  if (cur === 4) {
    if (!document.getElementById('terms').checked) {
      alert('Please agree to the Terms & Conditions');
      return;
    }
    document.getElementById('bref').textContent = 'LH-' + Math.floor(100000 + Math.random() * 900000);
    document.querySelectorAll('.fpg').forEach(p => p.classList.remove('act'));
    document.getElementById('succSc').classList.add('act');
    document.getElementById('fnav').style.display = 'none';
    document.getElementById('sbar').style.display = 'none';
    return;
  }
  cur++; updateUI();
}

function prev() {
  if (cur > 1) { cur--; updateUI(); }
}

function updateUI() {
  document.querySelectorAll('.fpg').forEach((p, i) => p.classList.toggle('act', i + 1 === cur));
  document.querySelectorAll('.stp').forEach((s, i) => {
    s.classList.remove('act', 'dn');
    const n = s.querySelector('.sn2');
    if (i + 1 === cur) { s.classList.add('act'); n.textContent = i + 1; }
    else if (i + 1 < cur) { s.classList.add('dn'); n.textContent = '✓'; }
    else n.textContent = i + 1;
  });
  document.getElementById('bPrev').style.visibility = cur > 1 ? 'visible' : 'hidden';
  document.getElementById('bNext').textContent = cur === 4 ? '✓ Confirm Booking' : 'Next →';
}

function resetF() {
  cur = 1;
  document.querySelectorAll('.fpg').forEach((p, i) => p.classList.toggle('act', i === 0));
  document.getElementById('succSc').classList.remove('act');
  document.getElementById('fnav').style.display = 'flex';
  document.getElementById('sbar').style.display = 'flex';
  updateUI();
}

// Scroll effects
window.addEventListener('scroll', () => document.getElementById('nav').classList.toggle('sc', scrollY > 30));
const obs = new IntersectionObserver(
  entries => entries.forEach(x => { if (x.isIntersecting) x.target.classList.add('vis'); }),
  { threshold: 0.1 }
)
document.querySelectorAll('.rv').forEach(el => obs.observe(el));
