// Topic landing pages built from the keyword research (C:\Users\HomePC\Documents\carhire usedcars.xlsx).
import { hireRequest } from './hire-request.js';
// Keywords are grouped by search intent: one page per topic, written for people, with live listings where they help.
// Exports the pages, the link groups used by the header menu, footer and HTML sitemap.

// ---------------------------------------------------------------- shared text
export const HIRE_SAFE = '<ul><li>Meet the owner or company and inspect the car before paying a deposit.</li><li>Confirm the car is insured for hire, and check the logbook or company registration.</li><li>Agree dates, daily rate, mileage limit, fuel policy, deposit and return time in writing or on WhatsApp.</li><li>Take photos of the car, fuel level and mileage when you collect it and when you return it.</li><li>Pay by M-Pesa or bank transfer to the name on the agreement, never to a third party.</li></ul>';
export const HIRE_DOCS = '<ul><li><b>Driving licence:</b> a valid Kenyan licence, or a foreign licence with an International Driving Permit for visitors.</li><li><b>ID:</b> national ID, or passport for foreigners.</li><li><b>Deposit:</b> most owners ask for a refundable deposit, paid by M-Pesa or bank transfer.</li><li><b>Proof of address or work</b> for long-term hire, and sometimes a guarantor.</li><li>For <b>with-driver</b> hire you only need ID and the booking details.</li></ul>';
export const BUY_SAFE = '<ul><li><b>See the car in person</b> and test drive it on a rough road as well as tarmac.</li><li><b>Check the logbook</b> matches the seller\'s ID, and run an NTSA search on eCitizen for the owner and any caveats.</li><li><b>Get a mechanic to inspect it</b> before you pay, especially the gearbox, suspension and any hybrid battery.</li><li><b>Sign a sale agreement</b> and pay by bank transfer or banker\'s cheque you can verify.</li></ul>';

// Indicative daily rates (KES) by class: owners set their own prices
const RATES = {
  small: ['Small car (Vitz, Demio, Fit, Passo, Note)', 2500, 4000],
  saloon: ['Saloon or wagon (Axio, Fielder, Premio, Allion)', 3500, 5500],
  exec: ['Executive saloon (Mark X, Crown, Mercedes C/E-Class)', 6000, 15000],
  suv: ['Compact SUV (RAV4, X-Trail, CX-5, Forester, Harrier)', 6000, 10000],
  prado: ['Prado TX/TZ, Fortuner, Discovery', 10000, 16000],
  v8: ['Land Cruiser V8, LC300, G-Wagon, Range Rover', 18000, 40000],
  mpv: ['7–8 seater (Noah, Voxy, Serena)', 6000, 9000],
  van: ['14-seater van (Hiace), with driver', 8000, 13000],
  lux: ['Luxury MPV (Alphard, Vellfire, V-Class)', 15000, 28000],
  pickup: ['Pickup or double cab (Hilux, Ranger, D-Max)', 6000, 12000],
  truck: ['Lorry or tipper, with driver (Canter, FRR, tipper)', 12000, 40000],
  bus: ['Minibus or coach, with driver (Coaster, Rosa, coach)', 15000, 50000],
  super: ['Super-luxury (Rolls-Royce, Bentley, Lamborghini), with chauffeur', 60000, 200000],
};
const kes = (n) => 'KES ' + n.toLocaleString('en');
const rateRow = (k) => `<tr><td>${RATES[k][0]}</td><td>${kes(RATES[k][1])} – ${kes(RATES[k][2])}</td></tr>`;
export const rateTable = (keys = Object.keys(RATES)) => `<div class="spec-table-wrap"><table class="spec-table"><thead><tr><th>Car class</th><th>Typical price per day</th></tr></thead><tbody>${keys.map(rateRow).join('')}</tbody></table></div>
<p class="small muted">Indicative ranges in Kenya. Each owner sets their own price; weekly and monthly hire is usually cheaper per day. Compare the live prices on each listing.</p>`;

// ---------------------------------------------------------------- car hire topics
const HIRE = [
  { slug: 'self-drive', h1: 'Self drive car hire in Nairobi & Kenya', crumb: 'Self drive', q: 'kind=hire&driver=Self-drive',
    title: 'Self Drive Car Hire Nairobi & Kenya: Cheap Daily Rates', desc: 'Self drive car hire in Nairobi and across Kenya from owners and car hire companies. Compare daily rates for Vitz, Axio, Prado and more, then WhatsApp to book.',
    intro: 'Drive yourself, on your own schedule. These cars are listed for self drive hire by owners and car hire companies in Nairobi, Mombasa, Kisumu and across Kenya, each with its price per day and the days it is available.',
    body: `<h2>How self drive hire works</h2><p>Pick a car, WhatsApp or call the owner to confirm the dates, and agree the deposit, mileage and fuel terms. You collect the car (or the owner delivers it), drive it for the agreed days, and return it with the same fuel level. Many owners in Nairobi deliver to your home, office, hotel or JKIA.</p>
<h2>What you need</h2>${HIRE_DOCS}
<h2>Self drive for visitors and foreigners</h2><p>Visitors can hire a self drive car with a valid licence from home plus an International Driving Permit, and their passport. Kenya drives on the left. For safaris and long trips upcountry, a 4x4 with good ground clearance is the safer choice.</p>
<h2>Typical self drive rates</h2>${rateTable(['small', 'saloon', 'suv', 'prado', 'mpv', 'pickup'])}`,
    faq: [['How much is self drive car hire in Nairobi?', 'Small cars such as the Vitz and Demio usually go for about KES 2,500 to 4,000 a day, saloons from about KES 3,500 and compact SUVs from about KES 6,000. Owners set their own prices, and weekly hire is cheaper per day.'],
      ['Can a foreigner hire a self drive car in Kenya?', 'Yes. Bring your passport, your licence from home and an International Driving Permit. Some owners ask for a higher deposit from visitors.'],
      ['Is there car hire with no deposit in Nairobi?', 'Most owners ask for a refundable deposit for self drive. Hire with a driver usually needs no deposit. Ask each owner, as terms differ.']] },
  { slug: 'with-driver', h1: 'Car hire with driver & chauffeur in Nairobi', crumb: 'With driver', q: 'kind=hire&driver=With driver',
    title: 'Car Hire With Driver & Chauffeur Service Nairobi | Kenya', desc: 'Chauffeur driven car hire in Nairobi and Kenya: hourly, full day or long term, for executives, airport transfers, events and upcountry trips. Compare and book on WhatsApp.',
    intro: 'Let a professional driver handle Nairobi traffic. These cars come with a driver, for a few hours, a full day or longer, for business meetings, airport pickups, events, VIP and protocol trips and road trips upcountry.',
    body: `<h2>When to hire a car with a driver</h2><ul><li><b>Executives and visitors</b> moving between meetings in Westlands, Upper Hill, Gigiri and the CBD.</li><li><b>Airport transfers</b> to and from JKIA, Wilson Airport and the SGR terminus.</li><li><b>Weddings, funerals and events</b>, where you need several cars and drivers who know the route.</li><li><b>Long trips</b> to Naivasha, Nanyuki, the Mara or the coast, without the stress of driving.</li></ul>
<h2>Hourly, full day and monthly chauffeur hire</h2><p>Short hires are usually priced per trip or per hour, a full day is about 8 to 10 hours within Nairobi, and long-term chauffeur hire is priced per month. Ask whether fuel, the driver's meals and accommodation for overnight trips, and parking are included.</p>
<h2>What to agree before you book</h2><ul><li>Pickup time and place, and the full route or itinerary</li><li>What is included: fuel, driver, overtime, tolls and parking</li><li>Payment: deposit and balance, by M-Pesa or bank transfer</li></ul>`,
    faq: [['How much is car hire with a driver in Nairobi?', 'It depends on the car and the hours. A saloon with a driver within Nairobi costs more than self drive because the driver\'s time is included; luxury cars and vans cost more. Compare the daily rates on each listing.'],
      ['Can I hire a chauffeur for a few hours?', 'Yes. Many owners offer hourly or half-day chauffeur hire within Nairobi, for example for meetings or an airport pickup.'],
      ['Do I need a deposit for car hire with a driver?', 'Usually not, because the driver stays with the car. Most owners ask for a booking payment and the balance on the day.']] },
  { slug: 'cheap', h1: 'Cheap car hire in Nairobi & Kenya', crumb: 'Cheap car hire', q: 'kind=hire&sort=price_asc',
    title: 'Cheap Car Hire Nairobi & Kenya from KES 2,500 a Day', desc: 'Cheap and affordable car hire in Nairobi and Kenya, sorted by lowest price per day. Economy cars such as the Vitz, Demio, Fit and Axio from owners, with weekend and weekly deals.',
    intro: 'The cheapest cars for hire on Buy Car in Kenya, sorted by price per day. Economy cars such as the Toyota Vitz, Mazda Demio, Honda Fit and Toyota Axio are the most affordable to hire and to fuel.',
    body: `<h2>How to get a cheap car hire deal</h2><ul><li><b>Hire for longer:</b> weekly and monthly hire is cheaper per day than daily hire.</li><li><b>Choose an economy car:</b> 1.0–1.5L hatchbacks use far less fuel than SUVs.</li><li><b>Book midweek:</b> weekends, December and Easter are the busiest and dearest times.</li><li><b>Hire direct from the owner:</b> there is no broker taking a cut.</li><li><b>Agree the fuel policy</b> (full to full) so you only pay for the fuel you use.</li></ul>
<h2>Typical economy car hire rates</h2>${rateTable(['small', 'saloon', 'mpv'])}
<h2>Fuel efficient rental cars</h2><p>The Toyota Vitz, Passo and Aqua, Mazda Demio, Honda Fit and Nissan Note cover about 15 to 25 km per litre in town, which keeps the total cost of a long trip low.</p>`,
    faq: [['What is the cheapest car to hire in Nairobi?', 'Small hatchbacks such as the Toyota Vitz, Passo and Mazda Demio are usually the cheapest, often from about KES 2,500 a day, less for a week or a month.'],
      ['Are there weekend car hire deals in Nairobi?', 'Many owners offer a fixed price from Friday evening to Monday morning. Ask the owner on WhatsApp.'],
      ['Can I pay for car hire with M-Pesa?', 'Yes. Most owners take the deposit and hire charge by M-Pesa. Pay only to the name on your agreement.']] },
  { slug: 'airport-transfers', h1: 'Airport car hire & transfers: JKIA, Wilson, Mombasa & SGR', crumb: 'Airport transfers', q: 'kind=hire',
    title: 'JKIA Airport Car Hire & Transfers Nairobi | SGR & Mombasa', desc: 'Car hire and transfers at JKIA, Wilson Airport, Moi International Airport Mombasa, Kisumu and Eldoret airports and the SGR terminus. Self drive delivery or a driver to meet you.',
    intro: 'Landing at JKIA or arriving on the SGR? Hire a car delivered to the terminal, or book a driver to meet you, from owners and car hire companies in Nairobi, Mombasa, Kisumu and Eldoret.',
    body: `<h2>Airports and stations covered</h2><ul><li><b>Nairobi:</b> Jomo Kenyatta International Airport (JKIA), Wilson Airport and the Nairobi SGR terminus at Syokimau.</li><li><b>Mombasa:</b> Moi International Airport and the Mombasa SGR terminus at Miritini.</li><li><b>Coast:</b> Ukunda airstrip for Diani, and Malindi airport.</li><li><b>Western and North Rift:</b> Kisumu International Airport and Eldoret International Airport.</li></ul>
<h2>Self drive delivered to the airport</h2><p>Many owners will bring the car to the arrivals area and collect it when you fly out. Share your flight number so they can track delays, and agree the delivery fee in advance.</p>
<h2>Airport pickup with a driver</h2><p>For early morning departures and late night arrivals, a car with a driver is the easiest option. Vans such as the Toyota Noah, Voxy and Hiace suit families and groups with luggage; executive cars and luxury MPVs suit VIP transfers.</p>`,
    faq: [['Can I get a hire car delivered to JKIA?', 'Yes. Many owners in Nairobi deliver to JKIA and collect the car when you leave. Agree the delivery fee and handover time on WhatsApp.'],
      ['How much is an airport transfer from JKIA to Westlands?', 'It depends on the car and the time of day. Ask owners for a fixed transfer price; vans and luxury cars cost more than a saloon.'],
      ['Is there car hire at the Mombasa SGR terminus?', 'Yes. Owners in Mombasa offer pickups from the Miritini SGR terminus and Moi International Airport to Nyali, Bamburi, Diani and Malindi.']] },
  { slug: 'wedding-cars', h1: 'Wedding car hire in Nairobi', crumb: 'Wedding cars', q: 'kind=hire&sort=price_desc',
    title: 'Wedding Car Hire Nairobi: Bridal Cars, Convoys & Limos', desc: 'Wedding car hire in Nairobi: bridal cars, wedding convoys, Range Rover, Mercedes S-Class, V8 and vintage cars, plus vans for ruracio and guests. Book on WhatsApp.',
    intro: 'Arrive in style. Hire a bridal car, a matching wedding convoy, vintage or luxury cars for the bride and groom, and vans for ruracio, the bridal party and guests, from owners and car hire companies in Nairobi.',
    body: `<h2>Popular wedding cars</h2><ul><li><b>Bridal car:</b> Range Rover, Mercedes S-Class or E-Class, Chrysler 300C, Rolls-Royce or Bentley, or a vintage classic.</li><li><b>Convoy:</b> matching white or black Prados or Land Cruiser V8s.</li><li><b>Bridesmaids and family:</b> Alphard, Vellfire or Mercedes V-Class.</li><li><b>Ruracio and guests:</b> 14-seater vans and 33-seater buses.</li></ul>
<h2>Booking a wedding car</h2><ul><li>Book early: Saturdays in December, April and August fill up fast.</li><li>Confirm the exact car and colour with photos, and ask for decoration (ribbons and flowers).</li><li>Share the timeline and venues: home, church, photo location and reception.</li><li>Agree the hours, the driver's dress code and the deposit in writing.</li></ul>
<h2>Graduations, prom, photoshoots and music videos</h2><p>The same luxury cars are available for graduations, school proms, photoshoots and music video shoots, usually by the hour or half day.</p>`,
    faq: [['How much is wedding car hire in Nairobi?', 'Prices depend on the car, the number of cars and the hours. A single luxury bridal car for the day costs less than a full convoy. Ask owners for a package price for your date.'],
      ['Can I hire a wedding convoy in Nairobi?', 'Yes. Ask for matching cars, for example several white Prados or black Land Cruiser V8s, and confirm all are available on your date.'],
      ['Do wedding cars come with a driver?', 'Almost always. Wedding and event hire is usually chauffeur driven, so you do not need to drive.']] },
  { slug: 'luxury', h1: 'Luxury & executive car hire in Nairobi', crumb: 'Luxury car hire', q: 'kind=hire&makes=Mercedes-Benz,BMW,Land Rover,Lexus,Audi,Porsche,Volkswagen',
    title: 'Luxury Car Hire Nairobi: Range Rover, Mercedes, V8 & G-Wagon', desc: 'Luxury and executive car hire in Nairobi: Range Rover, Mercedes C, E and S-Class, G-Wagon, BMW X5, Land Cruiser V8 and more, self drive or with a chauffeur.',
    intro: 'Executive saloons, luxury SUVs and VIP cars for hire in Nairobi: Range Rover, Mercedes-Benz C, E and S-Class, G-Wagon, BMW X5, Volkswagen Touareg and Toyota Land Cruiser V8, self drive or with a chauffeur.',
    body: `<h2>Luxury cars you can hire</h2><ul><li><b>Executive saloons:</b> Mercedes-Benz C-Class, E-Class and S-Class, BMW 5 Series, Toyota Crown and Mark X.</li><li><b>Luxury SUVs:</b> Range Rover Sport and Vogue, Mercedes G-Wagon, GLE, BMW X5, VW Touareg, Lexus LX.</li><li><b>Big 4x4s:</b> Toyota Land Cruiser V8 and LC300, Prado TX-L.</li><li><b>VIP and diplomatic transport:</b> chauffeur driven, with discreet drivers.</li></ul>
<h2>Typical luxury hire rates</h2>${rateTable(['exec', 'prado', 'v8', 'lux'])}
<h2>Before you hire a luxury car</h2><p>Expect a higher deposit for self drive, and confirm the insurance excess. Luxury cars are often hired with a driver for corporate guests, weddings and protocol work.</p>`,
    faq: [['How much does it cost to hire a Range Rover in Nairobi?', 'A Range Rover usually costs from about KES 20,000 a day and more for the latest models or with a chauffeur. Compare live prices on the listings.'],
      ['Can I hire a G-Wagon in Nairobi?', 'Yes, from some luxury car hire owners, usually with a driver and a higher deposit for self drive.'],
      ['Is luxury car hire available for corporate events?', 'Yes. Owners offer executive saloons and SUVs with chauffeurs for conferences, VIP guests and protocol.']] },
  { slug: '4x4-safari', h1: '4x4 & safari car hire in Kenya', crumb: '4x4 & safari', q: 'kind=hire&bodies=SUV,Pickup',
    title: '4x4 & Safari Car Hire Kenya: Land Cruiser, Prado & Safari Vans', desc: '4x4 and safari car hire in Kenya: Land Cruiser, Prado, rooftop tent campers and pop-up roof safari vans for the Maasai Mara, Amboseli, Tsavo, Samburu and Nakuru.',
    intro: 'Heading to the Maasai Mara, Amboseli, Tsavo, Samburu, Lake Nakuru or Mount Kenya? Hire a 4x4 or safari vehicle for self drive or with a driver-guide, from owners and car hire companies.',
    body: `<h2>Safari vehicles you can hire</h2><ul><li><b>Toyota Land Cruiser:</b> hardtop, extended and pop-up roof safari Land Cruisers, the standard in the parks.</li><li><b>Toyota Prado and Fortuner, Land Rover Discovery:</b> comfortable self drive 4x4s for families.</li><li><b>Rooftop tent and camper 4x4s:</b> for camping safaris and overland trips.</li><li><b>Pop-up roof safari vans:</b> Toyota Hiace tour vans for groups on a budget.</li></ul>
<h2>Self drive safari tips</h2><ul><li>Choose a real 4x4 with good ground clearance for the Mara, Samburu and Amboseli in the rains.</li><li>Ask for a spare tyre, jack, recovery gear and a roof rack.</li><li>Confirm the car is allowed off tarmac and in national parks, and check the mileage limit (or unlimited mileage).</li><li>Carry park fees for the car as well as yourselves.</li></ul>
<h2>Cross border and one way hire</h2><p>Some owners allow trips to Tanzania and Uganda with the right permits and insurance, and some offer one way hire, for example Nairobi to Mombasa. Ask before you book, as not all owners allow it.</p>
<h2>Typical 4x4 rates</h2>${rateTable(['suv', 'prado', 'v8', 'van'])}`,
    faq: [['Can I self drive in the Maasai Mara?', 'Yes, with a capable 4x4. Many visitors self drive to the Mara, Amboseli and Nakuru. In the rains, roads in the reserves get very muddy, so a Land Cruiser or Prado is the safest choice.'],
      ['Can I take a hire car from Kenya to Tanzania or Uganda?', 'Only if the owner allows it and provides the cross-border documents and insurance (COMESA yellow card). Ask before booking.'],
      ['Do safari car hires have unlimited mileage?', 'Some do and some set a daily limit. Confirm it in writing, because safaris cover long distances.']] },
  { slug: 'vans-and-buses', h1: 'Van, minibus & bus hire in Nairobi', crumb: 'Vans & buses', q: 'kind=hire&bodies=Van,Bus,MPV',
    title: 'Van & Bus Hire Nairobi: 7, 14, 22, 33 & 45 Seaters', desc: 'Van and bus hire in Nairobi and Kenya: Noah and Voxy 7-seaters, 14-seater Hiace, Rosa 22 to 33-seater buses and coaches for school trips, church events, weddings and airport shuttles.',
    intro: 'Moving a family, a team or a whole group? Hire a 7–8 seater, a 14-seater van, a Rosa minibus or a coach, usually with a driver, for school trips, church events, team building, weddings, conferences and airport shuttles.',
    body: `<h2>Group vehicles by size</h2><div class="spec-table-wrap"><table class="spec-table"><thead><tr><th>Seats</th><th>Typical vehicles</th><th>Best for</th></tr></thead><tbody>
<tr><td>7–8</td><td>Toyota Noah, Voxy, Nissan Serena</td><td>Families, airport runs</td></tr>
<tr><td>7 (luxury)</td><td>Toyota Alphard, Vellfire, Mercedes V-Class</td><td>VIP guests, weddings</td></tr>
<tr><td>14–18</td><td>Toyota Hiace, Nissan Caravan, Mercedes Sprinter</td><td>Tours, church and office trips</td></tr>
<tr><td>22–33</td><td>Toyota Coaster, Mitsubishi Rosa, Isuzu NQR</td><td>Schools, weddings, team building</td></tr>
<tr><td>45–51</td><td>Coaches</td><td>Large groups, long trips</td></tr></tbody></table></div>
<h2>Booking tips</h2><ul><li>Give the number of people and the luggage, the route and any overnight stops.</li><li>Confirm the driver is included, and who pays fuel, tolls and the driver's accommodation.</li><li>For school trips, ask for a vehicle with seat belts and a licensed PSV driver.</li></ul>`,
    faq: [['How much is 14-seater van hire in Nairobi?', 'A 14-seater Hiace with a driver usually costs from about KES 8,000 to 13,000 a day within Nairobi, more for long trips. Compare the listings and ask for a quote for your route.'],
      ['Can I hire a bus for a school trip?', 'Yes. Rosa and Coaster buses (22 to 33 seaters) and larger coaches are available with drivers for school trips, church events and team building.'],
      ['Can I hire a van for an airport shuttle?', 'Yes. Vans are popular for JKIA and SGR shuttles for families, conferences and tour groups.']] },
  { slug: 'long-term', h1: 'Monthly & long term car hire in Nairobi', crumb: 'Long term hire', q: 'kind=hire',
    title: 'Monthly & Long Term Car Hire Nairobi | Car Leasing Kenya', desc: 'Monthly car hire, long term rental and car leasing in Nairobi and Kenya for expats, diplomats, NGOs, companies and projects. Lower rates than daily hire; compare owners.',
    intro: 'Need a car for weeks or months? Long term car hire costs much less per day than daily hire, with no loan, insurance or servicing to worry about. It suits expats and new arrivals, diplomats, NGOs, field projects and companies.',
    body: `<h2>Who uses long term car hire</h2><ul><li><b>Expats and people relocating</b> while they settle in or before buying a car.</li><li><b>Diplomats and UN staff</b> around Gigiri, Runda and Westlands.</li><li><b>NGOs and projects</b> needing field 4x4s and pickups upcountry.</li><li><b>Companies</b> that prefer to lease than buy a fleet.</li></ul>
<h2>What to agree for monthly hire</h2><ul><li>The monthly rate and the mileage allowance per month</li><li>Who pays for servicing, tyres and repairs, and what happens if the car breaks down (a replacement car)</li><li>Insurance cover and the excess</li><li>Notice period to end the hire early</li></ul>
<h2>Weekly hire</h2><p>For one to three weeks, ask for a weekly rate. It is usually much cheaper than paying day by day.</p>`,
    faq: [['How much is monthly car hire in Nairobi?', 'A small car such as a Vitz is often hired for a monthly rate far below 30 times the daily rate. Ask owners for a monthly price; SUVs and 4x4s cost more.'],
      ['Is long term car hire better than buying?', 'For a few months, yes: no deposit for a purchase, no loan, and servicing and insurance are usually included. For several years, buying is often cheaper.'],
      ['Can companies lease cars long term?', 'Yes. Owners and car hire companies lease saloons, SUVs, vans and pickups to companies and NGOs by the month.']] },
  { slug: 'corporate-events', h1: 'Corporate, event & funeral car hire in Kenya', crumb: 'Corporate & events', q: 'kind=hire',
    title: 'Corporate & Event Car Hire Kenya: Conferences, VIP, Funerals', desc: 'Corporate car hire in Nairobi and Kenya for executives, conferences, VIP guests and events, plus funeral escort cars and hearses. Saloons, SUVs, vans and buses with drivers.',
    intro: 'Cars, vans and buses with drivers for companies, conferences, VIP and diplomatic guests, product launches and events, and respectful transport for funerals, including escort cars and hearses.',
    body: `<h2>Corporate car hire</h2><p>Executive saloons and SUVs with chauffeurs for visiting directors and VIP guests, vans and shuttle buses for conferences and team building, and pickups for site and construction work. Ask for a corporate account with monthly invoicing.</p>
<h2>Events</h2><p>Conferences, launches, concerts and sports events often need several vehicles at once. Share the dates, the number of guests and the venues, and confirm drivers, fuel and waiting time.</p>
<h2>Funeral transport</h2><p>Hearse vans, escort cars and buses for family and mourners, including long trips upcountry. Agree the route, the overnight stops and the timeline with the owner in advance.</p>`,
    faq: [['Can I hire several cars for a conference in Nairobi?', 'Yes. Contact a few owners or car hire companies with your dates and numbers; some can supply a full fleet with drivers.'],
      ['Can I hire a hearse in Nairobi?', 'Yes. Some owners offer hearse vans and funeral escort cars, including for trips upcountry.'],
      ['Do corporate hires come with invoices?', 'Car hire companies usually issue invoices and receipts. Ask for a quotation and invoice before you pay.']] },
  { slug: 'uber-bolt', h1: 'Car hire for Uber & Bolt in Nairobi', crumb: 'Uber & Bolt', q: 'kind=hire&bodies=Sedan,Hatchback,Station Wagon',
    title: 'Car Hire for Uber & Bolt Nairobi: Weekly Rental Cars', desc: 'Rent a car for Uber, Bolt and Little in Nairobi: weekly car hire and leases for ride-hailing drivers, with Uber X and Comfort eligible cars. Compare terms and WhatsApp the owner.',
    intro: 'Drive for Uber, Bolt or Little without buying a car. Owners in Nairobi rent out ride-hailing ready cars by the week, such as the Toyota Axio, Fielder, Vitz, Note and Demio.',
    body: `<h2>How ride-hailing car hire works</h2><p>You pay the owner a fixed amount each week and keep the rest of your earnings after fuel. Some owners offer <b>work to own</b> deals, where after an agreed period the car becomes yours.</p>
<h2>What to check</h2><ul><li>The car meets the app's rules for your category (Uber X, Comfort or Bolt) on year, doors and condition.</li><li>It has <b>PSV insurance</b> and the papers the app asks for, and who pays for the inspection.</li><li>Who pays for servicing, tyres and repairs, and what happens if the car is off the road.</li><li>The weekly amount, the deposit, and the notice to end the deal.</li></ul>
<p>Want to buy instead? See the <a href="/used-cars/best-cars-for-uber-bolt-kenya/">best cars for Uber and Bolt in Kenya</a>.</p>`,
    faq: [['How much is weekly car hire for Uber in Nairobi?', 'It depends on the car and who pays servicing. Small saloons and hatchbacks are the cheapest. Agree the weekly amount and terms in writing.'],
      ['Which cars can I use for Uber in Kenya?', 'Uber and Bolt set minimum year and condition rules that change over time. Four-door saloons and hatchbacks such as the Axio, Fielder, Note and Vitz are common. Check the current rules in the app.'],
      ['Does a car for Uber need PSV insurance?', 'Yes. Ride-hailing cars should have PSV (commercial) insurance. Confirm the car has it before you start driving.']] },
  { slug: 'pickups-trucks', h1: 'Pickup, lorry & cargo van hire in Nairobi', crumb: 'Pickups & trucks', q: 'kind=hire&bodies=Pickup,Truck,Van',
    title: 'Pickup, Canter & Lorry Hire Nairobi: Moving & Construction', desc: 'Pickup truck hire, double cab hire, canter lorry hire, moving trucks and cargo vans in Nairobi and Kenya for house moves, deliveries and construction sites.',
    intro: 'Hire a pickup, a double cab, a canter lorry or a cargo van for house moves, deliveries, events and construction sites, self drive or with a driver and loaders.',
    body: `<h2>Which vehicle do you need?</h2><ul><li><b>Pickup or double cab</b> (Toyota Hilux, Ford Ranger, Isuzu D-Max): site visits, small loads and rough roads.</li><li><b>Cargo van</b> (Toyota Hiace, Nissan Caravan): deliveries and small house moves.</li><li><b>Canter lorry</b> (Mitsubishi Canter, Isuzu NKR/NQR): house moves and bulk goods.</li><li><b>Larger lorries</b> (Isuzu FRR/FVR, FAW): construction materials and long hauls.</li><li><b>Refrigerated vans</b> for fresh produce and events.</li></ul>
<h2>For house moves</h2><p>Ask whether loaders and packing are included, how many trips are allowed, and agree the price for the full move, not just the vehicle.</p>
<h2>Typical rates</h2>${rateTable(['pickup', 'van', 'truck', 'bus'])}`,
    faq: [['How much is pickup hire in Nairobi?', 'A pickup or double cab usually costs from about KES 6,000 a day; lorries are priced per trip or per day depending on size and distance.'],
      ['Can I hire a canter for moving house in Nairobi?', 'Yes. Owners hire out canters with a driver, and many can provide loaders. Agree a price for the whole move.'],
      ['Can I hire a double cab for a construction site?', 'Yes, by the day, week or month. Ask about long-term rates for projects.']] },
  { slug: 'requirements', h1: 'Car hire requirements in Kenya: documents, deposit & insurance', crumb: 'Requirements', q: 'kind=hire',
    title: 'Car Hire Requirements in Kenya: Documents, Deposit & Insurance', desc: 'What you need to hire a car in Kenya: driving licence, ID or passport, International Driving Permit, deposit, insurance and excess, mileage and fuel rules, and how to book safely.',
    intro: 'Everything you need to hire a car in Kenya, whether self drive or with a driver: documents, deposit, insurance, mileage and fuel rules, and how to book and pay safely.',
    body: `<h2>Documents needed to hire a car</h2>${HIRE_DOCS}
<h2>Deposit and payment</h2><p>Self drive hire usually needs a refundable deposit, returned after the car comes back undamaged with the agreed fuel. Many owners in Kenya do not need a credit card: you can pay the deposit and hire charge by M-Pesa or bank transfer. Some owners offer pay on delivery.</p>
<h2>Insurance and excess</h2><p>A hire car should be comprehensively insured for hire. Ask what the <b>excess</b> is (the amount you pay if the car is damaged), whether there is a zero excess option, and what is not covered, such as off-road damage or tyres.</p>
<h2>Mileage, fuel and extras</h2><ul><li>Ask for unlimited mileage, or the daily limit and the cost per extra km.</li><li>Agree the fuel policy, usually full to full.</li><li>Ask for extras you need: baby seat, roof rack, GPS or phone holder.</li></ul>
<h2>Booking and staying safe</h2>${HIRE_SAFE}`,
    faq: [['What documents do I need to hire a car in Kenya?', 'A valid driving licence and your national ID, or for visitors a passport, your licence and an International Driving Permit. Many owners also ask for a deposit.'],
      ['Can I hire a car without a credit card in Kenya?', 'Yes. Most owners take M-Pesa or a bank transfer for the deposit and hire charge.'],
      ['What is the minimum age to hire a car in Kenya?', 'Many owners ask that self drive renters are at least 23 to 25 years old and have held a licence for a couple of years. It varies by owner.']] },
  { slug: 'prices', h1: 'Car hire prices in Nairobi: daily, weekly & monthly rates', crumb: 'Prices', q: 'kind=hire&sort=price_asc',
    title: 'Car Hire Price List Nairobi 2026: Daily, Weekly & Monthly Rates', desc: 'How much it costs to hire a car in Nairobi and Kenya: typical daily rates for the Vitz, Demio, Axio, Premio, Harrier, CX-5, Prado TX, Alphard, Range Rover and more.',
    intro: 'How much does it cost to hire a car in Nairobi? Here are typical daily rates by car class, followed by live prices from owners and car hire companies.',
    body: `<h2>Typical daily rates in Nairobi</h2>${rateTable()}
<h2>What changes the price</h2><ul><li><b>Length of hire:</b> weekly and monthly rates are lower per day.</li><li><b>Self drive or with driver:</b> a driver adds a daily fee, and their meals and accommodation on long trips.</li><li><b>Season:</b> December, Easter and long weekends cost more.</li><li><b>Mileage and area:</b> trips upcountry or to the parks may cost more than town use.</li><li><b>Delivery:</b> delivery to JKIA, your home or hotel may be charged.</li></ul>`,
    faq: [['How much is it to hire a car in Nairobi per day?', 'From about KES 2,500 a day for a small car such as a Vitz, about KES 3,500 to 5,500 for a saloon, KES 6,000 to 10,000 for a compact SUV and KES 10,000 to 16,000 for a Prado. Luxury cars cost more.'],
      ['How much is a Prado for hire per day in Nairobi?', 'A Toyota Prado TX usually costs about KES 10,000 to 16,000 a day depending on the year and whether a driver is included.'],
      ['Is monthly car hire cheaper?', 'Yes. Monthly rates are usually much lower per day than daily hire. Ask owners for a monthly price.']] },
];

// Popular cars for hire: one page each, built from the car data
const HIRE_MODELS = [
  ['toyota-vitz', 'small'], ['mazda-demio', 'small'], ['honda-fit', 'small'], ['toyota-passo', 'small'], ['nissan-note', 'small'],
  ['toyota-corolla-axio', 'saloon'], ['toyota-corolla-fielder', 'saloon'], ['toyota-premio', 'saloon'], ['toyota-allion', 'saloon'],
  ['toyota-mark-x', 'exec'], ['toyota-crown', 'exec'], ['mercedes-benz-c-class', 'exec'], ['mercedes-benz-e-class', 'exec'], ['mercedes-benz-s-class', 'v8'],
  ['toyota-harrier', 'suv'], ['mazda-cx-5', 'suv'], ['toyota-rav4', 'suv'], ['subaru-forester', 'suv'], ['nissan-x-trail', 'suv'],
  ['toyota-land-cruiser-prado', 'prado'], ['toyota-fortuner', 'prado'], ['land-rover-discovery', 'prado'],
  ['toyota-land-cruiser-200', 'v8'], ['land-rover-range-rover-sport', 'v8'], ['mercedes-benz-g-class', 'v8'], ['bmw-x5', 'v8'], ['volkswagen-touareg', 'prado'],
  ['toyota-noah', 'mpv'], ['toyota-voxy', 'mpv'], ['nissan-serena', 'mpv'], ['toyota-alphard', 'lux'], ['toyota-vellfire', 'lux'],
  ['toyota-hiace', 'van'], ['toyota-hilux', 'pickup'], ['ford-ranger', 'pickup'],
];
// Every other model in the guide gets a hire page too, with a rate class from its body type and price
const hireClass = (c) => {
  const p = c.priceFrom;
  if (p >= 25 && !['Truck', 'Bus'].includes(c.body)) return 'super';
  switch (c.body) {
    case 'Hatchback': return p > 4 ? 'exec' : 'small';
    case 'Sedan': return p < 2.6 ? 'saloon' : p < 12 ? 'exec' : 'v8';
    case 'Station Wagon': return p < 4 ? 'saloon' : 'exec';
    case 'SUV': return p < 4.5 ? 'suv' : p < 12 ? 'prado' : 'v8';
    case 'MPV': return p > 5.5 ? 'lux' : 'mpv';
    case 'Van': return 'van';
    case 'Bus': return 'bus';
    case 'Pickup': return 'pickup';
    case 'Truck': return 'truck';
    default: return p > 15 ? 'v8' : 'exec';
  }
};
const hireList = (cars) => [...HIRE_MODELS, ...cars.filter((c) => !HIRE_MODELS.some(([s]) => s === c.slug)).map((c) => [c.slug, hireClass(c)])];
const USE = {
  small: 'town driving, errands, students and anyone on a budget; it is cheap to hire and very cheap on fuel',
  saloon: 'business trips, families and upcountry travel; it is comfortable, roomy and economical',
  exec: 'executives, corporate guests and weddings; it is a comfortable, smart car, often hired with a chauffeur',
  suv: 'families, weekend getaways and rougher roads; it has more space and ground clearance than a saloon',
  prado: 'safaris, upcountry trips and rough roads, with space for a family and luggage',
  v8: 'VIP and protocol transport, weddings and luxury travel, usually with a chauffeur',
  mpv: 'families and small groups, airport runs and trips upcountry with luggage',
  lux: 'VIP guests, weddings and executive airport transfers, with lounge-style seats',
  truck: 'moving goods, building materials, house moves and farm produce, usually with a driver',
  bus: 'school trips, church groups, weddings, staff transport and tours, with a driver',
  super: 'weddings, VIP arrivals and once-in-a-lifetime occasions, always with a professional chauffeur',
  van: 'tours, group transport, school and church trips, usually with a driver',
  pickup: 'construction sites, farms, moving goods and rough roads',
};

// ---------------------------------------------------------------- sell your car topics
const SELL = [
  { slug: 'sell-my-car-fast', h1: 'Sell my car fast in Nairobi & Kenya', crumb: 'Sell fast',
    title: 'Sell My Car Fast in Nairobi & Kenya: Cash Buyers, No Commission', desc: 'How to sell your car fast in Nairobi and Kenya, even within days: list it online for buyers to WhatsApp you, price it right, and get paid safely. No commission.',
    intro: 'Need to sell your car quickly, whether you are relocating, leaving Kenya, upgrading or need cash urgently? The fastest way is to put it in front of serious buyers at the right price. Here is how.',
    body: `<h2>The fastest way to sell a car in Kenya</h2><ol><li><b>Price it to sell:</b> check similar cars for sale and set your price slightly below the average. Overpriced cars sit for weeks.</li><li><b>List it online today</b> with 8 to 12 clear photos. On <a href="/sell-your-car/">${'Buy Car in Kenya'}</a> buyers WhatsApp or call you directly, with no commission.</li><li><b>Have your papers ready:</b> logbook, ID, KRA PIN and service records.</li><li><b>Answer quickly</b> and make the car easy to view.</li></ol>
<h2>Cash buyers and dealers vs selling privately</h2><p>Dealers, car yards and "we buy any car" cash buyers can pay within a day, but usually well below market value. Selling privately takes a little longer but gets you more. Consignment (leaving the car at a yard to sell) is in between: you pay a commission and wait.</p>
<h2>Selling fast because you are relocating</h2><p>Expats and people leaving Kenya should start the sale a few weeks before they fly, agree a handover date with the buyer, and complete the NTSA transfer before leaving.</p>
<h2>Selling in your area</h2><p>Buyers search by town, so set your exact location: Westlands, Kilimani, Karen, Lavington, Langata, Kasarani, Syokimau, Ruaka, South B and C, Kitengela, Rongai, Thika, Kiambu, Mombasa, Kisumu, Nakuru or Eldoret.</p>`,
    faq: [['How can I sell my car fast in Nairobi?', 'Price it slightly below similar cars, list it online with good photos, have the logbook and papers ready and reply to buyers quickly. A well priced car often sells within days.'],
      ['Can I sell my car within 24 hours?', 'Only usually to a dealer or cash buyer at a lower price. Selling privately at a fair price usually takes a few days to a couple of weeks.'],
      ['Is there commission when selling on Buy Car in Kenya?', 'No. You pay a small listing fee from KSh 450 and keep the full sale price. Buyers contact you directly.']] },
  { slug: 'trade-in', h1: 'Car trade-in in Nairobi: trade in & top up', crumb: 'Trade-in',
    title: 'Car Trade-In Nairobi & Kenya: Trade In and Top Up', desc: 'How car trade-ins work in Nairobi and Kenya: trade in your car and top up for a newer or bigger one, trade in with a loan, and how to get a better deal than the yard offers.',
    intro: 'Trading in means a dealer or car yard takes your car as part payment for another, and you top up the difference. It is quick, but you can often get more by selling privately first. Here is how to decide.',
    body: `<h2>How a trade-in works</h2><ol><li>The yard values your car (usually below what a private buyer would pay).</li><li>You agree the price of the car you want.</li><li>You pay the difference (the top up) in cash or with financing.</li><li>The logbooks are transferred both ways through NTSA.</li></ol>
<h2>Get a better trade-in deal</h2><ul><li>Know your car's market value first: compare <a href="/used-cars/">similar cars for sale</a>.</li><li>Negotiate the two prices separately: what they pay for yours and what you pay for theirs.</li><li>Get offers from more than one yard (Ngong Road, Kiambu Road, Mombasa Road and Thika Road have many).</li><li>Or list your car privately for a week first; you may get much more.</li></ul>
<h2>Trading in a car that has a loan</h2><p>You can trade in a financed car if the loan is cleared as part of the deal: the yard or new lender pays off your loan, and the lender releases the logbook. Get the settlement figure from your lender first.</p>
<h2>Swapping cars</h2><p>Some owners swap cars directly, for example a bigger car for a smaller one plus cash. Inspect both cars and transfer both logbooks properly.</p>`,
    faq: [['Is it better to trade in or sell my car privately?', 'Selling privately usually gets more money; a trade-in is faster and easier. If you have time, list privately first.'],
      ['Can I trade in a locally used car for a foreign used one?', 'Yes. Many Nairobi car yards accept locally used cars as part payment for foreign used (freshly imported) cars.'],
      ['Can I trade in a car that is still on a loan?', 'Yes, if the loan is paid off in the deal and the lender releases the logbook. Ask your lender for the settlement amount.']] },
  { slug: 'damaged-accident-cars', h1: 'Sell a damaged, accident or non-running car in Kenya', crumb: 'Damaged cars',
    title: 'Sell a Damaged, Accident or Scrap Car for Cash in Kenya', desc: 'How to sell a damaged, accident, non-running, high mileage or scrap car in Nairobi and Kenya: be honest, price for the repairs, reach mechanics and project buyers, and transfer it legally.',
    intro: 'Accident damaged, not running, very high mileage or written off? There are buyers for these cars too: mechanics, people looking for a project car, and buyers who want spare parts. Here is how to sell one fairly.',
    body: `<h2>Who buys damaged cars</h2><ul><li><b>Mechanics and garages</b> who repair and resell.</li><li><b>Project car buyers</b> looking for a cheap fixer upper.</li><li><b>Spare parts buyers</b> for popular models such as Toyota, Nissan, Mazda and Subaru.</li><li><b>Scrap dealers</b> for cars beyond repair.</li></ul>
<h2>How to price it</h2><p>Start from the value of the same car in good condition, then subtract a realistic repair quote from a mechanic. Be honest about the damage in your listing: state the accident history, what works and what does not, and include clear photos of the damage.</p>
<h2>Insurance write-offs</h2><p>If an insurer has written the car off, check what they have recorded with NTSA and whether the car can be legally repaired and driven again, and tell the buyer.</p>
<h2>Transfer it legally</h2><p>Even a scrap car should be transferred through NTSA so you are not liable for it later. Keep a signed sale agreement and a copy of the buyer's ID.</p>`,
    faq: [['Can I sell a car that does not run?', 'Yes. Price it for the repairs, describe the fault honestly and target mechanics and project buyers.'],
      ['Should I fix my car before selling?', 'Fix small, cheap faults that put buyers off. For major damage, it is usually better to sell as is and let the buyer repair it.'],
      ['Do I need to transfer a scrap car with NTSA?', 'Yes. Transfer ownership so you are not responsible for the car after the sale.']] },
  { slug: 'sell-car-with-loan', h1: 'Sell a car with a bank loan or logbook loan in Kenya', crumb: 'Car with a loan',
    title: 'Sell a Car With a Bank Loan or Logbook Loan in Kenya', desc: 'How to sell a financed car in Kenya: get the settlement figure, let the buyer pay the lender, get the logbook released and transfer ownership safely through NTSA.',
    intro: 'If your car is on asset finance or a logbook loan, the lender holds the logbook or is joint owner, so you cannot simply hand it over. You can still sell it, if the loan is paid off as part of the sale.',
    body: `<h2>Steps to sell a financed car</h2><ol><li>Ask your lender for the <b>settlement amount</b> (the full balance to clear the loan today).</li><li>Agree the price with the buyer and write the steps in the sale agreement.</li><li>The buyer pays the settlement amount to the lender, and the rest to you.</li><li>The lender issues a release letter and removes its interest from the logbook.</li><li>You and the buyer complete the NTSA transfer on eCitizen.</li></ol>
<h2>If the buyer is also using a loan</h2><p>Their lender can pay your lender directly. It takes longer, so agree the timeline and who holds the car until the money moves.</p>
<h2>Logbook loans</h2><p>With a logbook loan the lender has a caveat on the car. Clear the loan first, or let the buyer pay the lender, and make sure the caveat is lifted before the transfer.</p>`,
    faq: [['Can I sell my car before finishing the loan?', 'Yes. The loan must be paid off from the sale, and the lender releases the logbook so ownership can be transferred.'],
      ['Who pays the lender when selling a financed car?', 'Usually the buyer pays the settlement amount straight to the lender, and the balance to you. Put this in the sale agreement.'],
      ['Can I sell a car with a logbook loan?', 'Yes, but the logbook loan and caveat must be cleared before ownership can move to the buyer.']] },
  { slug: 'car-sale-agreement-kenya', h1: 'Car sale agreement in Kenya: what to include', crumb: 'Sale agreement',
    title: 'Car Sale Agreement Kenya: Template, Witnesses & What to Include', desc: 'What a car sale agreement in Kenya should include: buyer and seller details, vehicle details, price and payment, handover, condition, witnesses and signatures. Free template outline.',
    intro: 'A written car sale agreement protects both the buyer and the seller. It does not need a lawyer for a simple private sale, but it must include the right details. Use this outline.',
    body: `<h2>What to include</h2><ol><li><b>Seller and buyer:</b> full names, ID numbers, KRA PINs, phone numbers and addresses.</li><li><b>The car:</b> make, model, year, colour, registration number, chassis number and engine number.</li><li><b>Price and payment:</b> the agreed price, how it is paid (bank transfer, banker's cheque, M-Pesa) and when.</li><li><b>Handover:</b> date and time, and that the car is sold as seen, with the mileage at handover.</li><li><b>Logbook transfer:</b> that the seller starts the NTSA transfer and the buyer accepts it, and who pays the transfer fee.</li><li><b>Loans or caveats:</b> how any loan is cleared.</li><li><b>Liability:</b> that the buyer is responsible for the car (fines, accidents) from the handover time.</li><li><b>Signatures and witnesses:</b> both parties sign and date, ideally with one witness each.</li></ol>
<h2>Witnesses and lawyers</h2><p>A witness for each side adds protection. For expensive cars, or if a loan or company is involved, an advocate can draft or check the agreement.</p>
<h2>Paying safely</h2><p>Use RTGS or bank transfer and confirm the money has cleared, or a banker's cheque you verify with the issuing bank. For large amounts, some buyers use an escrow service.</p>`,
    faq: [['Is a car sale agreement required in Kenya?', 'It is strongly recommended. It records the price, the handover time and who is responsible for the car, which protects both sides.'],
      ['Do I need a lawyer for a car sale agreement?', 'Not for a simple private sale. For an expensive car, a loan or a company sale, an advocate is worth it.'],
      ['How many witnesses does a car sale agreement need?', 'There is no fixed rule, but one witness for the buyer and one for the seller is good practice.']] },
  { slug: 'ntsa-logbook-transfer', h1: 'NTSA logbook transfer in Kenya: steps, fees & time', crumb: 'NTSA transfer',
    title: 'NTSA Logbook Transfer Kenya: eCitizen Steps, Fee & How Long', desc: 'How to transfer car ownership in Kenya on the NTSA eCitizen portal: seller and buyer steps, the transfer fee, how long it takes, duplicate logbooks, forced transfers and motor vehicle searches.',
    intro: 'Car ownership in Kenya is transferred online on the NTSA portal on eCitizen. Here is how it works for the seller and the buyer, and what to do if the logbook is lost.',
    body: `<h2>Before you transfer: run a motor vehicle search</h2><p>On eCitizen (NTSA), search the registration number to confirm the registered owner and whether there is a caveat, such as a bank loan. Compare the chassis and engine numbers with the logbook and the car.</p>
<h2>Transfer steps</h2><ol><li>The <b>seller</b> logs in to eCitizen, opens the NTSA service, chooses the vehicle and starts the transfer to the buyer's ID or KRA PIN.</li><li>The <b>buyer</b> logs in and accepts the transfer.</li><li>The transfer fee shown on the portal is paid.</li><li>NTSA processes the transfer and the new logbook is issued in the buyer's name.</li></ol>
<p>Fees and processing times are set by NTSA and change from time to time, so check the current fee on the portal.</p>
<h2>Lost logbook and duplicates</h2><p>If the logbook is lost, the registered owner applies for a duplicate through NTSA on eCitizen before selling.</p>
<h2>Forced transfer</h2><p>If the seller cannot or will not complete the transfer (for example they have died or cannot be found), the buyer may need a forced transfer through NTSA with supporting documents such as the sale agreement and a court order or police abstract. An advocate can help.</p>`,
    faq: [['How long does an NTSA logbook transfer take?', 'Once both parties complete their steps and the fee is paid, the transfer is processed by NTSA; times vary. Check the status on eCitizen.'],
      ['How much is the car transfer fee in Kenya?', 'The fee is shown on the NTSA portal on eCitizen when you start the transfer. Check it there, as fees change.'],
      ['Can I buy a car without a logbook?', 'It is risky: without the logbook, ownership cannot be transferred and the car may have a loan or be stolen. Insist on the logbook or a duplicate from NTSA.']] },
  { slug: 'sell-car-safely', h1: 'How to sell a car safely in Kenya', crumb: 'Sell safely',
    title: 'Sell a Car Safely in Kenya: Avoid Scams, Get Paid Securely', desc: 'How to sell your car safely in Kenya: spot fake buyers and scams, safe test drives, verified payment by RTGS, banker\'s cheque or M-Pesa, and when to hand over the keys and logbook.',
    intro: 'Most buyers are genuine, but car sellers in Kenya are targeted by scams. Follow these steps to sell safely and get paid in full.',
    body: `<h2>Common scams to avoid</h2><ul><li><b>Fake payment messages:</b> an SMS that looks like M-Pesa or a bank alert. Check your actual balance or statement.</li><li><b>Overpayment:</b> a "buyer" sends too much and asks for a refund before their payment bounces.</li><li><b>Fake banker's cheques:</b> confirm with the issuing bank before releasing the car.</li><li><b>Test drive theft:</b> never let a stranger test drive alone.</li><li><b>Agents asking for fees</b> to "find a buyer".</li></ul>
<h2>Safe viewing and test drives</h2><p>Meet in a public place in daylight, keep the logbook at home, go on the test drive with the buyer and take a photo of their ID and driving licence.</p>
<h2>Getting paid</h2><ul><li><b>RTGS or bank transfer:</b> wait until the money is in your account.</li><li><b>Banker's cheque:</b> verify it with the issuing bank.</li><li><b>M-Pesa:</b> fine for deposits and smaller amounts; check your M-Pesa balance, not the SMS.</li><li><b>Escrow:</b> for large amounts, an escrow service or the bank can hold the money until handover.</li></ul>
<h2>Handover</h2><p>Hand over the car, keys and logbook only after you have been paid in full and signed the sale agreement, then start the NTSA transfer straight away.</p>`,
    faq: [['What is the safest way to receive payment for a car in Kenya?', 'A bank transfer (RTGS) that has cleared into your account, or a banker\'s cheque you have verified with the issuing bank.'],
      ['Should I accept M-Pesa for a car sale?', 'For deposits and smaller amounts, yes, but confirm the money in your M-Pesa balance, not from an SMS.'],
      ['When should I hand over the logbook?', 'Only after you have been paid in full and both of you have signed the sale agreement.']] },
];

// ---------------------------------------------------------------- buying & money guides
const GUIDES = [
  { slug: 'logbook-loans-kenya', h1: 'Logbook loans in Kenya', crumb: 'Logbook loans',
    title: 'Logbook Loans Kenya: How They Work, Interest & Risks', desc: 'How logbook loans work in Kenya: borrowing against your car, typical requirements, interest and fees, trackers, older cars, M-Pesa disbursement, refinancing and the risks.',
    intro: 'A logbook loan lets you borrow money using a car you own as security. The lender records an interest on the logbook and you keep driving the car while you repay. They are fast, but often expensive.',
    body: `<h2>How a logbook loan works</h2><ol><li>The lender values your car and offers a percentage of its value.</li><li>You sign the agreement; the lender is recorded on the logbook or registers a caveat with NTSA, and may fit a tracker.</li><li>The money is paid to your bank or M-Pesa, often within a day or two.</li><li>You repay monthly; when the loan is cleared, the lender's interest is removed.</li></ol>
<h2>Typical requirements</h2><ul><li>The logbook in your name, your ID and KRA PIN</li><li>Comprehensive insurance on the car</li><li>Bank or M-Pesa statements to show you can repay</li><li>A valuation of the car; some lenders take older cars, at a lower amount</li></ul>
<h2>Costs and risks</h2><p>Compare the <b>total cost</b>: interest, processing fees, valuation, tracking and insurance. If you fall behind, the lender can repossess and auction the car. Borrow only what you can repay, and read the agreement carefully.</p>
<h2>Refinancing</h2><p>Some lenders will refinance an existing logbook loan or a top-up. Check that the new loan is actually cheaper overall.</p>`,
    faq: [['How fast can I get a logbook loan in Nairobi?', 'Many lenders disburse within one to two working days after valuation and paperwork, some the same day.'],
      ['Can I get a logbook loan without a tracker?', 'Some lenders do not require a tracker for smaller loans; many do. Ask each lender.'],
      ['Can I sell a car with a logbook loan?', 'Yes, once the loan is cleared, usually from the buyer\'s payment. See <a href="/sell-your-car/sell-car-with-loan/">selling a car with a loan</a>.']] },
  { slug: 'bank-car-loans-kenya', h1: 'Car loans & asset finance from banks in Kenya', crumb: 'Bank car loans',
    title: 'Car Loans & Asset Finance Kenya: Banks, SACCOs, Deposit & Rates', desc: 'How car loans and asset finance work with Kenyan banks and SACCOs: deposits of 10 to 20 percent, requirements for employed and self-employed buyers, foreigners and diaspora, and how to compare rates.',
    intro: 'Most car buyers in Kenya use asset finance from a bank, a SACCO or a finance company. You pay a deposit, the lender pays the seller, and you repay monthly while the lender co-owns the car.',
    body: `<h2>Where to get car finance</h2><ul><li><b>Banks:</b> most major Kenyan banks (for example Equity, KCB, NCBA, Co-op, Stanbic and Absa) offer asset finance for new, foreign used and locally used cars.</li><li><b>SACCOs:</b> members can often borrow against their savings at good rates.</li><li><b>Microfinance and finance companies:</b> faster, but usually dearer.</li><li><b>Dealer and in-house finance:</b> see <a href="/used-cars/lipa-pole-pole-cars-kenya/">lipa pole pole</a>.</li></ul>
<h2>Deposit and terms</h2><p>Lenders usually want a deposit, commonly around 10 to 20 percent of the price or more, and finance cars up to a maximum age. Terms are typically a few years. A bigger deposit means smaller repayments and less interest.</p>
<h2>Requirements</h2><ul><li>ID and KRA PIN</li><li><b>Employed:</b> payslips and bank statements</li><li><b>Self-employed:</b> business registration, bank and M-Pesa statements, sometimes audited accounts</li><li>A valuation and inspection of the car, comprehensive insurance and often a tracker</li><li><b>Foreigners:</b> a work permit and alien ID; <b>diaspora</b> buyers can apply through banks with diaspora products</li></ul>
<h2>Compare offers properly</h2><p>Compare the total amount you will repay, not just the monthly figure: interest rate, arrangement fees, insurance and tracking. Use the lender's loan calculator and ask about early repayment.</p>`,
    faq: [['How much deposit do I need for a car loan in Kenya?', 'Commonly around 10 to 20 percent of the price or more, depending on the lender, the car\'s age and your income.'],
      ['Can I get a car loan if I am self employed?', 'Yes. Lenders look at your business and bank or M-Pesa statements instead of payslips.'],
      ['Do banks finance locally used cars?', 'Yes, many do, subject to the car\'s age, a valuation and inspection.']] },
  { slug: 'lipa-pole-pole-cars-kenya', h1: 'Lipa pole pole & hire purchase cars in Kenya', crumb: 'Lipa pole pole',
    title: 'Lipa Pole Pole Cars Nairobi: Hire Purchase & Pay Monthly', desc: 'How lipa pole pole and hire purchase car deals work in Nairobi and Kenya: deposits, monthly instalments, in-house dealer finance, buying without a bank and what to check in the agreement.',
    intro: 'Lipa pole pole (pay slowly) and hire purchase let you buy a car with a deposit and monthly instalments, often directly from a dealer or owner without a bank loan.',
    body: `<h2>How lipa pole pole works</h2><ol><li>You pay a deposit, often 30 to 50 percent for in-house deals.</li><li>You take the car and pay monthly instalments for an agreed period.</li><li>The seller keeps the logbook until you finish paying, then transfers it to you.</li></ol>
<h2>What to check in the agreement</h2><ul><li>The <b>total amount</b> you will pay, compared with the cash price</li><li>What happens if you miss a payment, and whether the car can be repossessed</li><li>Who pays insurance, tracking and servicing</li><li>When and how the logbook will be transferred to you</li><li>That the seller actually owns the car: run an NTSA search</li></ul>
<h2>Low monthly instalments</h2><p>For small monthly payments, look at cheaper cars such as the Vitz, Demio, Note or Probox, and a longer term. A bigger deposit always reduces the monthly amount.</p>
<p>Prefer a bank? See <a href="/used-cars/bank-car-loans-kenya/">car loans and asset finance</a>.</p>`,
    faq: [['What is lipa pole pole?', 'Buying a car with a deposit and monthly instalments, usually directly from a dealer or owner, who keeps the logbook until you finish paying.'],
      ['Can I buy a car and pay monthly without a bank?', 'Yes, through in-house dealer finance or a private hire purchase agreement. Read the terms carefully.'],
      ['Who keeps the logbook in hire purchase?', 'The seller or lender keeps it until the last payment, then transfers ownership to you.']] },
  { slug: 'car-insurance-kenya', h1: 'Car insurance in Kenya: comprehensive, third party & PSV', crumb: 'Car insurance',
    title: 'Car Insurance Kenya: Comprehensive vs Third Party, PSV & Prices', desc: 'Car insurance in Kenya explained: comprehensive vs third party, how premiums are worked out, PSV insurance for Uber and Bolt, paying monthly, valuations and tips for cheaper cover.',
    intro: 'Every car on Kenyan roads must have at least third party insurance. Here is how the main types of cover work and how to keep the cost down.',
    body: `<h2>Types of car insurance</h2><ul><li><b>Third party only:</b> the legal minimum; it covers injury or damage you cause to others, not your own car.</li><li><b>Third party, fire and theft:</b> adds cover if your car is stolen or burnt.</li><li><b>Comprehensive:</b> also covers damage to your own car; required by lenders for financed cars.</li><li><b>PSV / commercial:</b> needed for Uber, Bolt, matatus and other cars carrying paying passengers.</li></ul>
<h2>How comprehensive premiums are worked out</h2><p>The premium is usually a percentage of the car's value, plus levies, with extras such as political violence or excess protector. A valuation report may be required. Ask for quotes from several insurers or a broker.</p>
<h2>Paying monthly</h2><p>Some insurers and premium finance companies let you pay in monthly instalments instead of a lump sum.</p>
<h2>Cheaper cover</h2><ul><li>Insure the car for its real market value</li><li>Fit a tracker if the insurer gives a discount</li><li>Compare quotes every renewal</li></ul>`,
    faq: [['Is third party insurance enough in Kenya?', 'It is the legal minimum, but it does not cover damage to your own car. For a valuable or financed car, comprehensive cover is safer and often required.'],
      ['Do Uber and Bolt cars need special insurance?', 'Yes. Cars used for ride-hailing need PSV (commercial) insurance.'],
      ['Can I pay car insurance monthly in Kenya?', 'Yes, with some insurers or through premium finance.']] },
  { slug: 'car-inspection-kenya', h1: 'Pre-purchase car inspection in Kenya', crumb: 'Car inspection',
    title: 'Pre-Purchase Car Inspection Kenya: Checks, Mileage & NTSA Search', desc: 'How to inspect a used car before buying in Kenya: mechanic and diagnostic checks, mileage tampering, chassis number and logbook checks, NTSA motor vehicle search and auction sheet verification.',
    intro: 'An inspection before you pay is the best money you will spend when buying a used car. Here is what to check, and how to verify the paperwork.',
    body: `<h2>Mechanical inspection</h2><ul><li>Get an independent mechanic or an inspection service to check the engine, gearbox, suspension, brakes and underbody.</li><li>Run an <b>OBD2 diagnostic scan</b> for stored fault codes.</li><li>On hybrids, check the hybrid battery health; on CVT cars, check for slipping or jerking.</li><li>Test drive cold and hot, on rough roads and at highway speed.</li></ul>
<h2>Mileage tampering</h2><p>Compare the odometer with service records, NTSA inspection records and, for imports, the Japanese auction sheet or export certificate. Wear on the steering wheel, pedals and seats that does not match low mileage is a warning sign.</p>
<h2>Paperwork checks</h2><ul><li><b>NTSA motor vehicle search</b> on eCitizen: confirm the owner and any caveat or loan.</li><li><b>Chassis and engine numbers:</b> must match the logbook.</li><li><b>Auction sheet</b> for ex-Japan cars: verify the grade, mileage and repairs with the auction house record.</li></ul>
<p>More: <a href="/blog/japanese-car-auction-sheet-guide/">how to read a Japanese auction sheet</a> and <a href="/blog/check-mileage-japanese-cars-kenya/">checking mileage on Japanese cars</a>.</p>`,
    faq: [['How much is a pre-purchase car inspection in Nairobi?', 'Prices vary by garage and service; a basic inspection costs far less than fixing a hidden fault. Ask for a written report.'],
      ['How can I check if a car\'s mileage is real?', 'Compare service records, NTSA records and the auction sheet for imports, and look for wear that does not match the mileage.'],
      ['How do I verify a logbook in Kenya?', 'Run an NTSA motor vehicle search on eCitizen and check the chassis and engine numbers on the car match the logbook.']] },
  { slug: 'best-cars-for-kenya', h1: 'Best cars for Kenyan roads', crumb: 'Best cars for Kenya', models: true,
    title: 'Best Cars for Kenya: Reliable, Low Maintenance & Fuel Efficient', desc: 'The best cars for Kenyan roads: reliable, low maintenance cars with cheap spare parts, good resale value, fuel economy and ground clearance, plus cars to think twice about.',
    intro: 'The best car for Kenya is reliable, cheap to fix, easy to find parts for, good on fuel, high enough for rough roads and easy to resell. These models tick most of the boxes.',
    body: `<h2>What makes a good car for Kenya</h2><ul><li><b>Cheap, available spare parts:</b> Toyota leads, followed by Nissan, Mazda, Honda and Subaru.</li><li><b>Ground clearance:</b> SUVs, crossovers and raised wagons cope better with potholes, bumps and murram.</li><li><b>Fuel economy:</b> small petrol engines and hybrids are cheapest to run.</li><li><b>Resale value:</b> popular Toyotas resell fastest and hold value best.</li></ul>
<h2>Hybrid or petrol?</h2><p>Hybrids such as the Aqua, Axio and Fielder hybrids, Fit hybrid and Vezel use much less fuel in town traffic. The trade-off is the hybrid battery: check its health before buying and budget for an eventual replacement. For mostly highway driving, a petrol car is simpler.</p>
<h2>Cars to think twice about</h2><p>Rare models with expensive or hard to find parts, European cars without a trusted specialist nearby, and any car with a history of CVT gearbox problems that has no service records. They can be great cars, but budget for maintenance.</p>`,
    faq: [['What is the most reliable car in Kenya?', 'Toyotas such as the Axio, Fielder, Premio, Probox, Vitz, RAV4, Hilux and Prado are known for reliability and cheap spare parts.'],
      ['Which cars have the cheapest spare parts in Kenya?', 'Toyota, followed by Nissan, Mazda and Honda, because parts are widely available on Kirinyaga Road and across the country.'],
      ['What is the most fuel efficient car in Kenya?', 'Hybrids such as the Toyota Aqua and Honda Fit Hybrid, and small petrol cars such as the Vitz and Passo, are among the most economical.']] },
  { slug: 'car-comparisons-kenya', h1: 'Popular car comparisons in Kenya', crumb: 'Comparisons',
    title: 'Car Comparisons Kenya: Demio vs Fit, Axio vs Fielder, Prado vs V8', desc: 'Head-to-head comparisons of popular cars in Kenya: Mazda Demio vs Honda Fit, Toyota Axio vs Fielder, Prado vs Land Cruiser V8, Harrier petrol vs hybrid, CX-5 petrol vs diesel and more.',
    intro: 'Choosing between two popular cars? Here are quick, honest comparisons of the matchups Kenyan buyers ask about most.',
    body: `<h2>Mazda Demio vs Honda Fit</h2><p>Both are economical, easy to park hatchbacks. The <b>Fit</b> has a cleverer, roomier cabin and a very frugal hybrid version; the <b>Demio</b> feels sportier to drive and is offered with a diesel engine. Parts for both are easy to find. See <a href="/used-cars/mazda-demio/">Demio for sale</a> and <a href="/used-cars/honda-fit/">Fit for sale</a>.</p>
<h2>Toyota Axio vs Toyota Fielder</h2><p>They share mechanicals. The <b>Axio</b> is a saloon with a separate boot; the <b>Fielder</b> is the station wagon with much more luggage space and is popular for families and business. Both come in petrol and hybrid. See <a href="/used-cars/toyota-corolla-axio/">Axio</a> and <a href="/used-cars/toyota-corolla-fielder/">Fielder</a>.</p>
<h2>Toyota Prado vs Land Cruiser V8</h2><p>The <b>Prado</b> is smaller, cheaper to buy and run, and capable off road. The <b>Land Cruiser V8</b> (200 series) is bigger, more powerful and more luxurious, with higher fuel and maintenance costs. See <a href="/blog/toyota-prado-price-in-kenya/">Prado prices</a> and <a href="/blog/toyota-land-cruiser-v8-price-in-kenya/">V8 prices</a>.</p>
<h2>Toyota Harrier petrol vs hybrid</h2><p>The <b>hybrid</b> is smoother and more economical in Nairobi traffic, at a higher price and with a hybrid battery to check. The <b>petrol</b> is simpler and cheaper to buy. See <a href="/blog/toyota-harrier-price-in-kenya/">Harrier prices</a>.</p>
<h2>Mazda CX-5 petrol vs diesel</h2><p>The <b>diesel</b> has strong pulling power and good economy on long trips, but needs good quality fuel and regular highway driving to keep its particulate filter healthy. The <b>petrol</b> suits mostly town driving. See <a href="/blog/mazda-cx-5-diesel-problems-kenya/">CX-5 diesel problems</a>.</p>
<h2>Subaru Forester XT vs non-turbo</h2><p>The <b>XT</b> turbo is much faster but uses more fuel and needs careful servicing; the <b>non-turbo</b> is cheaper to run and simpler. Both have AWD and good ground clearance.</p>
<h2>Toyota Prado TX vs VX</h2><p>Trim levels differ by market and year: the <b>VX</b> is usually the higher spec, with more luxury features, than the TX. Compare the features of the exact car, not just the badge.</p>`,
    faq: [['Which is better, Axio or Fielder?', 'Same engines and reliability; choose the Fielder if you need more luggage space, the Axio if you prefer a saloon.'],
      ['Is the Prado cheaper to maintain than a V8?', 'Yes. The Prado is cheaper to buy, fuel and service than the Land Cruiser V8.'],
      ['Is a Harrier hybrid worth it?', 'If you drive mostly in town, the fuel savings can be worth it; check the hybrid battery health before buying.']] },
  { slug: 'best-cars-for-uber-bolt-kenya', h1: 'Best cars for Uber, Bolt & Little in Kenya', crumb: 'Cars for Uber & Bolt',
    title: 'Best Cars for Uber & Bolt in Kenya: Eligible, Cheap to Run', desc: 'The best cars for Uber, Bolt and Little in Kenya: economical saloons and hatchbacks, Uber X and Comfort eligibility, PSV insurance, and Uber and Bolt ready cars for sale.',
    intro: 'For ride-hailing in Kenya, the best car is reliable, cheap on fuel, comfortable for passengers and accepted by the apps. These are the popular choices.',
    body: `<h2>Popular ride-hailing cars</h2><ul><li><b>Toyota Axio and Fielder</b> (petrol and hybrid): comfortable, reliable, great resale.</li><li><b>Toyota Vitz, Nissan Note, Mazda Demio, Honda Fit:</b> cheapest to buy and fuel for economy categories.</li><li><b>Toyota Probox:</b> tough and cheap to run, popular for deliveries and some categories.</li><li><b>Toyota Premio, Allion and Mark X</b> for comfort categories.</li></ul>
<h2>Eligibility</h2><p>Uber, Bolt and Little each set minimum year, door and condition rules for categories such as Uber X and Comfort, and they change over time. Check the current rules in the driver app before you buy.</p>
<h2>Running costs</h2><p>Budget for PSV insurance, inspection, servicing every 5,000 km or so, tyres and fuel. Hybrids save a lot of fuel in town traffic.</p>
<p>Rather rent? See <a href="/car-hire/uber-bolt/">car hire for Uber and Bolt</a>.</p>`,
    faq: [['What is the best car for Uber in Kenya?', 'The Toyota Axio and Fielder are among the most popular: reliable, comfortable and economical, especially the hybrids.'],
      ['Can I use a Probox for Uber?', 'It depends on the category and the current rules in the app. Check eligibility before buying.'],
      ['Do I need PSV insurance for Bolt?', 'Yes. Ride-hailing cars need PSV (commercial) insurance.']] },
  { slug: 'repossessed-auction-cars-kenya', h1: 'Bank repossessed & auction cars in Kenya', crumb: 'Repossessed & auction',
    title: 'Repossessed & Auction Cars Kenya: How to Buy Safely', desc: 'How to buy bank repossessed, auction, insurance salvage and write-off cars in Nairobi and Kenya: where auctions are advertised, inspection, bidding, paperwork and the risks.',
    intro: 'Banks, auctioneers and insurers sell repossessed, salvage and written-off cars, sometimes below market value. They can be good deals, but they are sold as seen, so you must check them carefully.',
    body: `<h2>Where these cars come from</h2><ul><li><b>Bank repossessed cars:</b> from unpaid car loans and logbook loans, sold by banks through licensed auctioneers.</li><li><b>Garage auctions:</b> cars abandoned at garages.</li><li><b>Insurance salvage and write-offs:</b> damaged cars sold by insurers.</li></ul>
<h2>How to buy at auction</h2><ol><li>Watch for auction notices in the newspapers and on bank and auctioneer websites.</li><li>Go to the viewing day and inspect the car, ideally with a mechanic.</li><li>Confirm the auctioneer is licensed, and ask about the documents and any fees on top of the bid.</li><li>Set a maximum price that leaves room for repairs, and stick to it.</li><li>After winning, pay as instructed and get the release documents to transfer the logbook through NTSA.</li></ol>
<h2>Risks</h2><p>No warranty, no test drive in many cases, and possible hidden damage. Salvage cars may need major repairs and may have restrictions. Compare with locally used cars for sale from owners, which you can test drive.</p>`,
    faq: [['Are repossessed cars cheaper?', 'Often, but not always, and they are sold as seen. Add the cost of repairs and fees before you bid.'],
      ['Where can I find bank auction cars in Kenya?', 'Banks and licensed auctioneers advertise auctions in the newspapers and on their websites, with viewing dates.'],
      ['Can I get a logbook for an auction car?', 'Yes. The auctioneer provides the release documents so the car can be transferred to you through NTSA.']] },
];

// ---------------------------------------------------------------- extra used car types (rendered by seo-pages TYPES)
export const KW_TYPES = [
  { slug: 'locally-used', name: 'locally used cars', h1: 'Locally used cars for sale in Kenya', q: 'condition=Locally used', cat: (c) => c.popular, text: 'Locally used cars have already been registered and driven in Kenya. They cost less than freshly imported cars and you can view, test drive and buy them today. Check the service history, run an NTSA search and get a mechanic to inspect the car.' },
  { slug: 'foreign-used', name: 'foreign used and ex-Japan cars', h1: 'Foreign used & ex-Japan cars for sale in Kenya', q: 'condition=Foreign used', cat: (c) => c.origin.includes('Japan') && c.popular, text: 'Foreign used cars (also called ex-Japan or ex-UK) are freshly imported and have not been registered in Kenya before. They usually have lower mileage and a clear history from the auction sheet, at a higher price than locally used cars.' },
  { slug: 'accident-free', name: 'accident free cars', h1: 'Accident free used cars for sale in Kenya', q: 'accident_free=1', cat: (c) => c.popular, text: 'Every seller on Buy Car in Kenya states the accident history of their car. These cars are listed as accident free. Still inspect the car and check panel gaps and paint before you buy.' },
  { slug: 'direct-owner', name: 'cars from direct owners', h1: 'Used cars for sale by direct owners in Kenya', q: 'seller_type=Private seller', cat: (c) => c.popular, text: 'Buy directly from the owner, with no broker in the middle. These cars are listed by private sellers, so you can ask them about the car\'s history and negotiate directly.' },
  { slug: 'dealers', name: 'dealer cars', h1: 'Cars for sale from car dealers & car yards in Kenya', q: 'seller_type=Dealer', cat: (c) => c.popular, text: 'Cars for sale from dealers and car yards across Nairobi (Ngong Road, Kiambu Road, Mombasa Road, Thika Road and Westlands) and Kenya. Dealers often offer trade-ins and financing.' },
  { slug: 'luxury', name: 'luxury cars', h1: 'Luxury cars for sale in Kenya', q: 'makes=Mercedes-Benz,BMW,Audi,Land Rover,Lexus,Porsche,Jaguar,Volvo', cat: (c) => ['Mercedes-Benz', 'BMW', 'Audi', 'Land Rover', 'Lexus', 'Porsche'].includes(c.make) && c.popular, text: 'Mercedes-Benz, BMW, Audi, Range Rover and Land Rover, Lexus and Porsche for sale in Kenya. Luxury cars cost more to service and insure, so ask for full service records and a specialist inspection.' },
  { slug: 'commercial', name: 'commercial vehicles', h1: 'Commercial vehicles for sale in Kenya', q: 'bodies=Pickup,Van,Truck,Bus', cat: (c) => ['Pickup', 'Van', 'Truck', 'Bus'].includes(c.body), text: 'Pickups, vans, lorries, matatus and buses for sale in Kenya for businesses, farms and transport. Check the vehicle\'s commercial history, inspection status and service records, and budget for commercial insurance.' },
  { slug: 'trucks-lorries', name: 'trucks and lorries', h1: 'Trucks & lorries for sale in Kenya', q: 'body=Truck', cat: (c) => c.body === 'Truck', text: 'Canters, Isuzu NKR, NQR, FRR and FVR, FAW and other trucks, tippers and lorries for sale in Kenya. Inspect the engine, gearbox, chassis and body, and check the vehicle\'s load rating and inspection status.' },
  { slug: 'matatus-buses', name: 'matatus and buses', h1: 'Matatus, minibuses & buses for sale in Kenya', q: 'bodies=Bus,Van', cat: (c) => c.body === 'Bus' || (c.body === 'Van' && c.seats >= 10), text: '14-seater matatus such as the Toyota Hiace and Nissan Caravan, 29 and 33-seater minibuses such as the Toyota Coaster, Mitsubishi Rosa and Isuzu NQR, and larger buses for schools, churches, tours and PSV work.' },
  { slug: 'manual', name: 'manual cars', h1: 'Manual cars for sale in Kenya', q: 'transmission=Manual', cat: () => false, text: 'Manual cars are cheaper to buy and repair, and popular for commercial use, pickups and the Probox. Check the clutch and gearbox on the test drive.' },
  { slug: 'first-car', name: 'first cars', h1: 'Best first cars & student cars for sale in Kenya', q: 'max=800000&bodies=Hatchback,Sedan', cat: (c) => c.body === 'Hatchback' && c.popular, text: 'A first car should be cheap to buy, insure, fuel and repair. Small Japanese hatchbacks such as the Vitz, Passo, Demio, Fit, Note and Swift are ideal starter cars for students and first-time buyers.' },
];
// Budget ranges (rendered by seo-pages)
export const KW_RANGES = [[200000, 400000], [300000, 500000], [500000, 800000], [800000, 1200000], [1000000, 1500000], [1500000, 2000000]];

// ---------------------------------------------------------------- links for the menu, footer and sitemap
const P = (base, list) => list.map((x) => [x.crumb, `${base}${x.slug}/`]);
export const kwLinks = {
  hire: P('/car-hire/', HIRE),
  sell: P('/sell-your-car/', SELL),
  guides: P('/used-cars/', GUIDES),
  types: KW_TYPES.map((t) => [t.h1.replace(/ for sale.*$/, ''), `/used-cars/type/${t.slug}/`]),
  hireModels: (cars, all = false) => (all ? hireList(cars) : HIRE_MODELS).map(([s]) => cars.find((c) => c.slug === s)).filter(Boolean).map((c) => [`${c.name} for hire`, `/car-hire/model/${c.slug}/`]),
};

// ---------------------------------------------------------------- page generator
export function keywordPages({ layout, add, site, esc, crumbs, faqHtml, faqLd, cars, M, BUILD }) {
  const script = `<script src="/assets/js/market.js?v=${BUILD}" defer></script>`;
  const chips = (items) => `<ul class="chips link-chips">${items.map(([t, u]) => `<li><a class="chip" href="${u}">${esc(t)}</a></li>`).join('')}</ul>`;
  const market = (query, title, hire, type = '') => `
<section class="block" style="padding-top:8px"><div class="section-head"><div><h2>${title}</h2><p data-mb-count>Loading…</p></div><a class="link-arrow" href="/${hire ? 'car-hire' : 'used-cars'}/?${esc(query.replace('kind=hire&', '').replace('kind=hire', ''))}">See all →</a></div>
  <div data-market-block data-query="${esc(query)}" data-limit="12"><div class="car-grid" data-market-grid></div>
  <div class="empty" data-mb-empty hidden>${hire ? hireRequest({ esc, type, title: 'No cars listed here yet? Request one' }) + '<a class="btn btn-ghost" href="/car-hire/">All car hire</a> <a class="btn btn-ghost" href="/list-car-for-hire/">List your car for hire</a>' : '<p class="muted" style="margin:0 0 12px">No cars listed here yet. New cars are added every day.</p><a class="btn btn-primary" href="/sell-your-car/">Sell your car here</a> <a class="btn btn-ghost" href="/used-cars/">All cars for sale</a>'}</div></div>
</section>`;
  const band = (hire) => hire
    ? '<section class="block"><div class="cta-band"><div><h2>Own a car? Earn from it</h2><p>List it for hire from KSh 450 and customers WhatsApp or call you directly.</p></div><div class="btns"><a class="btn btn-light" href="/hire-out-your-car/">Hire out your car</a></div></div></section>'
    : '<section class="block"><div class="cta-band"><div><h2>Selling a car?</h2><p>List it from KSh 450. Buyers WhatsApp or call you directly, no commission.</p></div><div class="btns"><a class="btn btn-light" href="/sell-your-car/">Sell your car</a></div></div></section>';
  const page = ({ path, parent, crumb, h1, title, desc, intro, listing, body, faq, related, hire, priority = 0.7 }) => {
    const cr = crumbs([['Home', '/'], parent, [crumb, path]]);
    const html = `<div class="wrap">${cr.html}<header class="page-head"><h1>${esc(h1)}</h1><p>${intro}</p></header>
${listing || ''}<article class="block prose">${body}</article>
${faq?.length ? `<section class="block"><h2>${esc(h1)}: FAQs</h2>${faqHtml(faq)}</section>` : ''}
${related ? `<section class="block"><h2>${related[0]}</h2>${chips(related[1])}</section>` : ''}${band(hire)}</div>${script}`;
    add(path, layout({ path, title: `${title} | ${site.name}`, description: desc, body: html, priority, jsonld: [cr.ld, ...(faq?.length ? [faqLd(faq)] : [])] }));
  };

  const hireLinks = kwLinks.hire; const modelLinks = kwLinks.hireModels(cars); const allModelLinks = kwLinks.hireModels(cars, true);
  for (const t of HIRE) {
    const path = `/car-hire/${t.slug}/`;
    page({ path, parent: ['Car hire', '/car-hire/'], crumb: t.crumb, h1: t.h1, title: t.title, desc: t.desc, intro: t.intro, hire: true,
      listing: market(t.q, 'Cars for hire now', true), body: t.body + `<h2>Hiring safely</h2>${HIRE_SAFE}`, faq: t.faq,
      related: ['More car hire', [...hireLinks.filter(([, u]) => u !== path), ...modelLinks.slice(0, 10)]] });
  }

  for (const [slug, cls] of hireList(cars)) {
    const c = cars.find((x) => x.slug === slug); if (!c) continue;
    const path = `/car-hire/model/${c.slug}/`;
    const econ = c.variants.map((v) => v.economy).filter(Boolean)[0];
    const [label, lo, hi] = RATES[cls];
    const faq = [[`How much is it to hire a ${c.name} in Nairobi?`, `A ${c.name} usually costs about ${kes(lo)} to ${kes(hi)} a day, less per day for weekly or monthly hire. Owners set their own prices; compare the listings above.`],
      ...(['truck', 'bus'].includes(cls) ? [[`Does the ${c.name} come with a driver?`, `Usually yes. ${c.body === 'Bus' ? 'Buses' : 'Lorries and trucks'} are normally hired with the owner's driver, who holds the right licence class. Fuel, the driver's allowance and the route are agreed before you book.`]]
        : cls === 'super' ? [[`Can I self drive a ${c.name}?`, `Rarely. Owners of super-luxury cars almost always supply their own chauffeur, and price by the event or the day.`]]
        : [[`Is the ${c.name} available for self drive?`, `Many owners offer the ${c.name} for self drive as well as with a driver. Check each listing for self drive or with driver.`]]),
      [`Can I hire a ${c.name} for a trip upcountry?`, `Yes. Tell the owner your route and dates, and agree the mileage and fuel terms before you book.`]];
    page({ path, parent: ['Car hire', '/car-hire/'], crumb: `${c.name} for hire`, h1: `${c.name} for hire in Nairobi & Kenya`, hire: true, priority: 0.6,
      title: `${c.name} for Hire Nairobi: Daily Rates, Self Drive & With Driver`,
      desc: `Hire a ${c.name} in Nairobi and Kenya, self drive or with a driver. Typical daily rates ${kes(lo)} to ${kes(hi)}; compare owners and WhatsApp to book.`,
      intro: `Hire a ${esc(c.name)} by the day, week or month, self drive or with a driver, from owners and car hire companies in Nairobi and across Kenya.`,
      listing: market(`kind=hire&make=${encodeURIComponent(c.make)}&model=${encodeURIComponent(c.model)}`, `${esc(c.name)} cars for hire now`, true, c.name),
      body: `<h2>Why hire a ${esc(c.name)}?</h2><p>${esc(c.blurb)} It is a good choice for ${USE[cls]}.</p>
<div class="spec-table-wrap"><table class="spec-table"><tbody><tr><th>Body</th><td>${esc(c.body)}</td></tr><tr><th>Seats</th><td>${c.seats}</td></tr><tr><th>Fuel</th><td>${esc(c.fuels.join(', '))}</td></tr>${econ ? `<tr><th>Fuel economy</th><td>about ${esc(econ)} (varies by version and driving)</td></tr>` : ''}<tr><th>Typical daily rate</th><td>${kes(lo)} – ${kes(hi)}</td></tr></tbody></table></div>
<p class="small muted">Rates are indicative for this class of car (${esc(label.split(' (')[0])}) in Kenya. Each owner sets their own price.</p>
<h2>${esc(c.name)} specs</h2><div class="spec-table-wrap"><table class="spec-table"><thead><tr><th>Version</th><th>Engine</th><th>Power</th><th>Gearbox</th><th>Drive</th><th>Economy</th></tr></thead><tbody>${c.variants.map((v) => `<tr><td><a href="/cars/${c.slug}/${c.variants.length > 1 ? v.id + '/' : ''}">${esc(v.name)}</a></td><td>${v.cc ? (v.cc / 1000).toFixed(1) + 'L ' : ''}${esc(v.fuel)}</td><td>${v.hp} hp</td><td>${esc(v.trans)}</td><td>${esc(v.drive)}</td><td>${esc(v.economy)}</td></tr>`).join('')}</tbody></table></div>
<h2>Hiring a ${esc(c.name)}</h2>${HIRE_DOCS}<h2>Hiring safely</h2>${HIRE_SAFE}
<p>Thinking of buying one? See <a href="/used-cars/${c.slug}/">${esc(c.name)} for sale in Kenya</a> and the <a href="/cars/${c.slug}/">${esc(c.name)} price guide</a>.</p>`,
      faq, related: ['Other cars for hire', [...allModelLinks.filter(([t, u]) => u !== path && t.startsWith(c.make + ' ')).slice(0, 12), ...modelLinks.filter(([, u]) => u !== path)].filter(([, u], i, a) => a.findIndex(([, x]) => x === u) === i).slice(0, 30)] });
  }

  const sellLinks = kwLinks.sell;
  for (const t of SELL) {
    const path = `/sell-your-car/${t.slug}/`;
    page({ path, parent: ['Sell your car', '/sell-your-car/'], crumb: t.crumb, h1: t.h1, title: t.title, desc: t.desc, intro: t.intro, body: t.body, faq: t.faq,
      related: ['More on selling your car', [...sellLinks.filter(([, u]) => u !== path), ['How to sell a car in Kenya', '/sell-your-car/how-to-sell-a-car-in-kenya/'], ['Car valuation', '/sell-your-car/car-valuation-kenya/']]] });
  }

  const guideLinks = kwLinks.guides;
  const popular = cars.filter((c) => c.popular);
  for (const t of GUIDES) {
    const path = `/used-cars/${t.slug}/`;
    let body = t.body;
    if (t.models) {
      body += `<h2>Fuel economy of popular cars</h2><div class="spec-table-wrap"><table class="spec-table"><thead><tr><th>Model</th><th>Body</th><th>Fuel</th><th>Economy</th><th>Recent models from</th></tr></thead><tbody>${popular.map((c) => `<tr><td><a href="/used-cars/${c.slug}/">${esc(c.name)}</a></td><td>${esc(c.body)}</td><td>${esc(c.fuels.join(', '))}</td><td>${esc(c.variants.map((v) => v.economy).filter(Boolean)[0] || '–')}</td><td>${M(c.priceFrom)}</td></tr>`).join('')}</tbody></table></div><p class="small muted">Manufacturer-style figures; real economy depends on traffic, load and driving. Prices are indicative for recent units.</p>`;
    }
    body += `<h2>Buying a used car safely</h2>${BUY_SAFE}`;
    page({ path, parent: ['Cars for sale', '/used-cars/'], crumb: t.crumb, h1: t.h1, title: t.title, desc: t.desc, intro: t.intro, body, faq: t.faq,
      listing: t.slug === 'best-cars-for-uber-bolt-kenya' ? market('bodies=Sedan,Hatchback,Station Wagon', 'Uber and Bolt ready cars for sale', false) : '',
      related: ['More buying guides', [...guideLinks.filter(([, u]) => u !== path), ['How to buy a used car', '/used-cars/buying-guide/'], ['Car financing', '/used-cars/car-financing-kenya/'], ['Import a car from Japan', '/blog/import-cars-from-japan-to-kenya/'], ['KRA import duty calculator', '/blog/kra-import-duty-calculator-kenya/']]] });
  }
}
