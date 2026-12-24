import { seoLinks, NAIROBI_AREAS } from './seo-pages.js';
import { kwLinks, rateTable, HIRE_SAFE, HIRE_DOCS } from './keyword-pages.js';
import { hireRequest, LEAD_FEE } from './hire-request.js';
// Marketplace pages: owners sell their own cars. Data comes from /api/* at runtime (see api/).
export const PAYMENT = { paybill: '880100', account: '747328' };
// Keep in sync with PACKAGES in api/_lib.js
export const PACKAGES = [
  { id: '2w', name: '2 weeks', price: 450, blurb: 'Listed for 14 days' },
  { id: '1m', name: '1 month', price: 950, blurb: 'Listed for 30 days', tag: 'Sell your car faster' },
  { id: 'unlimited', name: 'Unlimited until sold', price: 1350, blurb: 'Stays live until you mark it sold', tag: 'Best value' },
];
const FROM = Math.min(...PACKAGES.map((p) => p.price)).toLocaleString('en');
// Car hire packages (keep in sync with api/_lib.js)
export const HIRE_PACKAGES = [
  { id: 'h1w', name: '1 week', price: 450, blurb: 'Listed for hire for 7 days' },
  { id: 'h2w', name: '2 weeks', price: 750, blurb: 'Listed for hire for 14 days' },
  { id: 'h1m', name: '1 month', price: 950, blurb: 'Listed for hire for 30 days', tag: 'Best value' },
];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DRIVER = ['Self-drive', 'With driver', 'Self-drive or with driver'];
const ENGINES = [660, 1000, 1200, 1300, 1490, 1500, 1600, 1800, 2000, 2200, 2400, 2500, 2700, 2800, 3000, 3500, 4000, 4200, 4500, 4600, 5000, 5700];
const COLOURS = ['White', 'Pearl white', 'Black', 'Silver', 'Grey', 'Blue', 'Dark blue', 'Red', 'Maroon', 'Green', 'Brown', 'Beige', 'Gold', 'Orange', 'Yellow', 'Purple', 'Other'];
const EXTRAS = ['Sunroof', 'Extra tyres', 'Spare wheel', 'Alloy rims', 'Leather seats', 'Electric seats', 'Reverse camera', 'Parking sensors', 'Navigation', 'Bluetooth / Android Auto', 'Push start / keyless', 'Cruise control',
  'Climate control', 'Tinted windows', 'Roof rails', 'Tow bar', 'Bull bar', 'Car tracker', 'Alarm', 'Dash cam', '4WD / AWD', 'Third row seats', 'New tyres', 'Full service history'];
// County -> towns and constituencies suggested in the sell form (sellers can type any town). Keep counties in sync with api/_lib.js
const PLACES = {
  Nairobi: ['Nairobi CBD', 'Westlands', 'Kilimani', 'Kileleshwa', 'Lavington', 'Parklands', 'Karen', "Lang'ata", 'South B', 'South C', 'Kasarani', 'Roysambu', 'Embakasi', 'Utawala', 'Donholm', 'Buruburu', 'Kahawa', 'Ruaraka', 'Dagoretti North', 'Dagoretti South', 'Kibra', 'Embakasi South', 'Embakasi North', 'Embakasi Central', 'Embakasi East', 'Embakasi West', 'Makadara', 'Kamukunji', 'Starehe', 'Mathare'],
  Mombasa: ['Mombasa Island', 'Mvita', 'Nyali', 'Bamburi', 'Mtwapa Road', 'Kisauni', 'Shanzu', 'Changamwe', 'Mikindani', 'Jomvu', 'Likoni', 'Tudor'],
  Kwale: ['Ukunda', 'Diani', 'Kwale', 'Msambweni', 'Lunga Lunga', 'Kinango', 'Matuga'],
  Kilifi: ['Kilifi', 'Malindi', 'Watamu', 'Mtwapa', 'Kaloleni', 'Rabai', 'Ganze', 'Magarini'],
  'Tana River': ['Hola', 'Garsen', 'Bura'],
  Lamu: ['Lamu', 'Mpeketoni'],
  'Taita-Taveta': ['Voi', 'Wundanyi', 'Taveta', 'Mwatate'],
  Garissa: ['Garissa', 'Dadaab'],
  Wajir: ['Wajir'],
  Mandera: ['Mandera'],
  Marsabit: ['Marsabit', 'Moyale'],
  Isiolo: ['Isiolo'],
  Meru: ['Meru', 'Maua', 'Nkubu', 'Timau', 'Imenti North', 'Imenti South', 'Igembe'],
  'Tharaka-Nithi': ['Chuka', 'Chogoria', 'Marimanti'],
  Embu: ['Embu', 'Runyenjes', 'Siakago', 'Manyatta'],
  Kitui: ['Kitui', 'Mwingi', 'Mutomo'],
  Machakos: ['Machakos Town', 'Athi River', 'Syokimau', 'Mlolongo', 'Kitengela Road', 'Mavoko', 'Kangundo', 'Matungulu', 'Kathiani', 'Yatta', 'Masinga', 'Mwala'],
  Makueni: ['Wote', 'Emali', 'Makindu', 'Mtito Andei', 'Kibwezi', 'Mbooni'],
  Nyandarua: ['Ol Kalou', 'Engineer', 'Njabini', 'Ol Joro Orok'],
  Nyeri: ['Nyeri', 'Karatina', 'Othaya', 'Mukurweini', 'Tetu', 'Kieni', 'Mathira'],
  Kirinyaga: ['Kerugoya', 'Kutus', 'Sagana', "Wang'uru", 'Mwea', 'Kagio'],
  "Murang'a": ["Murang'a", 'Kenol', 'Kangema', 'Maragua', 'Kigumo', 'Kandara', 'Kiharu', 'Gatanga'],
  Kiambu: ['Thika', 'Ruiru', 'Juja', 'Kiambu Town', 'Ruaka', 'Kikuyu', 'Limuru', 'Kahawa Sukari', 'Kahawa Wendani', 'Githurai', 'Banana', 'Wangige', 'Kabete', 'Githunguri', 'Gatundu', 'Kiambaa', 'Lari', 'Tatu City'],
  Turkana: ['Lodwar', 'Kakuma', 'Lokichogio'],
  'West Pokot': ['Kapenguria', 'Makutano', 'Chepareria'],
  Samburu: ['Maralal', 'Baragoi'],
  'Trans Nzoia': ['Kitale', 'Endebess', 'Kiminini', 'Saboti', 'Cherangany'],
  'Uasin Gishu': ['Eldoret Town', 'Turbo', 'Moiben', 'Soy', 'Kapseret', 'Kesses', 'Ainabkoi', 'Burnt Forest'],
  'Elgeyo-Marakwet': ['Iten', 'Kapsowar', 'Chepkorio'],
  Nandi: ['Kapsabet', 'Nandi Hills', 'Mosoriot'],
  Baringo: ['Kabarnet', 'Eldama Ravine', 'Marigat', 'Mogotio'],
  Laikipia: ['Nanyuki', 'Nyahururu', 'Rumuruti', 'Doldol'],
  Nakuru: ['Nakuru Town', 'Nakuru Town East', 'Nakuru Town West', 'Naivasha', 'Gilgil', 'Molo', 'Njoro', 'Rongai', 'Subukia', 'Bahati', 'Kuresoi', 'Mai Mahiu'],
  Narok: ['Narok', 'Kilgoris', 'Ololulunga', 'Nairegie Enkare'],
  Kajiado: ['Kitengela', 'Ongata Rongai', 'Ngong', 'Kiserian Town', 'Kajiado Town', 'Isinya Town', 'Kiserian', 'Isinya', 'Namanga', 'Loitokitok', 'Kimana'],
  Kericho: ['Kericho', 'Litein', 'Londiani', 'Kipkelion', 'Ainamoi'],
  Bomet: ['Bomet', 'Sotik', 'Mulot', 'Longisa'],
  Kakamega: ['Kakamega', 'Mumias', 'Malava', 'Lurambi', 'Butere', 'Shinyalu', 'Lugari'],
  Vihiga: ['Mbale', 'Luanda', 'Majengo', 'Hamisi', 'Emuhaya'],
  Bungoma: ['Bungoma', 'Webuye', 'Kimilili', 'Chwele', 'Kanduyi'],
  Busia: ['Busia', 'Malaba', 'Nambale', 'Funyula', 'Port Victoria'],
  Siaya: ['Siaya', 'Bondo', 'Ugunja', 'Usenge', 'Yala', 'Rarieda'],
  Kisumu: ['Kisumu City', 'Kisumu Central', 'Kisumu East', 'Kisumu West', 'Nyando', 'Muhoroni', 'Nyakach', 'Seme', 'Ahero', 'Maseno'],
  'Homa Bay': ['Homa Bay', 'Mbita', 'Oyugis', 'Kendu Bay', 'Ndhiwa', 'Rangwe'],
  Migori: ['Migori', 'Awendo', 'Rongo', 'Isebania', 'Uriri', 'Kehancha'],
  Kisii: ['Kisii', 'Ogembo', 'Suneka', 'Keumbu', 'Nyamache', 'Bobasi'],
  Nyamira: ['Nyamira', 'Keroka', 'Nyansiongo', 'Borabu'],
};
const COUNTIES = Object.keys(PLACES).sort();
const EXTRA_MAKES = ['Isuzu', 'Mitsubishi', 'Suzuki', 'Peugeot', 'Jeep', 'Hyundai', 'Kia', 'Ford', 'Chevrolet', 'Renault', 'Daihatsu', 'Hino', 'FAW', 'Tata', 'Scania', 'Mahindra'];
// Models sellers can pick, on top of every model in the car price guide (older and commercial models common in Kenya)
const EXTRA_MODELS = {
  Toyota: ['Wish', 'Ist', 'Belta', 'Spacio', 'Ractis', 'Auris', 'Avensis', 'Caldina', 'Vanguard', 'Kluger', 'Mark II', 'Hilux Surf', 'Land Cruiser 100', 'Land Cruiser 80', 'Succeed', 'Lite Ace', 'Vitz RS', 'Runx', 'Allex', 'Corona', 'Duet', 'Platz', 'Sai', 'Harrier Hybrid', 'Prado TX', 'Prado TZ', 'Land Cruiser V8'],
  Nissan: ['Tiida', 'Wingroad', 'Sunny', 'Bluebird Sylphy', 'Dualis', 'Murano', 'Hardbody', 'Caravan', 'Latio', 'Lafesta', 'Presage', 'Terrano', 'Datsun', 'Moco', 'Bluebird'],
  Mazda: ['Verisa', 'Premacy', 'Biante', 'Tribute', 'Familia', 'MPV', 'Titan'],
  Honda: ['Airwave', 'Stream', 'Crossroad', 'Edix', 'Fit Shuttle', 'HR-V', 'Pilot', 'Elysion'],
  Subaru: ['Legacy', 'Legacy Wagon', 'Exiga', 'Trezia', 'Impreza WRX', 'Stella'],
  Mitsubishi: ['Galant', 'Lancer', 'Colt', 'Canter', 'Pajero iO', 'Pajero Mini', 'Shogun', 'Fuso Fighter'],
  Suzuki: ['Alto', 'Grand Vitara', 'Maruti', 'Ertiga', 'Celerio', 'Dzire', 'Vitara'],
  Daihatsu: ['Mira', 'Move', 'Terios', 'Boon', 'Cast', 'Sirion', 'Delta'],
  Isuzu: ['NPR', 'NQR', 'NKR', 'FRR', 'FSR', 'FVZ', 'FTR', 'Trooper', 'Bighorn', 'TFR (Pick-up)', 'KB'],
  Ford: ['Escape', 'Explorer', 'EcoSport', 'Edge', 'Expedition', 'F-150'],
  Volkswagen: ['Jetta', 'Crafter', 'Beetle', 'Scirocco', 'Sharan', 'Up'],
  'Mercedes-Benz': ['ML-Class', 'GL-Class', 'Vito', 'Actros', 'Axor', 'Atego', 'C200', 'E200', 'E250', 'C180'],
  BMW: ['3 Series Touring', '5 Series Touring', 'X5 M', 'M3', 'M5'],
  Audi: ['A1', 'A4 Avant', 'A6 Avant', 'Q5 Sportback', 'RS Q8'],
  'Land Rover': ['Freelander', 'Freelander 2', 'Discovery 3', 'Discovery 4', 'Range Rover'],
  Volvo: ['XC70', 'V40', 'S80', 'FH', 'FM'],
  Hyundai: ['ix35', 'Creta', 'Accent', 'Elantra', 'H-1', 'Grand i10', 'i10', 'Sonata', 'Palisade', 'Venue', 'County'],
  Kia: ['Rio', 'Cerato', 'Carens', 'Seltos', 'Soul', 'Optima', 'K2700', 'Carnival'],
  Lexus: ['GS', 'CT', 'HS'],
  Porsche: ['Cayenne Coupe', 'Macan S'],
  Jaguar: ['XJ', 'X-Type', 'S-Type'],
  Mini: ['Paceman', 'Coupe'],
  Peugeot: ['208', '301', '308', '2008', '3008', '5008', '508', '504', '405', '406', '407', 'Partner', 'Boxer', 'Landtrek'],
  Jeep: ['Wrangler', 'Grand Cherokee', 'Cherokee', 'Compass', 'Renegade', 'Gladiator'],
  Chevrolet: ['Captiva', 'Cruze', 'Trailblazer', 'Spark', 'Aveo', 'Optra', 'Tahoe'],
  Renault: ['Duster', 'Kwid', 'Koleos', 'Captur', 'Kangoo'],
  Hino: ['300 Series', '500 Series', '700 Series', 'Dutro', 'Ranger', 'Profia'],
  FAW: ['J5', 'J6', 'Tiger V', 'Bus'],
  Tata: ['Xenon', 'LPT 1618', 'Super Ace', 'Prima', 'Indica', 'Ultra'],
  Scania: ['P-Series', 'G-Series', 'R-Series', 'Bus'],
  Mahindra: ['Scorpio', 'XUV500', 'XUV700', 'Pik Up', 'Bolero', 'Thar'],
  Tesla: ['Model S', 'Model X'],
};

export function marketPages({ layout, add, site, esc, I, crumbs, faqHtml, faqLd, MAKES, BODIES, FUELS, YEAR, BUILD, cars, mainImg }) {
  const makes = [...new Set([...MAKES, ...EXTRA_MAKES])].sort();
  // Make -> sorted model list for the model dropdowns (catalogue models + EXTRA_MODELS)
  const models = Object.fromEntries(makes.map((m) => [m, [...new Set([...cars.filter((c) => c.make === m).map((c) => c.model), ...(EXTRA_MODELS[m] || [])])].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))]));
  const modelData = `<script type="application/json" id="model-data">${JSON.stringify(models).replace(/</g, '\\u003c')}</script>`;
  const opt = (arr, sel) => arr.map((x) => `<option${x === sel ? ' selected' : ''}>${esc(x)}</option>`).join('');
  const script = `<script src="/assets/js/market.js?v=${BUILD}" defer></script>`;
  const pay = PAYMENT;
  const payHow = `<ol class="pay-steps"><li>Open <b>M-Pesa</b> and choose <b>Lipa na M-Pesa</b></li><li>Choose <b>Paybill</b></li><li>Business number: <b class="num">${pay.paybill}</b></li><li>Account number: <b class="num">${pay.account}</b></li><li>Amount: <b class="num" data-pay-amount>your package price</b>, then enter your PIN</li></ol>`;
  const kshs = (n) => 'KSh ' + n.toLocaleString('en');
  const pkgCards = (cta) => `<div class="pkg-grid">${PACKAGES.map((p) => `<div class="pkg-card${p.tag === 'Sell your car faster' ? ' pkg-hot' : ''}">${p.tag ? `<span class="pkg-tag">${p.tag}</span>` : ''}<h3>${p.name}</h3><p class="price-big num">${kshs(p.price)}</p><p class="muted small" style="margin:0 0 12px">${p.blurb}</p>${cta ? `<a class="btn ${p.tag === 'Sell your car faster' ? 'btn-primary' : 'btn-ghost'} btn-block" href="/account/#new">Choose ${p.name.toLowerCase()}</a>` : ''}</div>`).join('')}</div>`;
  const pkgList = PACKAGES.map((p) => `${p.name} for ${kshs(p.price)}`).join(', ');
  const pkgCardsHire = `<ul class="pkg-rows">${HIRE_PACKAGES.map((p) => `<li${p.tag ? ' class="hot"' : ''}><span><b>${p.name}</b><small class="muted" style="color:var(--muted)">${p.blurb}</small></span><b class="num">${kshs(p.price)}</b></li>`).join('')}</ul><a class="btn btn-primary btn-block" href="/list-car-for-hire/">List my car for hire</a>`;
  const sellFaq = [
    ['How much does it cost to sell my car?', `Choose a package when you post your car: ${pkgList}. You pay once per car, with no commission on the sale price.`],
    ['What happens when my package ends?', 'Your listing comes off the site automatically. You can renew it from your account at any time by choosing a package and paying again. The unlimited package never ends until you mark the car as sold.'],
    ['How do buyers contact me?', 'Buyers tap WhatsApp or Call on your listing and reach you directly. The WhatsApp message already includes a link to your car, so you know exactly which car they mean.'],
    ['Do I need a password?', 'No. Enter your email and we send you a 6-digit one-time code. Type it in and you are signed in.'],
    ['How do I pay?', `Pay with M-Pesa: Lipa na M-Pesa → Paybill → Business number ${pay.paybill} → Account number ${pay.account} → the price of your package. Then enter the M-Pesa code from your confirmation SMS on your account page. You can also pay online with M-Pesa or card through Paystack.`],
    ['When does my car go live?', 'As soon as we confirm your M-Pesa code, usually within a few hours during business hours. Online Paystack payments go live instantly. We email you when it is live.'],
    ['Can I change the price or photos later?', 'Yes. Edit the price, photos and description at any time from your account. You set your own price.'],
    ['What happens when I sell the car?', 'Tap “Mark as sold” on your account page. The listing shows as sold and buyers stop contacting you.'],
    ['Do you charge commission or use brokers?', 'No. There is no commission and no middleman. You deal with the buyer directly and keep the full sale price.'],
    ['Can car dealers list cars?', 'Yes. Dealers and private sellers both list on Buy Car in Kenya. Choose “Dealer” when you add a car, and each car is listed separately with its own package. Sign in with the same email to manage all your cars.'],
  ];

  // ---------------------------------------------------------------- Sell your car (landing)
  {
    const path = '/sell-your-car/';
    const cr = crumbs([['Home', '/'], ['Sell your car', path]]);
    const steps = [
      ['Add your car', `Upload up to 12 photos, set your own price and add the details buyers ask about.`],
      ['Choose a package and pay', `${pkgList}. Pay by M-Pesa Paybill ${pay.paybill}, account ${pay.account}, and enter the M-Pesa code.`],
      ['Confirm your email', 'We email you a 6-digit code. Enter it to save your listing. No password.'],
      ['Go live and get calls', 'We confirm your payment and your car goes live. Buyers WhatsApp or call you directly.'],
      ['Mark it as sold', 'One tap when the deal is done. That is it.'],
    ];
    const body = `<section class="block dark sell-hero"><div class="wrap">${cr.html.replace('class="crumbs"', 'class="crumbs crumbs-light"')}
  <div class="sell-hero-grid">
    <div>
      <span class="eyebrow">Sell with us faster</span>
      <h1>Sell your car in Kenya, fast and direct</h1>
      <p class="lede">For private sellers and dealers. No middleman. No commission. Everything at your fingertips. List your car from <b>KSh ${FROM}</b>: 2 weeks, 1 month or unlimited until sold. Buyers contact you directly on WhatsApp or by phone.</p>
      <div class="btns"><a class="btn btn-primary" href="/account/#new">${I.car} Start selling</a><a class="btn btn-light" href="/used-cars/">See cars for sale</a></div>
    </div>
    <div class="price-card">
      <span class="eyebrow" style="color:var(--accent)">Seller packages</span>
      <ul class="pkg-rows">${PACKAGES.map((p) => `<li${p.tag === 'Sell your car faster' ? ' class="hot"' : ''}><span><b>${p.name}</b>${p.tag ? `<small>${p.tag}</small>` : ''}</span><b class="num">${kshs(p.price)}</b></li>`).join('')}</ul>
      <ul class="feature-list">${['Private sellers and dealers', 'Up to 12 photos', 'Set your own price', 'Buyers WhatsApp or call you directly'].map((t) => `<li>${I.check}<span>${t}</span></li>`).join('')}</ul>
      <a class="btn btn-primary btn-block" href="/account/#new">List my car</a>
    </div>
  </div>
</div></section>

<section class="block"><div class="wrap">
  <div class="section-head"><div><h2>Choose your package</h2><p>Pick how long your car stays listed. Every package includes up to 12 photos and direct WhatsApp and calls from buyers.</p></div></div>
  ${pkgCards(true)}
</div></section>

<section class="block alt"><div class="wrap">
  <div class="section-head"><div><h2>How selling works</h2><p>Five steps, all from your phone.</p></div></div>
  <ol class="steps">${steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
</div></section>

<section class="block"><div class="wrap two-col">
  <div class="prose">
    <h2>Buyers reach you directly</h2>
    <p>Every listing has a <b>WhatsApp seller</b> and a <b>Call</b> button. When a buyer taps WhatsApp, the message is already written for them:</p>
    <blockquote class="wa-quote">Hi, I saw your vehicle 2018 Toyota Harrier on ${esc(site.url.replace('https://', ''))}<br>${esc(site.url)}/used-cars/…<br>Is it still available?</blockquote>
    <p>So you always know which car they are asking about, even if you sell more than one.</p>
  </div>
  <div class="order-box pay-box">
    <h2 style="font-size:1.25rem;margin:0">How to pay</h2>
    ${payHow}
    <p class="small muted" style="margin:0">Then enter the M-Pesa code from your confirmation SMS on your account page. We confirm it and your car goes live.</p>
    <p class="small muted" style="margin:0">Prefer to pay online? You can also pay with M-Pesa or card through Paystack from your account page.</p>
  </div>
</div></section>

<section class="block"><div class="wrap">
  <div class="section-head"><div><h2>Selling guides</h2></div></div>
  <ul class="chips link-chips"><li><a class="chip" href="/sell-your-car/how-to-sell-a-car-in-kenya/">How to sell a car in Kenya</a></li><li><a class="chip" href="/sell-your-car/car-valuation-kenya/">How much is my car worth?</a></li>${seoLinks.towns.slice(0, 6).map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t.replace('Cars for sale in', 'Sell my car in'))}</a></li>`).join('')}</ul>
</div></section>

<section class="block"><div class="wrap">
  <div class="section-head"><div><h2>Selling FAQs</h2></div></div>
  ${faqHtml(sellFaq)}
</div></section>

<section class="block"><div class="wrap"><div class="cta-band"><div><h2>Ready to sell your car?</h2><p>No brokers, no commission. Packages from KSh ${FROM}.</p></div>
<div class="btns"><a class="btn btn-light" href="/account/#new">Start selling</a></div></div></div></section>`;
    add(path, layout({ path, title: `Sell My Car in Kenya Fast: List From KSh 450 | ${site.name}`, description: `Sell your car in Kenya directly to buyers. List it from KSh ${FROM} for 2 weeks, 1 month or until sold. Set your own price and get WhatsApp calls. No brokers.`, body, priority: 0.9, jsonld: [cr.ld, faqLd(sellFaq)] }));
  }

  // ---------------------------------------------------------------- Cars for sale (browse)
  {
    const path = '/used-cars/';
    const cr = crumbs([['Home', '/'], ['Cars for sale', path]]);
    const prices = [[0, 500000, 'Under KES 500K'], [500000, 1000000, 'KES 500K – 1M'], [1000000, 2000000, 'KES 1M – 2M'], [2000000, 3500000, 'KES 2M – 3.5M'], [3500000, 6000000, 'KES 3.5M – 6M'], [6000000, 0, 'Above KES 6M']];
    const body = `<div class="wrap">${cr.html}
<header class="page-head"><h1>Cars for sale in Kenya</h1><p>Browse cars listed by private sellers and dealers across Kenya. See photos, mileage, accident history and the price, then call or WhatsApp the seller yourself. No middleman, no commission.</p></header>
<form class="market-filters" data-market-filters role="search">
  <label class="field"><span>Search</span><input name="q" type="search" placeholder="e.g. Harrier, Nairobi, 2018" autocomplete="off"></label>
  <label class="field"><span>Make</span><select name="make"><option value="">Any make</option>${opt(makes)}</select></label>
  <label class="field"><span>Model</span><select name="model" disabled><option value="">Any model</option></select></label>
  <label class="field"><span>Body type</span><select name="body"><option value="">Any type</option>${opt(Object.keys(BODIES))}</select></label>
  <label class="field"><span>Seller</span><select name="seller_type"><option value="">Private & dealers</option><option>Private seller</option><option>Dealer</option></select></label>
  <label class="field"><span>County</span><select name="county"><option value="">All Kenya</option>${opt(COUNTIES)}</select></label>
  <label class="field"><span>Fuel</span><select name="fuel"><option value="">Any fuel</option>${opt(Object.keys(FUELS))}</select></label>
  <label class="field"><span>Price</span><select name="price"><option value="">Any price</option>${prices.map(([a, b, t]) => `<option value="${a}-${b}">${t}</option>`).join('')}</select></label>
  <label class="field check-field"><input type="checkbox" name="accident_free" value="1"><span>Accident free only</span></label>
  <label class="field"><span>Sort</span><select name="sort"><option value="">Newest first</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="year">Year: newest</option></select></label>
</form>
<p class="results-bar small muted" data-market-count aria-live="polite">Loading cars…</p>
<div class="car-grid" data-market-grid></div>
<div class="empty" data-market-empty hidden><h2 style="font-size:1.3rem">No cars match yet</h2><p class="muted">Try a different search, or be the first to list one.</p><a class="btn btn-primary" href="/sell-your-car/">Sell your car</a></div>
<p style="text-align:center;margin:24px 0 8px"><button class="btn btn-ghost" type="button" data-market-more hidden>Load more cars</button></p>
<section class="block"><h2>Cars for sale by budget</h2><ul class="chips link-chips">${seoLinks.budgets.map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t)}</a></li>`).join('')}</ul><h2 style="margin-top:24px">By type</h2><ul class="chips link-chips">${seoLinks.types.map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t)}</a></li>`).join('')}</ul><h2 style="margin-top:24px">By town</h2><ul class="chips link-chips">${seoLinks.towns.map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t)}</a></li>`).join('')}</ul><h2 style="margin-top:24px">Buying & selling guides</h2><ul class="chips link-chips">${seoLinks.guides.map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t)}</a></li>`).join('')}</ul></section>
</div>
<section class="block"><div class="wrap"><div class="cta-band"><div><h2>Selling a car?</h2><p>List it from KSh ${FROM}. Buyers contact you directly.</p></div>
<div class="btns"><a class="btn btn-light" href="/sell-your-car/">Sell with us</a></div></div></div></section>
<div data-page="browse"></div>${modelData}${script}`;
    add(path, layout({ path, title: `Cars for Sale in Kenya: Sellers & Dealers | ${site.name}`, description: 'Browse cars for sale in Kenya from private sellers and dealers in Nairobi, Mombasa, Nakuru and beyond. See photos and prices, then WhatsApp the seller.', body, priority: 0.9, jsonld: [cr.ld] }));
  }

  // ---------------------------------------------------------------- Car hire (browse + Nairobi car hire guide in the blog layout)
  // Targets "car hire Nairobi" and "cars for hire in Nairobi Kenya". /car-hire/nairobi/ redirects here (vercel.json).
  {
    const path = '/car-hire/';
    const cr = crumbs([['Home', '/'], ['Car hire', path]]);
    const rates = [[0, 2500, 'Under KES 2,500/day'], [0, 4000, 'Under KES 4,000/day'], [0, 6000, 'Under KES 6,000/day'], [0, 10000, 'Under KES 10,000/day'], [10000, 0, 'KES 10,000+/day']];
    const updated = new Date().toISOString().slice(0, 10);
    const updatedText = new Date(updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const hero = mainImg('toyota-land-cruiser-prado');
    const chipList = (items) => `<ul class="chips link-chips">${items.map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t)}</a></li>`).join('')}</ul>`;
    const faq = [
      ['How much is car hire in Nairobi per day?', 'Car hire in Nairobi starts from about KES 2,500 a day for a small car such as a Toyota Vitz or Mazda Demio. A saloon such as an Axio or Premio is about KES 3,500 to 5,500, a compact SUV such as a Harrier or X-Trail KES 6,000 to 10,000, and a Prado KES 10,000 to 16,000. Weekly and monthly hire costs less per day.'],
      ['What do I need to hire a car in Nairobi?', 'A valid driving licence and your national ID. Visitors need a passport, their home licence and an International Driving Permit. Most owners also ask for a refundable deposit, paid by M-Pesa or bank transfer. For hire with a driver you only need ID.'],
      ['Can I hire a car in Nairobi without a driver?', 'Yes. Most cars for hire in Nairobi are offered for self drive. Filter by "Self-drive" above, or see our <a href="/car-hire/self-drive/">self drive car hire</a> page.'],
      ['Can I hire a car with a driver in Nairobi?', 'Yes. Many owners and car hire companies offer a car with a driver for airport transfers, weddings, corporate trips and safaris. The driver usually adds a daily fee. See <a href="/car-hire/with-driver/">car hire with driver</a>.'],
      ['Can I pick up a hire car at JKIA?', 'Yes. Many owners deliver to JKIA, Wilson Airport and the SGR terminus in Syokimau, and collect the car there when you leave. Agree the delivery fee and your flight time when you book.'],
      ['Is there a minimum age to hire a car in Kenya?', 'Most owners ask self drive customers to be at least 23 to 25 years old and to have held a licence for two years or more. It varies by owner, so ask before you book.'],
      ['Can I take a hire car from Nairobi to Tanzania or Uganda?', 'Only with the owner\'s written permission. You will need the logbook or an authority letter from the owner, and COMESA Yellow Card insurance to cross the border. Many owners do not allow cross-border trips, so ask first.'],
      ['What if there are no cars listed for the dates I need?', `Fill in the car hire request form on this page with the car, pick-up place, dates and budget, and pay the one-off KSh ${LEAD_FEE} request fee to M-Pesa Paybill ${PAYMENT.paybill}. Once the payment is confirmed, our car hire team contacts you on WhatsApp with cars that are available.`],
      ['How do I list my car for hire in Nairobi?', 'Go to <a href="/hire-out-your-car/">Hire out your car</a>, add photos, set your price per day and available days, and choose a package from KSh 450. Customers WhatsApp or call you directly.'],
    ];
    const article = `
<p>Looking for <b>car hire in Nairobi</b>? Buy Car in Kenya lists <b>cars for hire in Nairobi, Kenya</b> from private owners and car hire companies, from small town cars like the Toyota Vitz to Prados, Land Cruisers, Noahs and 14-seater vans. You see the price per day, where the car is and the days it is free, and you book directly with the owner on WhatsApp. If there is no car for your dates, send us a request and our team finds one for you.</p>
<h2>How car hire in Nairobi works</h2>
<ol><li><b>Choose a car.</b> Browse the cars for hire above and filter by price per day, body type, make, self drive or with driver, and the day you need it.</li>
<li><b>WhatsApp the owner.</b> Tap WhatsApp on the listing. Seller contacts need <a href="/access/">buyer access</a>: KSh 350 for 7 days, for every car. The message already names the car, so you can go straight to dates, pick-up place and price.</li>
<li><b>Agree the terms.</b> Confirm the daily rate, deposit, mileage, fuel policy, delivery and return time.</li>
<li><b>Collect the car.</b> Inspect it, sign the hire agreement and drive away, or meet your driver.</li></ol>
<p>No car for your dates? Use the <b>request form</b> on this page. Choose the car, pick-up location, where you are going, number of days and your budget, and pay the one-off KSh ${LEAD_FEE} request fee by M-Pesa. Once the payment is confirmed, our car hire team finds you a car and contacts you on WhatsApp.</p>
<h2>Car hire prices in Nairobi</h2>
<p>Owners set their own prices. These are typical daily rates for cars for hire in Nairobi today:</p>
${rateTable()}
<p>For the cheapest car hire in Nairobi, hire for a week or a month instead of by the day, book early for December and Easter, and choose a fuel-saving car such as a Vitz, Demio, Fit or Axio for town driving. See the full <a href="/car-hire/prices/">car hire price list</a> and <a href="/car-hire/cheap/">cheap car hire in Nairobi</a>.</p>
<h2>Self drive car hire in Nairobi</h2>
<p>Self drive is the most popular way to hire a car in Nairobi: you get the car for the day, week or month and drive yourself. You need a valid driving licence, your ID and a refundable deposit. Many owners deliver the car to your home, hotel or office. Read more about <a href="/car-hire/self-drive/">self drive car hire</a> and the <a href="/car-hire/requirements/">requirements to hire a car in Kenya</a>.</p>
<h2>Car hire with a driver in Nairobi</h2>
<p>Do not want to drive in Nairobi traffic? Hire a car with a driver who knows the roads. It is the usual choice for <a href="/car-hire/airport-transfers/">airport transfers</a>, <a href="/car-hire/wedding-cars/">wedding cars</a>, <a href="/car-hire/corporate-events/">corporate and event transport</a>, funerals and visitors to Kenya. The driver's fee is usually added per day, plus meals and accommodation on trips outside Nairobi. See <a href="/car-hire/with-driver/">car hire with driver</a>.</p>
<h2>Airport car hire: JKIA, Wilson and the SGR</h2>
<p>Owners and car hire companies in Nairobi deliver cars to Jomo Kenyatta International Airport (JKIA), Wilson Airport and the SGR Nairobi terminus in Syokimau, and collect them when you leave. Share your flight or train time and the owner meets you at arrivals. The Nairobi Expressway gets you from JKIA to Westlands in about 20 minutes, but it is a toll road, so carry the toll or ask if the car has an e-toll tag.</p>
<h2>Which car should you hire in Nairobi?</h2>
<ul><li><b>Getting around town:</b> a <a href="/car-hire/model/toyota-vitz/">Toyota Vitz</a>, Mazda Demio or Honda Fit is cheap to hire, easy to park and light on fuel.</li>
<li><b>Business and comfort:</b> a <a href="/car-hire/model/toyota-premio/">Toyota Premio</a>, Axio, Mark X or Mercedes. See <a href="/car-hire/luxury/">luxury and executive car hire</a>.</li>
<li><b>Upcountry and rough roads:</b> an SUV such as a <a href="/car-hire/model/toyota-harrier/">Harrier</a>, RAV4, X-Trail or Forester handles murram and potholes.</li>
<li><b>Safari:</b> a <a href="/car-hire/model/toyota-land-cruiser-prado/">Toyota Prado</a> or Land Cruiser for the Maasai Mara, Amboseli, Tsavo and Samburu. See <a href="/car-hire/4x4-safari/">4x4 and safari car hire</a>.</li>
<li><b>Family and groups:</b> a Noah or Voxy seats 7 to 8, and a Hiace van 14. See <a href="/car-hire/vans-and-buses/">van and bus hire</a>.</li>
<li><b>Moving goods:</b> a pickup, lorry or cargo van. See <a href="/car-hire/pickups-trucks/">pickup and lorry hire</a>.</li></ul>
<h2>Where to hire a car in Nairobi</h2>
<p>Cars for hire in Nairobi are listed across the city, including ${NAIROBI_AREAS}. Owners near you can often deliver within the hour. Hiring outside Nairobi? See car hire in <a href="/car-hire/mombasa/">Mombasa</a>, <a href="/car-hire/kisumu/">Kisumu</a>, <a href="/car-hire/nakuru/">Nakuru</a>, <a href="/car-hire/eldoret/">Eldoret</a> and <a href="/car-hire/thika/">Thika</a>.</p>
<h2>Requirements to hire a car in Kenya</h2>
${HIRE_DOCS}
<h2>Driving a hire car in Nairobi: tips</h2>
<ul><li><b>Plan around traffic.</b> Mombasa Road, Thika Road, Waiyaki Way and Ngong Road are slowest from 6:30 to 9:00am and 4:30 to 8:00pm.</li>
<li><b>Parking.</b> Street parking in the CBD and many estates is paid through the Nairobi County app or by M-Pesa. Malls and offices have their own parking.</li>
<li><b>Speed limits.</b> Keep to the posted limits, usually 50 km/h in town. Police checks and speed cameras are common on the highways.</li>
<li><b>Carry the papers.</b> Keep your licence, ID and the hire agreement in the car, and check the insurance sticker is valid.</li>
<li><b>Long trips.</b> Agree the route and mileage with the owner before driving upcountry or to the parks, and fuel up in towns.</li></ul>
<h2>Hire a car in Nairobi safely</h2>
${HIRE_SAFE}
<h2>Own a car in Nairobi? Earn from it</h2>
<p>Car owners and car hire companies can list cars for hire from KSh 450. Set your own price per day and available days, and customers WhatsApp or call you directly. <a href="/hire-out-your-car/">Hire out your car</a>.</p>`;
    const words = article.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    const reqBox = hireRequest({ esc, title: 'Request a car for hire', text: `Tell us the car, where and when. One-off request fee KSh ${LEAD_FEE}. Our car hire team finds available cars and contacts you on WhatsApp.` });
    const body = `<div class="wrap">${cr.html}
<header class="page-head post-head"><span class="eyebrow">Car hire Nairobi</span><h1>Car Hire in Nairobi, Kenya</h1>
<p>Cars for hire in Nairobi and across Kenya from owners and car hire companies. Self drive or with a driver, by the day, week or month. See the price per day, then WhatsApp the owner to book, or request a car and we find one for you.</p>
<ul class="hire-facts"><li>From KES 2,500/day</li><li>Self drive or with driver</li><li>JKIA, Wilson & SGR pick-up</li><li>Book on WhatsApp</li></ul></header>
<form class="market-filters" data-market-filters role="search">
  <label class="field"><span>Search</span><input name="q" type="search" placeholder="e.g. Prado, Noah, Westlands" autocomplete="off"></label>
  <label class="field"><span>County</span><select name="county"><option value="">All Kenya</option>${opt(COUNTIES)}</select></label>
  <label class="field"><span>Make</span><select name="make"><option value="">Any make</option>${opt(makes)}</select></label>
  <label class="field"><span>Model</span><select name="model" disabled><option value="">Any model</option></select></label>
  <label class="field"><span>Body type</span><select name="body"><option value="">Any type</option>${opt(Object.keys(BODIES))}</select></label>
  <label class="field"><span>Hire type</span><select name="driver"><option value="">Any</option><option>Self-drive</option><option>With driver</option></select></label>
  <label class="field"><span>Available on</span><select name="day"><option value="">Any day</option>${DAYS.map((d) => `<option>${d}</option>`).join('')}</select></label>
  <label class="field"><span>Price per day</span><select name="price"><option value="">Any price</option>${rates.map(([a, b, t]) => `<option value="${a}-${b}">${t}</option>`).join('')}</select></label>
  <label class="field"><span>Sort</span><select name="sort"><option value="">Newest first</option><option value="price_asc">Cheapest per day</option><option value="price_desc">Highest per day</option><option value="year">Year: newest</option></select></label>
</form>
<p class="results-bar small muted" data-market-count aria-live="polite">Loading cars for hire…</p>
<div class="car-grid" data-market-grid></div>
<div class="empty" data-market-empty hidden>${hireRequest({ esc, title: 'No car listed for this search? Request one' })}<a class="btn btn-ghost" href="/hire-out-your-car/">List your car for hire</a></div>
<p style="text-align:center;margin:24px 0 8px"><button class="btn btn-ghost" type="button" data-market-more hidden>Load more cars</button></p>
<div class="two-col post-layout" style="margin-top:32px">
  <div>
    <img class="post-hero" src="${hero}" alt="Car hire Nairobi: Toyota Land Cruiser Prado for hire in Nairobi, Kenya" title="Car hire in Nairobi, Kenya" width="1200" height="800" loading="lazy">
    <p class="post-meta">By the ${site.name} team · Updated <time datetime="${updated}">${updatedText}</time> · ${Math.max(1, Math.round(words / 220))} min read</p>
    <article class="prose post-body">${article}
      <h2>Car hire Nairobi: FAQs</h2>${faqHtml(faq)}
    </article>
  </div>
  <aside class="post-aside">${reqBox}
    <div class="order-box"><h3 style="margin:0">Car hire by type</h3>${chipList(kwLinks.hire)}</div>
  </aside>
</div>
<section class="block"><h2>Cars for hire by model</h2>${chipList(kwLinks.hireModels(cars))}</section>
<section class="block" style="padding-top:0"><h2>Car hire by town</h2>${chipList(seoLinks.hireTowns.filter(([, u]) => u !== path))}</section>
</div>
<section class="block"><div class="wrap"><div class="cta-band"><div><h2>Own a car? Make money from it</h2><p>List it for hire from KSh 450 and people who need a car contact you directly.</p></div>
<div class="btns"><a class="btn btn-light" href="/hire-out-your-car/">Hire out your car</a></div></div></div></section>
<div data-page="browse" data-kind="hire"></div>${modelData}${script}`;
    const ld = [cr.ld, faqLd(faq),
      { '@context': 'https://schema.org', '@type': 'Article', headline: 'Car Hire in Nairobi, Kenya', description: 'Cars for hire in Nairobi, Kenya: prices per day, self drive and with driver, airport pick-up, requirements and tips.', image: [site.url + hero], dateModified: updated, inLanguage: 'en-KE', wordCount: words,
        author: { '@type': 'Organization', name: site.name, url: site.url }, publisher: { '@id': site.url + '/#dealer' }, mainEntityOfPage: site.url + path },
      { '@context': 'https://schema.org', '@type': 'Service', name: 'Car hire in Nairobi', serviceType: 'Car hire', url: site.url + path, provider: { '@id': site.url + '/#dealer' },
        areaServed: [{ '@type': 'City', name: 'Nairobi' }, { '@type': 'Country', name: 'Kenya' }],
        offers: { '@type': 'AggregateOffer', priceCurrency: 'KES', lowPrice: 2500, highPrice: 40000, description: 'Indicative price per day, set by each owner' } }];
    add(path, layout({ path, title: `Car Hire Nairobi: Cars for Hire in Nairobi, Kenya | ${site.name}`, description: 'Car hire in Nairobi from KES 2,500 a day. Cars for hire in Nairobi, Kenya: self drive or with driver, JKIA pick-up, SUVs, Prados and vans. WhatsApp to book.', body, image: hero, priority: 1, jsonld: ld }));
  }

  // ---------------------------------------------------------------- Hire out your car (landing for owners and car hire agents)
  {
    const path = '/hire-out-your-car/';
    const cr = crumbs([['Home', '/'], ['Hire out your car', path]]);
    const faq = [
      ['How much does it cost to list a car for hire?', `Choose a package: 1 week for KSh 450, 2 weeks for KSh 750 or 1 month for KSh 950. You pay once per car by M-Pesa and keep everything you earn from hiring it out.`],
      ['How do people contact me?', 'They tap WhatsApp or Call on your listing. The WhatsApp message already includes your car, its link and photo and says they would like to hire it, so you know exactly which car they mean.'],
      ['What do I need to say in my listing?', 'Your location (county, town and estate), your price per day, the days the car is available, whether it is self-drive, with a driver or both, and any minimum hire period. Add good photos too.'],
      ['Can car hire companies list many cars?', 'Yes. Choose "Car hire company" and add each car as its own listing. Manage them all from one account with your email.'],
      ['Who sets the price?', 'You do. Set your own daily rate and agree the final price, deposit and dates directly with the customer.'],
      ['How do I stay safe?', 'Meet customers in person, check their ID and driving licence, sign a written hire agreement, take a deposit and make sure the car is insured for hire.'],
    ];
    const body = `<section class="block dark sell-hero"><div class="wrap">${cr.html.replace('class="crumbs"', 'class="crumbs crumbs-light"')}
  <div class="sell-hero-grid">
    <div>
      <span class="eyebrow">Make money from your car</span>
      <h1>List your car for hire in Kenya</h1>
      <p class="lede">Turn your car into income. Car owners and car hire agents list cars for hire with their location, price per day and available days. People who need a car WhatsApp or call you directly.</p>
      <div class="btns"><a class="btn btn-primary" href="/list-car-for-hire/">${I.car} List my car for hire</a><a class="btn btn-light" href="/car-hire/">See cars for hire</a></div>
    </div>
    <div class="price-card">
      <span class="eyebrow" style="color:var(--accent)">Car hire packages</span>
      <ul class="pkg-rows">${HIRE_PACKAGES.map((p) => `<li${p.tag ? ' class="hot"' : ''}><span><b>${p.name}</b>${p.tag ? `<small>${p.tag}</small>` : ''}</span><b class="num">${kshs(p.price)}</b></li>`).join('')}</ul>
      <ul class="feature-list">${['Set your own price per day', 'Show your available days', 'Self-drive or with driver', 'Customers WhatsApp you directly'].map((t) => `<li>${I.check}<span>${t}</span></li>`).join('')}</ul>
      <a class="btn btn-primary btn-block" href="/list-car-for-hire/">List my car for hire</a>
    </div>
  </div>
</div></section>
<section class="block"><div class="wrap">
  <div class="section-head"><div><h2>How it works</h2><p>Five steps, all from your phone.</p></div></div>
  <ol class="steps">${[['Add your car', 'Photos, make, model, year and features.'], ['Set your terms', 'Where the car is, price per day, available days, self-drive or with driver.'], ['Choose a package and pay', `1 week KSh 450, 2 weeks KSh 750 or 1 month KSh 950 by M-Pesa Paybill ${pay.paybill}, account ${pay.account}.`], ['Confirm your email', 'We email you a 6-digit code. No password.'], ['Get hire requests', 'Customers WhatsApp or call you directly to book.']].map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
</div></section>
<section class="block alt"><div class="wrap two-col">
  <div class="prose"><h2>Customers reach you directly</h2><p>When someone taps <b>WhatsApp to hire</b>, the message is already written for them:</p>
  <blockquote class="wa-quote">Hi, I saw your car 2019 Toyota Noah on ${esc(site.url.replace('https://', ''))}<br>${esc(site.url)}/car-hire/…<br>Car image: https://…<br>I would like to hire it.</blockquote></div>
  <div class="order-box pay-box"><h2 style="font-size:1.25rem;margin:0">Choose your package</h2>${pkgCardsHire}</div>
</div></section>
<section class="block"><div class="wrap"><div class="section-head"><div><h2>Car hire FAQs</h2></div></div>${faqHtml(faq)}</div></section>
<section class="block"><div class="wrap"><div class="cta-band"><div><h2>Ready to earn from your car?</h2><p>List it for hire from KSh 450.</p></div><div class="btns"><a class="btn btn-light" href="/list-car-for-hire/">List my car for hire</a></div></div></div></section>`;
    add(path, layout({ path, title: `List Your Car for Hire in Kenya & Earn | ${site.name}`, description: 'Make money from your car. List it for hire in Kenya from KSh 450 with your location, price per day and available days. Customers WhatsApp you directly.', body, priority: 0.9, jsonld: [cr.ld, faqLd(faq)] }));
  }

  // ---------------------------------------------------------------- Seller account (sign in + dashboard + listing form)
  {
    const path = '/account/';
    const sel = (name, list, label, req = false) => `<label class="field"><span>${label}${req ? ' <b class="req">*</b>' : ''}</span><select name="${name}"${req ? ' required' : ''}><option value="">Choose…</option>${opt(list)}</select></label>`;
    const years = Array.from({ length: YEAR + 2 - 1980 }, (_, i) => YEAR + 1 - i);
    const body = `<div class="wrap account" data-page="account">
<div data-view="loading"><p class="muted" style="padding:48px 0;text-align:center">Loading…</p></div>

<section data-view="login" hidden class="auth-card">
  <h1 style="font-size:1.8rem">Sign in</h1>
  <p class="muted">Manage your cars for sale. Enter your email and we'll send you a 6-digit code, with no password needed.</p>
  <form data-form="email" novalidate>
    <label class="field"><span>Email address</span><input name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" required></label>
    <p class="error-msg" data-error hidden></p>
    <button class="btn btn-primary btn-block" type="submit">Email me a code</button>
  </form>
  <form data-form="code" novalidate hidden>
    <p>We sent a code to <b data-email></b>. It expires in 10 minutes. Check your spam folder if you can't see it.</p>
    <label class="field"><span>6-digit code</span><input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="6" placeholder="123456" required class="code-input"></label>
    <p class="error-msg" data-error hidden></p>
    <button class="btn btn-primary btn-block" type="submit">Sign in</button>
    <p class="small" style="margin-top:12px"><button class="linkish" type="button" data-change-email>Use a different email</button> · <button class="linkish" type="button" data-resend>Resend code</button></p>
  </form>
  <p class="small muted" style="margin-top:20px">New here? <a href="#new">Sell a car</a>: add your car first, then confirm your email. Packages from KSh ${FROM}. <a href="/sell-your-car/">How it works</a></p>
</section>

<section data-view="dashboard" hidden>
  <div class="account-head">
    <div><h1 style="font-size:1.8rem;margin:0">My cars</h1><p class="muted small" style="margin:4px 0 0">Signed in as <b data-user-email></b> · <button class="linkish" type="button" data-logout>Sign out</button><span data-admin-link hidden> · <a href="/admin/">Admin dashboard</a></span></p></div>
    <a class="btn btn-primary" href="#new">${I.car} Sell a car</a>
  </div>
  <p class="small muted" style="margin:-6px 0 14px">Each car you add is a separate listing. Choose a package for it (2 weeks KSh 450, 1 month KSh 950 or unlimited until sold KSh 1,350) and pay for it by M-Pesa Paybill ${pay.paybill}, account ${pay.account}.</p>
  <p class="note pay-msg" data-pay-msg hidden></p>
  <div data-my-list class="my-list"></div>
  <div class="empty" data-my-empty hidden><h2 style="font-size:1.3rem">You haven't listed a car yet</h2><p class="muted">Add photos, set your price and reach buyers directly. Packages from KSh ${FROM}.</p><a class="btn btn-primary" href="#new">Sell a car</a></div>
  <template data-pay-template><div class="pay-box">
    <b data-pay-title>Pay to go live</b>
    <label class="field" data-renew-pkg hidden><span>Package</span><select name="package"></select></label>
    <p class="small" style="margin:0">Pay to go live and start getting clients. Your listing becomes live as soon as your payment goes through.</p>
    <button class="btn btn-primary btn-block" type="button" data-pay-online>Pay with Paystack</button>
    <details class="pay-manual"><summary class="small">Or pay via M-Pesa Paybill and enter the code</summary>
      ${payHow}
      <form data-form="pay" class="pay-form" novalidate><label class="field"><span>M-Pesa code from your SMS</span><input name="mpesa_code" placeholder="e.g. TKL4XY7Q2B" maxlength="12" autocapitalize="characters" autocomplete="off" required></label><button class="btn btn-ghost" type="submit">Submit code</button></form>
      <p class="small muted" style="margin:0">Paybill payments are checked by our team before your car goes live.</p>
    </details>
    <p class="error-msg" data-error hidden></p>
  </div></template>
</section>

<section data-view="form" hidden>
  <p class="small" style="margin:8px 0 0"><a href="#" data-back>← Back</a></p>
  <h1 style="font-size:1.8rem;margin:8px 0 4px" data-form-title>Sell a car</h1>
  <p class="muted" style="margin:0 0 18px">Good photos and honest details sell cars faster.</p>
  <form data-form="listing" class="listing-form" novalidate>
    <fieldset data-kind-field><legend>What are you listing?</legend>
      <div class="pkg-pick kind-pick">
        <label class="pkg-option"><input type="radio" name="kind" value="sale" checked><span class="pkg-name"><b>A car for sale</b><small class="muted">Sell it to a buyer. From KSh 450.</small></span></label>
        <label class="pkg-option"><input type="radio" name="kind" value="hire"><span class="pkg-name"><b>A car for hire</b><small class="muted">Rent it out by the day and make money. From KSh 450.</small></span></label>
      </div>
    </fieldset>
    <fieldset><legend>Photos <b class="req">*</b></legend>
      <p class="hint" style="margin:0 0 10px">Add up to 12 photos. The first photo is the cover. Show the front, back, sides, interior, dashboard (mileage) and engine.</p>
      <div class="photo-grid" data-photos></div>
      <label class="btn btn-ghost photo-add"><input type="file" accept="image/*" multiple data-photo-input hidden>＋ Add photos</label>
    </fieldset>
    <fieldset><legend>The car</legend>
      <div class="grid-2">
        <label class="field"><span>Make (brand) <b class="req">*</b></span><select name="make" required><option value="">Choose…</option>${opt(makes)}<option value="Other">Other make</option></select></label>
        <label class="field" data-make-other hidden><span>Type the make <b class="req">*</b></span><input name="make_other" placeholder="e.g. Proton" autocomplete="off"></label>
        <label class="field"><span>Model <b class="req">*</b></span><select name="model" required disabled><option value="">Choose the make first</option></select></label>
        <label class="field" data-model-other hidden><span>Type the model <b class="req">*</b></span><input name="model_other" placeholder="e.g. Harrier" autocomplete="off"></label>
        <label class="field"><span>Year <b class="req">*</b></span><select name="year" required><option value="">Choose…</option>${opt(years.map(String))}</select></label>
        <label class="field" data-sale-only><span>Price (KES) <b class="req">*</b></span><input name="price" inputmode="numeric" required placeholder="e.g. 2,450,000" autocomplete="off" data-money></label>
        <label class="field" data-hire-only hidden><span>Price per day (KES) <b class="req">*</b></span><input name="price" inputmode="numeric" required placeholder="e.g. 3,500" autocomplete="off" data-money disabled></label>
        <label class="field" data-sale-only><span>Mileage (km)</span><input name="mileage" inputmode="numeric" placeholder="e.g. 85,000" autocomplete="off" data-money></label>
        <div data-sale-only style="display:contents">${sel('condition', ['Locally used', 'Foreign used', 'Brand new'], 'Condition')}</div>
        ${sel('fuel', Object.keys(FUELS), 'Fuel')}
        ${sel('transmission', ['Automatic', 'Manual'], 'Transmission')}
        ${sel('body', Object.keys(BODIES), 'Body type')}
        <label class="field"><span>Engine size</span><select name="engine_cc"><option value="">Choose…</option>${ENGINES.map((c) => `<option value="${c}">${c.toLocaleString('en')} cc (${(c / 1000).toFixed(1)}L)</option>`).join('')}<option value="">Electric / not sure</option></select></label>
        ${sel('colour', COLOURS, 'Colour')}
        <label class="field"><span>County <b class="req">*</b></span><select name="county" required><option value="">Choose…</option>${opt(COUNTIES)}</select></label>
        <label class="field"><span>Town or constituency <b class="req">*</b></span><select name="location" required disabled><option value="">Choose the county first</option></select></label>
        <label class="field" data-town-other hidden><span>Type the town <b class="req">*</b></span><input name="location_other" placeholder="e.g. Kikuyu" autocomplete="off"></label>
        <label class="field"><span>Estate <span class="muted small">(optional)</span></span><input name="estate" placeholder="e.g. Kilimani, South B, Milimani" autocomplete="off"></label>
      </div>
      <p class="hint" data-locked-hint hidden>Make, model and year can't be changed after payment.</p>
      <div data-hire-only hidden>
        <div class="field" style="margin-top:14px"><span class="field-label">Days available for hire <b class="req">*</b></span><div class="chips">${DAYS.map((d) => `<label class="chip"><input type="checkbox" name="available_days" value="${d}" checked disabled>${d}</label>`).join('')}</div></div>
        <div class="field" style="margin-top:14px"><span class="field-label">Hire type <b class="req">*</b></span><div class="chips">${DRIVER.map((d, i) => `<label class="chip"><input type="radio" name="driver" value="${d}"${i === 2 ? ' checked' : ''} disabled>${d}</label>`).join('')}</div></div>
        <label class="field" style="margin-top:14px;max-width:260px"><span>Minimum hire period</span><select name="min_days" disabled><option value="">No minimum</option>${[1, 2, 3, 5, 7, 14, 30].map((n) => `<option value="${n}">${n} day${n > 1 ? 's' : ''}</option>`).join('')}</select></label>
      </div>
      <div class="field" data-sale-only style="margin-top:14px"><span class="field-label">Accident history <b class="req">*</b></span><div class="chips">${['Accident free', 'Has been in an accident'].map((a) => `<label class="chip"><input type="radio" name="accident" value="${a}" required>${a}</label>`).join('')}</div></div>
      <label class="field" style="margin-top:14px"><span>Description</span><textarea name="description" rows="6" maxlength="4000" placeholder="Service history, number of owners, any faults, recent repairs, reason for selling…"></textarea></label>
    </fieldset>
    <fieldset><legend>Features & extras</legend>
      <p class="hint" style="margin:0 0 10px">Tick everything the car has. Buyers filter and compare on these.</p>
      <div class="chips extras-chips">${EXTRAS.map((x) => `<label class="chip"><input type="checkbox" name="extras" value="${esc(x)}">${esc(x)}</label>`).join('')}</div>
    </fieldset>
    <fieldset><legend>Your details</legend>
      <div class="grid-2">
        <div class="field" data-sale-only style="grid-column:1/-1"><span class="field-label">I am a <b class="req">*</b></span><div class="chips">${['Private seller', 'Dealer'].map((t, i) => `<label class="chip"><input type="radio" name="seller_type" value="${t}"${i ? '' : ' checked'}>${t}</label>`).join('')}</div></div>
        <div class="field" data-hire-only hidden style="grid-column:1/-1"><span class="field-label">I am a <b class="req">*</b></span><div class="chips">${['Car hire owner', 'Car hire company'].map((t, i) => `<label class="chip"><input type="radio" name="seller_type" value="${t}"${i ? '' : ' checked'} disabled>${t}</label>`).join('')}</div></div>
        <label class="field"><span>Your name or business</span><input name="seller_name" autocomplete="name" placeholder="e.g. John or Jabali Motors"></label>
        <label class="field"><span>WhatsApp / phone number <b class="req">*</b></span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="0712 345 678"></label>
        <label class="field" data-anon-only><span>Email address <b class="req">*</b></span><input name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com"></label>
      </div>
      <p class="hint">People WhatsApp or call your number directly, and it's shown only while your car is live. <span data-anon-only>We email you a 6-digit code to confirm it's you, and you use the same email to manage your listing later.</span></p>
    </fieldset>
    <p class="error-msg" data-error hidden></p>
    <div class="form-actions"><button class="btn btn-primary" type="submit" data-save>Continue: choose package</button><a class="btn btn-ghost" href="#" data-back>Cancel</a></div>
    <p class="small muted" data-anon-only style="margin-top:12px">Already listed a car? <a href="#" data-signin-link>Sign in to manage it</a></p>
  </form>
  <div class="auth-card pay-step" data-pay-step hidden>
    <h2 style="font-size:1.4rem;margin:0 0 6px">Choose your package & pay</h2>
    <p class="muted" style="margin:0 0 12px" data-pay-car></p>
    <div class="pkg-pick" data-step-pkgs="sale">${PACKAGES.map((p) => `<label class="pkg-option${p.tag ? ' pkg-hot' : ''}"><input type="radio" name="package" value="${p.id}"${p.id === '1m' ? ' checked' : ''}><span class="pkg-name"><b>${p.name}</b>${p.tag ? `<small>${p.tag}</small>` : ''}<small class="muted">${p.blurb}</small></span><b class="num">${kshs(p.price)}</b></label>`).join('')}</div>
    <div class="pkg-pick" data-step-pkgs="hire" hidden>${HIRE_PACKAGES.map((p) => `<label class="pkg-option${p.tag ? ' pkg-hot' : ''}"><input type="radio" name="package" value="${p.id}"${p.id === 'h1m' ? ' checked' : ''}><span class="pkg-name"><b>${p.name}</b>${p.tag ? `<small>${p.tag}</small>` : ''}<small class="muted">${p.blurb}</small></span><b class="num">${kshs(p.price)}</b></label>`).join('')}</div>
    <p class="note small" style="margin:12px 0"><b>Pay to go live and start getting clients.</b> Your listing becomes live as soon as your payment goes through, and people start contacting you on WhatsApp and by phone.</p>
    <button class="btn btn-primary btn-block" type="button" data-paystep-online>Pay with Paystack</button>
    <p class="small muted" style="margin:6px 0 0">M-Pesa or card, secure checkout by Paystack. <span data-anon-only>We confirm your email first, then open checkout.</span></p>
    <details class="pay-manual" style="margin-top:12px"><summary class="small">Or pay via M-Pesa Paybill and enter the code</summary>
      ${payHow}
      <form data-form="paystep" novalidate>
        <label class="field"><span>M-Pesa code from your SMS</span><input name="mpesa_code" placeholder="e.g. TKL4XY7Q2B" maxlength="12" autocapitalize="characters" autocomplete="off" required class="code-input" style="letter-spacing:.15em;font-size:1.2rem"></label>
        <button class="btn btn-ghost btn-block" type="submit" data-paystep-submit>I've paid: continue</button>
        <p class="small muted" style="margin:6px 0 0">Paybill payments are checked by our team before your car goes live.</p>
      </form>
    </details>
    <p class="error-msg" data-error hidden></p>
    <p class="small" style="margin:10px 0 0"><button class="linkish" type="button" data-paystep-back>← Edit details</button></p>
  </div>
  <div class="auth-card otp-step" data-otp-step hidden>
    <h2 style="font-size:1.4rem;margin:0 0 6px">Confirm your email</h2>
    <p>We sent a 6-digit code to <b data-otp-email></b>. Enter it to save your listing. Check your spam folder if you can't see it.</p>
    <form data-form="otp" novalidate>
      <label class="field"><span>6-digit code</span><input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="6" placeholder="123456" required class="code-input"></label>
      <p class="error-msg" data-error hidden></p>
      <button class="btn btn-primary btn-block" type="submit">Confirm and save listing</button>
      <p class="small" style="margin:4px 0 0"><button class="linkish" type="button" data-otp-back>← Edit details</button> · <button class="linkish" type="button" data-otp-resend>Resend code</button></p>
    </form>
  </div>
  ${modelData}
  <script type="application/json" id="place-data">${JSON.stringify(PLACES).replace(/</g, '\\u003c')}</script>
</section>
</div>${script}`;
    // Each kind of listing has its own page: /account/ for cars for sale (and the dashboard), /list-car-for-hire/ for cars for hire
    const oneKind = body.replace('<fieldset data-kind-field>', '<fieldset data-kind-field hidden>');
    add(path, layout({ path, noindex: true, title: `Sell Your Car: My Account | ${site.name}`, description: 'Sign in to list your car for sale, manage your listings and mark cars as sold.', body: oneKind, bar: 'none' }));
    add('/list-car-for-hire/', layout({ path: '/list-car-for-hire/', noindex: true, title: `List Your Car for Hire | ${site.name}`, description: 'List your car for hire in Kenya: photos, price per day, available days and location. Customers WhatsApp you directly.',
      body: oneKind.replace('data-page="account"', 'data-page="account" data-fixed-kind="hire"'), bar: 'none' }));
  }

  // ---------------------------------------------------------------- Admin: live chat inbox (admin and editors)
  add('/admin/chat/', layout({ path: '/admin/chat/', noindex: true, bar: 'none', title: `Chats | ${site.name}`, description: 'Live chat inbox.', body: `<div class="wrap account" data-page="admin-chat">
<div class="account-head"><div><h1 style="font-size:1.8rem;margin:0">Chats</h1><p class="muted small" style="margin:4px 0 0">Visitors who tap <b>Chat with us</b>. New chats are also emailed to you. <a href="/admin/">← Admin dashboard</a></p></div></div>
<p data-chat-msg class="muted"></p>
<div class="chat-admin" data-chat-admin hidden>
  <div class="chat-list" data-chat-list></div>
  <section class="chat-thread" data-chat-thread hidden>
    <header class="chat-thread-head" data-thread-head></header>
    <div class="chat-log" data-thread-log aria-live="polite"></div>
    <form class="chat-form chat-send" data-thread-reply><textarea name="message" rows="2" maxlength="1000" placeholder="Type your reply…" required></textarea><button class="btn btn-primary" type="submit">Send</button></form>
    <p class="error-msg small" data-error hidden></p>
  </section>
  <p class="muted chat-empty" data-chat-pick>Choose a chat to reply.</p>
</div>
</div>${script}` }));

  // ---------------------------------------------------------------- Admin
  add('/admin/', layout({ path: '/admin/', noindex: true, bar: 'none', title: `Admin | ${site.name}`, description: 'Marketplace admin.', body: `<div class="wrap account" data-page="admin">
<div class="account-head"><div><h1 style="font-size:1.8rem;margin:0">Marketplace admin</h1><p class="muted small" style="margin:4px 0 0">Confirm M-Pesa payments (Paybill ${pay.paybill}, account ${pay.account}) before cars go live.</p></div></div>
<p class="btns" style="display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0"><a class="btn btn-primary" href="/account/#new">+ Add car for sale</a><a class="btn btn-dark" href="/list-car-for-hire/">+ Add car for hire</a><a class="btn btn-ghost" href="/account/">My posted cars</a><a class="btn btn-wa" href="/admin/chat/">Chats <span class="count" data-chat-unread hidden></span></a></p>
<p class="muted small" style="margin:6px 0 0">Cars you add as staff go live immediately, free, with no end date and no limit.</p>
<p data-admin-msg class="muted"></p>
<div class="chips admin-tabs" data-admin-tabs hidden>${[['pending_review', 'To confirm'], ['active', 'Live'], ['expired', 'Expired'], ['awaiting_payment', 'Unpaid'], ['rejected', 'Rejected'], ['sold', 'Sold'], ['all', 'All']].map(([v, t], i) => `<button type="button" class="chip${i ? '' : ' on'}" data-status="${v}">${t} <span class="count" data-count="${v}"></span></button>`).join('')}</div>
<div data-admin-list class="my-list" style="margin-top:16px"></div>
<section class="order-box" data-editors hidden style="margin-top:32px">
  <h2 style="font-size:1.25rem;margin:0">Editors</h2>
  <p class="muted small" style="margin:0">Editors can approve, reject and unpublish listings. Only you (the admin) can delete listings and manage editors. They sign in at /account/ with their email.</p>
  <ul class="editor-list" data-editor-list></ul>
  <form data-form="editor" class="pay-form" novalidate><label class="field"><span>Add editor by email</span><input name="email" type="email" placeholder="editor@example.com" required></label><button class="btn btn-primary" type="submit">Add editor</button></form>
  <p class="error-msg" data-error hidden></p>
</section>
</div>${script}` }));

  // ---------------------------------------------------------------- Template for server-rendered listing pages (api/listing-page.js)
  const shell = layout({ path: '/used-cars/%%SLUG%%/', noindex: true, title: '%%TITLE%%', description: '%%DESC%%', image: '/%%IMG%%', body: `%%BODY%%${script}` })
    .replace('<meta name="robots" content="noindex, follow">', '<meta name="robots" content="index, follow, max-image-preview:large">')
    .replace('<meta property="og:type" content="website">', '<meta property="og:type" content="product">');
  add('/_shell/listing.html', shell);
}

// Home page block: latest cars from owners (filled in by market.js; hidden when there are none)
export const homeMarket = ({ I, esc }) => `
<section class="block" data-page="home-latest" hidden><div class="wrap">
  <div class="section-head"><div><h2>Latest cars for sale in Kenya</h2><p>Listed by private sellers and dealers across Kenya. WhatsApp or call the seller directly.</p></div><a class="link-arrow" href="/used-cars/">All cars for sale →</a></div>
  <div class="car-grid" data-market-grid></div>
</div></section>
<section class="block alt"><div class="wrap">
  <div class="section-head"><div><h2>Car hire in Kenya</h2><p data-mb-count>Self-drive and with driver, from owners and car hire companies.</p></div><a class="link-arrow" href="/car-hire/">All cars for hire →</a></div>
  <div data-market-block data-query="kind=hire" data-limit="6"><div class="car-grid" data-market-grid></div>
  <div class="empty" data-mb-empty hidden>${hireRequest({ esc, title: 'Need a car for hire? Request one' })}<a class="btn btn-ghost" href="/car-hire/">Car hire Nairobi</a> <a class="btn btn-ghost" href="/hire-out-your-car/">List your car for hire</a></div></div>
</div></section>
<section class="block"><div class="wrap"><div class="cta-band sell-band"><div><span class="eyebrow" style="color:#ffe6d9">Sell with us faster</span><h2>Selling your car? List it from KSh ${FROM}</h2><p>No brokers. No commission. Everything at your fingertips. Set your own price and buyers WhatsApp or call you directly.</p></div>
<div class="btns"><a class="btn btn-light" href="/sell-your-car/">${I.car} Sell your car</a><a class="btn btn-dark" href="/hire-out-your-car/">Hire out your car</a></div></div></div></section>`;
