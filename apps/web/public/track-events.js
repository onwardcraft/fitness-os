/* Conversion events for GA4 (Nov 2026 audit: every property had 0 key events).
   Delegated, no dependencies, silent if gtag is missing. Mark these as key events in GA4:
   generate_lead, app_cta_click, phone_click, email_click, whatsapp_click. */
(function () {
  function ev(name, params) {
    try { if (window.gtag) window.gtag('event', name, params || {}); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    var base = { link_url: h, page_path: location.pathname };
    if (/^https?:\/\/app\.nishaana\.com/i.test(h)) ev('app_cta_click', base);
    else if (/^tel:/i.test(h)) ev('phone_click', base);
    else if (/^mailto:/i.test(h)) ev('email_click', base);
    else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)/i.test(h)) ev('whatsapp_click', base);
    else if (/^https?:/i.test(h) && a.hostname && a.hostname !== location.hostname) {
      base.link_domain = a.hostname; ev('outbound_click', base);
    }
  }, true);
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.querySelector) return;
    // Lead-type forms only: anything with an email field or a message box. Not site search.
    if (!f.querySelector('input[type="email"], input[name*="email" i], textarea')) return;
    ev('generate_lead', {
      form_id: f.id || f.getAttribute('name') || 'form',
      page_path: location.pathname
    });
  }, true);
})();
