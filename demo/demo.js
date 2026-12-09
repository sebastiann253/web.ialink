/* Agenda demo · web.ia studio · IIFE, sin módulos */
(function () {
  "use strict";
  var WHATSAPP = "56942923741"; // tu número, sin + ni espacios
  var BUSINESS = "Nácar Nail Studio";
  var ADDRESS = "Maipú, Santiago (dirección de ejemplo)";
  var HOURS = ["10:00", "11:00", "12:00", "13:30", "15:00", "16:00", "17:00", "18:00", "19:00"];

  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[demo] " + name, e); } }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clp(n) { return "$" + Number(n).toLocaleString("es-CL"); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  var state = { step: 1, svc: null, pro: "Sin preferencia", day: null, time: null, taken: {} };
  var days = [];

  function buildDays() {
    days = [];
    var d = new Date(); d.setHours(0, 0, 0, 0);
    for (var i = 0; days.length < 8 && i < 12; i++) {
      var x = new Date(d.getTime() + i * 864e5);
      days.push({ date: x, closed: x.getDay() === 0 });
    }
  }
  // horas ocupadas "de ejemplo", fijas por fecha
  function takenFor(date) {
    var seed = date.getDate() * 7 + date.getMonth() * 13;
    return HOURS.filter(function (h, i) { return ((seed + i * 5) % 7) === 0 || ((seed + i) % 5) === 0; });
  }

  function setStep(n) {
    state.step = n;
    $$(".step").forEach(function (s) { s.classList.toggle("is-active", +s.dataset.step === n); });
    $$("[data-step-ind]").forEach(function (li) { li.classList.toggle("is-on", +li.dataset.stepInd <= Math.min(n, 3)); });
    if (!document.body.classList.contains("rec")) window.scrollTo(0, 0);
  }

  function selectService(id) {
    var b = $('.svc[data-id="' + id + '"]'); if (!b) return;
    $$(".svc").forEach(function (x) { x.classList.toggle("is-sel", x === b); });
    state.svc = { id: id, name: b.dataset.name, price: +b.dataset.price, min: +b.dataset.min };
  }
  function goToDays() {
    if (!state.svc) return;
    $("#chosen2").textContent = state.svc.name + " · " + clp(state.svc.price) + " · " + state.pro;
    renderDays(); setStep(2);
    if (state.day != null) { pickDay(state.day); return; }
    for (var i = 0; i < days.length; i++) {
      if (days[i].closed) continue;
      pickDay(i);
      if (document.querySelector(".slot")) return;
    }
  }
  function renderDays() {
    var wrap = $("#days"); wrap.innerHTML = "";
    days.forEach(function (d, i) {
      var b = document.createElement("button");
      b.className = "day"; b.dataset.i = i; b.disabled = d.closed;
      var wd = i === 0 ? "hoy" : i === 1 ? "mañana" : d.date.toLocaleDateString("es-CL", { weekday: "short" }).replace(".", "");
      b.innerHTML = "<small>" + wd + "</small><b>" + d.date.getDate() + "</b>";
      b.addEventListener("click", function () { pickDay(i); });
      wrap.appendChild(b);
    });
  }
  function pickDay(i) {
    state.day = i; state.time = null;
    $$(".day").forEach(function (b) { b.classList.toggle("is-sel", +b.dataset.i === i); });
    var d = days[i], taken = takenFor(d.date).concat(state.taken[i] || []);
    var now = new Date(), wrap = $("#slots"); wrap.innerHTML = "";
    var free = HOURS.filter(function (h) {
      if (taken.indexOf(h) > -1) return false;
      if (i === 0) { var p = h.split(":"); if (+p[0] * 60 + +p[1] <= now.getHours() * 60 + now.getMinutes() + 30) return false; }
      return true;
    });
    if (!free.length) { wrap.innerHTML = '<p class="empty">No quedan horas este día. Prueba otro.</p>'; return; }
    free.forEach(function (h) {
      var b = document.createElement("button");
      b.className = "slot"; b.textContent = h; b.dataset.t = h;
      b.addEventListener("click", function () { pickSlot(h); });
      wrap.appendChild(b);
    });
  }
  function pickSlot(h) {
    state.time = h;
    $$(".slot").forEach(function (b) { b.classList.toggle("is-sel", b.dataset.t === h); });
    setTimeout(goToForm, document.body.classList.contains("rec") ? 0 : 250);
  }
  function dateLabel() {
    var d = days[state.day].date;
    var s = d.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function goToForm() {
    if (state.time == null) return;
    $("#summary3").innerHTML = "<b>" + state.svc.name + "</b><br>" + dateLabel() + " · " + state.time + " hrs · " + state.pro + "<br>" + clp(state.svc.price) + " · " + state.svc.min + " min";
    setStep(3);
  }
  function validate() {
    var ok = $("#fOk").checked && $("#fName").value.trim().length > 1 && $("#fPhone").value.replace(/\D/g, "").length >= 8;
    $("#confirm").disabled = !ok; return ok;
  }
  function confirmBooking() {
    if (!validate()) return;
    var name = $("#fName").value.trim().split(" ")[0];
    (state.taken[state.day] = state.taken[state.day] || []).push(state.time); // la hora deja de estar libre
    var d = days[state.day].date, p = state.time.split(":");
    var start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +p[0], +p[1]);
    var end = new Date(start.getTime() + state.svc.min * 6e4);
    function stamp(x) { return x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()) + "T" + pad(x.getHours()) + pad(x.getMinutes()) + "00"; }
    var title = state.svc.name + " · " + BUSINESS;
    $("#gcal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(title) +
      "&dates=" + stamp(start) + "/" + stamp(end) + "&ctz=America/Santiago&location=" + encodeURIComponent(ADDRESS);
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//webia//demo//ES", "BEGIN:VEVENT", "DTSTART;TZID=America/Santiago:" + stamp(start),
      "DTEND;TZID=America/Santiago:" + stamp(end), "SUMMARY:" + title, "LOCATION:" + ADDRESS, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    $("#ics").href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
    $("#summary4").innerHTML = "<b>" + state.svc.name + "</b><br>" + dateLabel() + " · " + state.time + " hrs<br>Con: " + state.pro + " · " + clp(state.svc.price);
    $("#waMsg").textContent = "Hola " + name + " 💅 Tu hora quedó reservada:\n" + state.svc.name + "\n" + dateLabel() + " a las " + state.time + "\n\nPara cambiar o cancelar: toca el link de tu reserva.";
    $("#waRem").textContent = "El mismo día te llega: «Hola " + name + ", te recordamos tu " + state.svc.name.toLowerCase() + " hoy a las " + state.time + ". ¿Confirmas? 1 = Sí · 2 = Cambiar»";
    setStep(4);
  }
  function reset() {
    state.svc = null; state.time = null; state.day = null;
    $$(".svc").forEach(function (x) { x.classList.remove("is-sel"); });
    $("#form").reset(); validate(); setStep(1);
  }

  function initOpen() {
    var n = new Date(), h = n.getHours() + n.getMinutes() / 60, open = n.getDay() !== 0 && h >= 10 && h < 20;
    $("#openDot").classList.toggle("off", !open);
    $("#openText").textContent = open ? "Abierto · cierra 20:00" : "Cerrado ahora · reserva igual 24/7";
  }
  function initEvents() {
    $$(".svc").forEach(function (b) { b.addEventListener("click", function () { selectService(b.dataset.id); setTimeout(goToDays, 220); }); });
    $$(".pro").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".pro").forEach(function (x) { x.classList.toggle("is-sel", x === b); });
        state.pro = b.dataset.pro;
      });
    });
    $$("[data-back]").forEach(function (b) { b.addEventListener("click", function () { setStep(+b.dataset.back); }); });
    ["#fName", "#fPhone", "#fOk"].forEach(function (s) { $(s).addEventListener("input", validate); $(s).addEventListener("change", validate); });
    $("#form").addEventListener("submit", function (e) { e.preventDefault(); confirmBooking(); });
    $("#again").addEventListener("click", reset);
    $("#waMe").href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent("Hola! Probé la agenda demo y quiero ver cómo quedaría para mi negocio.");
  }
  function initDeepLink() {
    var q = new URLSearchParams(location.search).get("servicio");
    if (q && $('.svc[data-id="' + q + '"]')) { selectService(q); goToDays(); }
  }

  buildDays();
  safe(initOpen, "open");
  safe(initEvents, "events");
  safe(initDeepLink, "deeplink");

  // control para grabar el reel
  window.Demo = {
    selectService: selectService, goToDays: goToDays, pickDay: pickDay, pickSlot: pickSlot,
    fill: function (sel, v) { $(sel).value = v; validate(); },
    check: function (v) { $("#fOk").checked = v; validate(); },
    confirm: confirmBooking, step: setStep, state: state
  };
})();
