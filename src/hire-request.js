// "Request a car on WhatsApp" order form for car hire pages.
// Shown when there are no cars for hire to show, and beside the car hire guide.
// app.js writes the customer's details into a WhatsApp message to the editors' number below,
// and posts a copy to /api/hire-request, which emails the admin.
export const HIRE_WA = '254768196962';
export const HIRE_WA_HUMAN = '+254 768 196 962';
export const HIRE_MSG = 'Hi Buy Car in Kenya, can I get a car hire for ';

const TYPES = ['Any car', 'Small car (Vitz, Demio, Fit)', 'Saloon (Axio, Premio, Fielder)', 'SUV (Harrier, RAV4, X-Trail, CX-5)', '4x4 (Prado, Land Cruiser)', '7-seater (Noah, Voxy)', 'Van or minibus (Hiace)', 'Luxury or executive car', 'Pickup or lorry'];
const BUDGETS = ['Not sure', 'Under KES 3,000/day', 'KES 3,000 – 5,000/day', 'KES 5,000 – 8,000/day', 'KES 8,000 – 12,000/day', 'KES 12,000 – 20,000/day', 'Over KES 20,000/day'];
const waIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>';

export const hireWaLink = (what = 'a car') => `https://wa.me/${HIRE_WA}?text=${encodeURIComponent(HIRE_MSG + what)}`;

const opts = (list, sel) => list.map((t) => `<option${t === sel ? ' selected' : ''}>${t}</option>`).join('');

// town: default pick-up place; type: preselected car (e.g. a model name); title/text: heading and line above the form
export function hireRequest({ esc, town = 'Nairobi', type = '', title = 'No car yet? Request one on WhatsApp', text = 'Fill in what you need. It goes to our car hire team on WhatsApp and they reply with available cars and prices.' } = {}) {
  const types = type && !TYPES.includes(type) ? [type, ...TYPES] : TYPES;
  return `<div class="hire-req">
  <h3>${esc(title)}</h3>
  <p class="muted small">${esc(text)}</p>
  <form class="hire-req-form" data-hire-form data-wa="${HIRE_WA}" data-msg="${esc(HIRE_MSG)}" novalidate>
    <label class="field f-wide"><span>Car you want</span><select name="car">${opts(types.map(esc), esc(type))}</select></label>
    <label class="field"><span>Pick-up location</span><input name="place" value="${esc(town)}" maxlength="80" placeholder="e.g. Westlands, JKIA" required></label>
    <label class="field"><span>Where are you going?</span><input name="destination" maxlength="80" placeholder="e.g. Nairobi town, Maasai Mara"></label>
    <label class="field"><span>Pick-up date</span><input name="from" type="date"></label>
    <label class="field"><span>Number of days</span><input name="days" type="number" min="1" max="365" inputmode="numeric" placeholder="e.g. 3"></label>
    <label class="field"><span>Budget per day</span><select name="budget">${opts(BUDGETS)}</select></label>
    <label class="field"><span>Hire type</span><select name="driver"><option>Self-drive or with driver</option><option>Self-drive</option><option>With driver</option></select></label>
    <label class="field"><span>Your name</span><input name="name" maxlength="60" autocomplete="name" required></label>
    <label class="field"><span>Phone</span><input name="phone" type="tel" maxlength="20" autocomplete="tel" placeholder="07XX XXX XXX" required></label>
    <label class="hp" aria-hidden="true">Website <input name="website" tabindex="-1" autocomplete="off"></label>
    <p class="error-msg small f-wide" data-hire-error hidden></p>
    <button class="btn btn-wa btn-block f-wide" type="submit">${waIcon} Send request on WhatsApp</button>
  </form>
  <p class="small muted" style="margin:0">Or WhatsApp us on <a href="${hireWaLink(`a car in ${town}`)}" target="_blank" rel="noopener">${HIRE_WA_HUMAN}</a></p>
</div>`;
}
