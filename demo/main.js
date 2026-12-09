/* web.ia studio · link en bio · IIFE, sin módulos */
(function () {
  "use strict";
  // ====== EDITA AQUÍ ======
  var CONFIG = {
    whatsapp: "56942923741",
    nombre: "Sebastián",
    razonSocial: "Sebastián Vera",
    rut: "23.956.327-9"
  };
  // ========================

  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[web] " + name, e); } }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }

  function initWhatsApp() {
    var msg = encodeURIComponent("Hola! Vengo de Instagram. Quiero ver cómo quedaría la agenda para mi negocio.");
    ["wa", "wa2"].forEach(function (id) {
      var a = document.getElementById(id); if (a) a.href = "https://wa.me/" + CONFIG.whatsapp + "?text=" + msg;
    });
  }
  function initData() {
    $$("[data-name]").forEach(function (el) { el.textContent = CONFIG.nombre; });
    $$("[data-legal-name]").forEach(function (el) { el.textContent = CONFIG.razonSocial ? CONFIG.razonSocial + " · " : ""; });
    $$("[data-rut]").forEach(function (el) { el.textContent = CONFIG.rut ? "RUT " + CONFIG.rut + " · " : ""; });
  }
  function initStatus() {
    var h = new Date().getHours(), el = document.getElementById("status");
    if (el && (h >= 22 || h < 8)) el.textContent = "Te respondo mañana temprano";
  }
  function initReveal() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } });
    }, { threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add("is-in"); }); }, 6000);
  }

  safe(initWhatsApp, "whatsapp");
  safe(initData, "data");
  safe(initStatus, "status");
  safe(initReveal, "reveal");
})();
