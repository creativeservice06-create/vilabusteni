// Bannerul de cookie-uri, pixelul Meta și eticheta Google Ads.
// Amândouă se încarcă doar după „Accept”. Decizia se ține minte în browser (localStorage).
(function () {
  var CHEIE = 'vr_consimt';
  var pixel = window.VR_PIXEL || '';
  var banner = document.getElementById('consimt');
  var fbPornit = false;

  function citeste() { try { return localStorage.getItem(CHEIE); } catch (e) { return null; } }
  function salveaza(v) { try { localStorage.setItem(CHEIE, v); } catch (e) {} }

  // Codul standard al pixelului Meta, încărcat abia după consimțământ
  function porneșteFb() {
    if (fbPornit || !pixel) return;
    fbPornit = true;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', pixel);
    window.fbq('track', 'PageView');
  }

  // Eticheta Google Ads (gtag.js), tot doar după consimțământ
  var gads = window.VR_GADS || null;
  var gPornit = false;
  function porneșteGoogle() {
    if (gPornit || !gads || !gads.id) return;
    gPornit = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', gads.id);
    var t = document.createElement('script'); t.async = true;
    t.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gads.id);
    document.head.appendChild(t);
    // Rezervare trimisă (ordin de plată) sau plătită cu cardul: o singură dată pe cod de rezervare
    var c = window.VR_CONVERSIE;
    if (c && gads.rezervare) {
      window.gtag('event', 'conversion', { send_to: gads.rezervare, value: c.valoare, currency: 'RON', transaction_id: c.id });
    }
  }

  function porneșteTot() { porneșteFb(); porneșteGoogle(); }
  function ascunde() { if (banner) banner.hidden = true; }

  var stare = citeste();
  if (banner && !stare) banner.hidden = false;
  if (stare === 'da') porneșteTot();

  // Click pe telefon sau WhatsApp (oriunde pe site)
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a || !gPornit) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0 && gads.telefon) window.gtag('event', 'conversion', { send_to: gads.telefon });
    else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(h) && gads.whatsapp) window.gtag('event', 'conversion', { send_to: gads.whatsapp });
  }, true);

  if (banner) {
    banner.querySelectorAll('[data-consimt]').forEach(function (buton) {
      buton.addEventListener('click', function () {
        var v = buton.getAttribute('data-consimt');
        salveaza(v);
        ascunde();
        if (v === 'da') porneșteTot();
      });
    });
  }

  // „Inițiere checkout”, numărat când rezervarea e salvată:
  // - ordin de plată: pagina cu confirmarea (încărcată după trimitere) trimite evenimentul;
  // - card: browserul pleacă imediat spre Netopia, deci evenimentul se trimite la trimitere (cel mai bun efort).
  if (window.VR_REZERVARE_TRIMISA && fbPornit) window.fbq('track', 'InitiateCheckout');
  var formular = document.querySelector('.form-rezervare');
  if (formular) {
    formular.addEventListener('submit', function () {
      var metoda = formular.querySelector('input[name="metoda"]:checked');
      if (fbPornit && metoda && metoda.value === 'card') window.fbq('track', 'InitiateCheckout');
    });
  }
})();
