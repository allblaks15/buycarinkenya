/* Buy Car in Kenya – front-end behaviour (no dependencies) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  // ---- Installable web app: service worker + "Download the app" buttons
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  let installEvt = null;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const installBtns = () => document.querySelectorAll('[data-install-app]');
  const installedNote = () => document.querySelectorAll('[data-app-installed]');
  const showInstalled = () => { installedNote().forEach((n) => { n.hidden = false; }); document.querySelectorAll('button[data-install-app]').forEach((b) => { b.hidden = true; }); };
  if (standalone) document.addEventListener('DOMContentLoaded', () => { document.querySelectorAll('.app-dl').forEach((a) => { a.hidden = true; }); showInstalled(); });
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; document.querySelectorAll('button[data-install-app]').forEach((b) => { b.hidden = false; }); });
  window.addEventListener('appinstalled', () => { installEvt = null; showInstalled(); });
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-install-app]');
    if (!b || !installEvt) return; // no prompt available (e.g. iPhone): the link opens /app/ with instructions
    e.preventDefault();
    installEvt.prompt();
    const { outcome } = await installEvt.userChoice.catch(() => ({}));
    installEvt = null;
    if (outcome === 'accepted') showInstalled();
  });
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EM = window.EM || {};
  let lastFocus = null;

  // ---------- drawer / modal helpers ----------
  const openLayer = (el) => {
    lastFocus = document.activeElement;
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const panel = el.querySelector('.modal-panel, .drawer-panel');
    if (panel) { panel.setAttribute('tabindex', '-1'); setTimeout(() => panel.focus({ preventScroll: true }), 50); }
  };
  const closeLayer = (el) => {
    el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  };
  const drawer = $('#drawer');
  $$('[data-open-drawer]').forEach((b) => b.addEventListener('click', () => { openLayer(drawer); b.setAttribute('aria-expanded', 'true'); }));
  $$('[data-close-drawer]').forEach((b) => b.addEventListener('click', () => { closeLayer(drawer); $('[data-open-drawer]')?.setAttribute('aria-expanded', 'false'); }));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    $$('.drawer.open, .modal.open').forEach(closeLayer);
  });

  // ---------- shared: submit to email + WhatsApp ----------
  const ref = () => 'EM-' + Date.now().toString(36).slice(-4).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase();
  const phoneOk = (p) => /^[0-9+\s()-]{9,20}$/.test(p.trim()) && p.replace(/\D/g, '').length >= 9;
  const waUrl = (text) => `https://wa.me/${EM.wa}?text=${encodeURIComponent(text)}`;

  function send(payload, waText) {
    // Email via PHP (keepalive survives navigation to WhatsApp)
    try {
      fetch('/send-order.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), keepalive: true }).catch(() => {});
    } catch (e) { /* ignore */ }
    const url = waUrl(waText);
    const w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
    return url;
  }
  function successHtml(r, url, title) {
    return `<div class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <h2 style="font-size:1.4rem">${title}</h2>
      <p class="muted">Your reference number is</p><div class="ref">${r}</div>
      <p>We've opened WhatsApp with your details. Just tap <b>Send</b> there. A copy has also been emailed to our sales team, and we'll reply with your free quote shortly.</p>
      <p><a class="btn btn-wa" href="${url}" target="_blank" rel="noopener">Open WhatsApp again</a></p>
      <p><a href="/cars/">Keep browsing cars →</a></p>`;
  }
  function validate(form, names) {
    let ok = true;
    names.forEach((n) => {
      const el = form.elements[n]; if (!el) return;
      const bad = n === 'phone' ? !phoneOk(el.value) : !el.value.trim();
      el.closest('.field')?.classList.toggle('invalid', bad);
      if (bad && ok) { el.focus(); ok = false; }
    });
    return ok;
  }
  const fd = (form) => Object.fromEntries(new FormData(form).entries());

  // ---------- listing filters ----------
  const filters = $('[data-filters]');
  if (filters) {
    const cards = $$('.car-grid .car-card', filters.parentElement);
    const grid = cards[0]?.parentElement;
    const countEl = $('[data-result-count]');
    const empty = $('[data-empty]');
    const sortSel = $('[data-sort]');
    const toggle = $('[data-toggle-filters]');
    const activeEl = $('[data-active-count]');
    toggle?.addEventListener('click', () => {
      const open = filters.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    // Pre-fill from URL (?make=Toyota&body=SUV&budget=1.5-3&q=prado)
    const params = new URLSearchParams(location.search);
    params.forEach((val, key) => {
      val.split(',').forEach((v) => {
        const el = $$(`[name="${key}"]`, filters).find((i) => i.type === 'checkbox' ? i.value.toLowerCase() === v.toLowerCase() : true);
        if (!el) return;
        if (el.type === 'checkbox') el.checked = true; else el.value = v;
      });
    });
    if (params.get('sort') && sortSel) sortSel.value = params.get('sort');

    const apply = () => {
      const f = new FormData(filters);
      const sel = (k) => f.getAll(k).map((x) => x.toLowerCase());
      const q = (f.get('q') || '').toString().trim().toLowerCase();
      const make = sel('make'), body = sel('body'), fuel = sel('fuel'), origin = sel('origin');
      const budget = (f.get('budget') || '').toString();
      const [bmin, bmax] = budget ? budget.split('-').map(Number) : [NaN, NaN];
      const seven = f.get('seven'), awd = f.get('awd');
      let n = 0;
      cards.forEach((c) => {
        const d = c.dataset;
        const has = (list, vals) => !vals.length || vals.some((v) => list.toLowerCase().split('|').includes(v));
        const text = `${d.name} ${d.make} ${d.body} ${d.fuel}`.toLowerCase();
        const price = +d.price;
        const show = (!q || q.split(/\s+/).every((w) => text.includes(w))) && has(d.make, make) && has(d.body, body) && has(d.fuel, fuel) && has(d.origin, origin)
          && (isNaN(bmin) || (price >= bmin && price < bmax)) && (!seven || +d.seats >= 7) && (!awd || /4wd|awd/i.test(d.drive));
        c.hidden = !show; if (show) n++;
      });
      if (countEl) countEl.textContent = n;
      if (empty) empty.hidden = n > 0;
      const active = [...f.entries()].filter(([, v]) => v).length;
      if (activeEl) activeEl.textContent = active ? `(${active})` : '';
      // sort
      const mode = sortSel?.value || 'pop';
      const key = { pop: (c) => -c.dataset.pop, 'price-asc': (c) => +c.dataset.price, 'price-desc': (c) => -c.dataset.price, name: (c) => c.dataset.name }[mode];
      [...cards].sort((a, b) => { const x = key(a), y = key(b); return x < y ? -1 : x > y ? 1 : 0; }).forEach((c) => grid.appendChild(c));
      // reflect in URL
      const u = new URLSearchParams();
      ['make', 'body', 'fuel', 'origin'].forEach((k) => { const v = f.getAll(k); if (v.length) u.set(k, v.join(',')); });
      ['q', 'budget', 'seven', 'awd'].forEach((k) => { if (f.get(k)) u.set(k, f.get(k)); });
      if (mode !== 'pop') u.set('sort', mode);
      history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
    };
    filters.addEventListener('input', apply);
    filters.addEventListener('change', apply);
    filters.addEventListener('submit', (e) => e.preventDefault());
    filters.addEventListener('reset', () => setTimeout(apply));
    sortSel?.addEventListener('change', apply);
    apply();
  }

  // ---------- car detail ----------
  const carData = $('#car-data') && JSON.parse($('#car-data').textContent);
  if (carData) {
    // gallery
    const mainImg = $('[data-gallery-main]');
    const creditLink = $('[data-credit-link]');
    $$('.thumbs button').forEach((b) => b.addEventListener('click', () => {
      mainImg.src = b.dataset.src;
      if (b.dataset.alt) mainImg.alt = b.dataset.alt;
      $$('.thumbs button').forEach((x) => x.setAttribute('aria-current', x === b));
      if (creditLink) { creditLink.textContent = b.dataset.credit; creditLink.href = b.dataset.source; }
    }));

    // variant picker
    const byId = Object.fromEntries(carData.variants.map((v) => [v.id, v]));
    // Link to the exact version page (or the model page when there is only one version)
    const carLink = (v) => carData.variants.length > 1 ? `${carData.base}${v.id}/` : carData.base;
    let current = byId[carData.defaultId] || carData.variants[0];
    const orderSelect = $('#order-variant');
    const reqLink = $('[data-request-link]');
    const setVariant = (id) => {
      current = byId[id] || current;
      const v = current;
      const map = { name: v.name, engine: v.engine, fuel: v.fuel, hp: v.hp + ' hp', trans: v.trans, drive: v.drive, economy: v.economy, note: v.note || '–', price: v.price };
      Object.entries(map).forEach(([k, val]) => $$(`[data-spec="${k}"]`).forEach((el) => (el.textContent = val)));
      $('[data-bar-price]') && ($('[data-bar-price]').textContent = v.from + '+');
      $('[data-bar-name]') && ($('[data-bar-name]').textContent = v.name);
      $('[data-sum-variant]') && ($('[data-sum-variant]').textContent = v.name);
      $('[data-sum-price]') && ($('[data-sum-price]').textContent = 'Est. ' + v.price + ' landed');
      if (orderSelect) orderSelect.value = v.id;
      const r = $(`input[name="pick-variant"][value="${v.id}"]`); if (r) r.checked = true;
      if (reqLink) reqLink.href = `/import-request/?car=${carData.slug}&variant=${encodeURIComponent(v.name)}`;
    };
    $$('input[name="pick-variant"]').forEach((r) => r.addEventListener('change', () => setVariant(r.value)));
    orderSelect?.addEventListener('change', () => setVariant(orderSelect.value));
    setVariant(current.id);

    // order modal (car pages are a price guide now and have none; kept for any page that still does)
    const modal = $('#order-modal');
    const form = $('#order-form');
    if (modal && form) {
    const err = $('[data-form-error]', modal);
    $$('[data-open-order]').forEach((b) => b.addEventListener('click', () => { setVariant(current.id); openLayer(modal); }));
    $$('[data-close-modal]', modal).forEach((b) => b.addEventListener('click', () => closeLayer(modal)));
    if (location.hash === '#order') openLayer(modal); // shareable "order now" links
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      err.hidden = true;
      if (!validate(form, ['name', 'phone'])) { err.textContent = 'Please enter your name and a valid phone number.'; err.hidden = false; return; }
      const d = fd(form); const r = ref(); const v = current;
      const link = carLink(v);
      const payload = { ...d, ref: r, make: carData.make, model: carData.model, variant_name: v.name, price: v.price, page: link };
      const text = `Hi, I am interested in importing the *${carData.name} ${v.name}* with ${EM.name}.\n\n` +
        `🚗 *Car:* ${carData.name}\n🏷️ *Make:* ${carData.make}\n📋 *Model:* ${carData.model}\n🔧 *Version:* ${v.name}\n` +
        `⚙️ ${v.engine} · ${v.fuel} · ${v.hp} hp · ${v.trans} · ${v.drive}${v.note ? `\n✨ ${v.note}` : ''}\n💰 *Est. landed price:* ${v.price}\n\n` +
        `📦 *Order details*\n🌍 Import from: ${d.origin}\n📅 Year: ${d.year}\n🎨 Colour: ${d.colour}${d.notes ? `\n📝 ${d.notes}` : ''}\n\n` +
        `👤 *Name:* ${d.name}\n📞 *Phone:* ${d.phone}${d.email ? `\n✉️ *Email:* ${d.email}` : ''}${d.town ? `\n📍 *Town:* ${d.town}` : ''}\n\n` +
        `🔗 *Car link:* ${link}\n🧾 Ref: ${r}`;
      const url = send(payload, text);
      $('.order-form-wrap', modal).hidden = true;
      const s = $('[data-success]', modal); s.hidden = false;
      s.innerHTML = successHtml(r, url, 'Order sent!') + '<button class="btn btn-ghost" type="button" data-close-modal>Close</button>';
      $('[data-close-modal]', s).addEventListener('click', () => closeLayer(modal));
    });
    }
  }

  // ---------- import request wizard ----------
  const wiz = $('#wizard');
  if (wiz) {
    const data = JSON.parse($('#wizard-data').textContent);
    const form = $('#request-form');
    const steps = $$('.step', form);
    const bars = $$('.progress div', wiz);
    const prev = $('[data-prev]', wiz), next = $('[data-next]', wiz), submit = $('[data-submit]', wiz);
    const err = $('[data-form-error]', wiz);
    const makeSel = form.elements.make, modelSel = form.elements.model, varSel = form.elements.variant;
    const other = $('[data-other-car]', form);
    let step = 0;

    const fillModels = () => {
      const m = makeSel.value;
      const list = data.makes[m] || [];
      modelSel.disabled = !m;
      modelSel.innerHTML = m ? `<option value="">Choose model…</option>${list.map((x) => `<option value="${x.model}" data-slug="${x.slug}">${x.model}</option>`).join('')}<option value="Other">Other model</option>` : '<option value="">Choose make first</option>';
      if (m === 'Other') { modelSel.innerHTML = '<option value="Other">Other</option>'; modelSel.value = 'Other'; }
      fillVariants(); toggleOther();
    };
    const fillVariants = () => {
      const x = (data.makes[makeSel.value] || []).find((i) => i.model === modelSel.value);
      varSel.innerHTML = '<option value="">Not sure / any</option>' + (x ? x.variants.map((v) => `<option>${v}</option>`).join('') : '');
      varSel.closest('.field').hidden = !x;
    };
    const toggleOther = () => { other.hidden = !(makeSel.value === 'Other' || modelSel.value === 'Other'); };
    makeSel.addEventListener('change', fillModels);
    modelSel.addEventListener('change', () => { fillVariants(); toggleOther(); });

    // prefill from ?car=slug&variant=Name
    const p = new URLSearchParams(location.search);
    if (p.get('car')) {
      for (const [mk, list] of Object.entries(data.makes)) {
        const hit = list.find((x) => x.slug === p.get('car'));
        if (hit) { makeSel.value = mk; fillModels(); modelSel.value = hit.model; fillVariants(); if (p.get('variant')) varSel.value = p.get('variant'); break; }
      }
    } else fillVariants();

    const show = (i) => {
      step = i;
      steps.forEach((s, j) => s.classList.toggle('on', j === i));
      bars.forEach((b, j) => b.classList.toggle('on', j <= i));
      prev.hidden = i === 0; next.hidden = i === steps.length - 1; submit.hidden = i !== steps.length - 1;
      err.hidden = true;
      if (i > 0) wiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const stepValid = () => {
      if (step === 0) {
        const needOther = !other.hidden;
        const ok = validate(form, needOther ? ['make', 'other_car'] : ['make', 'model']);
        if (!ok) { err.textContent = needOther ? 'Please type the car you want.' : 'Please choose a make and model.'; err.hidden = false; }
        return ok;
      }
      return true;
    };
    next.addEventListener('click', () => { if (stepValid()) show(step + 1); });
    prev.addEventListener('click', () => show(step - 1));
    form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && step < steps.length - 1) { e.preventDefault(); next.click(); } });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (step < steps.length - 1) { next.click(); return; }
      if (!validate(form, ['name', 'phone'])) { err.textContent = 'Please enter your name and a valid phone number.'; err.hidden = false; return; }
      const d = fd(form); const r = ref();
      const typed = d.other_car && !other.hidden;
      const car = typed ? d.other_car : `${d.make} ${d.model}`;
      const hit = !typed && (data.makes[d.make] || []).find((x) => x.model === d.model);
      const link = hit ? `${EM.url}/cars/${hit.slug}/` : '';
      const payload = { ...d, ref: r, car, variant_name: d.variant, page: link || location.href };
      const text = `Hi, I am interested in importing the *${car}${d.variant ? ' ' + d.variant : ''}* with ${EM.name}.\n\n` +
        `🚗 *Car:* ${car}\n${typed ? '' : `🏷️ *Make:* ${d.make}\n📋 *Model:* ${d.model}\n`}🔧 *Version:* ${d.variant || 'Not sure / any'}\n⛽ *Fuel:* ${d.fuel} · ${d.transmission}\n\n` +
        `📦 *Order details*\n🌍 Import from: ${d.origin}\n📅 Year from: ${d.year}\n💰 Budget: ${d.budget}\n🛣️ Mileage: ${d.mileage}\n🎨 Colour: ${d.colour}\n⏱️ ${d.timeline}${d.notes ? `\n📝 ${d.notes}` : ''}\n\n` +
        `👤 *Name:* ${d.name}\n📞 *Phone:* ${d.phone}${d.email ? `\n✉️ *Email:* ${d.email}` : ''}${d.town ? `\n📍 *Town:* ${d.town}` : ''}\n\n` +
        `${link ? `🔗 *Car link:* ${link}\n` : ''}🧾 Ref: ${r}`;
      const url = send(payload, text);
      form.hidden = true; $('.progress', wiz).hidden = true;
      const s = $('[data-success]', wiz); s.hidden = false;
      s.innerHTML = successHtml(r, url, 'Request sent!');
      wiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    show(0);
  }

  // ---------- blog order forms ----------
  $$('[data-blog-order]').forEach((box) => {
    const form = $('form', box);
    const cars = JSON.parse($('script[type="application/json"]', box).textContent);
    const carSel = form.elements.car, varSel = form.elements.variant;
    const other = $('[data-other-car]', form);
    const err = $('[data-form-error]', form);
    const fill = () => {
      const c = cars.find((x) => x.slug === carSel.value);
      varSel.innerHTML = '<option value="">Not sure / any</option>' + (c ? c.variants.map((v) => `<option>${v.name} (${v.price})</option>`).join('') : '');
      varSel.closest('.field').hidden = !c;
      other.hidden = carSel.value !== 'other';
    };
    carSel.addEventListener('change', fill);
    fill();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      err.hidden = true;
      const need = other.hidden ? ['name', 'phone'] : ['other_car', 'name', 'phone'];
      if (!validate(form, need)) { err.textContent = other.hidden ? 'Please enter your name and a valid phone number.' : 'Please type the car you want, your name and phone.'; err.hidden = false; return; }
      const d = fd(form); const r = ref();
      const c = cars.find((x) => x.slug === d.car);
      const car = c ? c.name : d.other_car;
      const link = c ? `${EM.url}/cars/${c.slug}/` : '';
      const payload = { ...d, type: 'Blog Car Order', ref: r, car, variant_name: d.variant, page: location.href };
      const text = `Hi, I am interested in importing the *${car}${d.variant ? ' ' + d.variant : ''}* with ${EM.name}.\n\n` +
        `🚗 *Car:* ${car}\n🔧 *Version:* ${d.variant || 'Not sure / any'}\n🌍 Import from: ${d.origin}\n📅 Year from: ${d.year}\n💰 Budget: ${d.budget}${d.notes ? `\n📝 ${d.notes}` : ''}\n\n` +
        `👤 *Name:* ${d.name}\n📞 *Phone:* ${d.phone}${d.email ? `\n✉️ *Email:* ${d.email}` : ''}${d.town ? `\n📍 *Town:* ${d.town}` : ''}\n\n` +
        `${link ? `🔗 *Car link:* ${link}\n` : ''}📰 Read: ${location.href}\n🧾 Ref: ${r}`;
      const url = send(payload, text);
      form.hidden = true;
      const s = $('[data-success]', box); s.hidden = false;
      s.innerHTML = successHtml(r, url, 'Order sent!');
    });
  });
  // ---- Car hire request: the customer pays the one-off request fee by M-Pesa and enters the code.
  // The server emails the admin, who confirms the payment; then the request goes to the editors.
  document.addEventListener('submit', async (e) => {
    const f = e.target.closest('[data-hire-form]'); if (!f) return;
    e.preventDefault();
    const v = (n) => (f.elements[n] && f.elements[n].value || '').trim();
    const err = f.querySelector('[data-hire-error]');
    const show = (msg, field) => { err.textContent = msg; err.hidden = false; if (field) f.elements[field].focus(); };
    const code = v('mpesa').toUpperCase().replace(/\s/g, '');
    if (!v('place')) return show('Please add the pick-up location.', 'place');
    if (!v('name')) return show('Please add your name.', 'name');
    if (!/^\+?\d[\d\s-]{8,}$/.test(v('phone'))) return show('Please add a valid phone number.', 'phone');
    if (!/^[A-Z0-9]{10}$/.test(code)) return show('Pay the request fee, then enter the 10-character M-Pesa code (e.g. TLK4ABC12D).', 'mpesa');
    err.hidden = true;
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    const data = {}; for (const el of f.elements) if (el.name) data[el.name] = el.value.trim();
    data.mpesa = code;
    data.from = v('from') ? new Date(v('from') + 'T00:00').toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '';
    data.days = v('days') ? v('days') + ' day' + (v('days') === '1' ? '' : 's') : '';
    data.page = location.href;
    try {
      const res = await fetch('/api/hire-request', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || 'Something went wrong. Please try again.');
      f.hidden = true;
      const done = f.parentElement.querySelector('[data-hire-done]');
      done.innerHTML = '<p><b>✅ Request received.</b></p><p class="small">We are confirming your M-Pesa payment (' + code + '). Once it is confirmed, our car hire team will contact you on WhatsApp at <b>' + data.phone.replace(/[<>&]/g, '') + '</b> with available cars and prices.</p>';
      done.hidden = false;
    } catch (x) { show(x.message); btn.disabled = false; }
  });
  // ---- Live chat ("Chat with us"). Nothing is fetched until the visitor opens the chat, so page views never touch the database.
  (() => {
    const panel = document.getElementById('chat-panel'); if (!panel) return;
    const log = panel.querySelector('[data-chat-log]'); const start = panel.querySelector('[data-chat-start]'); const send = panel.querySelector('[data-chat-send]');
    const err = panel.querySelector('[data-chat-error]'); const fab = document.querySelector('.chat-fab');
    const KEY = 'bcik_chat';
    let id = ''; try { id = localStorage.getItem(KEY) || ''; } catch { /* private mode */ }
    let last = 0; let timer = 0; let wait = 4000;
    const time = (d) => new Date(d).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' });
    const showErr = (m) => { err.textContent = m || ''; err.hidden = !m; };
    const add = (list) => {
      for (const m of list) {
        if (Number(m.id) <= last) continue; last = Number(m.id);
        const el = document.createElement('div'); el.className = 'chat-msg ' + (m.sender === 'staff' ? 'staff' : 'me');
        const p = document.createElement('p'); p.textContent = m.body; const t = document.createElement('time'); t.textContent = (m.sender === 'staff' ? 'Buy Car in Kenya · ' : '') + time(m.created_at);
        el.append(p, t); log.append(el);
      }
      if (list.length) log.scrollTop = log.scrollHeight;
      return list.some((m) => m.sender === 'staff');
    };
    const call = async (url, data) => {
      const res = await fetch(url, data ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) } : {});
      const out = await res.json().catch(() => ({}));
      if (!res.ok) { const e = new Error(out.error || 'Something went wrong. Please try again.'); e.status = res.status; throw e; }
      return out;
    };
    const reset = () => { id = ''; last = 0; try { localStorage.removeItem(KEY); } catch {} log.querySelectorAll('.chat-msg:not(:first-child)').forEach((n) => n.remove()); start.hidden = false; send.hidden = true; };
    // Poll for replies only while the chat is open and the tab is visible; slow down when nothing happens
    const poll = async () => {
      clearTimeout(timer);
      if (!id || panel.hidden || document.hidden) return;
      try { const r = await call('/api/chat?id=' + encodeURIComponent(id) + '&after=' + last); wait = add(r.messages) ? 4000 : Math.min(wait * 1.5, 30000); }
      catch (e) { if (e.status === 404) { reset(); return; } wait = 30000; }
      timer = setTimeout(poll, wait);
    };
    const open = () => {
      panel.hidden = false; document.body.classList.add('chat-open'); if (fab) fab.setAttribute('aria-expanded', 'true');
      if (id) { start.hidden = true; send.hidden = false; wait = 4000; poll(); send.message.focus(); } else start.name.focus();
    };
    const close = () => { panel.hidden = true; document.body.classList.remove('chat-open'); clearTimeout(timer); if (fab) fab.setAttribute('aria-expanded', 'false'); };
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-chat]')) { e.preventDefault(); document.querySelectorAll('.drawer.open').forEach((d) => d.querySelector('[data-close-drawer]')?.click()); panel.hidden ? open() : close(); }
      else if (e.target.closest('[data-close-chat]')) close();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !panel.hidden) { wait = 4000; poll(); } });
    start.addEventListener('submit', async (e) => {
      e.preventDefault(); showErr('');
      const f = start.elements; if (!f.name.value.trim()) return showErr('Please add your name.'); if (!f.message.value.trim()) return showErr('Please type a message.');
      const btn = start.querySelector('button'); btn.disabled = true;
      try {
        const r = await call('/api/chat', { action: 'start', name: f.name.value, phone: f.phone.value, message: f.message.value, website: f.website.value, page: location.href });
        if (!r.id) return;
        id = r.id; try { localStorage.setItem(KEY, id); } catch {}
        add(r.messages); start.hidden = true; send.hidden = false;
        const note = document.createElement('div'); note.className = 'chat-note'; note.textContent = 'Thanks! Our team has been notified and will reply here. Keep this page open, or come back later: your chat is saved on this device.'; log.append(note); log.scrollTop = log.scrollHeight;
        wait = 4000; timer = setTimeout(poll, wait); send.message.focus();
      } catch (x) { showErr(x.message); } finally { btn.disabled = false; }
    });
    send.addEventListener('submit', async (e) => {
      e.preventDefault(); showErr('');
      const t = send.message.value.trim(); if (!t) return;
      const btn = send.querySelector('button'); btn.disabled = true;
      try { const r = await call('/api/chat', { action: 'send', id, message: t, after: last }); send.message.value = ''; add(r.messages); wait = 4000; poll(); }
      catch (x) { if (x.status === 404) { reset(); showErr(x.message); } else showErr(x.message); } finally { btn.disabled = false; }
    });
    send.message.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send.requestSubmit(); } });
  })();
  // ---- Buyer access pass (KSh 350 for 7 days): unlocks sellers' WhatsApp and phone on car pages.
  // Car pages never carry the seller's number; it comes from /api/access only with a valid pass.
  (() => {
    const FEE = 350; const PAYBILL = '880100'; const ACCOUNT = '747328';
    const passExp = () => Number((/(?:^|; )bcik_pass_on=(\d+)/.exec(document.cookie) || [])[1] || 0);
    const passOn = () => passExp() > Date.now();
    const saved = () => { try { return JSON.parse(localStorage.getItem('bcik_access') || 'null'); } catch { return null; } };
    const save = (v) => { try { v ? localStorage.setItem('bcik_access', JSON.stringify(v)) : localStorage.removeItem('bcik_access'); } catch {} };
    const until = (t) => new Date(t).toLocaleString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const post = async (data) => { const r = await fetch('/api/access', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }); const o = await r.json().catch(() => ({})); if (!r.ok) throw new Error(o.error || 'Something went wrong. Please try again.'); return o; };
    const boxes = () => document.querySelectorAll('[data-contact]');
    const cache = {};
    async function contact(box) {
      const id = box.dataset.contact;
      if (!cache[id]) {
        const r = await fetch('/api/access?contact=' + encodeURIComponent(id), { credentials: 'same-origin' }); const o = await r.json().catch(() => ({}));
        if (r.status === 402) { const e = new Error(o.error); e.need = true; throw e; }
        if (!r.ok) throw new Error(o.error || 'Could not load the contact. Please try again.');
        cache[id] = o;
      }
      const c = cache[id];
      const wa = 'https://wa.me/' + c.phone + '?text=' + encodeURIComponent(box.dataset.waText || '');
      const w = box.querySelector('[data-contact-wa]'); const t = box.querySelector('[data-contact-call]');
      const link = (el, href, blank) => { if (!el || el.tagName === 'A') return; const a = document.createElement('a'); a.className = el.className; a.innerHTML = el.innerHTML; a.href = href; a.rel = 'nofollow noopener'; if (blank) a.target = '_blank'; [...el.attributes].forEach((x) => { if (x.name.startsWith('data-')) a.setAttribute(x.name, x.value); }); el.replaceWith(a); };
      link(w, wa, true); link(t, 'tel:+' + c.phone, false);
      const num = box.querySelector('[data-contact-num]'); if (num) num.textContent = 'Call ' + c.display;
      const lock = box.querySelector('[data-contact-lock]'); if (lock) lock.innerHTML = '✅ Buyer access active' + (c.expires ? ' until ' + until(c.expires) : '') + '.';
      return { wa, tel: 'tel:+' + c.phone };
    }
    const unlockAll = () => boxes().forEach((b) => contact(b).catch(() => {}));
    if (passOn()) unlockAll();

    // The pay / log in form (used in the pop-up and on /access/)
    const formHtml = () => `<form class="access-form" data-access-form novalidate>
      <ol class="pay-steps small"><li>M-Pesa › Lipa na M-Pesa › <b>Paybill</b></li><li>Business number <b class="num">${PAYBILL}</b>, account <b class="num">${ACCOUNT}</b></li><li>Amount <b class="num">KSh ${FEE}</b>, then enter your PIN</li></ol>
      <label class="field"><span>Phone number you paid with</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="07XX XXX XXX" required></label>
      <label class="field"><span>M-Pesa code</span><input name="mpesa" maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="e.g. TLK4ABC12D" required></label>
      <p class="error-msg small" data-access-error hidden></p>
      <button class="btn btn-primary btn-block" type="submit">Unlock seller contacts</button>
      <p class="small muted" style="margin:0">Already paid? Enter the same phone and M-Pesa code to log in on this device.</p>
      <div class="access-status" data-access-status hidden></div>
    </form>`;
    let modal; let want = null; let pollT = 0;
    function openModal(action) {
      want = action || null;
      if (!modal) {
        modal = document.createElement('div'); modal.className = 'access-modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'Buyer access');
        modal.innerHTML = `<div class="access-bg" data-access-close></div><div class="access-card"><button class="icon-btn access-x" type="button" data-access-close aria-label="Close">×</button>
          <h2>Get buyer access: KSh ${FEE} for 7 days</h2><p class="muted small">See the WhatsApp and phone number of every seller and car hire owner on ${(window.EM && EM.name) || 'Buy Car in Kenya'} for 7 days.</p>${formHtml()}</div>`;
        document.body.append(modal);
        const s = saved(); if (s) { modal.querySelector('[name=phone]').value = s.phone; modal.querySelector('[name=mpesa]').value = s.mpesa; }
      }
      modal.hidden = false; document.body.classList.add('access-open'); modal.querySelector('[name=phone]').focus();
    }
    const closeModal = () => { if (modal) modal.hidden = true; document.body.classList.remove('access-open'); clearTimeout(pollT); };
    const go = (u, blank) => { if (!u) return; if (blank) { const w = window.open(u, '_blank', 'noopener'); if (!w) location.href = u; } else location.href = u; };

    async function submit(form, quiet) {
      const err = form.querySelector('[data-access-error]'); const st = form.querySelector('[data-access-status]'); const btn = form.querySelector('button[type=submit]');
      const phone = form.phone.value.trim(); const mpesa = form.mpesa.value.toUpperCase().replace(/\s/g, '');
      err.hidden = true;
      if (!/^(?:\+?254|0)?[17]\d{8}$/.test(phone.replace(/[\s-]/g, ''))) { err.textContent = 'Enter the phone number you paid with, e.g. 0712 345 678.'; err.hidden = false; return; }
      if (!/^[A-Z0-9]{10}$/.test(mpesa)) { err.textContent = 'Enter the 10-character M-Pesa code from your payment message.'; err.hidden = false; return; }
      btn.disabled = true;
      try {
        const r = await post({ action: 'unlock', phone, mpesa });
        save({ phone, mpesa });
        if (r.status === 'active') {
          st.innerHTML = '✅ <b>Access active until ' + until(r.expires_at) + '.</b> You can now WhatsApp or call any seller.'; st.hidden = false;
          clearTimeout(pollT); unlockAll(); document.dispatchEvent(new CustomEvent('access:on'));
          if (want) { const box = want.box; const a = want.kind; want = null; try { const c = await contact(box); closeModal(); go(a === 'wa' ? c.wa : c.tel, a === 'wa'); } catch {} }
        } else if (r.status === 'pending') {
          st.innerHTML = '⏳ <b>Payment received for checking.</b> Your access starts as soon as we confirm the M-Pesa payment, usually within minutes during business hours. Keep this page open, or come back later and log in with the same phone and code.'; st.hidden = false;
          clearTimeout(pollT); pollT = setTimeout(() => { if (!form.closest('[hidden]')) submit(form, true); }, 15000);
        } else if (r.status === 'expired') {
          save(null); st.innerHTML = 'Your access ended on ' + until(r.expires_at) + '. Pay KSh ' + FEE + ' again and enter the new M-Pesa code.'; st.hidden = false;
        }
      } catch (x) { if (!quiet) { err.textContent = x.message; err.hidden = false; } }
      finally { btn.disabled = false; }
    }
    document.addEventListener('submit', (e) => { const f = e.target.closest('[data-access-form]'); if (f) { e.preventDefault(); submit(f); } });
    document.addEventListener('click', async (e) => {
      if (e.target.closest('[data-access-close]')) return closeModal();
      if (e.target.closest('[data-access-open]')) { e.preventDefault(); return openModal(); }
      const btn = e.target.closest('button[data-contact-wa], button[data-contact-call]'); if (!btn) return;
      const box = btn.closest('[data-contact]'); const kind = btn.hasAttribute('data-contact-wa') ? 'wa' : 'call';
      // With a pass, the buttons turn into real links; this only runs before that
      const w = kind === 'wa' && passOn() ? window.open('about:blank', '_blank') : null; if (w) w.opener = null;
      try { const c = await contact(box); if (kind === 'wa') { if (w) w.location = c.wa; else location.href = c.wa; } else location.href = c.tel; }
      catch (x) {
        if (w) w.close();
        if (x.need) { const s = saved(); if (s && !passOn()) { openModal({ box, kind }); submit(modal.querySelector('[data-access-form]'), true); } else openModal({ box, kind }); }
        else alert(x.message);
      }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal && !modal.hidden) closeModal(); });

    // /access/ page: the same form inline, or the active pass with a log out button
    const pageBox = document.querySelector('[data-access-page]');
    if (pageBox) {
      const draw = () => {
        pageBox.innerHTML = passOn()
          ? '<div class="access-status">✅ <b>Your buyer access is active until ' + until(passExp()) + '.</b> Open any car <a href="/used-cars/">for sale</a> or <a href="/car-hire/">for hire</a> and tap WhatsApp or Call.</div><p><button class="btn btn-ghost" type="button" data-access-logout>Log out on this device</button></p>'
          : formHtml();
        const s = saved(); const f = pageBox.querySelector('[data-access-form]'); if (f && s) { f.phone.value = s.phone; f.mpesa.value = s.mpesa; }
      };
      draw();
      document.addEventListener('access:on', () => setTimeout(draw, 2500));
      pageBox.addEventListener('click', async (e) => { if (e.target.closest('[data-access-logout]')) { await post({ action: 'logout' }).catch(() => {}); save(null); draw(); } });
    }
  })();
})();
