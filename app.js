/* ==========================================================================
   RENT//OS v0.8 — Lógica principal (JavaScript Vanilla clásico)
   Un solo archivo para escritorio (completo) y móvil (Modo Rápido).
   Persistencia 100% local en localStorage, sin módulos ni dependencias.
   ========================================================================== */
(function () {
  "use strict";

  var APP_VERSION = "v0.8";
  var THEME_SCHEMA_VERSION = 2;
  var STORAGE_DATA_KEY = "rentos_v05_data"; // Conserva intactos todos los datos existentes
  var STORAGE_SETTINGS_KEY = "rentos_v05_settings";

  var MONTHS_ES = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];
  var MONTHS_SHORT_ES = [
    "ene", "feb", "mar", "abr", "may", "jun",
    "jul", "ago", "sep", "oct", "nov", "dic"
  ];
  var WEEKDAYS_SHORT_ES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

  /* ========================================================================
     Iconos SVG minimalistas (monocromo, stroke 1.6)
     ======================================================================== */
  var ICONS = {
    plus: '<path d="M12 5v14M5 12h14"></path>',
    chevLeft: '<path d="m15 18-6-6 6-6"></path>',
    chevRight: '<path d="m9 18 6-6-6-6"></path>',
    search: '<circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>',
    x: '<path d="M18 6 6 18M6 6l12 12"></path>',
    info: '<circle cx="12" cy="12" r="9"></circle><path d="M12 16v-4M12 8h.01"></path>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"></path>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"></path>',
    edit: '<path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>',
    check: '<path d="m5 12 5 5L20 7"></path>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"></rect><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"></path>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"></rect><path d="M3 10h18M16 15h2"></path>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path><path d="M3 3v5h5M12 7v5l3 2"></path>',
    undo: '<path d="M9 14 4 9l5-5"></path><path d="M4 9h10a6 6 0 0 1 0 12h-3"></path>',
    palette: '<circle cx="12" cy="12" r="9"></circle><circle cx="8.5" cy="10.5" r="1"></circle><circle cx="12" cy="8" r="1"></circle><circle cx="15.5" cy="10.5" r="1"></circle><path d="M12 21a2.5 2.5 0 0 1 0-5c1.4 0 1.8-.9 1.4-1.7"></path>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"></path><circle cx="16" cy="6" r="2"></circle><circle cx="8" cy="12" r="2"></circle><circle cx="14" cy="18" r="2"></circle>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"></path>'
  };

  function icon(name, size) {
    var s = size || 14;
    var path = ICONS[name] || "";
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
  }

  /* ========================================================================
     Temas curados y paleta sobria (90% neutros / 10% semántico desaturado)
     ======================================================================== */
  var DEFAULT_COLORS = {
    bg: "#0A0B0D",
    panel: "#111317",
    surface: "#181B21",
    border: "#23262E",
    text: "#F2F3F5",
    accent: "#F2F3F5",
    ok: "#34B37E",
    warn: "#D9A14A",
    danger: "#D96570",
    info: "#6298D2"
  };

  var THEME_PRESETS = [
    {
      id: "obsidiana",
      name: "Obsidiana",
      colors: {
        bg: "#0A0B0D", panel: "#111317", surface: "#181B21", border: "#23262E",
        text: "#F2F3F5", accent: "#F2F3F5", ok: "#34B37E", warn: "#D9A14A",
        danger: "#D96570", info: "#6298D2"
      }
    },
    {
      id: "marfil",
      name: "Marfil",
      colors: {
        bg: "#F6F7F9", panel: "#FFFFFF", surface: "#EEF0F4", border: "#E2E5EB",
        text: "#111318", accent: "#14161B", ok: "#1E7E58", warn: "#B27316",
        danger: "#B93844", info: "#2C64A0"
      }
    },
    {
      id: "pizarra_calida",
      name: "Pizarra Cálida",
      colors: {
        bg: "#101012", panel: "#161619", surface: "#1E1E22", border: "#2B2B31",
        text: "#EFECE6", accent: "#C9A96E", ok: "#5FA683", warn: "#C9974A",
        danger: "#C86A6A", info: "#6E97BA"
      }
    },
    {
      id: "banca_privada",
      name: "Banca Privada",
      colors: {
        bg: "#0C1016", panel: "#121821", surface: "#192230", border: "#253042",
        text: "#E9EEF5", accent: "#6A99D6", ok: "#3FA682", warn: "#CFA053",
        danger: "#C96B77", info: "#6A99D6"
      }
    },
    {
      id: "salvia",
      name: "Salvia",
      colors: {
        bg: "#0E1210", panel: "#141917", surface: "#1C2320", border: "#28322E",
        text: "#ECF0EE", accent: "#6FA68C", ok: "#56A882", warn: "#CCA056",
        danger: "#C96F72", info: "#6A98B8"
      }
    },
    {
      id: "grafito_mono",
      name: "Grafito Mono",
      colors: {
        bg: "#141414", panel: "#1B1B1B", surface: "#242424", border: "#303030",
        text: "#EDEDED", accent: "#E5E5E5", ok: "#4CA87F", warn: "#C99A52",
        danger: "#C86C74", info: "#7399BF"
      }
    }
  ];

  var ACCENT_PRESETS = [
    { name: "Marfil", hex: "#F2F3F5" },
    { name: "Champán", hex: "#C9A96E" },
    { name: "Azul acero", hex: "#6298D2" },
    { name: "Verde salvia", hex: "#6FA68C" },
    { name: "Índigo pizarra", hex: "#7C83E0" },
    { name: "Terracota", hex: "#C47568" }
  ];

  var PROP_COLORS = [
    "#5E9E82", "#5D8AC4", "#8E7AB5", "#C49A52", "#B86E74", "#6B9FA6", "#8B95A5", "#A8846B"
  ];

  var PROP_TYPES = ["Casa", "Apartamento", "Estudio", "Local", "Garaje / Otro"];
  var CLIENT_TAGS = ["Habitual / VIP", "Conocido", "Nuevo"];
  var PAYMENT_METHODS = ["Transferencia", "Bizum", "Efectivo", "Tarjeta"];
  var EXPENSE_CATEGORIES = [
    "Limpieza", "Suministros", "Mantenimiento", "Comunidad", "Seguros", "Impuestos", "Equipamiento", "Otros"
  ];
  var CATEGORY_DOT_COLORS = {
    Limpieza: "#6298D2",
    Suministros: "#D9A14A",
    Mantenimiento: "#C47568",
    Comunidad: "#8E7AB5",
    Seguros: "#5E9E82",
    Impuestos: "#D96570",
    Equipamiento: "#6B9FA6",
    Otros: "#8A909E"
  };

  var DEPOSIT_OPTIONS = [
    { value: "no_aplica", label: "No tiene fianza", short: "Sin fianza", badge: "badge-muted", mini: "is-muted" },
    { value: "pendiente", label: "Fianza pendiente de pago", short: "Fianza pendiente", badge: "badge-warn", mini: "is-warn" },
    { value: "retenida", label: "Fianza pagada y guardada", short: "Fianza pagada", badge: "badge-info", mini: "is-info" },
    { value: "devuelta", label: "Fianza devuelta entera", short: "Devuelta", badge: "badge-muted", mini: "is-muted" },
    { value: "parcial", label: "Fianza devuelta en parte", short: "Devuelta en parte", badge: "badge-warn", mini: "is-warn" }
  ];

  /* ========================================================================
     Estado global
     ======================================================================== */
  var state = {
    activeTab: "panel",
    globalPropFilter: "all",
    panelPeriodMode: "month",
    panelCursor: getCurrentYearMonth(),
    calView: "month",
    calCursor: todayISO(),
    calSelectedDay: todayISO(),
    clientsSearch: "",
    clientsTag: "all",
    expandedClients: {},
    resTableSearch: "",
    resTableProp: "all",
    resTablePay: "all",
    resTableDep: "all",
    finPeriodMode: "month",
    finCursor: getCurrentYearMonth(),
    finPropFilter: "all",
    finIncludeGeneral: true,
    finEditingExpenseId: null,
    settingsTab: "colors",
    settingsOpen: false,
    quickMonth: getCurrentYearMonth(),
    settings: null,
    data: null,
    resDraft: null,
    confirmCallback: null
  };

  /* ========================================================================
     Utilidades de seguridad, formato y fechas UTC
     ======================================================================== */
  function escapeHTML(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeUrl(url) {
    if (!url) return "";
    var trimmed = String(url).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return "";
  }

  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function cloneObj(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getLuminance(hex) {
    if (!hex || typeof hex !== "string") return 0;
    var clean = hex.replace("#", "");
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 0;
    var r = parseInt(clean.slice(0, 2), 16) / 255;
    var g = parseInt(clean.slice(2, 4), 16) / 255;
    var b = parseInt(clean.slice(4, 6), 16) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function getContrastText(hex) {
    return getLuminance(hex) > 0.56 ? "#0A0B0D" : "#FFFFFF";
  }

  function isLightTheme(colors) {
    return getLuminance((colors && colors.bg) || "#0A0B0D") > 0.55;
  }

  function parseNum(value) {
    if (typeof value === "number") {
      return isFinite(value) ? Math.round(value * 100) / 100 : 0;
    }
    if (value === null || value === undefined) return 0;
    var s = String(value).trim();
    if (!s) return 0;
    s = s.replace(/[€$£\s\u00A0]/g, "");
    var negative = false;
    if (s.charAt(0) === "-") {
      negative = true;
      s = s.slice(1);
    }
    s = s.replace(/[^0-9.,]/g, "");
    if (!s) return 0;

    var lastComma = s.lastIndexOf(",");
    var lastDot = s.lastIndexOf(".");
    if (lastComma !== -1 && lastDot !== -1) {
      if (lastComma > lastDot) {
        s = s.replace(/\./g, "").replace(",", ".");
      } else {
        s = s.replace(/,/g, "");
      }
    } else if (lastComma !== -1) {
      var partsC = s.split(",");
      if (partsC.length > 2) {
        s = partsC.slice(0, -1).join("") + "." + partsC[partsC.length - 1];
      } else {
        s = s.replace(",", ".");
      }
    } else if (lastDot !== -1) {
      var partsD = s.split(".");
      if (partsD.length > 2) {
        s = partsD.join("");
      } else if (partsD[1].length === 3 && partsD[0] !== "0" && partsD[0].length <= 3) {
        s = partsD.join("");
      }
    }

    var n = parseFloat(s);
    if (!isFinite(n)) return 0;
    if (negative) n = -n;
    return Math.round(n * 100) / 100;
  }

  function toCents(n) {
    return Math.round(parseNum(n) * 100);
  }

  function fromCents(c) {
    return Math.round(c) / 100;
  }

  function formatMoneyParts(value) {
    var cur = (state.settings && state.settings.currency) || "€";
    var num = isFinite(Number(value)) ? Number(value) : 0;
    var fixed = num.toFixed(2);
    var parts = fixed.split(".");
    var intPart = parts[0];
    var sign = "";
    if (intPart.charAt(0) === "-") {
      sign = "-";
      intPart = intPart.slice(1);
    }
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return { main: sign + intPart, dec: "," + parts[1] + " " + cur };
  }

  function formatMoney(value) {
    var p = formatMoneyParts(value);
    return p.main + p.dec;
  }

  function formatMoneyHTML(value) {
    var p = formatMoneyParts(value);
    return escapeHTML(p.main) + '<span class="money-dec">' + escapeHTML(p.dec) + "</span>";
  }

  function formatNumInput(value) {
    var num = parseNum(value);
    if (!num) return "0";
    var fixed = num.toFixed(2);
    if (fixed.endsWith(".00")) return String(Math.round(num));
    return fixed.replace(".", ",");
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function parseISODate(iso) {
    if (!iso || typeof iso !== "string") return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
    if (!m) return null;
    var y = parseInt(m[1], 10);
    var mo = parseInt(m[2], 10) - 1;
    var d = parseInt(m[3], 10);
    var dt = new Date(Date.UTC(y, mo, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo || dt.getUTCDate() !== d) return null;
    return { y: y, m: mo, d: d };
  }

  function toISODate(y, m, d) {
    var dt = new Date(Date.UTC(y, m, d));
    return dt.getUTCFullYear() + "-" + pad2(dt.getUTCMonth() + 1) + "-" + pad2(dt.getUTCDate());
  }

  function todayISO() {
    var now = new Date();
    return now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
  }

  function getCurrentYearMonth() {
    var now = new Date();
    return { y: now.getFullYear(), m: now.getMonth() };
  }

  function addDaysISO(iso, days) {
    var p = parseISODate(iso);
    if (!p) return todayISO();
    return toISODate(p.y, p.m, p.d + days);
  }

  function diffDaysUTC(startISO, endISO) {
    var a = parseISODate(startISO);
    var b = parseISODate(endISO);
    if (!a || !b) return 0;
    var msA = Date.UTC(a.y, a.m, a.d);
    var msB = Date.UTC(b.y, b.m, b.d);
    return Math.round((msB - msA) / 86400000);
  }

  function addMonthsYM(ym, delta) {
    var dt = new Date(Date.UTC(ym.y, ym.m + delta, 1));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() };
  }

  function getDaysInMonth(y, m) {
    return new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  }

  function getWeekdayMon0(iso) {
    var p = parseISODate(iso);
    if (!p) return 0;
    var jsDay = new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay();
    return (jsDay + 6) % 7;
  }

  function formatDateES(iso) {
    var p = parseISODate(iso);
    if (!p) return "—";
    return pad2(p.d) + "/" + pad2(p.m + 1) + "/" + p.y;
  }

  function formatShortDateES(iso) {
    var p = parseISODate(iso);
    if (!p) return "—";
    return p.d + " " + MONTHS_SHORT_ES[p.m];
  }

  function getBookingUnits(checkIn, checkOut) {
    var diff = diffDaysUTC(checkIn, checkOut);
    return diff >= 1 ? diff : 1;
  }

  function getEffectiveEnd(checkIn, checkOut) {
    if (!checkOut || checkOut <= checkIn) return addDaysISO(checkIn, 1);
    return checkOut;
  }

  function isDateInBooking(iso, res) {
    var effEnd = getEffectiveEnd(res.checkIn, res.checkOut);
    return iso >= res.checkIn && iso < effEnd;
  }

  function bookingsOverlap(aStart, aEnd, bStart, bEnd) {
    var aEff = getEffectiveEnd(aStart, aEnd);
    var bEff = getEffectiveEnd(bStart, bEnd);
    return aStart < bEff && bStart < aEff;
  }

  function dateMatchesPeriod(iso, mode, cursor) {
    if (mode === "all") return true;
    var p = parseISODate(iso);
    if (!p) return false;
    if (mode === "year") return p.y === cursor.y;
    return p.y === cursor.y && p.m === cursor.m;
  }

  function getPeriodLabel(mode, cursor) {
    if (mode === "all") return "Todo el historial";
    if (mode === "year") return "Año " + cursor.y;
    return MONTHS_ES[cursor.m] + " " + cursor.y;
  }

  /* ========================================================================
     Reglas de negocio
     ======================================================================== */
  function isDayBased(prop) {
    if (!prop) return false;
    return prop.type === "Local" || prop.type === "Garaje / Otro";
  }

  function getRateUnit(prop) {
    return isDayBased(prop) ? "/día" : "/noche";
  }

  function getUnitWord(prop, count) {
    if (isDayBased(prop)) return count === 1 ? "día" : "días";
    return count === 1 ? "noche" : "noches";
  }

  function getProperty(id) {
    for (var i = 0; i < state.data.properties.length; i++) {
      if (state.data.properties[i].id === id) return state.data.properties[i];
    }
    return null;
  }

  function getClient(id) {
    for (var i = 0; i < state.data.clients.length; i++) {
      if (state.data.clients[i].id === id) return state.data.clients[i];
    }
    return null;
  }

  function getReservation(id) {
    for (var i = 0; i < state.data.reservations.length; i++) {
      if (state.data.reservations[i].id === id) return state.data.reservations[i];
    }
    return null;
  }

  function getExpense(id) {
    for (var i = 0; i < state.data.expenses.length; i++) {
      if (state.data.expenses[i].id === id) return state.data.expenses[i];
    }
    return null;
  }

  function getPaymentStatus(res) {
    if (!res || res.type === "block") return "bloqueo";
    var totalC = Math.max(0, toCents(res.totalPrice));
    var paidC = Math.max(0, toCents(res.paidAmount));
    if (totalC > 0 && paidC >= totalC) return "pagado";
    if (totalC === 0 && paidC > 0) return "pagado";
    if (paidC > 0) return "parcial";
    return "sin_pagar";
  }

  function getPaymentMeta(status) {
    if (status === "pagado") return { label: "Pagado", badge: "badge-ok", mini: "is-ok" };
    if (status === "parcial") return { label: "Parcial", badge: "badge-warn", mini: "is-warn" };
    return { label: "Sin pagar", badge: "badge-danger", mini: "is-danger" };
  }

  function getDepositMeta(status) {
    for (var i = 0; i < DEPOSIT_OPTIONS.length; i++) {
      if (DEPOSIT_OPTIONS[i].value === status) return DEPOSIT_OPTIONS[i];
    }
    return DEPOSIT_OPTIONS[0];
  }

  function getDepositLongLabel(status) {
    if (status === "pendiente") return "Fianza pendiente";
    if (status === "retenida") return "Fianza pagada";
    if (status === "devuelta") return "Fianza devuelta";
    if (status === "parcial") return "Fianza devuelta en parte";
    return "Sin fianza";
  }

  function getPendingAmount(res) {
    if (!res || res.type === "block") return 0;
    return fromCents(Math.max(0, toCents(res.totalPrice) - toCents(res.paidAmount)));
  }

  function getDepositInCustody(res) {
    if (!res || res.type === "block") return 0;
    if (res.depositStatus === "retenida" || res.depositStatus === "parcial") {
      return fromCents(Math.max(0, toCents(res.depositAmount)));
    }
    return 0;
  }

  function findOverlap(propertyId, checkIn, checkOut, excludeId) {
    for (var i = 0; i < state.data.reservations.length; i++) {
      var r = state.data.reservations[i];
      if (r.propertyId !== propertyId) continue;
      if (excludeId && r.id === excludeId) continue;
      if (bookingsOverlap(checkIn, checkOut, r.checkIn, r.checkOut)) {
        return r;
      }
    }
    return null;
  }

  function buildWhatsAppUrl(phone) {
    if (!phone) return "";
    var digits = String(phone).replace(/[^0-9]/g, "");
    if (!digits) return "";
    if (digits.length === 9 && /^[6789]/.test(digits)) {
      digits = "34" + digits;
    }
    return sanitizeUrl("https://wa.me/" + digits);
  }

  function upsertClientFromReservation(draft) {
    var name = (draft.clientName || "").trim();
    if (!name) return null;
    if (draft.clientId) {
      var existingById = getClient(draft.clientId);
      if (existingById) return existingById.id;
    }
    var lower = name.toLowerCase();
    for (var i = 0; i < state.data.clients.length; i++) {
      var c = state.data.clients[i];
      if (c.name.trim().toLowerCase() === lower) {
        if (!c.phone && draft.clientPhone) c.phone = draft.clientPhone.trim();
        if (!c.dni && draft.clientDni) c.dni = draft.clientDni.trim();
        if (!c.email && draft.clientEmail) c.email = draft.clientEmail.trim();
        return c.id;
      }
    }
    var newClient = {
      id: uid("cli"),
      name: name,
      tag: "Nuevo",
      phone: (draft.clientPhone || "").trim(),
      email: (draft.clientEmail || "").trim(),
      dni: (draft.clientDni || "").trim(),
      notes: (draft.clientNotes || "").trim(),
      createdAt: todayISO()
    };
    state.data.clients.push(newClient);
    return newClient.id;
  }

  function getActiveProperties() {
    return state.data.properties.filter(function (p) { return !p.archived; });
  }

  /* ========================================================================
     Ajustes por defecto, migración visual v2 y datos de ejemplo
     ======================================================================== */
  function createDefaultSettings() {
    return {
      themeSchemaVersion: THEME_SCHEMA_VERSION,
      colors: cloneObj(DEFAULT_COLORS),
      radius: "subtle",
      btnStyle: "solid",
      font: "inter",
      size: "normal",
      calDensity: "normal",
      scanlines: false,
      currency: "€",
      checkInTime: "15:00",
      checkOutTime: "11:00",
      defaultDeposit: 200,
      mobileFullSections: false
    };
  }

  function createSampleData() {
    var today = todayISO();
    var p1 = "prop_atico";
    var p2 = "prop_olivo";
    var p3 = "prop_garaje";

    var c1 = "cli_lucia";
    var c2 = "cli_javier";
    var c3 = "cli_elena";
    var c4 = "cli_marcos";

    return {
      sampleFlag: true,
      properties: [
        {
          id: p1,
          name: "Ático Miraflores",
          type: "Apartamento",
          capacity: 4,
          rate: 135,
          defaultDeposit: 300,
          color: "#5E9E82",
          notes: "Terraza sur, cerradura inteligente, incluye plaza bici. No fumar dentro.",
          archived: false
        },
        {
          id: p2,
          name: "Casa El Olivo",
          type: "Casa",
          capacity: 6,
          rate: 210,
          defaultDeposit: 400,
          color: "#5D8AC4",
          notes: "Jardín privado y barbacoa. Limpieza profunda 3h entre estancias.",
          archived: false
        },
        {
          id: p3,
          name: "Garaje Centro #12",
          type: "Garaje / Otro",
          capacity: 1,
          rate: 18,
          defaultDeposit: 50,
          color: "#8E7AB5",
          notes: "Sótano -1, acceso con mando a distancia. Apto para SUV grande.",
          archived: false
        }
      ],
      clients: [
        {
          id: c1,
          name: "Lucía Serrano Morales",
          tag: "Habitual / VIP",
          phone: "622418903",
          email: "lucia.serrano@correo.es",
          dni: "48219034K",
          notes: "Suele reservar puentes largos. Prefiere llegada a las 16:00.",
          createdAt: addDaysISO(today, -120)
        },
        {
          id: c2,
          name: "Javier Ortega Ruiz",
          tag: "Conocido",
          phone: "655109284",
          email: "j.ortega@ejemplo.es",
          dni: "51048392L",
          notes: "Viaja con mascota pequeña (perro tranquilo). Avisar de fianza.",
          createdAt: addDaysISO(today, -75)
        },
        {
          id: c3,
          name: "Elena Vázquez Castro",
          tag: "Nuevo",
          phone: "689331204",
          email: "elena.vazquez@ejemplo.es",
          dni: "72389104M",
          notes: "Requiere factura con NIF al finalizar la estancia.",
          createdAt: addDaysISO(today, -20)
        },
        {
          id: c4,
          name: "Marcos Navarro Gil",
          tag: "Habitual / VIP",
          phone: "611748592",
          email: "marcos.navarro@ejemplo.es",
          dni: "39014827P",
          notes: "Cliente habitual del garaje y escapadas de invierno.",
          createdAt: addDaysISO(today, -180)
        }
      ],
      reservations: [
        {
          id: "res_1",
          type: "booking",
          propertyId: p1,
          clientId: c1,
          clientName: "Lucía Serrano Morales",
          clientPhone: "622418903",
          clientEmail: "lucia.serrano@correo.es",
          clientDni: "48219034K",
          checkIn: addDaysISO(today, -2),
          checkOut: addDaysISO(today, 3),
          guests: 2,
          discountType: "eur",
          discountValue: 0,
          totalPrice: 675,
          paidAmount: 675,
          paymentMethod: "Transferencia",
          depositAmount: 300,
          depositStatus: "retenida",
          notes: "Llegada confirmada. Juegos de toallas extra preparados."
        },
        {
          id: "res_2",
          type: "booking",
          propertyId: p2,
          clientId: c2,
          clientName: "Javier Ortega Ruiz",
          clientPhone: "655109284",
          clientEmail: "j.ortega@ejemplo.es",
          clientDni: "51048392L",
          checkIn: addDaysISO(today, -5),
          checkOut: today,
          guests: 5,
          discountType: "eur",
          discountValue: 0,
          totalPrice: 1050,
          paidAmount: 300,
          paymentMethod: "Bizum",
          depositAmount: 400,
          depositStatus: "retenida",
          notes: "Saldo pendiente de cobrar en la entrega de llaves. Trae perro."
        },
        {
          id: "res_3",
          type: "booking",
          propertyId: p2,
          clientId: c3,
          clientName: "Elena Vázquez Castro",
          clientPhone: "689331204",
          clientEmail: "elena.vazquez@ejemplo.es",
          clientDni: "72389104M",
          checkIn: today,
          checkOut: addDaysISO(today, 4),
          guests: 4,
          discountType: "eur",
          discountValue: 40,
          totalPrice: 800,
          paidAmount: 0,
          paymentMethod: "Transferencia",
          depositAmount: 400,
          depositStatus: "pendiente",
          notes: "Entrada mismo día que salida anterior. Confirmar hora de limpieza."
        },
        {
          id: "res_4",
          type: "booking",
          propertyId: p3,
          clientId: c4,
          clientName: "Marcos Navarro Gil",
          clientPhone: "611748592",
          clientEmail: "marcos.navarro@ejemplo.es",
          clientDni: "39014827P",
          checkIn: addDaysISO(today, 2),
          checkOut: addDaysISO(today, 7),
          guests: 1,
          discountType: "eur",
          discountValue: 0,
          totalPrice: 90,
          paidAmount: 90,
          paymentMethod: "Bizum",
          depositAmount: 50,
          depositStatus: "no_aplica",
          notes: "Tiene mando de copia autorizado."
        },
        {
          id: "res_5",
          type: "block",
          propertyId: p1,
          clientId: null,
          clientName: "",
          clientPhone: "",
          clientEmail: "",
          clientDni: "",
          checkIn: addDaysISO(today, 4),
          checkOut: addDaysISO(today, 6),
          guests: 1,
          discountType: "eur",
          discountValue: 0,
          totalPrice: 0,
          paidAmount: 0,
          paymentMethod: "Transferencia",
          depositAmount: 0,
          depositStatus: "no_aplica",
          notes: "Revisión anual de caldera y repaso de pintura terraza."
        },
        {
          id: "res_6",
          type: "booking",
          propertyId: p1,
          clientId: c4,
          clientName: "Marcos Navarro Gil",
          clientPhone: "611748592",
          clientEmail: "marcos.navarro@ejemplo.es",
          clientDni: "39014827P",
          checkIn: addDaysISO(today, -11),
          checkOut: addDaysISO(today, -8),
          guests: 2,
          discountType: "eur",
          discountValue: 0,
          totalPrice: 405,
          paidAmount: 405,
          paymentMethod: "Tarjeta",
          depositAmount: 300,
          depositStatus: "devuelta",
          notes: "Estancia completada sin incidencias. Fianza devuelta."
        },
        {
          id: "res_7",
          type: "booking",
          propertyId: p2,
          clientId: c1,
          clientName: "Lucía Serrano Morales",
          clientPhone: "622418903",
          clientEmail: "lucia.serrano@correo.es",
          clientDni: "48219034K",
          checkIn: addDaysISO(today, 22),
          checkOut: addDaysISO(today, 27),
          guests: 6,
          discountType: "pct",
          discountValue: 10,
          totalPrice: 945,
          paidAmount: 300,
          paymentMethod: "Transferencia",
          depositAmount: 400,
          depositStatus: "pendiente",
          notes: "Reserva anticipada con 10% de descuento VIP."
        }
      ],
      expenses: [
        {
          id: "exp_1",
          date: addDaysISO(today, -8),
          propertyId: p1,
          category: "Limpieza",
          concept: "Limpieza y lavandería salida",
          amount: 65,
          method: "Efectivo"
        },
        {
          id: "exp_2",
          date: addDaysISO(today, -3),
          propertyId: p2,
          category: "Mantenimiento",
          concept: "Revisión filtro piscina / jardín",
          amount: 100,
          method: "Transferencia"
        },
        {
          id: "exp_3",
          date: today,
          propertyId: "general",
          category: "Suministros",
          concept: "Reposición amenities y café cápsulas",
          amount: 42.5,
          method: "Tarjeta"
        },
        {
          id: "exp_4",
          date: addDaysISO(today, -1),
          propertyId: p3,
          category: "Comunidad",
          concept: "Cuota mensual plaza garaje",
          amount: 24,
          method: "Transferencia"
        }
      ]
    };
  }

  function createEmptyData() {
    return {
      sampleFlag: false,
      properties: [],
      clients: [],
      reservations: [],
      expenses: []
    };
  }

  function saveData() {
    try {
      localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(state.data));
    } catch (e) {
      showToast("Error al guardar datos locales: " + e.message, "danger");
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
    } catch (e) {
      showToast("Error al guardar ajustes: " + e.message, "danger");
    }
  }

  function loadAll() {
    var defSettings = createDefaultSettings();
    try {
      var rawS = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (rawS) {
        var parsedS = JSON.parse(rawS);
        // Migración visual v0.6: aplica el nuevo tema Obsidiana/Inter/Moderno sin perder moneda ni horarios
        if (!parsedS.themeSchemaVersion || parsedS.themeSchemaVersion < THEME_SCHEMA_VERSION) {
          state.settings = Object.assign({}, defSettings, {
            currency: parsedS.currency || defSettings.currency,
            checkInTime: parsedS.checkInTime || defSettings.checkInTime,
            checkOutTime: parsedS.checkOutTime || defSettings.checkOutTime,
            defaultDeposit: typeof parsedS.defaultDeposit === "number" ? parsedS.defaultDeposit : defSettings.defaultDeposit,
            calDensity: parsedS.calDensity || defSettings.calDensity
          });
          saveSettings();
        } else {
          state.settings = Object.assign({}, defSettings, parsedS);
          state.settings.colors = Object.assign({}, DEFAULT_COLORS, parsedS.colors || {});
        }
      } else {
        state.settings = defSettings;
      }
    } catch (e) {
      state.settings = defSettings;
    }

    try {
      var rawD = localStorage.getItem(STORAGE_DATA_KEY);
      if (rawD) {
        var parsedD = JSON.parse(rawD);
        state.data = {
          sampleFlag: Boolean(parsedD.sampleFlag),
          properties: Array.isArray(parsedD.properties) ? parsedD.properties : [],
          clients: Array.isArray(parsedD.clients) ? parsedD.clients : [],
          reservations: Array.isArray(parsedD.reservations) ? parsedD.reservations : [],
          expenses: Array.isArray(parsedD.expenses) ? parsedD.expenses : []
        };
      } else {
        state.data = createSampleData();
        saveData();
      }
    } catch (e) {
      state.data = createSampleData();
    }
  }

  function applySettingsToDOM() {
    var s = state.settings;
    var root = document.documentElement;
    var c = s.colors || DEFAULT_COLORS;
    var light = isLightTheme(c);

    root.setAttribute("data-color-scheme", light ? "light" : "dark");
    root.style.setProperty("--bg", c.bg);
    root.style.setProperty("--panel", c.panel);
    root.style.setProperty("--surface", c.surface);
    root.style.setProperty("--border", c.border);
    root.style.setProperty(
      "--border-strong",
      light
        ? "color-mix(in srgb, " + c.border + " 65%, " + c.text + " 22%)"
        : "color-mix(in srgb, " + c.border + " 58%, " + c.text + " 22%)"
    );
    root.style.setProperty("--text", c.text);
    root.style.setProperty(
      "--muted",
      light
        ? "color-mix(in srgb, " + c.text + " 58%, " + c.panel + ")"
        : "color-mix(in srgb, " + c.text + " 56%, " + c.bg + ")"
    );
    root.style.setProperty("--accent", c.accent);
    root.style.setProperty("--accent-fg", getContrastText(c.accent));
    root.style.setProperty("--ok", c.ok);
    root.style.setProperty("--warn", c.warn);
    root.style.setProperty("--danger", c.danger);
    root.style.setProperty("--info", c.info);

    root.setAttribute("data-radius", String(s.radius || "subtle"));
    root.setAttribute("data-btn-style", s.btnStyle || "solid");
    root.setAttribute("data-font", s.font || "inter");
    root.setAttribute("data-size", s.size || "normal");
    root.setAttribute("data-cal-density", s.calDensity || "normal");
    root.setAttribute("data-scanlines", s.scanlines ? "on" : "off");
    root.setAttribute("data-mobile-full", s.mobileFullSections ? "on" : "off");

    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", c.bg);
  }

  /* ========================================================================
     Toasts y Modales
     ======================================================================== */
  function showToast(message, type, action) {
    var container = document.getElementById("toast-container");
    if (!container) return;
    var el = document.createElement("div");
    el.className = "toast" + (type ? " is-" + type : "");
    var msg = document.createElement("span");
    msg.className = "toast-msg";
    msg.textContent = message;
    el.appendChild(msg);
    var timer = null;
    function dismiss() {
      if (timer) window.clearTimeout(timer);
      if (el.parentNode) el.parentNode.removeChild(el);
    }
    if (action && action.label && typeof action.onClick === "function") {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast-action";
      btn.textContent = action.label;
      btn.addEventListener("click", function () {
        dismiss();
        action.onClick();
      });
      el.appendChild(btn);
    }
    container.appendChild(el);
    timer = window.setTimeout(dismiss, action ? 7000 : 3200);
  }

  function openModal(opts) {
    var root = document.getElementById("modal-root");
    if (!root) return;
    var sizeClass = opts.size === "lg" ? " is-lg" : (opts.size === "sm" ? " is-sm" : "");
    var extraClass = opts.className ? " " + opts.className : "";
    root.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal"></div>' +
      '<div class="modal-dialog' + sizeClass + extraClass + '" role="dialog" aria-modal="true" aria-label="' + escapeHTML(opts.title || "Ventana") + '">' +
        '<div class="modal-header">' +
          '<h2 class="modal-title">' + escapeHTML(opts.title || "") + "</h2>" +
          '<button type="button" class="modal-close" data-action="close-modal" aria-label="Cerrar">' + icon("x", 18) + "</button>" +
        "</div>" +
        '<div class="modal-body" id="modal-body">' + (opts.body || "") + "</div>" +
        (opts.footer ? '<div class="modal-footer">' + opts.footer + "</div>" : "") +
      "</div>";
    root.classList.add("is-open");
    root.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (typeof opts.onOpen === "function") opts.onOpen();
  }

  function setSettingsTabActive(active) {
    var settingsBtn = document.querySelector('.bottom-tab[data-settings-tab="true"]');
    if (!settingsBtn) return;
    settingsBtn.classList.toggle("is-active", Boolean(active));
    if (active) {
      document.querySelectorAll(".bottom-tab[data-tab]").forEach(function (b) {
        b.classList.remove("is-active");
      });
    } else if (state.activeTab) {
      document.querySelectorAll(".bottom-tab[data-tab]").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-tab") === state.activeTab);
      });
    }
  }

  function closeModal() {
    var root = document.getElementById("modal-root");
    if (!root) return;
    root.classList.remove("is-open");
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = "";
    document.body.style.overflow = "";
    state.resDraft = null;
    state.confirmCallback = null;
    state.settingsOpen = false;
    setSettingsTabActive(false);
  }

  function openConfirmModal(title, message, confirmLabel, confirmVariant, onConfirm) {
    state.confirmCallback = onConfirm;
    openModal({
      title: title,
      size: "sm",
      className: "modal-confirm",
      body: '<p class="mb-0 confirm-text">' + escapeHTML(message) + "</p>",
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>' +
          '<button type="button" class="btn ' + (confirmVariant || "btn-danger") + '" data-action="confirm-modal-ok">' +
            escapeHTML(confirmLabel || "Sí, borrar") +
          "</button>" +
        "</div>"
    });
  }

  /* ========================================================================
     Navegación y filtro global de propiedades
     ======================================================================== */
  function syncGlobalPropSelect() {
    var sel = document.getElementById("global-prop-filter");
    if (!sel) return;
    var html = '<option value="all">Todas las viviendas</option>';
    state.data.properties.forEach(function (p) {
      var lbl = p.name + (p.archived ? " (archivada)" : "");
      html += '<option value="' + escapeHTML(p.id) + '"' +
        (state.globalPropFilter === p.id ? " selected" : "") + ">" +
        escapeHTML(lbl) + "</option>";
    });
    sel.innerHTML = html;
    if (state.globalPropFilter !== "all" && !getProperty(state.globalPropFilter)) {
      state.globalPropFilter = "all";
      sel.value = "all";
    }
  }

  function isMobileView() {
    return window.innerWidth < 768;
  }

  function isTabHiddenOnMobile(tab) {
    return tab === "propiedades" || tab === "finanzas";
  }

  function mobileFullSectionsEnabled() {
    return Boolean(state.settings && state.settings.mobileFullSections);
  }

  function syncTabUI() {
    var tabs = document.querySelectorAll(".nav-tab, .bottom-tab");
    tabs.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-tab") === state.activeTab);
    });
    var sections = document.querySelectorAll(".view-section");
    sections.forEach(function (sec) {
      sec.classList.toggle("is-active", sec.id === "view-" + state.activeTab);
    });
    var main = document.getElementById("main-content");
    if (main) main.classList.toggle("is-wide", state.activeTab === "calendario" && !isMobileView());
    if (state.settingsOpen) setSettingsTabActive(true);
  }

  function switchTab(tab) {
    if (isMobileView() && isTabHiddenOnMobile(tab) && !mobileFullSectionsEnabled()) {
      tab = "panel";
    }
    state.activeTab = tab;
    syncTabUI();
    window.scrollTo(0, 0);
    renderActiveView();
  }

  function renderActiveView() {
    if (isMobileView() && isTabHiddenOnMobile(state.activeTab) && !mobileFullSectionsEnabled()) {
      state.activeTab = "panel";
      syncTabUI();
    }
    syncGlobalPropSelect();
    var container = document.getElementById("view-" + state.activeTab);
    if (!container) return;
    try {
      var mobile = isMobileView();
      if (state.activeTab === "panel") container.innerHTML = mobile ? buildMobilePanelHTML() : buildPanelHTML();
      else if (state.activeTab === "calendario") container.innerHTML = mobile ? buildMobileFechasHTML() : buildCalendarHTML();
      else if (state.activeTab === "clientes") container.innerHTML = mobile ? buildMobileClientsHTML() : buildClientsHTML();
      else if (state.activeTab === "propiedades") container.innerHTML = buildPropertiesHTML();
      else if (state.activeTab === "finanzas") container.innerHTML = buildFinancesHTML();
    } catch (err) {
      container.innerHTML =
        '<div class="render-error">' +
          "<h3>No se ha podido mostrar esta sección</h3>" +
          "<p>" + escapeHTML(err && err.message ? err.message : String(err)) + "</p>" +
          '<button type="button" class="btn btn-primary" data-action="go-tab" data-tab="panel">Volver a Inicio</button>' +
        "</div>";
    }
  }

  function buildPropOptionsHTML(selectedId, includeGeneral, includeArchived) {
    var html = "";
    if (includeGeneral) {
      html += '<option value="general"' + (selectedId === "general" ? " selected" : "") + ">General (sin vivienda)</option>";
    }
    state.data.properties.forEach(function (p) {
      if (p.archived && !includeArchived && p.id !== selectedId) return;
      html += '<option value="' + escapeHTML(p.id) + '"' + (p.id === selectedId ? " selected" : "") + ">" +
        escapeHTML(p.name + (p.archived ? " (Archivada)" : "")) + "</option>";
    });
    return html;
  }

  /* ========================================================================
     Cálculos financieros compartidos (centavos exactos)
     ======================================================================== */
  function computeMetrics(periodMode, cursor, propFilter, includeGeneralExpenses) {
    var contractedC = 0;
    var collectedC = 0;
    var pendingC = 0;
    var expensesC = 0;
    var custodyC = 0;

    state.data.reservations.forEach(function (r) {
      if (r.type === "block") return;
      if (propFilter !== "all" && r.propertyId !== propFilter) return;

      custodyC += toCents(getDepositInCustody(r));

      if (!dateMatchesPeriod(r.checkIn, periodMode, cursor)) return;
      var tC = Math.max(0, toCents(r.totalPrice));
      var pC = Math.max(0, toCents(r.paidAmount));
      contractedC += tC;
      collectedC += pC;
      pendingC += Math.max(0, tC - pC);
    });

    state.data.expenses.forEach(function (e) {
      if (!dateMatchesPeriod(e.date, periodMode, cursor)) return;
      if (propFilter !== "all") {
        if (e.propertyId === "general") {
          if (!includeGeneralExpenses) return;
        } else if (e.propertyId !== propFilter) {
          return;
        }
      }
      expensesC += toCents(e.amount);
    });

    return {
      contracted: fromCents(contractedC),
      collected: fromCents(collectedC),
      pending: fromCents(pendingC),
      expenses: fromCents(expensesC),
      net: fromCents(collectedC - expensesC),
      custody: fromCents(custodyC)
    };
  }

  function computeOccupancyToday(propFilter) {
    var today = todayISO();
    var activeProps = getActiveProperties().filter(function (p) {
      return propFilter === "all" || p.id === propFilter;
    });
    var occupied = 0;
    activeProps.forEach(function (p) {
      var busy = state.data.reservations.some(function (r) {
        return r.propertyId === p.id && isDateInBooking(today, r);
      });
      if (busy) occupied++;
    });
    return { occupied: occupied, free: Math.max(0, activeProps.length - occupied), total: activeProps.length };
  }

  function computeMonthOccupancyPct(ym, propFilter) {
    var activeProps = getActiveProperties().filter(function (p) {
      return propFilter === "all" || p.id === propFilter;
    });
    if (activeProps.length === 0) return 0;
    var days = getDaysInMonth(ym.y, ym.m);
    var totalSlots = activeProps.length * days;
    var busySlots = 0;

    for (var d = 1; d <= days; d++) {
      var iso = toISODate(ym.y, ym.m, d);
      for (var i = 0; i < activeProps.length; i++) {
        var pid = activeProps[i].id;
        var hasBooking = state.data.reservations.some(function (r) {
          return r.propertyId === pid && r.type !== "block" && isDateInBooking(iso, r);
        });
        if (hasBooking) busySlots++;
      }
    }
    return Math.round((busySlots / totalSlots) * 100);
  }

  function buildProgressBarHTML(pct) {
    var clamped = Math.max(0, Math.min(100, pct));
    return '<div class="progress-track" role="progressbar" aria-valuenow="' + clamped + '" aria-valuemin="0" aria-valuemax="100">' +
      '<div class="progress-fill" style="width:' + clamped + '%"></div>' +
    "</div>";
  }

  /* ========================================================================
     MODO RÁPIDO MÓVIL (< 768px): Inicio, Fechas y Clientes sencillos
     ======================================================================== */
  function buildMobilePanelHTML() {
    var ym = state.quickMonth || getCurrentYearMonth();
    var m = computeMetrics("month", ym, "all", true);
    var occPct = computeMonthOccupancyPct(ym, "all");
    var today = todayISO();

    var upcoming = state.data.reservations.filter(function (r) {
      return r.type !== "block" && r.checkIn >= today;
    }).sort(function (a, b) {
      return a.checkIn.localeCompare(b.checkIn) || (a.checkOut || "").localeCompare(b.checkOut || "");
    }).slice(0, 3);

    var upcomingHTML = upcoming.length === 0
      ? '<div class="quick-empty">No hay próximas entradas apuntadas.</div>'
      : upcoming.map(function (r) {
          var prop = getProperty(r.propertyId);
          return '<div class="quick-arrival-card">' +
            '<span class="color-dot" style="background:' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
            '<div class="quick-arrival-main">' +
              '<div class="quick-arrival-name">' + escapeHTML(r.clientName) + "</div>" +
              '<div class="quick-arrival-meta">' + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + "</div>" +
              '<div class="quick-arrival-prop">' + escapeHTML(prop ? prop.name : "Vivienda") + "</div>" +
            "</div>" +
          "</div>";
        }).join("");

    return (
      '<div class="quick-panel">' +
        '<div class="quick-month-bar">' +
          '<button type="button" class="quick-month-btn" data-action="quick-month-nav" data-dir="-1" aria-label="Mes anterior">◀</button>' +
          '<span class="quick-month-label">' + escapeHTML(MONTHS_ES[ym.m] + " " + ym.y) + "</span>" +
          '<button type="button" class="quick-month-btn" data-action="quick-month-nav" data-dir="1" aria-label="Mes siguiente">▶</button>' +
        "</div>" +
        '<div class="quick-kpi-grid">' +
          '<div class="quick-kpi-card">' +
            '<span class="quick-kpi-label">Cobrado</span>' +
            '<span class="quick-kpi-value">' + formatMoneyHTML(m.collected) + "</span>" +
          "</div>" +
          '<div class="quick-kpi-card">' +
            '<span class="quick-kpi-label">Por cobrar</span>' +
            '<span class="quick-kpi-value">' + formatMoneyHTML(m.pending) + "</span>" +
          "</div>" +
          '<div class="quick-kpi-card">' +
            '<span class="quick-kpi-label">Ocupación</span>' +
            '<span class="quick-kpi-value">' + occPct + '<span class="money-dec">%</span></span>' +
            buildProgressBarHTML(occPct) +
          "</div>" +
          '<div class="quick-kpi-card">' +
            '<span class="quick-kpi-label">Gastos</span>' +
            '<span class="quick-kpi-value">' + formatMoneyHTML(m.expenses) + "</span>" +
          "</div>" +
        "</div>" +
        '<div class="quick-actions">' +
          '<button type="button" class="btn btn-primary quick-action-btn" data-action="new-res">' + icon("plus", 20) + "<span>Añadir fechas</span></button>" +
          '<button type="button" class="btn btn-secondary quick-action-btn" data-action="new-client">' + icon("plus", 20) + "<span>Añadir cliente</span></button>" +
        "</div>" +
        '<div class="quick-arrivals">' +
          '<h2 class="quick-section-title">Próximas entradas</h2>' +
          upcomingHTML +
        "</div>" +
      "</div>"
    );
  }

  function buildMobileFechasHTML() {
    var cursorP = parseISODate(state.calCursor) || parseISODate(todayISO());
    var today = todayISO();
    var firstISO = toISODate(cursorP.y, cursorP.m, 1);
    var startOffset = getWeekdayMon0(firstISO);
    var daysInMonth = getDaysInMonth(cursorP.y, cursorP.m);
    var totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    var reservations = state.data.reservations;
    var selISO = state.calSelectedDay || today;

    var weekdaysHTML = WEEKDAYS_SHORT_ES.map(function (w) {
      return '<div class="m-cal-weekday">' + w + "</div>";
    }).join("");

    var cellsHTML = "";
    for (var i = 0; i < totalCells; i++) {
      var dayNum = i - startOffset + 1;
      var iso = toISODate(cursorP.y, cursorP.m, dayNum);
      var p = parseISODate(iso);
      var isOther = p.m !== cursorP.m;
      var isToday = iso === today;
      var isSelected = iso === selISO;
      var dayEvents = reservations.filter(function (r) { return isDateInBooking(iso, r); });
      var dots = dayEvents.slice(0, 4).map(function (r) {
        var prop = getProperty(r.propertyId);
        var col = r.type === "block" ? "#8A909E" : (prop ? prop.color : "#8A909E");
        return '<span class="m-cal-dot" style="background:' + escapeHTML(col) + '"></span>';
      }).join("");
      cellsHTML +=
        '<button type="button" class="m-cal-day' +
          (isOther ? " is-other" : "") +
          (isToday ? " is-today" : "") +
          (isSelected ? " is-selected" : "") +
          '" data-action="cal-cell-click" data-date="' + iso + '" aria-label="' + escapeHTML(formatDateES(iso)) + '">' +
          '<span class="m-cal-day-num">' + p.d + "</span>" +
          '<span class="m-cal-dots">' + dots + "</span>" +
        "</button>";
    }

    var selEvents = reservations.filter(function (r) { return isDateInBooking(selISO, r); });
    selEvents.sort(function (a, b) {
      if (a.type === "block" && b.type !== "block") return 1;
      if (b.type === "block" && a.type !== "block") return -1;
      return (a.checkIn || "").localeCompare(b.checkIn || "");
    });

    var selCardsHTML = selEvents.length === 0
      ? '<div class="quick-empty">No hay reservas ni bloqueos el ' + escapeHTML(formatDateES(selISO)) + ".</div>"
      : selEvents.map(function (r) {
          var prop = getProperty(r.propertyId);
          var propName = prop ? prop.name : "Vivienda";
          var propColor = prop ? prop.color : "#8A909E";
          if (r.type === "block") {
            return '<div class="m-day-card" style="border-left-color:#8A909E">' +
              '<div class="m-day-card-top"><span class="m-day-name">Bloqueo</span><span class="badge badge-muted">Ocupado</span></div>' +
              '<div class="m-day-prop"><span class="color-dot" style="background:' + escapeHTML(propColor) + '"></span><span>' + escapeHTML(propName) + "</span></div>" +
              '<div class="m-day-dates">' + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + "</div>" +
              (r.notes ? '<div class="m-day-dates">' + escapeHTML(r.notes) + "</div>" : "") +
              '<button type="button" class="btn btn-secondary m-day-edit" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 15) + "<span>Editar</span></button>" +
            "</div>";
          }
          var pm = getPaymentMeta(getPaymentStatus(r));
          var dm = getDepositMeta(r.depositStatus);
          return '<div class="m-day-card" style="border-left-color:' + escapeHTML(propColor) + '">' +
            '<div class="m-day-card-top">' +
              '<span class="m-day-name">' + escapeHTML(r.clientName) + "</span>" +
            "</div>" +
            '<div class="m-day-prop"><span class="color-dot" style="background:' + escapeHTML(propColor) + '"></span><span>' + escapeHTML(propName) + "</span></div>" +
            '<div class="m-day-dates">' + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + "</div>" +
            '<div class="m-day-badges">' +
              '<span class="badge ' + pm.badge + '">' + escapeHTML(pm.label) + "</span>" +
              '<span class="badge ' + dm.badge + '">' + escapeHTML(getDepositLongLabel(r.depositStatus)) + "</span>" +
            "</div>" +
            '<button type="button" class="btn btn-secondary m-day-edit" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 15) + "<span>Editar</span></button>" +
          "</div>";
        }).join("");

    var monthTitle = MONTHS_ES[cursorP.m] + " " + cursorP.y;

    return (
      '<div class="m-fechas">' +
        '<div class="m-fechas-head">' +
          '<div class="m-month-nav">' +
            '<button type="button" class="quick-month-btn" data-action="cal-nav" data-dir="-1" aria-label="Mes anterior">◀</button>' +
            '<span class="m-month-title">' + escapeHTML(monthTitle) + "</span>" +
            '<button type="button" class="quick-month-btn" data-action="cal-nav" data-dir="1" aria-label="Mes siguiente">▶</button>' +
          "</div>" +
          '<button type="button" class="btn btn-secondary m-today-btn" data-action="cal-today">Hoy</button>' +
        "</div>" +
        '<button type="button" class="btn btn-primary m-add-dates-btn" data-action="new-res" data-date="' + escapeHTML(selISO) + '">' + icon("plus", 20) + "<span>Añadir fechas</span></button>" +
        '<div class="m-cal-card">' +
          '<div class="m-cal-weekdays">' + weekdaysHTML + "</div>" +
          '<div class="m-cal-days">' + cellsHTML + "</div>" +
        "</div>" +
        '<div class="m-day-detail">' +
          '<div class="m-day-detail-head">' +
            '<h2 class="m-day-title">' + (selISO === today ? "Hoy · " : "") + escapeHTML(formatDateES(selISO)) + "</h2>" +
            '<button type="button" class="btn btn-sm btn-primary" data-action="new-res" data-date="' + escapeHTML(selISO) + '">' + icon("plus", 15) + "<span>Añadir</span></button>" +
          "</div>" +
          selCardsHTML +
        "</div>" +
      "</div>"
    );
  }

  function buildMobileClientsHTML() {
    var search = state.clientsSearch.trim().toLowerCase();
    var filtered = state.data.clients.filter(function (c) {
      if (!search) return true;
      return (c.name || "").toLowerCase().indexOf(search) !== -1 ||
        (c.phone || "").toLowerCase().indexOf(search) !== -1 ||
        (c.email || "").toLowerCase().indexOf(search) !== -1 ||
        (c.dni || "").toLowerCase().indexOf(search) !== -1;
    });
    filtered.sort(function (a, b) { return (a.name || "").localeCompare(b.name || ""); });

    var cardsHTML = filtered.length === 0
      ? '<div class="quick-empty">' + (state.data.clients.length === 0
          ? "Todavía no hay clientes. Pulsa «Añadir cliente» para apuntar el primero."
          : "No hay clientes que coincidan con la búsqueda.") + "</div>"
      : filtered.map(function (c) {
          var waUrl = buildWhatsAppUrl(c.phone);
          var phoneHTML = "";
          if (c.phone) {
            phoneHTML = waUrl
              ? '<a class="m-client-phone" href="' + escapeHTML(waUrl) + '" target="_blank" rel="noopener noreferrer">' + icon("phone", 16) + "<span>" + escapeHTML(c.phone) + '</span><span class="m-client-wa">WhatsApp</span></a>'
              : '<span class="m-client-phone is-plain">' + icon("phone", 16) + "<span>" + escapeHTML(c.phone) + "</span></span>";
          }
          return (
            '<article class="m-client-card">' +
              '<h3 class="m-client-name">' + escapeHTML(c.name) + "</h3>" +
              phoneHTML +
              (c.notes ? '<p class="m-client-note">' + escapeHTML(c.notes) + "</p>" : "") +
              '<div class="m-client-actions">' +
                '<button type="button" class="btn btn-primary" data-action="new-res-client" data-id="' + escapeHTML(c.id) + '">' + icon("plus", 18) + "<span>Añadir fechas</span></button>" +
              "</div>" +
              '<div class="m-client-actions-ghost">' +
                '<button type="button" class="btn btn-ghost btn-sm" data-action="edit-client" data-id="' + escapeHTML(c.id) + '">' + icon("edit", 14) + "<span>Editar</span></button>" +
                '<button type="button" class="btn btn-ghost btn-sm btn-ghost-danger" data-action="delete-client" data-id="' + escapeHTML(c.id) + '">' + icon("trash", 14) + "<span>Borrar</span></button>" +
              "</div>" +
            "</article>"
          );
        }).join("");

    return (
      '<div class="quick-clients">' +
        '<div class="quick-clients-head">' +
          '<h1 class="section-title">Clientes</h1>' +
          '<button type="button" class="btn btn-primary m-add-client-btn" data-action="new-client">' + icon("plus", 20) + "<span>Añadir cliente</span></button>" +
        "</div>" +
        '<div class="search-wrap m-clients-search">' +
          '<span class="search-icon">' + icon("search", 17) + "</span>" +
          '<input type="search" class="input" placeholder="Buscar por nombre o teléfono..." aria-label="Buscar clientes" value="' + escapeHTML(state.clientsSearch) + '" data-input="clients-search">' +
        "</div>" +
        '<div class="m-clients-list">' + cardsHTML + "</div>" +
      "</div>"
    );
  }

  /* ========================================================================
     VISTA: PANEL
     ======================================================================== */
  function buildPanelHTML() {
    var m = computeMetrics(state.panelPeriodMode, state.panelCursor, state.globalPropFilter, true);
    var occToday = computeOccupancyToday(state.globalPropFilter);
    var occMonthYM = state.panelPeriodMode === "month" ? state.panelCursor : getCurrentYearMonth();
    var occPct = computeMonthOccupancyPct(occMonthYM, state.globalPropFilter);

    var today = todayISO();
    var end7 = addDaysISO(today, 7);

    var checkIns = [];
    var checkOuts = [];
    var pendingPayDep = [];
    var blocks = [];

    var filteredRes = state.data.reservations.filter(function (r) {
      return state.globalPropFilter === "all" || r.propertyId === state.globalPropFilter;
    });

    filteredRes.forEach(function (r) {
      if (r.type === "block") {
        var effEndB = getEffectiveEnd(r.checkIn, r.checkOut);
        if (r.checkIn <= end7 && effEndB > today) blocks.push(r);
        return;
      }
      if (r.checkIn >= today && r.checkIn <= end7) checkIns.push(r);
      if (r.checkOut >= today && r.checkOut <= end7) checkOuts.push(r);
      var ps = getPaymentStatus(r);
      if (ps !== "pagado" || r.depositStatus === "pendiente") pendingPayDep.push(r);
    });

    checkIns.sort(function (a, b) { return a.checkIn.localeCompare(b.checkIn); });
    checkOuts.sort(function (a, b) { return a.checkOut.localeCompare(b.checkOut); });
    pendingPayDep.sort(function (a, b) { return a.checkIn.localeCompare(b.checkIn); });
    blocks.sort(function (a, b) { return a.checkIn.localeCompare(b.checkIn); });

    var cleaningsHTML = checkOuts.length === 0
      ? '<div class="empty-state">No hay salidas ni limpiezas en los próximos 7 días.</div>'
      : checkOuts.map(function (r) {
          var prop = getProperty(r.propertyId);
          var sameDayIn = filteredRes.find(function (other) {
            return other.id !== r.id && other.type !== "block" &&
              other.propertyId === r.propertyId && other.checkIn === r.checkOut;
          });
          return '<div class="radar-item' + (sameDayIn ? " is-turnover" : "") + '">' +
            '<div class="radar-item-main">' +
              '<div class="radar-item-title">' +
                '<span class="color-dot" style="background:' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
                escapeHTML(prop ? prop.name : "Vivienda") +
                (sameDayIn
                  ? '<span class="badge badge-warn">Cambio mismo día</span>'
                  : '<span class="badge badge-info">Limpieza</span>') +
              "</div>" +
              '<div class="radar-item-meta">' +
                "<span>" + escapeHTML(formatShortDateES(r.checkOut)) + " · " + escapeHTML(state.settings.checkOutTime) + "</span>" +
                "<span>Sale: " + escapeHTML(r.clientName) + "</span>" +
                (sameDayIn ? '<span class="text-warn fw-bold">Entra: ' + escapeHTML(sameDayIn.clientName) + " · " + escapeHTML(state.settings.checkInTime) + "</span>" : "") +
              "</div>" +
            "</div>" +
            '<div class="radar-item-actions">' +
              '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Ver</span></button>" +
            "</div>" +
          "</div>";
        }).join("");

    var checkInsHTML = checkIns.length === 0
      ? '<div class="empty-state">No hay entradas previstas en los próximos 7 días.</div>'
      : checkIns.map(function (r) {
          var prop = getProperty(r.propertyId);
          var pm = getPaymentMeta(getPaymentStatus(r));
          var dm = getDepositMeta(r.depositStatus);
          var units = getBookingUnits(r.checkIn, r.checkOut);
          return '<div class="radar-item">' +
            '<div class="radar-item-main">' +
              '<div class="radar-item-title">' +
                '<span class="color-dot" style="background:' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
                escapeHTML(r.clientName) +
                '<span class="badge ' + pm.badge + '">' + pm.label + "</span>" +
                '<span class="badge ' + dm.badge + '">' + dm.short + "</span>" +
              "</div>" +
              '<div class="radar-item-meta">' +
                "<span>" + escapeHTML(prop ? prop.name : "Vivienda") + "</span>" +
                "<span>" + escapeHTML(formatShortDateES(r.checkIn)) + " – " + escapeHTML(formatShortDateES(r.checkOut)) + " (" + units + " " + getUnitWord(prop, units) + ")</span>" +
              "</div>" +
            "</div>" +
            '<div class="radar-item-actions">' +
              '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
            "</div>" +
          "</div>";
        }).join("");

    var checkOutsHTML = checkOuts.length === 0
      ? '<div class="empty-state">No hay salidas previstas en los próximos 7 días.</div>'
      : checkOuts.map(function (r) {
          var prop = getProperty(r.propertyId);
          var pm = getPaymentMeta(getPaymentStatus(r));
          var dm = getDepositMeta(r.depositStatus);
          return '<div class="radar-item">' +
            '<div class="radar-item-main">' +
              '<div class="radar-item-title">' +
                '<span class="color-dot" style="background:' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
                escapeHTML(r.clientName) +
                '<span class="badge ' + pm.badge + '">' + pm.label + "</span>" +
                '<span class="badge ' + dm.badge + '">' + dm.short + "</span>" +
              "</div>" +
              '<div class="radar-item-meta">' +
                "<span>" + escapeHTML(prop ? prop.name : "Vivienda") + "</span>" +
                "<span>Salida: " + escapeHTML(formatShortDateES(r.checkOut)) + "</span>" +
              "</div>" +
            "</div>" +
            '<div class="radar-item-actions">' +
              '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
            "</div>" +
          "</div>";
        }).join("");

    var pendingHTML = pendingPayDep.length === 0
      ? '<div class="empty-state">Todo al día. No hay cobros ni fianzas pendientes.</div>'
      : pendingPayDep.map(function (r) {
          var prop = getProperty(r.propertyId);
          var ps = getPaymentStatus(r);
          var pm = getPaymentMeta(ps);
          var dm = getDepositMeta(r.depositStatus);
          var pend = getPendingAmount(r);
          return '<div class="radar-item">' +
            '<div class="radar-item-main">' +
              '<div class="radar-item-title">' +
                '<span class="color-dot" style="background:' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
                escapeHTML(r.clientName) +
                '<span class="badge ' + pm.badge + '">' + pm.label + "</span>" +
                (r.depositStatus === "pendiente" ? '<span class="badge ' + dm.badge + '">' + dm.short + "</span>" : "") +
              "</div>" +
              '<div class="radar-item-meta">' +
                "<span>" + escapeHTML(prop ? prop.name : "Vivienda") + "</span>" +
                "<span>" + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + "</span>" +
                (pend > 0 ? '<span class="text-danger fw-bold">Pendiente: ' + escapeHTML(formatMoney(pend)) + "</span>" : "") +
                (r.depositStatus === "pendiente" ? '<span class="text-warn fw-bold">Fianza: ' + escapeHTML(formatMoney(r.depositAmount)) + "</span>" : "") +
              "</div>" +
            "</div>" +
            '<div class="radar-item-actions">' +
              (ps !== "pagado" ? '<button type="button" class="btn btn-xs btn-ok" data-action="quick-pay" data-id="' + escapeHTML(r.id) + '">' + icon("check", 13) + "<span>Marcar pagado</span></button>" : "") +
              (r.depositStatus === "pendiente" ? '<button type="button" class="btn btn-xs btn-info" data-action="quick-deposit" data-id="' + escapeHTML(r.id) + '">' + icon("check", 13) + "<span>Fianza recibida</span></button>" : "") +
              '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
            "</div>" +
          "</div>";
        }).join("");

    var blocksHTML = blocks.length === 0
      ? '<div class="empty-state">No hay bloqueos en los próximos 7 días.</div>'
      : blocks.map(function (r) {
          var prop = getProperty(r.propertyId);
          return '<div class="radar-item">' +
            '<div class="radar-item-main">' +
              '<div class="radar-item-title">' +
                '<span class="color-dot" style="background:' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
                escapeHTML(prop ? prop.name : "Vivienda") +
                '<span class="badge badge-muted">Bloqueo</span>' +
              "</div>" +
              '<div class="radar-item-meta">' +
                "<span>" + escapeHTML(formatShortDateES(r.checkIn)) + " – " + escapeHTML(formatShortDateES(r.checkOut)) + "</span>" +
                "<span>" + escapeHTML(r.notes || "Uso propio / mantenimiento") + "</span>" +
              "</div>" +
            "</div>" +
            '<div class="radar-item-actions">' +
              '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
            "</div>" +
          "</div>";
        }).join("");

    return (
      '<div class="section-header">' +
        '<div class="section-title-group">' +
          '<span class="section-kicker">Tu negocio de un vistazo</span>' +
          '<h1 class="section-title">Inicio</h1>' +
        "</div>" +
        '<div class="toolbar">' +
          '<div class="btn-group" role="group" aria-label="Periodo">' +
            '<button type="button" class="btn seg-btn' + (state.panelPeriodMode === "month" ? " is-active" : "") + '" data-action="panel-mode" data-mode="month">Mes</button>' +
            '<button type="button" class="btn seg-btn' + (state.panelPeriodMode === "year" ? " is-active" : "") + '" data-action="panel-mode" data-mode="year">Año</button>' +
            '<button type="button" class="btn seg-btn' + (state.panelPeriodMode === "all" ? " is-active" : "") + '" data-action="panel-mode" data-mode="all">Todo</button>' +
          "</div>" +
          '<div class="period-nav">' +
            '<button type="button" class="btn btn-icon" data-action="panel-nav" data-dir="-1" aria-label="Anterior"' + (state.panelPeriodMode === "all" ? " disabled" : "") + ">" + icon("chevLeft", 15) + "</button>" +
            '<span class="period-label">' + escapeHTML(getPeriodLabel(state.panelPeriodMode, state.panelCursor)) + "</span>" +
            '<button type="button" class="btn btn-icon" data-action="panel-nav" data-dir="1" aria-label="Siguiente"' + (state.panelPeriodMode === "all" ? " disabled" : "") + ">" + icon("chevRight", 15) + "</button>" +
          "</div>" +
          '<button type="button" class="btn btn-primary" data-action="new-res">' + icon("plus", 16) + "<span>Nueva reserva</span></button>" +
        "</div>" +
      "</div>" +

      '<div class="kpi-grid">' +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-ok"></span>Cobrado</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.collected) + "</span>" +
          '<span class="kpi-sub">Total acordado: ' + escapeHTML(formatMoney(m.contracted)) + " · sin fianzas</span>" +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-warn"></span>Por cobrar</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.pending) + "</span>" +
          '<span class="kpi-sub">Te falta por cobrar en este periodo</span>' +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-danger"></span>Gastos</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.expenses) + "</span>" +
          '<span class="kpi-sub">Limpieza, suministros y otros</span>' +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-accent"></span>Ganancia</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.net) + "</span>" +
          '<span class="kpi-sub">Lo cobrado menos los gastos</span>' +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-info"></span>Ocupación hoy</span>' +
          '<span class="kpi-value">' + occToday.occupied + '<span class="money-dec"> / ' + occToday.total + "</span></span>" +
          '<span class="kpi-sub">' + occToday.occupied + " ocupadas · " + occToday.free + " libres</span>" +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-ok"></span>Ocupación en ' + escapeHTML(MONTHS_ES[occMonthYM.m]) + "</span>" +
          '<span class="kpi-value">' + occPct + '<span class="money-dec">%</span></span>' +
          buildProgressBarHTML(occPct) +
        "</div>" +
      "</div>" +

      '<div class="panel">' +
        '<div class="panel-header">' +
          '<h2 class="panel-title">Próximos 7 días</h2>' +
          '<span class="panel-meta"><span class="kpi-dot is-ok"></span>' + escapeHTML(formatShortDateES(today)) + " – " + escapeHTML(formatShortDateES(end7)) + "</span>" +
        "</div>" +
        '<div class="radar-grid">' +
          '<div class="radar-subpanel">' +
            '<div class="radar-subpanel-header"><h3 class="radar-subpanel-title">Entradas</h3><span class="badge badge-neutral">' + checkIns.length + "</span></div>" +
            '<div class="radar-list">' + checkInsHTML + "</div>" +
          "</div>" +
          '<div class="radar-subpanel">' +
            '<div class="radar-subpanel-header"><h3 class="radar-subpanel-title">Salidas</h3><span class="badge badge-neutral">' + checkOuts.length + "</span></div>" +
            '<div class="radar-list">' + checkOutsHTML + "</div>" +
          "</div>" +
          '<div class="radar-subpanel">' +
            '<div class="radar-subpanel-header"><h3 class="radar-subpanel-title">Limpiezas y cambios</h3><span class="badge badge-neutral">' + checkOuts.length + "</span></div>" +
            '<div class="radar-list">' + cleaningsHTML + "</div>" +
          "</div>" +
          '<div class="radar-subpanel">' +
            '<div class="radar-subpanel-header"><h3 class="radar-subpanel-title">Bloqueos</h3><span class="badge badge-neutral">' + blocks.length + "</span></div>" +
            '<div class="radar-list">' + blocksHTML + "</div>" +
          "</div>" +
          '<div class="radar-subpanel radar-card-full">' +
            '<div class="radar-subpanel-header"><h3 class="radar-subpanel-title">Cobros y fianzas pendientes</h3><span class="badge badge-neutral">' + pendingPayDep.length + "</span></div>" +
            '<div class="radar-list">' + pendingHTML + "</div>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  /* ========================================================================
     VISTA: CALENDARIO
     ======================================================================== */
  function buildCalendarHTML() {
    var cursorP = parseISODate(state.calCursor) || parseISODate(todayISO());
    var monthTitle = MONTHS_ES[cursorP.m] + " " + cursorP.y;
    var activeProps = getActiveProperties();

    var chipsHTML =
      '<button type="button" class="prop-chip' + (state.globalPropFilter === "all" ? " is-active" : "") + '" data-action="set-global-prop" data-id="all">' +
        "Todas (" + activeProps.length + ")" +
      "</button>" +
      activeProps.map(function (p) {
        return '<button type="button" class="prop-chip' + (state.globalPropFilter === p.id ? " is-active" : "") + '" data-action="set-global-prop" data-id="' + escapeHTML(p.id) + '">' +
          '<span class="color-dot" style="background:' + escapeHTML(p.color) + '"></span>' +
          escapeHTML(p.name) +
        "</button>";
      }).join("");

    var bodyHTML = "";
    if (state.calView === "month") bodyHTML = buildCalendarMonthHTML(cursorP);
    else if (state.calView === "week") bodyHTML = buildCalendarWeekHTML();
    else bodyHTML = buildCalendarAgendaHTML(cursorP);

    return (
      '<div class="cal-top-bar">' +
        '<div class="cal-nav-cluster">' +
          '<button type="button" class="btn btn-secondary" data-action="cal-today">Hoy</button>' +
          '<div class="period-nav">' +
            '<button type="button" class="btn btn-icon" data-action="cal-nav" data-dir="-1" aria-label="Anterior">' + icon("chevLeft", 15) + "</button>" +
            '<button type="button" class="btn btn-icon" data-action="cal-nav" data-dir="1" aria-label="Siguiente">' + icon("chevRight", 15) + "</button>" +
          "</div>" +
          '<h1 class="cal-month-title">' + escapeHTML(monthTitle) + "</h1>" +
        "</div>" +
        '<div class="toolbar">' +
          '<div class="btn-group" role="group" aria-label="Vista de calendario">' +
            '<button type="button" class="btn seg-btn' + (state.calView === "month" ? " is-active" : "") + '" data-action="cal-view" data-view="month">Mes</button>' +
            '<button type="button" class="btn seg-btn' + (state.calView === "week" ? " is-active" : "") + '" data-action="cal-view" data-view="week">Semana</button>' +
            '<button type="button" class="btn seg-btn' + (state.calView === "agenda" ? " is-active" : "") + '" data-action="cal-view" data-view="agenda">Agenda</button>' +
          "</div>" +
          '<button type="button" class="btn btn-primary" data-action="new-res">' + icon("plus", 16) + "<span>Nueva reserva</span></button>" +
        "</div>" +
      "</div>" +

      '<div class="cal-sub-bar">' +
        '<div class="chip-bar">' + chipsHTML + "</div>" +
        '<div class="legend-bar">' +
          '<span class="legend-item"><span class="badge badge-ok">Pagado</span></span>' +
          '<span class="legend-item"><span class="badge badge-warn">Pago parcial</span></span>' +
          '<span class="legend-item"><span class="badge badge-danger">Sin pagar</span></span>' +
          '<span class="legend-item"><span class="badge badge-info">Fianza pagada</span></span>' +
          '<span class="legend-item"><span class="badge badge-muted">Bloqueo</span></span>' +
        "</div>" +
      "</div>" +

      bodyHTML
    );
  }

  function getFilteredReservationsForCalendar() {
    return state.data.reservations.filter(function (r) {
      return state.globalPropFilter === "all" || r.propertyId === state.globalPropFilter;
    });
  }

  function buildEventBarHTML(r) {
    var prop = getProperty(r.propertyId);
    var color = prop ? prop.color : "#8A909E";
    var units = getBookingUnits(r.checkIn, r.checkOut);
    var unitLbl = isDayBased(prop) ? "d" : "n";

    if (r.type === "block") {
      return '<button type="button" class="cal-event-bar is-block" data-action="edit-res" data-id="' + escapeHTML(r.id) + '" title="' + escapeHTML((prop ? prop.name + ": " : "") + "Bloqueo — " + (r.notes || "")) + '">' +
        '<div class="cal-event-title">' +
          '<span class="cal-event-name">Bloqueo · ' + escapeHTML(prop ? prop.name : "") + "</span>" +
          '<span class="cal-event-nights">' + units + unitLbl + "</span>" +
        "</div>" +
      "</button>";
    }

    var pm = getPaymentMeta(getPaymentStatus(r));
    var dm = getDepositMeta(r.depositStatus);

    return '<button type="button" class="cal-event-bar" style="border-left-color:' + escapeHTML(color) + '" data-action="edit-res" data-id="' + escapeHTML(r.id) + '" title="' + escapeHTML(r.clientName + " — " + (prop ? prop.name : "")) + '">' +
      '<div class="cal-event-title">' +
        '<span class="cal-event-name">' + escapeHTML(r.clientName) + "</span>" +
        '<span class="cal-event-nights">' + units + unitLbl + "</span>" +
      "</div>" +
      '<div class="cal-event-badges">' +
        '<span class="cal-mini-badge ' + pm.mini + '">' + pm.label + "</span>" +
        '<span class="cal-mini-badge ' + dm.mini + '">' + dm.short + "</span>" +
      "</div>" +
    "</button>";
  }

  function buildCalendarMonthHTML(cursorP) {
    var today = todayISO();
    var firstISO = toISODate(cursorP.y, cursorP.m, 1);
    var startOffset = getWeekdayMon0(firstISO);
    var daysInMonth = getDaysInMonth(cursorP.y, cursorP.m);
    var totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    var reservations = getFilteredReservationsForCalendar();

    var weekdaysHTML = WEEKDAYS_SHORT_ES.map(function (w) {
      return '<div class="cal-weekday">' + w + "</div>";
    }).join("");

    var cellsHTML = "";
    for (var i = 0; i < totalCells; i++) {
      var dayNum = i - startOffset + 1;
      var iso = toISODate(cursorP.y, cursorP.m, dayNum);
      var p = parseISODate(iso);
      var isOther = p.m !== cursorP.m;
      var isToday = iso === today;
      var isSelected = iso === state.calSelectedDay;

      var dayEvents = reservations.filter(function (r) {
        return isDateInBooking(iso, r);
      });

      var shown = dayEvents.slice(0, 3);
      var hiddenCount = dayEvents.length - shown.length;

      var eventsHTML = shown.map(buildEventBarHTML).join("");
      var moreHTML = hiddenCount > 0
        ? '<button type="button" class="cal-more-btn" data-action="cal-day-detail" data-date="' + iso + '">+' + hiddenCount + " más</button>"
        : "";

      var dotsHTML = dayEvents.slice(0, 5).map(function (r) {
        var prop = getProperty(r.propertyId);
        var col = r.type === "block" ? "#8A909E" : (prop ? prop.color : "#8A909E");
        return '<span class="cal-mobile-dot" style="background:' + escapeHTML(col) + '"></span>';
      }).join("");

      cellsHTML +=
        '<div class="cal-cell' +
          (isOther ? " is-other-month" : "") +
          (isToday ? " is-today" : "") +
          (isSelected ? " is-selected" : "") +
          '" data-action="cal-cell-click" data-date="' + iso + '">' +
          '<div class="cal-cell-top">' +
            '<span class="cal-day-num">' + p.d + "</span>" +
            '<span class="cal-add-hint">' + icon("plus", 12) + "</span>" +
          "</div>" +
          '<div class="cal-events">' + eventsHTML + "</div>" +
          moreHTML +
          '<div class="cal-dots-mobile">' + dotsHTML + "</div>" +
        "</div>";
    }

    var selISO = state.calSelectedDay || today;
    var selEvents = reservations.filter(function (r) { return isDateInBooking(selISO, r); });
    var selListHTML = selEvents.length === 0
      ? '<div class="empty-state">No hay reservas ni bloqueos el ' + escapeHTML(formatDateES(selISO)) + ".</div>"
      : selEvents.map(buildEventBarHTML).join("");

    return (
      '<div class="cal-grid-wrap">' +
        '<div class="cal-weekdays">' + weekdaysHTML + "</div>" +
        '<div class="cal-days">' + cellsHTML + "</div>" +
      "</div>" +
      '<div class="cal-mobile-detail panel">' +
        '<div class="panel-header">' +
          '<h3 class="panel-title">Día ' + escapeHTML(formatDateES(selISO)) + "</h3>" +
          '<button type="button" class="btn btn-xs btn-primary" data-action="new-res" data-date="' + escapeHTML(selISO) + '">' + icon("plus", 14) + "<span>Reservar</span></button>" +
        "</div>" +
        '<div class="radar-list">' + selListHTML + "</div>" +
      "</div>"
    );
  }

  function buildCalendarWeekHTML() {
    var today = todayISO();
    var offset = getWeekdayMon0(state.calCursor);
    var monday = addDaysISO(state.calCursor, -offset);
    var reservations = getFilteredReservationsForCalendar();

    var colsHTML = "";
    for (var i = 0; i < 7; i++) {
      var iso = addDaysISO(monday, i);
      var p = parseISODate(iso);
      var isToday = iso === today;
      var dayEvents = reservations.filter(function (r) { return isDateInBooking(iso, r); });

      colsHTML +=
        '<div class="week-col' + (isToday ? " is-today" : "") + '">' +
          '<div class="week-col-header">' +
            '<div>' +
              '<div class="text-muted" style="font-size:0.72rem">' + WEEKDAYS_SHORT_ES[i] + "</div>" +
              '<div class="fw-bold tabular">' + p.d + " " + MONTHS_SHORT_ES[p.m] + "</div>" +
            "</div>" +
            '<button type="button" class="btn btn-xs btn-ghost" data-action="new-res" data-date="' + iso + '" aria-label="Añadir reserva el ' + escapeHTML(formatDateES(iso)) + '">' + icon("plus", 13) + "<span>Reservar</span></button>" +
          "</div>" +
          (dayEvents.length === 0
            ? '<div class="empty-state">Libre</div>'
            : '<div class="radar-list">' + dayEvents.map(buildEventBarHTML).join("") + "</div>") +
        "</div>";
    }
    return '<div class="week-grid">' + colsHTML + "</div>";
  }

  function buildCalendarAgendaHTML(cursorP) {
    var reservations = getFilteredReservationsForCalendar().filter(function (r) {
      var p = parseISODate(r.checkIn);
      return p && p.y === cursorP.y && p.m === cursorP.m;
    });
    reservations.sort(function (a, b) { return a.checkIn.localeCompare(b.checkIn); });

    if (reservations.length === 0) {
      return '<div class="empty-state">No hay reservas ni bloqueos en ' + escapeHTML(MONTHS_ES[cursorP.m]) + " de " + cursorP.y + ".</div>";
    }

    return '<div class="agenda-list">' + reservations.map(function (r) {
      var prop = getProperty(r.propertyId);
      var units = getBookingUnits(r.checkIn, r.checkOut);
      if (r.type === "block") {
        return '<div class="agenda-row is-block">' +
          '<div class="radar-item-main">' +
            '<div class="radar-item-title">' +
              '<span class="color-dot" style="background:' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
              "Bloqueo · " + escapeHTML(prop ? prop.name : "") +
              '<span class="badge badge-muted">Bloqueo</span>' +
            "</div>" +
            '<div class="radar-item-meta">' +
              "<span>" + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + " (" + units + " " + getUnitWord(prop, units) + ")</span>" +
              "<span>" + escapeHTML(r.notes || "") + "</span>" +
            "</div>" +
          "</div>" +
          '<div class="radar-item-actions">' +
            '<button type="button" class="btn btn-sm btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
          "</div>" +
        "</div>";
      }

      var pm = getPaymentMeta(getPaymentStatus(r));
      var dm = getDepositMeta(r.depositStatus);
      return '<div class="agenda-row" style="border-left-color:' + escapeHTML(prop ? prop.color : "#8A909E") + '">' +
        '<div class="radar-item-main">' +
          '<div class="radar-item-title">' +
            '<span class="color-dot" style="background:' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
            escapeHTML(r.clientName) +
            '<span class="badge ' + pm.badge + '">' + pm.label + "</span>" +
            '<span class="badge ' + dm.badge + '">' + dm.short + "</span>" +
          "</div>" +
          '<div class="radar-item-meta">' +
            "<span>" + escapeHTML(prop ? prop.name : "Vivienda") + "</span>" +
            "<span>" + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + " (" + units + " " + getUnitWord(prop, units) + ")</span>" +
            "<span>Total: <strong>" + escapeHTML(formatMoney(r.totalPrice)) + "</strong></span>" +
            "<span>Pagado: <strong>" + escapeHTML(formatMoney(r.paidAmount)) + "</strong></span>" +
          "</div>" +
        "</div>" +
        '<div class="radar-item-actions">' +
          '<button type="button" class="btn btn-sm btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
        "</div>" +
      "</div>";
    }).join("") + "</div>";
  }

  function openDayDetailModal(iso) {
    var reservations = getFilteredReservationsForCalendar().filter(function (r) {
      return isDateInBooking(iso, r);
    });
    var listHTML = reservations.length === 0
      ? '<div class="empty-state">No hay nada apuntado para este día.</div>'
      : '<div class="radar-list">' + reservations.map(buildEventBarHTML).join("") + "</div>";

    openModal({
      title: "Día " + formatDateES(iso),
      size: "sm",
      body: listHTML,
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>' +
          '<button type="button" class="btn btn-primary" data-action="new-res" data-date="' + escapeHTML(iso) + '">' + icon("plus", 15) + "<span>Reservar</span></button>" +
        "</div>"
    });
  }

  /* ========================================================================
     MODAL CREAR / EDITAR RESERVA O BLOQUEO
     ======================================================================== */
  function openReservationModal(opts) {
    opts = opts || {};
    var existing = opts.id ? getReservation(opts.id) : null;
    var activeProps = getActiveProperties();
    var defaultPropId = opts.propertyId ||
      (state.globalPropFilter !== "all" ? state.globalPropFilter : (activeProps[0] ? activeProps[0].id : (state.data.properties[0] ? state.data.properties[0].id : "")));

    if (!existing && !defaultPropId) {
      if (isMobileView()) {
        showToast("Activa «Mostrar todas las secciones» en Ajustes y añade una vivienda.", "warn");
        switchTab("panel");
        openSettingsModal();
      } else {
        showToast("Primero añade una vivienda para poder apuntar reservas.", "warn");
        switchTab("propiedades");
      }
      return;
    }

    var startISO = existing ? existing.checkIn : (opts.date || state.calSelectedDay || todayISO());
    var endISO = existing ? existing.checkOut : addDaysISO(startISO, 2);
    var prop = getProperty(existing ? existing.propertyId : defaultPropId);
    var startP = parseISODate(startISO) || parseISODate(todayISO());
    var clientObj = opts.clientId ? getClient(opts.clientId) : null;

    var draft = {
      id: existing ? existing.id : null,
      type: existing ? existing.type : (opts.type || "booking"),
      propertyId: existing ? existing.propertyId : defaultPropId,
      clientId: existing ? existing.clientId : (clientObj ? clientObj.id : null),
      clientName: existing ? existing.clientName : (clientObj ? clientObj.name : ""),
      clientPhone: existing ? existing.clientPhone : (clientObj ? clientObj.phone : ""),
      clientEmail: existing ? existing.clientEmail : (clientObj ? clientObj.email : ""),
      clientDni: existing ? existing.clientDni : (clientObj ? clientObj.dni : ""),
      clientNotes: clientObj ? (clientObj.notes || "") : "",
      checkIn: startISO,
      checkOut: endISO,
      guests: existing ? existing.guests : 2,
      discountType: existing ? (existing.discountType || "eur") : "eur",
      discountValue: existing ? parseNum(existing.discountValue) : 0,
      manualPrice: Boolean(existing),
      totalPrice: existing ? parseNum(existing.totalPrice) : 0,
      paidAmount: existing ? parseNum(existing.paidAmount) : 0,
      paymentMethod: existing ? (existing.paymentMethod || "Transferencia") : "Transferencia",
      depositAmount: existing ? parseNum(existing.depositAmount) : (prop ? parseNum(prop.defaultDeposit) : parseNum(state.settings.defaultDeposit)),
      depositStatus: existing ? (existing.depositStatus || "pendiente") : ((prop && parseNum(prop.defaultDeposit) > 0) ? "pendiente" : "no_aplica"),
      notes: existing ? (existing.notes || "") : "",
      pickerYM: { y: startP.y, m: startP.m },
      pickPhase: "start"
    };

    if (!existing) recalcDraftTotal(draft);
    state.resDraft = draft;
    renderReservationModal();
  }

  function recalcDraftTotal(draft) {
    if (draft.type === "block") {
      draft.totalPrice = 0;
      draft.paidAmount = 0;
      return;
    }
    var prop = getProperty(draft.propertyId);
    var rate = prop ? parseNum(prop.rate) : 0;
    var units = getBookingUnits(draft.checkIn, draft.checkOut);
    var baseC = Math.round(units * rate * 100);
    var discVal = Math.max(0, parseNum(draft.discountValue));
    var discC = draft.discountType === "pct"
      ? Math.round(baseC * Math.min(100, discVal) / 100)
      : toCents(discVal);
    draft.totalPrice = fromCents(Math.max(0, baseC - discC));
  }

  function buildRangePickerHTML(draft) {
    var ym = draft.pickerYM;
    var firstISO = toISODate(ym.y, ym.m, 1);
    var offset = getWeekdayMon0(firstISO);
    var daysInMonth = getDaysInMonth(ym.y, ym.m);
    var totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;

    var occRes = state.data.reservations.filter(function (r) {
      return r.propertyId === draft.propertyId && r.id !== draft.id;
    });

    var effEnd = getEffectiveEnd(draft.checkIn, draft.checkOut);
    var wdHTML = WEEKDAYS_SHORT_ES.map(function (w) {
      return '<div class="range-picker-wd">' + w + "</div>";
    }).join("");

    var cells = "";
    for (var i = 0; i < totalCells; i++) {
      var dNum = i - offset + 1;
      var iso = toISODate(ym.y, ym.m, dNum);
      var p = parseISODate(iso);
      var isOther = p.m !== ym.m;
      var isOccupied = occRes.some(function (r) { return isDateInBooking(iso, r); });
      var isStart = iso === draft.checkIn;
      var isEnd = iso === draft.checkOut && draft.checkOut >= draft.checkIn;
      var inRange = iso > draft.checkIn && iso < effEnd;

      cells += '<button type="button" class="range-day' +
        (isOther ? " is-other" : "") +
        (isOccupied ? " is-occupied" : "") +
        (inRange ? " is-in-range" : "") +
        (isStart ? " is-start" : "") +
        (isEnd ? " is-end" : "") +
        '" data-action="rp-day" data-date="' + iso + '">' + p.d + "</button>";
    }

    return (
      '<div class="range-picker" id="rp-container">' +
        '<div class="range-picker-header">' +
          '<button type="button" class="btn btn-xs btn-icon btn-ghost" data-action="rp-nav" data-dir="-1" aria-label="Mes anterior">' + icon("chevLeft", 14) + "</button>" +
          '<span class="range-picker-title">' + escapeHTML(MONTHS_ES[ym.m] + " " + ym.y) + "</span>" +
          '<button type="button" class="btn btn-xs btn-icon btn-ghost" data-action="rp-nav" data-dir="1" aria-label="Mes siguiente">' + icon("chevRight", 14) + "</button>" +
        "</div>" +
        '<div class="range-picker-weekdays">' + wdHTML + "</div>" +
        '<div class="range-picker-days">' + cells + "</div>" +
        '<div class="range-legend">' +
          '<span><span class="range-swatch is-sel"></span>Fechas elegidas</span>' +
          '<span><span class="range-swatch is-occ"></span>Ocupado</span>' +
          "<span>Toca primero la entrada y luego la salida</span>" +
        "</div>" +
      "</div>"
    );
  }

  function renderMobileReservationModal(d) {
    var prop = getProperty(d.propertyId);
    var units = getBookingUnits(d.checkIn, d.checkOut);
    var unitWord = getUnitWord(prop, units);
    var overlap = findOverlap(d.propertyId, d.checkIn, d.checkOut, d.id);
    var payMeta = getPaymentMeta(getPaymentStatus(d));
    var isBlock = d.type === "block";

    var clientOpts = '<option value="">Cliente nuevo (escribir abajo)</option>' +
      state.data.clients.map(function (c) {
        return '<option value="' + escapeHTML(c.id) + '"' + (d.clientId === c.id ? " selected" : "") + ">" +
          escapeHTML(c.name + (c.phone ? " (" + c.phone + ")" : "")) + "</option>";
      }).join("");

    var overlapHTML = overlap
      ? '<div class="alert-box alert-danger" id="res-overlap-box"><span><strong>Esas fechas ya están ocupadas</strong> por ' +
        escapeHTML(overlap.type === "block" ? "un bloqueo" : overlap.clientName) + " (" +
        escapeHTML(formatDateES(overlap.checkIn)) + " – " + escapeHTML(formatDateES(overlap.checkOut)) + "). Elige otras fechas.</span></div>"
      : '<div id="res-overlap-box"></div>';

    var priceHint = (prop
      ? "Tarifa: " + escapeHTML(formatMoney(prop.rate)) + getRateUnit(prop) + " · " + units + " " + unitWord + " · "
      : "") + "Estado: " + escapeHTML(payMeta.label);

    var bodyHTML =
      '<div class="m-res-form">' +
        '<div class="modal-section">' +
          '<div class="field">' +
            '<label class="field-label" for="res-prop">Vivienda</label>' +
            '<select id="res-prop" class="select" data-change="res-prop">' +
              buildPropOptionsHTML(d.propertyId, false, true) +
            "</select>" +
          "</div>" +
        "</div>" +

        (isBlock
          ? '<div class="modal-section">' +
              '<h3 class="modal-section-title">Fechas · ' + units + " " + unitWord + "</h3>" +
              overlapHTML +
              '<div class="form-grid">' +
                '<div class="field">' +
                  '<label class="field-label" for="res-checkin">Fecha de entrada</label>' +
                  '<input id="res-checkin" class="input tabular" type="date" value="' + escapeHTML(d.checkIn) + '" data-change="res-date-in">' +
                "</div>" +
                '<div class="field">' +
                  '<label class="field-label" for="res-checkout">Fecha de salida</label>' +
                  '<input id="res-checkout" class="input tabular" type="date" value="' + escapeHTML(d.checkOut) + '" data-change="res-date-out">' +
                "</div>" +
              "</div>" +
            "</div>" +
            '<div class="modal-section">' +
              '<div class="field">' +
                '<label class="field-label" for="res-notes">Motivo del bloqueo (opcional)</label>' +
                '<textarea id="res-notes" class="textarea" placeholder="Ej. Uso propio, mantenimiento..." data-input="res-field" data-field="notes">' + escapeHTML(d.notes) + "</textarea>" +
              "</div>" +
            "</div>"
          : '<div class="modal-section">' +
              '<h3 class="modal-section-title">Cliente</h3>' +
              '<div class="form-grid">' +
                '<div class="field">' +
                  '<label class="field-label" for="res-client-select">Cliente guardado</label>' +
                  '<select id="res-client-select" class="select" data-change="res-client-pick">' + clientOpts + "</select>" +
                "</div>" +
                '<div class="field">' +
                  '<label class="field-label" for="res-client-name">O escribe un cliente nuevo</label>' +
                  '<input id="res-client-name" class="input" type="text" placeholder="Nombre y apellidos" value="' + escapeHTML(d.clientName) + '" data-input="res-field" data-field="clientName">' +
                "</div>" +
              "</div>" +
            "</div>" +

            '<div class="modal-section">' +
              '<h3 class="modal-section-title">Fechas · ' + units + " " + unitWord + "</h3>" +
              overlapHTML +
              '<div class="form-grid">' +
                '<div class="field">' +
                  '<label class="field-label" for="res-checkin">Fecha de entrada</label>' +
                  '<input id="res-checkin" class="input tabular" type="date" value="' + escapeHTML(d.checkIn) + '" data-change="res-date-in">' +
                "</div>" +
                '<div class="field">' +
                  '<label class="field-label" for="res-checkout">Fecha de salida</label>' +
                  '<input id="res-checkout" class="input tabular" type="date" value="' + escapeHTML(d.checkOut) + '" data-change="res-date-out">' +
                "</div>" +
              "</div>" +
            "</div>" +

            '<div class="modal-section">' +
              '<h3 class="modal-section-title">Personas y precio</h3>' +
              '<div class="form-grid">' +
                '<div class="field">' +
                  '<span class="field-label">Nº de personas</span>' +
                  '<div class="stepper">' +
                    '<button type="button" class="stepper-btn" data-action="res-guests" data-delta="-1" aria-label="Una persona menos">−</button>' +
                    '<span class="stepper-val" id="res-guests-val">' + d.guests + "</span>" +
                    '<button type="button" class="stepper-btn" data-action="res-guests" data-delta="1" aria-label="Una persona más">+</button>' +
                  "</div>" +
                "</div>" +
                '<div class="field">' +
                  '<label class="field-label" for="res-total">Precio total (' + escapeHTML(state.settings.currency) + ")</label>" +
                  '<input id="res-total" class="input tabular fw-bold" type="text" inputmode="decimal" value="' + escapeHTML(formatNumInput(d.totalPrice)) + '" data-input="res-total-manual">' +
                  '<span class="field-hint">' + priceHint + "</span>" +
                "</div>" +
                '<div class="field">' +
                  '<label class="field-label" for="res-paid">Pagado a cuenta (' + escapeHTML(state.settings.currency) + ")</label>" +
                  '<input id="res-paid" class="input tabular" type="text" inputmode="decimal" value="' + escapeHTML(formatNumInput(d.paidAmount)) + '" data-input="res-paid">' +
                "</div>" +
              "</div>" +
            "</div>" +

            '<div class="modal-section">' +
              '<h3 class="modal-section-title">Fianza</h3>' +
              '<div class="form-grid">' +
                '<div class="field">' +
                  '<label class="field-label" for="res-dep-amt">Importe de la fianza (' + escapeHTML(state.settings.currency) + ")</label>" +
                  '<input id="res-dep-amt" class="input tabular" type="text" inputmode="decimal" value="' + escapeHTML(formatNumInput(d.depositAmount)) + '" data-input="res-field-num" data-field="depositAmount">' +
                "</div>" +
                '<div class="field">' +
                  '<label class="field-label" for="res-dep-status">Estado de la fianza</label>' +
                  '<select id="res-dep-status" class="select" data-change="res-field-change" data-field="depositStatus">' +
                    DEPOSIT_OPTIONS.map(function (opt) {
                      return '<option value="' + opt.value + '"' + (d.depositStatus === opt.value ? " selected" : "") + ">" + opt.label + "</option>";
                    }).join("") +
                  "</select>" +
                "</div>" +
              "</div>" +
            "</div>") +

        '<div class="m-res-extra">' +
          (isBlock
            ? '<button type="button" class="btn btn-ghost btn-sm" data-action="res-type" data-type="booking">Convertir en reserva de cliente</button>'
            : '<button type="button" class="btn btn-ghost btn-sm" data-action="res-type" data-type="block">' + icon("archive", 14) + "<span>Es un bloqueo (uso propio)</span></button>") +
        "</div>" +
      "</div>";

    var footerHTML =
      "<div>" +
        (d.id ? '<button type="button" class="btn btn-ghost btn-ghost-danger" data-action="delete-res" data-id="' + escapeHTML(d.id) + '">' + icon("trash", 15) + "<span>Borrar</span></button>" : "") +
      "</div>" +
      '<div class="modal-footer-right">' +
        '<button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>' +
        '<button type="button" class="btn btn-primary" data-action="save-res">' + icon("check", 15) + "<span>Guardar</span></button>" +
      "</div>";

    var modalBody = document.getElementById("modal-body");
    var prevScroll = modalBody ? modalBody.scrollTop : 0;

    openModal({
      title: d.id ? (isBlock ? "Editar bloqueo" : "Editar reserva") : "Añadir fechas",
      size: "lg",
      className: "modal-quick-res",
      body: bodyHTML,
      footer: footerHTML
    });

    var newBody = document.getElementById("modal-body");
    if (newBody && prevScroll > 0) newBody.scrollTop = prevScroll;
  }

  function renderReservationModal() {
    var d = state.resDraft;
    if (!d) return;
    if (isMobileView()) {
      renderMobileReservationModal(d);
      return;
    }
    var prop = getProperty(d.propertyId);
    var units = getBookingUnits(d.checkIn, d.checkOut);
    var unitWord = getUnitWord(prop, units);
    var overlap = findOverlap(d.propertyId, d.checkIn, d.checkOut, d.id);
    var payStatus = getPaymentStatus(d);
    var payMeta = getPaymentMeta(payStatus);
    var pendingAmt = getPendingAmount(d);

    var clientOpts = '<option value="">Cliente nuevo (escribir abajo)</option>' +
      state.data.clients.map(function (c) {
        return '<option value="' + escapeHTML(c.id) + '"' + (d.clientId === c.id ? " selected" : "") + ">" +
          escapeHTML(c.name + (c.phone ? " (" + c.phone + ")" : "")) + "</option>";
      }).join("");

    var overlapHTML = overlap
      ? '<div class="alert-box alert-danger" id="res-overlap-box"><span><strong>Esas fechas ya están ocupadas</strong> por ' +
        escapeHTML(overlap.type === "block" ? "un bloqueo" : overlap.clientName) + " (" +
        escapeHTML(formatDateES(overlap.checkIn)) + " – " + escapeHTML(formatDateES(overlap.checkOut)) + "). Elige otras fechas.</span></div>"
      : '<div id="res-overlap-box"></div>';

    var isBlock = d.type === "block";

    var bodyHTML =
      '<div class="modal-section">' +
        '<div class="form-grid">' +
          '<div class="field">' +
            '<span class="field-label">¿Qué quieres apuntar?</span>' +
            '<div class="btn-group">' +
              '<button type="button" class="btn seg-btn' + (!isBlock ? " is-active" : "") + '" data-action="res-type" data-type="booking">Reserva de cliente</button>' +
              '<button type="button" class="btn seg-btn' + (isBlock ? " is-active" : "") + '" data-action="res-type" data-type="block">Bloqueo (uso propio)</button>' +
            "</div>" +
          "</div>" +
          '<div class="field">' +
            '<label class="field-label" for="res-prop">Vivienda</label>' +
            '<select id="res-prop" class="select" data-change="res-prop">' +
              buildPropOptionsHTML(d.propertyId, false, true) +
            "</select>" +
          "</div>" +
        "</div>" +
      "</div>" +

      '<div class="modal-section">' +
        '<h3 class="modal-section-title">Fechas · ' + units + " " + unitWord + "</h3>" +
        overlapHTML +
        buildRangePickerHTML(d) +
        '<div class="quick-dur-bar">' +
          '<button type="button" class="btn btn-xs btn-secondary" data-action="res-dur" data-dur="1">+1 día</button>' +
          '<button type="button" class="btn btn-xs btn-secondary" data-action="res-dur" data-dur="2">+2 días</button>' +
          '<button type="button" class="btn btn-xs btn-secondary" data-action="res-dur" data-dur="weekend">Fin de semana</button>' +
          '<button type="button" class="btn btn-xs btn-secondary" data-action="res-dur" data-dur="7">1 semana</button>' +
          '<button type="button" class="btn btn-xs btn-secondary" data-action="res-dur" data-dur="15">Quincena</button>' +
          '<button type="button" class="btn btn-xs btn-secondary" data-action="res-dur" data-dur="30">1 mes</button>' +
        "</div>" +
        '<div class="form-grid">' +
          '<div class="field">' +
            '<label class="field-label" for="res-checkin">Fecha entrada</label>' +
            '<input id="res-checkin" class="input tabular" type="date" value="' + escapeHTML(d.checkIn) + '" data-change="res-date-in">' +
          "</div>" +
          '<div class="field">' +
            '<label class="field-label" for="res-checkout">Fecha salida</label>' +
            '<input id="res-checkout" class="input tabular" type="date" value="' + escapeHTML(d.checkOut) + '" data-change="res-date-out">' +
          "</div>" +
        "</div>" +
      "</div>" +

      (isBlock ? "" :
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Cliente y huéspedes</h3>' +
          '<div class="form-grid">' +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="res-client-select">Usar un cliente guardado</label>' +
              '<select id="res-client-select" class="select" data-change="res-client-pick">' + clientOpts + "</select>" +
              '<span class="field-hint">Si escribes uno nuevo, se guardará solo en Clientes.</span>' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="res-client-name">Nombre y apellidos</label>' +
              '<input id="res-client-name" class="input" type="text" placeholder="Ej. Ana García López" value="' + escapeHTML(d.clientName) + '" data-input="res-field" data-field="clientName">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="res-client-phone">Teléfono</label>' +
              '<input id="res-client-phone" class="input tabular" type="text" placeholder="600123456" value="' + escapeHTML(d.clientPhone) + '" data-input="res-field" data-field="clientPhone">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="res-client-dni">DNI / Pasaporte</label>' +
              '<input id="res-client-dni" class="input tabular" type="text" placeholder="12345678A" value="' + escapeHTML(d.clientDni) + '" data-input="res-field" data-field="clientDni">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="res-client-email">Email</label>' +
              '<input id="res-client-email" class="input" type="email" placeholder="cliente@correo.es" value="' + escapeHTML(d.clientEmail) + '" data-input="res-field" data-field="clientEmail">' +
            "</div>" +
            '<div class="field">' +
              '<span class="field-label">Huéspedes</span>' +
              '<div class="stepper">' +
                '<button type="button" class="stepper-btn" data-action="res-guests" data-delta="-1">−</button>' +
                '<span class="stepper-val" id="res-guests-val">' + d.guests + "</span>" +
                '<button type="button" class="stepper-btn" data-action="res-guests" data-delta="1">+</button>' +
              "</div>" +
            "</div>" +
          "</div>" +
        "</div>" +

        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Precio, pago y fianza</h3>' +
          '<div class="form-grid cols-3">' +
            '<div class="field">' +
              '<label class="field-label" for="res-disc-val">Descuento</label>' +
              '<input id="res-disc-val" class="input tabular" type="text" inputmode="decimal" value="' + escapeHTML(formatNumInput(d.discountValue)) + '" data-input="res-disc">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="res-disc-type">Tipo de descuento</label>' +
              '<select id="res-disc-type" class="select" data-change="res-disc-type">' +
                '<option value="eur"' + (d.discountType === "eur" ? " selected" : "") + ">Importe (" + escapeHTML(state.settings.currency) + ")</option>" +
                '<option value="pct"' + (d.discountType === "pct" ? " selected" : "") + ">Porcentaje (%)</option>" +
              "</select>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="res-total">Precio final (' + escapeHTML(state.settings.currency) + ")</label>" +
              '<input id="res-total" class="input tabular fw-bold" type="text" inputmode="decimal" value="' + escapeHTML(formatNumInput(d.totalPrice)) + '" data-input="res-total-manual">' +
            "</div>" +
          "</div>" +
          '<div class="summary-strip" id="res-pay-summary">' +
            '<div class="summary-item"><span class="summary-k">Total</span><span class="summary-v">' + escapeHTML(formatMoney(d.totalPrice)) + "</span></div>" +
            '<div class="summary-item"><span class="summary-k">Por cobrar</span><span class="summary-v ' + (pendingAmt > 0 ? "text-danger" : "text-ok") + '">' + escapeHTML(formatMoney(pendingAmt)) + "</span></div>" +
            '<div class="summary-item"><span class="summary-k">Estado</span><span class="summary-v"><span class="badge ' + payMeta.badge + '">' + payMeta.label + "</span></span></div>" +
          "</div>" +
          '<div class="form-grid">' +
            '<div class="field">' +
              '<label class="field-label" for="res-paid">Ya pagado (' + escapeHTML(state.settings.currency) + ")</label>" +
              '<input id="res-paid" class="input tabular" type="text" inputmode="decimal" value="' + escapeHTML(formatNumInput(d.paidAmount)) + '" data-input="res-paid">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="res-method">Forma de pago</label>' +
              '<select id="res-method" class="select" data-change="res-field-change" data-field="paymentMethod">' +
                PAYMENT_METHODS.map(function (pm) {
                  return '<option value="' + pm + '"' + (d.paymentMethod === pm ? " selected" : "") + ">" + pm + "</option>";
                }).join("") +
              "</select>" +
            "</div>" +
          "</div>" +
          '<div class="toolbar">' +
            '<button type="button" class="btn btn-sm btn-ok" data-action="res-mark-all-paid">' + icon("check", 14) + "<span>Marcar todo pagado</span></button>" +
            '<button type="button" class="btn btn-sm btn-secondary" data-action="res-recalc-price">' + icon("wallet", 14) + "<span>Calcular precio (" + escapeHTML(formatMoney(prop ? prop.rate : 0)) + getRateUnit(prop) + ")</span></button>" +
          "</div>" +
          '<div class="form-grid">' +
            '<div class="field">' +
              '<label class="field-label" for="res-dep-amt">Fianza (' + escapeHTML(state.settings.currency) + ")</label>" +
              '<input id="res-dep-amt" class="input tabular" type="text" inputmode="decimal" value="' + escapeHTML(formatNumInput(d.depositAmount)) + '" data-input="res-field-num" data-field="depositAmount">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="res-dep-status">Estado de fianza</label>' +
              '<select id="res-dep-status" class="select" data-change="res-field-change" data-field="depositStatus">' +
                DEPOSIT_OPTIONS.map(function (opt) {
                  return '<option value="' + opt.value + '"' + (d.depositStatus === opt.value ? " selected" : "") + ">" + opt.label + "</option>";
                }).join("") +
              "</select>" +
            "</div>" +
          "</div>" +
        "</div>"
      ) +

      '<div class="modal-section">' +
        '<div class="field">' +
          '<label class="field-label" for="res-notes">' + (isBlock ? "Motivo del bloqueo (opcional)" : "Notas (opcional)") + "</label>" +
          '<textarea id="res-notes" class="textarea" placeholder="Ej. Llega a las 16:00, viaja con mascota..." data-input="res-field" data-field="notes">' + escapeHTML(d.notes) + "</textarea>" +
        "</div>" +
      "</div>";

    var footerHTML =
      "<div>" +
        (d.id ? '<button type="button" class="btn btn-ghost btn-ghost-danger" data-action="delete-res" data-id="' + escapeHTML(d.id) + '">' + icon("trash", 15) + "<span>Borrar</span></button>" : "") +
      "</div>" +
      '<div class="modal-footer-right">' +
        '<button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>' +
        '<button type="button" class="btn btn-primary" data-action="save-res">' + icon("check", 15) + "<span>Guardar</span></button>" +
      "</div>";

    var modalBody = document.getElementById("modal-body");
    var prevScroll = modalBody ? modalBody.scrollTop : 0;

    openModal({
      title: d.id ? (isBlock ? "Editar bloqueo" : "Editar reserva") : (isBlock ? "Nuevo bloqueo" : "Nueva reserva"),
      size: "lg",
      body: bodyHTML,
      footer: footerHTML
    });

    var newBody = document.getElementById("modal-body");
    if (newBody && prevScroll > 0) newBody.scrollTop = prevScroll;
  }

  function updateResPaySummaryLive() {
    var d = state.resDraft;
    if (!d) return;
    var el = document.getElementById("res-pay-summary");
    if (!el) return;
    var payStatus = getPaymentStatus(d);
    var payMeta = getPaymentMeta(payStatus);
    var pendingAmt = getPendingAmount(d);
    el.innerHTML =
      '<div class="summary-item"><span class="summary-k">Total</span><span class="summary-v">' + escapeHTML(formatMoney(d.totalPrice)) + "</span></div>" +
      '<div class="summary-item"><span class="summary-k">Por cobrar</span><span class="summary-v ' + (pendingAmt > 0 ? "text-danger" : "text-ok") + '">' + escapeHTML(formatMoney(pendingAmt)) + "</span></div>" +
      '<div class="summary-item"><span class="summary-k">Estado</span><span class="summary-v"><span class="badge ' + payMeta.badge + '">' + payMeta.label + "</span></span></div>";
  }

  function saveReservationFromDraft() {
    var d = state.resDraft;
    if (!d) return;
    if (!d.propertyId || !getProperty(d.propertyId)) {
      showToast("Elige una vivienda.", "danger");
      return;
    }
    if (!parseISODate(d.checkIn) || !parseISODate(d.checkOut) || d.checkOut < d.checkIn) {
      showToast("Revisa las fechas de entrada y salida.", "danger");
      return;
    }
    var overlap = findOverlap(d.propertyId, d.checkIn, d.checkOut, d.id);
    if (overlap) {
      showToast("Esas fechas ya están ocupadas. Elige otras.", "danger");
      return;
    }
    if (d.type !== "block" && !(d.clientName || "").trim()) {
      showToast("Escribe el nombre del cliente.", "danger");
      return;
    }

    var finalClientId = d.type !== "block" ? upsertClientFromReservation(d) : null;
    var record = {
      id: d.id || uid("res"),
      type: d.type,
      propertyId: d.propertyId,
      clientId: d.type === "block" ? null : finalClientId,
      clientName: d.type === "block" ? "" : d.clientName.trim(),
      clientPhone: d.type === "block" ? "" : (d.clientPhone || "").trim(),
      clientEmail: d.type === "block" ? "" : (d.clientEmail || "").trim(),
      clientDni: d.type === "block" ? "" : (d.clientDni || "").trim(),
      checkIn: d.checkIn,
      checkOut: d.checkOut,
      guests: Math.max(1, parseInt(d.guests, 10) || 1),
      discountType: d.discountType || "eur",
      discountValue: d.type === "block" ? 0 : Math.max(0, parseNum(d.discountValue)),
      totalPrice: d.type === "block" ? 0 : Math.max(0, parseNum(d.totalPrice)),
      paidAmount: d.type === "block" ? 0 : Math.max(0, parseNum(d.paidAmount)),
      paymentMethod: d.paymentMethod || "Transferencia",
      depositAmount: d.type === "block" ? 0 : Math.max(0, parseNum(d.depositAmount)),
      depositStatus: d.type === "block" ? "no_aplica" : (d.depositStatus || "no_aplica"),
      notes: (d.notes || "").trim()
    };

    if (d.id) {
      var idx = state.data.reservations.findIndex(function (r) { return r.id === d.id; });
      if (idx !== -1) state.data.reservations[idx] = record;
    } else {
      state.data.reservations.push(record);
    }

    saveData();
    closeModal();
    renderActiveView();
    showToast("Guardado correctamente", "ok");
  }

  /* ========================================================================
     VISTA: CLIENTES (tarjetas alineadas al píxel)
     ======================================================================== */
  function buildClientsHTML() {
    var search = state.clientsSearch.trim().toLowerCase();
    var filtered = state.data.clients.filter(function (c) {
      if (state.clientsTag !== "all" && c.tag !== state.clientsTag) return false;
      if (!search) return true;
      return (c.name || "").toLowerCase().indexOf(search) !== -1 ||
        (c.phone || "").toLowerCase().indexOf(search) !== -1 ||
        (c.email || "").toLowerCase().indexOf(search) !== -1 ||
        (c.dni || "").toLowerCase().indexOf(search) !== -1;
    });

    filtered.sort(function (a, b) { return (a.name || "").localeCompare(b.name || ""); });

    var cardsHTML = filtered.length === 0
      ? '<div class="empty-state col-span-full">' + (state.data.clients.length === 0
          ? "Todavía no hay clientes. Pulsa «Añadir cliente» para apuntar el primero."
          : "No hay clientes que coincidan con la búsqueda.") + "</div>"
      : filtered.map(function (c) {
          var stays = state.data.reservations.filter(function (r) {
            return r.type !== "block" && (r.clientId === c.id || r.clientName.trim().toLowerCase() === c.name.trim().toLowerCase());
          });
          stays.sort(function (a, b) { return b.checkIn.localeCompare(a.checkIn); });
          var totalPaidC = stays.reduce(function (acc, r) { return acc + toCents(r.paidAmount); }, 0);
          var waUrl = buildWhatsAppUrl(c.phone);
          var isExp = Boolean(state.expandedClients[c.id]);

          var tagBadge = c.tag === "Habitual / VIP" ? "badge-ok" : (c.tag === "Conocido" ? "badge-info" : "badge-muted");

          var historyHTML = isExp
            ? '<div class="history-drawer">' +
                (stays.length === 0
                  ? '<div class="text-muted" style="font-size:0.9rem">Sin estancias apuntadas todavía.</div>'
                  : stays.map(function (r) {
                      var prop = getProperty(r.propertyId);
                      var pm = getPaymentMeta(getPaymentStatus(r));
                      return '<div class="history-row">' +
                        "<div><strong>" + escapeHTML(prop ? prop.name : "Vivienda") + "</strong> · " +
                          escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + "</div>" +
                        '<div class="toolbar">' +
                          '<span class="badge ' + pm.badge + '">' + pm.label + "</span>" +
                          '<span class="tabular fw-bold">' + escapeHTML(formatMoney(r.totalPrice)) + "</span>" +
                          '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
                        "</div>" +
                      "</div>";
                    }).join("")) +
              "</div>"
            : "";

          return (
            '<div class="entity-card">' +
              '<div class="entity-card-header">' +
                '<div class="entity-title-row">' +
                  '<h3 class="entity-name">' + escapeHTML(c.name) + "</h3>" +
                "</div>" +
                '<span class="badge ' + tagBadge + '">' + escapeHTML(c.tag || "Nuevo") + "</span>" +
              "</div>" +
              '<div class="entity-meta">' +
                '<div class="meta-pair"><span class="meta-k">Teléfono</span><span class="meta-v">' + escapeHTML(c.phone || "—") + "</span></div>" +
                '<div class="meta-pair"><span class="meta-k">DNI / Pasaporte</span><span class="meta-v">' + escapeHTML(c.dni || "—") + "</span></div>" +
                '<div class="meta-pair col-span-2"><span class="meta-k">Email</span><span class="meta-v">' + escapeHTML(c.email || "—") + "</span></div>" +
              "</div>" +
              (c.notes ? '<div class="entity-notes">' + escapeHTML(c.notes) + "</div>" : "") +
              '<div class="entity-bottom">' +
                '<div class="entity-stats">' +
                  '<div class="stat-mini"><span class="stat-mini-k">Estancias</span><span class="stat-mini-v">' + stays.length + "</span></div>" +
                  '<div class="stat-mini"><span class="stat-mini-k">Total pagado</span><span class="stat-mini-v">' + escapeHTML(formatMoney(fromCents(totalPaidC))) + "</span></div>" +
                "</div>" +
                historyHTML +
                '<div class="card-actions-stack">' +
                  '<div class="card-actions-primary' + (waUrl ? "" : " is-single") + '">' +
                    '<button type="button" class="btn btn-sm btn-primary" data-action="new-res-client" data-id="' + escapeHTML(c.id) + '">' + icon("plus", 14) + "<span>Reservar</span></button>" +
                    (waUrl ? '<a class="btn btn-sm btn-secondary" href="' + escapeHTML(waUrl) + '" target="_blank" rel="noopener noreferrer">WhatsApp</a>' : "") +
                  "</div>" +
                  '<div class="card-actions-ghost">' +
                    '<button type="button" class="btn btn-xs btn-ghost" data-action="toggle-client-history" data-id="' + escapeHTML(c.id) + '">' + icon("history", 13) + "<span>" + (isExp ? "Ocultar historial" : "Estancias (" + stays.length + ")") + "</span></button>" +
                    '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-client" data-id="' + escapeHTML(c.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
                    '<button type="button" class="btn btn-xs btn-ghost btn-ghost-danger" data-action="delete-client" data-id="' + escapeHTML(c.id) + '">' + icon("trash", 13) + "<span>Borrar</span></button>" +
                  "</div>" +
                "</div>" +
              "</div>" +
            "</div>"
          );
        }).join("");

    return (
      '<div class="section-header">' +
        '<div class="section-title-group">' +
          '<span class="section-kicker">Personas que te alquilan</span>' +
          '<h1 class="section-title">Clientes</h1>' +
        "</div>" +
        '<div class="toolbar">' +
          '<button type="button" class="btn btn-primary" data-action="new-client">' + icon("plus", 16) + "<span>Añadir cliente</span></button>" +
        "</div>" +
      "</div>" +

      '<div class="filter-bar">' +
        '<div class="search-wrap">' +
          '<span class="search-icon">' + icon("search", 16) + "</span>" +
          '<input type="search" class="input" placeholder="Buscar por nombre, teléfono o email..." aria-label="Buscar clientes" value="' + escapeHTML(state.clientsSearch) + '" data-input="clients-search">' +
        "</div>" +
        '<div class="btn-group" role="group" aria-label="Filtrar por etiqueta">' +
          '<button type="button" class="btn seg-btn' + (state.clientsTag === "all" ? " is-active" : "") + '" data-action="clients-tag" data-tag="all">Todos</button>' +
          CLIENT_TAGS.map(function (t) {
            return '<button type="button" class="btn seg-btn' + (state.clientsTag === t ? " is-active" : "") + '" data-action="clients-tag" data-tag="' + escapeHTML(t) + '">' + escapeHTML(t) + "</button>";
          }).join("") +
        "</div>" +
      "</div>" +

      '<div class="cards-grid" id="clients-cards-grid">' + cardsHTML + "</div>"
    );
  }

  function openClientModal(clientId) {
    var existing = clientId ? getClient(clientId) : null;
    openModal({
      title: existing ? "Editar cliente" : "Nuevo cliente",
      body:
        '<form id="client-form" data-submit="save-client">' +
          '<input type="hidden" name="id" value="' + escapeHTML(existing ? existing.id : "") + '">' +
          '<div class="form-grid">' +
            '<div class="field">' +
              '<label class="field-label" for="cli-name">Nombre y apellidos</label>' +
              '<input id="cli-name" class="input" name="name" type="text" required placeholder="Ej. Ana García López" value="' + escapeHTML(existing ? existing.name : "") + '">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="cli-tag">Tipo de cliente</label>' +
              '<select id="cli-tag" class="select" name="tag">' +
                CLIENT_TAGS.map(function (t) {
                  return '<option value="' + escapeHTML(t) + '"' + (existing && existing.tag === t ? " selected" : "") + ">" + escapeHTML(t) + "</option>";
                }).join("") +
              "</select>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="cli-phone">Teléfono</label>' +
              '<input id="cli-phone" class="input tabular" name="phone" type="text" value="' + escapeHTML(existing ? existing.phone : "") + '">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="cli-dni">DNI / Pasaporte</label>' +
              '<input id="cli-dni" class="input tabular" name="dni" type="text" value="' + escapeHTML(existing ? existing.dni : "") + '">' +
            "</div>" +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="cli-email">Email</label>' +
              '<input id="cli-email" class="input" name="email" type="email" value="' + escapeHTML(existing ? existing.email : "") + '">' +
            "</div>" +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="cli-notes">Notas (opcional)</label>' +
              '<textarea id="cli-notes" class="textarea" name="notes" placeholder="Ej. Viaja con mascota, pide factura...">' + escapeHTML(existing ? existing.notes : "") + "</textarea>" +
            "</div>" +
          "</div>" +
        "</form>",
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>' +
          '<button type="submit" form="client-form" class="btn btn-primary">' + icon("check", 15) + "<span>Guardar</span></button>" +
        "</div>"
    });
  }

  /* ========================================================================
     VISTA: PROPIEDADES + TABLA TODAS LAS RESERVAS
     ======================================================================== */
  function buildPropertiesHTML() {
    var cardsHTML = state.data.properties.length === 0
      ? '<div class="empty-state col-span-full">Aún no tienes viviendas. Añade tu primera casa, piso, local o garaje.</div>'
      : state.data.properties.map(function (p) {
          var pRes = state.data.reservations.filter(function (r) { return r.propertyId === p.id && r.type !== "block"; });
          var pExp = state.data.expenses.filter(function (e) { return e.propertyId === p.id; });
          var incomeC = pRes.reduce(function (a, r) { return a + toCents(r.paidAmount); }, 0);
          var expC = pExp.reduce(function (a, e) { return a + toCents(e.amount); }, 0);
          var netC = incomeC - expC;

          return (
            '<div class="entity-card' + (p.archived ? " is-archived" : "") + '">' +
              '<div class="entity-card-header">' +
                '<div class="entity-title-row">' +
                  '<span class="color-dot" style="background:' + escapeHTML(p.color) + '"></span>' +
                  '<h3 class="entity-name">' + escapeHTML(p.name) + "</h3>" +
                "</div>" +
                '<div class="toolbar">' +
                  '<span class="badge badge-neutral">' + escapeHTML(p.type) + "</span>" +
                  (p.archived ? '<span class="badge badge-warn">Archivada</span>' : "") +
                "</div>" +
              "</div>" +
              '<div class="entity-meta">' +
                '<div class="meta-pair"><span class="meta-k">Precio habitual</span><span class="meta-v">' + escapeHTML(formatMoney(p.rate)) + getRateUnit(p) + "</span></div>" +
                '<div class="meta-pair"><span class="meta-k">Fianza habitual</span><span class="meta-v">' + escapeHTML(formatMoney(p.defaultDeposit)) + "</span></div>" +
                '<div class="meta-pair col-span-2"><span class="meta-k">Capacidad</span><span class="meta-v">' + p.capacity + (p.capacity === 1 ? " persona / plaza" : " personas") + "</span></div>" +
              "</div>" +
              (p.notes ? '<div class="entity-notes">' + escapeHTML(p.notes) + "</div>" : "") +
              '<div class="entity-bottom">' +
                '<div class="entity-stats cols-4">' +
                  '<div class="stat-mini"><span class="stat-mini-k">Reservas</span><span class="stat-mini-v">' + pRes.length + "</span></div>" +
                  '<div class="stat-mini"><span class="stat-mini-k">Cobrado</span><span class="stat-mini-v">' + escapeHTML(formatMoney(fromCents(incomeC))) + "</span></div>" +
                  '<div class="stat-mini"><span class="stat-mini-k">Gastos</span><span class="stat-mini-v text-muted">' + escapeHTML(formatMoney(fromCents(expC))) + "</span></div>" +
                  '<div class="stat-mini"><span class="stat-mini-k">Neto</span><span class="stat-mini-v ' + (netC >= 0 ? "text-ok" : "text-danger") + '">' + escapeHTML(formatMoney(fromCents(netC))) + "</span></div>" +
                "</div>" +
                '<div class="card-actions-stack">' +
                  '<div class="card-actions-primary">' +
                    '<button type="button" class="btn btn-sm btn-primary" data-action="new-res-prop" data-id="' + escapeHTML(p.id) + '">' + icon("plus", 14) + "<span>Reservar</span></button>" +
                    '<button type="button" class="btn btn-sm btn-secondary" data-action="filter-res-table-prop" data-id="' + escapeHTML(p.id) + '">Ver reservas</button>' +
                  "</div>" +
                  '<div class="card-actions-ghost">' +
                    '<button type="button" class="btn btn-xs btn-ghost" data-action="new-expense-prop" data-id="' + escapeHTML(p.id) + '">' + icon("plus", 13) + "<span>Gasto</span></button>" +
                    '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-prop" data-id="' + escapeHTML(p.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
                    '<button type="button" class="btn btn-xs btn-ghost" data-action="toggle-archive-prop" data-id="' + escapeHTML(p.id) + '">' + icon("archive", 13) + "<span>" + (p.archived ? "Restaurar" : "Archivar") + "</span></button>" +
                    '<button type="button" class="btn btn-xs btn-ghost btn-ghost-danger" data-action="delete-prop" data-id="' + escapeHTML(p.id) + '">' + icon("trash", 13) + "<span>Borrar</span></button>" +
                  "</div>" +
                "</div>" +
              "</div>" +
            "</div>"
          );
        }).join("");

    var tSearch = state.resTableSearch.trim().toLowerCase();
    var allRes = state.data.reservations.filter(function (r) {
      if (state.resTableProp !== "all" && r.propertyId !== state.resTableProp) return false;
      if (state.resTablePay !== "all" && getPaymentStatus(r) !== state.resTablePay) return false;
      if (state.resTableDep !== "all" && r.depositStatus !== state.resTableDep) return false;
      if (!tSearch) return true;
      var prop = getProperty(r.propertyId);
      return (r.clientName || "").toLowerCase().indexOf(tSearch) !== -1 ||
        (r.notes || "").toLowerCase().indexOf(tSearch) !== -1 ||
        (prop && prop.name.toLowerCase().indexOf(tSearch) !== -1) ||
        r.checkIn.indexOf(tSearch) !== -1;
    });
    allRes.sort(function (a, b) { return b.checkIn.localeCompare(a.checkIn); });

    var tableRowsHTML = allRes.length === 0
      ? '<tr><td colspan="7"><div class="empty-state">No hay reservas que coincidan con el filtro.</div></td></tr>'
      : allRes.map(function (r) {
          var prop = getProperty(r.propertyId);
          var units = getBookingUnits(r.checkIn, r.checkOut);
          var ps = getPaymentStatus(r);
          var pm = r.type === "block" ? { label: "Bloqueo", badge: "badge-muted" } : getPaymentMeta(ps);
          var dm = getDepositMeta(r.depositStatus);
          return (
            "<tr>" +
              '<td data-label="Vivienda"><span class="cell-main"><span class="color-dot" style="background:' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span><span>' + escapeHTML(prop ? prop.name : "—") + "</span></span></td>" +
              '<td data-label="Cliente"><span class="cell-main">' + (r.type === "block" ? '<span class="text-muted">Bloqueo</span>' : "<strong>" + escapeHTML(r.clientName) + "</strong>") + "</span></td>" +
              '<td data-label="Fechas" class="nowrap tabular"><span class="cell-main"><span>' + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + '</span> <span class="text-muted">(' + units + " " + getUnitWord(prop, units) + ")</span></span></td>" +
              '<td data-label="Total" class="nowrap tabular fw-bold text-right"><span class="cell-main">' + (r.type === "block" ? "—" : escapeHTML(formatMoney(r.totalPrice))) + "</span></td>" +
              '<td data-label="Pago"><span class="cell-main"><span class="badge ' + pm.badge + '">' + pm.label + "</span></span></td>" +
              '<td data-label="Fianza"><span class="cell-main"><span class="badge ' + dm.badge + '">' + (r.type === "block" ? "—" : dm.short) + "</span></span></td>" +
              '<td><div class="table-actions is-right">' +
                '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
                '<button type="button" class="btn btn-xs btn-ghost btn-ghost-danger" data-action="delete-res" data-id="' + escapeHTML(r.id) + '">' + icon("trash", 13) + "<span>Borrar</span></button>" +
              "</div></td>" +
            "</tr>"
          );
        }).join("");

    return (
      '<div class="section-header">' +
        '<div class="section-title-group">' +
          '<span class="section-kicker">Tus casas, pisos, locales y garajes</span>' +
          '<h1 class="section-title">Viviendas</h1>' +
        "</div>" +
        '<div class="toolbar">' +
          '<button type="button" class="btn btn-primary" data-action="new-prop">' + icon("plus", 16) + "<span>Añadir vivienda</span></button>" +
        "</div>" +
      "</div>" +

      '<div class="cards-grid mb-lg">' + cardsHTML + "</div>" +

      '<div class="panel" id="all-reservations-panel">' +
        '<div class="panel-header">' +
          '<h2 class="panel-title">Reservas apuntadas (' + allRes.length + ")</h2>" +
          '<button type="button" class="btn btn-sm btn-primary" data-action="new-res">' + icon("plus", 14) + "<span>Nueva reserva</span></button>" +
        "</div>" +
        '<div class="filter-bar">' +
          '<div class="search-wrap">' +
            '<span class="search-icon">' + icon("search", 16) + "</span>" +
            '<input type="search" class="input" placeholder="Buscar cliente, vivienda o fecha..." aria-label="Buscar reservas" value="' + escapeHTML(state.resTableSearch) + '" data-input="res-table-search">' +
          "</div>" +
          '<select class="select" style="width:auto; min-width:170px" aria-label="Filtrar por vivienda" data-change="res-table-prop">' +
            '<option value="all">Todas las viviendas</option>' +
            buildPropOptionsHTML(state.resTableProp, false, true) +
          "</select>" +
          '<select class="select" style="width:auto; min-width:140px" aria-label="Filtrar por pago" data-change="res-table-pay">' +
            '<option value="all"' + (state.resTablePay === "all" ? " selected" : "") + ">Cualquier pago</option>" +
            '<option value="pagado"' + (state.resTablePay === "pagado" ? " selected" : "") + ">Pagado</option>" +
            '<option value="parcial"' + (state.resTablePay === "parcial" ? " selected" : "") + ">Pago parcial</option>" +
            '<option value="sin_pagar"' + (state.resTablePay === "sin_pagar" ? " selected" : "") + ">Sin pagar</option>" +
            '<option value="bloqueo"' + (state.resTablePay === "bloqueo" ? " selected" : "") + ">Bloqueos</option>" +
          "</select>" +
          '<select class="select" style="width:auto; min-width:160px" aria-label="Filtrar por fianza" data-change="res-table-dep">' +
            '<option value="all"' + (state.resTableDep === "all" ? " selected" : "") + ">Cualquier fianza</option>" +
            DEPOSIT_OPTIONS.map(function (o) {
              return '<option value="' + o.value + '"' + (state.resTableDep === o.value ? " selected" : "") + ">" + o.label + "</option>";
            }).join("") +
          "</select>" +
        "</div>" +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th>Vivienda</th><th>Cliente</th><th>Fechas</th><th class="text-right">Total</th><th>Pago</th><th>Fianza</th><th class="text-right">Acciones</th></tr></thead>' +
            '<tbody id="res-table-body">' + tableRowsHTML + "</tbody>" +
          "</table>" +
        "</div>" +
      "</div>"
    );
  }

  function openPropertyModal(propId) {
    var existing = propId ? getProperty(propId) : null;
    var defaultColor = existing ? existing.color : PROP_COLORS[state.data.properties.length % PROP_COLORS.length];

    openModal({
      title: existing ? "Editar vivienda" : "Añadir vivienda",
      body:
        '<form id="prop-form" data-submit="save-prop">' +
          '<input type="hidden" name="id" value="' + escapeHTML(existing ? existing.id : "") + '">' +
          '<div class="form-grid">' +
            '<div class="field">' +
              '<label class="field-label" for="prop-name">Nombre de la vivienda</label>' +
              '<input id="prop-name" class="input" name="name" type="text" required placeholder="Ej. Piso Centro" value="' + escapeHTML(existing ? existing.name : "") + '">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="prop-type">Tipo</label>' +
              '<select id="prop-type" class="select" name="type">' +
                PROP_TYPES.map(function (t) {
                  return '<option value="' + escapeHTML(t) + '"' + (existing && existing.type === t ? " selected" : "") + ">" + escapeHTML(t) + "</option>";
                }).join("") +
              "</select>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="prop-rate">Precio por noche o día (' + escapeHTML(state.settings.currency) + ")</label>" +
              '<input id="prop-rate" class="input tabular" name="rate" type="text" inputmode="decimal" value="' + escapeHTML(existing ? formatNumInput(existing.rate) : "100") + '">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="prop-dep">Fianza habitual (' + escapeHTML(state.settings.currency) + ")</label>" +
              '<input id="prop-dep" class="input tabular" name="defaultDeposit" type="text" inputmode="decimal" value="' + escapeHTML(existing ? formatNumInput(existing.defaultDeposit) : formatNumInput(state.settings.defaultDeposit)) + '">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="prop-cap">Plazas (personas)</label>' +
              '<input id="prop-cap" class="input tabular" name="capacity" type="number" min="1" max="50" value="' + (existing ? existing.capacity : 4) + '">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="prop-color">Color para identificarla</label>' +
              '<input id="prop-color" class="color-input" name="color" type="color" style="width:100%; height:44px" value="' + escapeHTML(defaultColor) + '">' +
            "</div>" +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="prop-notes">Notas (opcional)</label>' +
              '<textarea id="prop-notes" class="textarea" name="notes" placeholder="Normas, llaves, limpieza...">' + escapeHTML(existing ? existing.notes : "") + "</textarea>" +
            "</div>" +
          "</div>" +
        "</form>",
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>' +
          '<button type="submit" form="prop-form" class="btn btn-primary">' + icon("check", 15) + "<span>Guardar</span></button>" +
        "</div>"
    });
  }

  function openDeletePropertyModal(propId) {
    var p = getProperty(propId);
    if (!p) return;
    var resCount = state.data.reservations.filter(function (r) { return r.propertyId === p.id; }).length;
    var expCount = state.data.expenses.filter(function (e) { return e.propertyId === p.id; }).length;

    if (resCount === 0 && expCount === 0) {
      openConfirmModal(
        "¿Borrar «" + p.name + "»?",
        "¿Seguro que quieres borrar esto? Esta vivienda no tiene reservas ni gastos.",
        "Sí, borrar",
        "btn-danger",
        function () {
          var removedProp = getProperty(p.id);
          state.data.properties = state.data.properties.filter(function (x) { return x.id !== p.id; });
          saveData();
          closeModal();
          renderActiveView();
          showToast("Vivienda borrada.", "info", {
            label: "Deshacer",
            onClick: function () {
              if (removedProp && !getProperty(removedProp.id)) {
                state.data.properties.push(removedProp);
                saveData();
                renderActiveView();
                showToast("Vivienda recuperada.", "ok");
              }
            }
          });
        }
      );
      return;
    }

    openModal({
      title: "Borrar «" + p.name + "»",
      size: "sm",
      body:
        '<div class="alert-box alert-warn mb-md">' +
          "<span>Esta vivienda tiene <strong>" + resCount + " reserva(s) o bloqueo(s)</strong> y <strong>" + expCount + " gasto(s)</strong> apuntados.</span>" +
        "</div>" +
        '<p class="mb-0 text-muted">Puedes archivarla para conservar el historial, ver sus reservas o borrarla del todo junto con sus apuntes.</p>',
      footer:
        '<button type="button" class="btn btn-sm btn-secondary" data-action="filter-res-table-prop-close" data-id="' + escapeHTML(p.id) + '">Ver reservas</button>' +
        '<div class="modal-footer-right">' +
          '<button type="button" class="btn btn-sm btn-warn" data-action="archive-prop-confirm" data-id="' + escapeHTML(p.id) + '">' + icon("archive", 14) + "<span>Archivar</span></button>" +
          '<button type="button" class="btn btn-sm btn-danger" data-action="force-delete-prop" data-id="' + escapeHTML(p.id) + '">' + icon("trash", 14) + "<span>Borrar del todo</span></button>" +
        "</div>"
    });
  }

  /* ========================================================================
     VISTA: FINANZAS
     ======================================================================== */
  function buildFinancesHTML() {
    var m = computeMetrics(state.finPeriodMode, state.finCursor, state.finPropFilter, state.finIncludeGeneral);

    var filteredExp = state.data.expenses.filter(function (e) {
      if (!dateMatchesPeriod(e.date, state.finPeriodMode, state.finCursor)) return false;
      if (state.finPropFilter !== "all") {
        if (e.propertyId === "general") {
          if (!state.finIncludeGeneral) return false;
        } else if (e.propertyId !== state.finPropFilter) {
          return false;
        }
      }
      return true;
    });
    filteredExp.sort(function (a, b) { return b.date.localeCompare(a.date); });

    var editingExp = state.finEditingExpenseId ? getExpense(state.finEditingExpenseId) : null;

    var filteredRes = state.data.reservations.filter(function (r) {
      if (r.type === "block") return false;
      if (state.finPropFilter !== "all" && r.propertyId !== state.finPropFilter) return false;
      return dateMatchesPeriod(r.checkIn, state.finPeriodMode, state.finCursor);
    });
    filteredRes.sort(function (a, b) { return b.checkIn.localeCompare(a.checkIn); });

    var expRowsHTML = filteredExp.length === 0
      ? '<tr><td colspan="6"><div class="empty-state">No hay gastos apuntados en este periodo.</div></td></tr>'
      : filteredExp.map(function (e) {
          var prop = e.propertyId === "general" ? null : getProperty(e.propertyId);
          var dotColor = CATEGORY_DOT_COLORS[e.category] || "#8A909E";
          return (
            "<tr>" +
              '<td data-label="Fecha" class="nowrap tabular text-muted"><span class="cell-main">' + escapeHTML(formatDateES(e.date)) + "</span></td>" +
              '<td data-label="Vivienda"><span class="cell-main">' + (e.propertyId === "general" ? '<span class="badge badge-muted">General</span>' : escapeHTML(prop ? prop.name : "—")) + "</span></td>" +
              '<td data-label="Categoría"><span class="cell-main"><span class="badge badge-neutral"><span class="badge-dot" style="background:' + dotColor + '"></span>' + escapeHTML(e.category) + "</span></span></td>" +
              '<td data-label="Concepto"><span class="cell-main">' + escapeHTML(e.concept) + "</span></td>" +
              '<td data-label="Importe" class="nowrap tabular fw-bold text-right"><span class="cell-main">−' + escapeHTML(formatMoney(e.amount)) + "</span></td>" +
              '<td><div class="table-actions is-right">' +
                '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-expense" data-id="' + escapeHTML(e.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
                '<button type="button" class="btn btn-xs btn-ghost btn-ghost-danger" data-action="delete-expense" data-id="' + escapeHTML(e.id) + '">' + icon("trash", 13) + "<span>Borrar</span></button>" +
              "</div></td>" +
            "</tr>"
          );
        }).join("");

    var payRowsHTML = filteredRes.length === 0
      ? '<tr><td colspan="8"><div class="empty-state">No hay reservas en este periodo.</div></td></tr>'
      : filteredRes.map(function (r) {
          var prop = getProperty(r.propertyId);
          var ps = getPaymentStatus(r);
          var pm = getPaymentMeta(ps);
          var pend = getPendingAmount(r);

          var depSelect = '<select class="select inline-select" aria-label="Estado de la fianza" data-change="inline-deposit-status" data-id="' + escapeHTML(r.id) + '">' +
            DEPOSIT_OPTIONS.map(function (o) {
              return '<option value="' + o.value + '"' + (r.depositStatus === o.value ? " selected" : "") + ">" + o.label + "</option>";
            }).join("") +
          "</select>";

          return (
            "<tr>" +
              '<td data-label="Cliente"><span class="cell-main"><span class="cell-stack"><strong>' + escapeHTML(r.clientName) + '</strong><span class="cell-sub">' + escapeHTML(prop ? prop.name : "—") + "</span></span></span></td>" +
              '<td data-label="Fechas" class="nowrap tabular text-muted"><span class="cell-main">' + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + "</span></td>" +
              '<td data-label="Total" class="nowrap tabular fw-bold text-right"><span class="cell-main">' + escapeHTML(formatMoney(r.totalPrice)) + "</span></td>" +
              '<td data-label="Cobrado" class="nowrap tabular text-right text-ok"><span class="cell-main">' + escapeHTML(formatMoney(r.paidAmount)) + "</span></td>" +
              '<td data-label="Pendiente" class="nowrap tabular text-right ' + (pend > 0 ? "text-danger fw-bold" : "text-muted") + '"><span class="cell-main">' + escapeHTML(formatMoney(pend)) + "</span></td>" +
              '<td data-label="Estado"><span class="cell-main"><span class="badge ' + pm.badge + '">' + pm.label + "</span></span></td>" +
              '<td data-label="Fianza"><div class="table-actions cell-main"><span class="tabular text-muted" style="font-size:0.95rem">' + escapeHTML(formatMoney(r.depositAmount)) + "</span>" + depSelect + "</div></td>" +
              '<td><div class="table-actions is-right">' +
                (ps !== "pagado" ? '<button type="button" class="btn btn-xs btn-ok" data-action="quick-pay" data-id="' + escapeHTML(r.id) + '">' + icon("check", 13) + "<span>Marcar pagado</span></button>" : "") +
                '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
              "</div></td>" +
            "</tr>"
          );
        }).join("");

    return (
      '<div class="section-header">' +
        '<div class="section-title-group">' +
          '<span class="section-kicker">Lo que entra y lo que sale</span>' +
          '<h1 class="section-title">Cuentas</h1>' +
        "</div>" +
        '<div class="toolbar">' +
          '<div class="btn-group" role="group" aria-label="Periodo">' +
            '<button type="button" class="btn seg-btn' + (state.finPeriodMode === "month" ? " is-active" : "") + '" data-action="fin-mode" data-mode="month">Mes</button>' +
            '<button type="button" class="btn seg-btn' + (state.finPeriodMode === "year" ? " is-active" : "") + '" data-action="fin-mode" data-mode="year">Año</button>' +
            '<button type="button" class="btn seg-btn' + (state.finPeriodMode === "all" ? " is-active" : "") + '" data-action="fin-mode" data-mode="all">Todo</button>' +
          "</div>" +
          '<div class="period-nav">' +
            '<button type="button" class="btn btn-icon" data-action="fin-nav" data-dir="-1"' + (state.finPeriodMode === "all" ? " disabled" : "") + " aria-label=\"Anterior\">" + icon("chevLeft", 15) + "</button>" +
            '<span class="period-label">' + escapeHTML(getPeriodLabel(state.finPeriodMode, state.finCursor)) + "</span>" +
            '<button type="button" class="btn btn-icon" data-action="fin-nav" data-dir="1"' + (state.finPeriodMode === "all" ? " disabled" : "") + " aria-label=\"Siguiente\">" + icon("chevRight", 15) + "</button>" +
          "</div>" +
        "</div>" +
      "</div>" +

      '<div class="filter-bar">' +
        '<select class="select" style="width:auto; min-width:210px" aria-label="Filtrar cuentas por vivienda" data-change="fin-prop">' +
          '<option value="all"' + (state.finPropFilter === "all" ? " selected" : "") + ">Todas las viviendas</option>" +
          buildPropOptionsHTML(state.finPropFilter, false, true) +
        "</select>" +
        '<label class="check-row">' +
          '<input type="checkbox" data-change="fin-inc-general"' + (state.finIncludeGeneral ? " checked" : "") + ">" +
          "Incluir gastos generales" +
        "</label>" +
      "</div>" +

      '<div class="kpi-grid">' +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-muted"></span>Total acordado</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.contracted) + "</span>" +
          '<span class="kpi-sub">Precio de las reservas del periodo</span>' +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-ok"></span>Cobrado</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.collected) + "</span>" +
          '<span class="kpi-sub">Dinero que ya has recibido</span>' +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-warn"></span>Por cobrar</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.pending) + "</span>" +
          '<span class="kpi-sub">Te falta por cobrar</span>' +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-danger"></span>Gastos</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.expenses) + "</span>" +
          '<span class="kpi-sub">' + filteredExp.length + (filteredExp.length === 1 ? " gasto apuntado" : " gastos apuntados") + "</span>" +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-accent"></span>Ganancia</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.net) + "</span>" +
          '<span class="kpi-sub">Lo cobrado menos los gastos</span>' +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-info"></span>Fianzas guardadas</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.custody) + "</span>" +
          '<span class="kpi-sub">No cuentan como ingreso</span>' +
        "</div>" +
      "</div>" +

      '<div class="panel mb-lg">' +
        '<div class="panel-header">' +
          '<h2 class="panel-title">' + (editingExp ? "Editar gasto" : "Apuntar un gasto") + "</h2>" +
          (editingExp ? '<button type="button" class="btn btn-xs btn-ghost" data-action="cancel-edit-expense">' + icon("x", 13) + "<span>Cancelar edición</span></button>" : "") +
        "</div>" +
        '<form id="expense-form" data-submit="save-expense">' +
          '<input type="hidden" name="id" value="' + escapeHTML(editingExp ? editingExp.id : "") + '">' +
          '<div class="form-grid cols-4 is-align-end">' +
            '<div class="field">' +
              '<label class="field-label" for="exp-date">Fecha</label>' +
              '<input id="exp-date" class="input tabular" type="date" name="date" required value="' + escapeHTML(editingExp ? editingExp.date : todayISO()) + '">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="exp-prop">Vivienda</label>' +
              '<select id="exp-prop" class="select" name="propertyId">' +
                buildPropOptionsHTML(editingExp ? editingExp.propertyId : (state.finPropFilter !== "all" ? state.finPropFilter : "general"), true, true) +
              "</select>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="exp-cat">Categoría</label>' +
              '<select id="exp-cat" class="select" name="category">' +
                EXPENSE_CATEGORIES.map(function (cat) {
                  return '<option value="' + escapeHTML(cat) + '"' + (editingExp && editingExp.category === cat ? " selected" : "") + ">" + escapeHTML(cat) + "</option>";
                }).join("") +
              "</select>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="exp-amount">Importe (' + escapeHTML(state.settings.currency) + ")</label>" +
              '<input id="exp-amount" class="input tabular" type="text" inputmode="decimal" name="amount" required placeholder="0,00" value="' + escapeHTML(editingExp ? formatNumInput(editingExp.amount) : "") + '">' +
            "</div>" +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="exp-concept">Concepto</label>' +
              '<input id="exp-concept" class="input" type="text" name="concept" required placeholder="Ej. Limpieza de salida, factura de luz..." value="' + escapeHTML(editingExp ? editingExp.concept : "") + '">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="exp-method">Forma de pago</label>' +
              '<select id="exp-method" class="select" name="method">' +
                PAYMENT_METHODS.map(function (pm) {
                  return '<option value="' + pm + '"' + (editingExp && editingExp.method === pm ? " selected" : "") + ">" + pm + "</option>";
                }).join("") +
              "</select>" +
            "</div>" +
            '<div class="field">' +
              '<button type="submit" class="btn btn-primary" style="min-height:48px">' + icon("check", 15) + "<span>" + (editingExp ? "Guardar cambios" : "Guardar gasto") + "</span></button>" +
            "</div>" +
          "</div>" +
        "</form>" +
      "</div>" +

      '<div class="panel mb-lg">' +
        '<div class="panel-header"><h2 class="panel-title">Gastos apuntados (' + filteredExp.length + ")</h2></div>" +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th>Fecha</th><th>Vivienda</th><th>Categoría</th><th>Concepto</th><th class="text-right">Importe</th><th class="text-right">Acciones</th></tr></thead>' +
            "<tbody>" + expRowsHTML + "</tbody>" +
          "</table>" +
        "</div>" +
      "</div>" +

      '<div class="panel">' +
        '<div class="panel-header"><h2 class="panel-title">Cobros y fianzas (' + filteredRes.length + ")</h2></div>" +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th>Cliente / Vivienda</th><th>Fechas</th><th class="text-right">Total</th><th class="text-right">Cobrado</th><th class="text-right">Pendiente</th><th>Estado</th><th>Fianza</th><th class="text-right">Acciones</th></tr></thead>' +
            "<tbody>" + payRowsHTML + "</tbody>" +
          "</table>" +
        "</div>" +
      "</div>"
    );
  }

  function openQuickExpenseModal(propId) {
    openModal({
      title: "Apuntar gasto",
      size: "sm",
      body:
        '<form id="quick-exp-form" data-submit="save-expense">' +
          '<input type="hidden" name="id" value="">' +
          '<div class="form-grid">' +
            '<div class="field">' +
              '<label class="field-label" for="qe-date">Fecha</label>' +
              '<input id="qe-date" class="input tabular" type="date" name="date" required value="' + todayISO() + '">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="qe-amount">Importe (' + escapeHTML(state.settings.currency) + ")</label>" +
              '<input id="qe-amount" class="input tabular" type="text" inputmode="decimal" name="amount" required placeholder="0,00">' +
            "</div>" +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="qe-prop">Vivienda</label>' +
              '<select id="qe-prop" class="select" name="propertyId">' + buildPropOptionsHTML(propId || "general", true, true) + "</select>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="qe-cat">Categoría</label>' +
              '<select id="qe-cat" class="select" name="category">' +
                EXPENSE_CATEGORIES.map(function (c) { return '<option value="' + escapeHTML(c) + '">' + escapeHTML(c) + "</option>"; }).join("") +
              "</select>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="qe-method">Forma de pago</label>' +
              '<select id="qe-method" class="select" name="method">' +
                PAYMENT_METHODS.map(function (m) { return '<option value="' + m + '">' + m + "</option>"; }).join("") +
              "</select>" +
            "</div>" +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="qe-concept">Concepto</label>' +
              '<input id="qe-concept" class="input" type="text" name="concept" required placeholder="Ej. Limpieza de salida">' +
            "</div>" +
          "</div>" +
        "</form>",
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>' +
          '<button type="submit" form="quick-exp-form" class="btn btn-primary">' + icon("check", 15) + "<span>Guardar</span></button>" +
        "</div>"
    });
  }

  /* ========================================================================
     MODAL AJUSTES (3 bloques sobrios en tiempo real)
     ======================================================================== */
  function openSettingsModal(tab) {
    if (tab) state.settingsTab = tab;
    state.settingsOpen = true;
    setSettingsTabActive(true);
    renderSettingsModal();
  }

  function renderMobileSettingsModal() {
    var s = state.settings;
    var c = s.colors;

    var brandHTML =
      '<div class="settings-brand">' +
        '<img class="settings-brand-logo" src="imagenes/logo-rentos-completo.png" alt="RENT//OS" width="351" height="420">' +
        "<div>" +
          '<div class="settings-brand-name">RENT//OS <span class="brand-version">' + escapeHTML(APP_VERSION) + "</span></div>" +
          '<div class="settings-brand-sub">Tus alquileres, en orden y sin líos.</div>' +
        "</div>" +
      "</div>";

    var presetsHTML = THEME_PRESETS.map(function (tp) {
      return '<button type="button" class="theme-preset-btn" data-action="apply-theme-preset" data-id="' + tp.id + '">' +
        "<span>" + escapeHTML(tp.name) + "</span>" +
        '<span class="preset-swatches">' +
          '<span class="preset-swatch" style="background:' + tp.colors.bg + '"></span>' +
          '<span class="preset-swatch" style="background:' + tp.colors.panel + '"></span>' +
          '<span class="preset-swatch" style="background:' + tp.colors.accent + '"></span>' +
        "</span>" +
      "</button>";
    }).join("");

    var accentsHTML = ACCENT_PRESETS.map(function (a) {
      return '<button type="button" class="accent-btn" data-action="apply-accent" data-color="' + a.hex + '">' +
        '<span class="color-dot" style="background:' + a.hex + '; border:1px solid rgba(128,128,128,0.3)"></span>' +
        "<span>" + escapeHTML(a.name) + "</span>" +
      "</button>";
    }).join("");

    var colorFields = [
      { key: "accent", name: "Color de acento" },
      { key: "bg", name: "Fondo" },
      { key: "panel", name: "Paneles" },
      { key: "surface", name: "Tarjetas y campos" },
      { key: "border", name: "Bordes" },
      { key: "text", name: "Texto" },
      { key: "ok", name: "Pagado" },
      { key: "warn", name: "Pendiente" },
      { key: "danger", name: "Gastos y avisos" },
      { key: "info", name: "Fianza e información" }
    ];

    var pickersHTML = colorFields.map(function (cf) {
      var val = c[cf.key] || DEFAULT_COLORS[cf.key];
      return '<div class="color-field">' +
        '<div class="color-field-meta">' +
          '<span class="color-field-name">' + escapeHTML(cf.name) + "</span>" +
        "</div>" +
        '<div class="color-picker-wrap">' +
          '<span class="color-hex" id="hex-' + cf.key + '">' + escapeHTML(val.toUpperCase()) + "</span>" +
          '<input type="color" class="color-input" aria-label="' + escapeHTML(cf.name) + '" value="' + escapeHTML(val) + '" data-input="setting-color" data-key="' + cf.key + '">' +
        "</div>" +
      "</div>";
    }).join("");

    openModal({
      title: "Ajustes",
      size: "lg",
      className: "modal-settings modal-quick-settings",
      body:
        brandHTML +
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Color y tema</h3>' +
          '<div class="preset-grid">' + presetsHTML + "</div>" +
          '<div class="accent-grid">' + accentsHTML + "</div>" +
          '<details class="m-settings-details">' +
            "<summary>Ajustar colores a medida</summary>" +
            '<div class="color-pickers-grid">' + pickersHTML + "</div>" +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="restore-colors">' + icon("undo", 14) + "<span>Restaurar colores</span></button>" +
          "</details>" +
        "</div>" +
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Copia de seguridad</h3>' +
          '<div class="m-settings-actions">' +
            '<button type="button" class="btn btn-primary" data-action="export-json">' + icon("download", 18) + "<span>Guardar copia</span></button>" +
            '<label class="btn btn-secondary" for="import-json-input">' + icon("upload", 18) + "<span>Cargar copia</span></label>" +
            '<input id="import-json-input" class="file-input-hidden" type="file" accept=".json,application/json" data-change="import-json">' +
          "</div>" +
          '<span class="field-hint">Guarda la copia en tu dispositivo para pasarla a otro móvil u ordenador.</span>' +
        "</div>" +
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Secciones en el móvil</h3>' +
          '<label class="check-row m-setting-switch">' +
            '<input type="checkbox" data-change="setting-bool" data-key="mobileFullSections"' + (s.mobileFullSections ? " checked" : "") + ">" +
            '<span class="m-setting-switch-text">' +
              '<span class="m-setting-switch-title">Mostrar todas las secciones (modo ordenador)</span>' +
              '<span class="m-setting-switch-hint">Añade Viviendas y Cuentas a la barra inferior.</span>' +
            "</span>" +
          "</label>" +
        "</div>" +
        '<details class="modal-section m-settings-details-panel">' +
          "<summary>Más opciones</summary>" +
          '<div class="m-settings-group">' +
            '<h4 class="m-settings-subtitle">Bordes</h4>' +
            '<div class="seg-row">' +
              [["sharp", "Rectos"], ["subtle", "Sutiles"], ["soft", "Suaves"], ["round", "Redondeados"]].map(function (opt) {
                var active = String(s.radius) === opt[0] || (opt[0] === "subtle" && s.radius === "4") || (opt[0] === "soft" && s.radius === "8") || (opt[0] === "round" && s.radius === "12") || (opt[0] === "sharp" && s.radius === "0");
                return '<button type="button" class="btn btn-sm' + (active ? " btn-primary" : " btn-secondary") + '" data-action="setting-set" data-key="radius" data-val="' + opt[0] + '">' + opt[1] + "</button>";
              }).join("") +
            "</div>" +
          "</div>" +
          '<div class="m-settings-group">' +
            '<h4 class="m-settings-subtitle">Botones</h4>' +
            '<div class="seg-row">' +
              [["solid", "Rellenos"], ["outline", "Con contorno"], ["brackets", "Con corchetes"]].map(function (opt) {
                var active = s.btnStyle === opt[0];
                return '<button type="button" class="btn btn-sm' + (active ? " btn-primary" : " btn-secondary") + '" data-action="setting-set" data-key="btnStyle" data-val="' + opt[0] + '">' + opt[1] + "</button>";
              }).join("") +
            "</div>" +
          "</div>" +
          '<div class="m-settings-group">' +
            '<h4 class="m-settings-subtitle">Texto y agenda</h4>' +
            '<div class="form-grid">' +
              '<div class="field">' +
                '<label class="field-label" for="mset-font">Tipo de letra</label>' +
                '<select id="mset-font" class="select" data-change="setting-select" data-key="font">' +
                  '<option value="inter"' + (s.font === "inter" ? " selected" : "") + ">Inter (clara)</option>" +
                  '<option value="jakarta"' + (s.font === "jakarta" ? " selected" : "") + ">Plus Jakarta Sans</option>" +
                  '<option value="jetbrains"' + (s.font === "jetbrains" ? " selected" : "") + ">JetBrains Mono</option>" +
                "</select>" +
              "</div>" +
              '<div class="field">' +
                '<label class="field-label" for="mset-size">Tamaño de letra</label>' +
                '<select id="mset-size" class="select" data-change="setting-select" data-key="size">' +
                  '<option value="compact"' + (s.size === "compact" ? " selected" : "") + ">Pequeña</option>" +
                  '<option value="normal"' + (s.size === "normal" ? " selected" : "") + ">Normal</option>" +
                  '<option value="large"' + (s.size === "large" ? " selected" : "") + ">Grande</option>" +
                "</select>" +
              "</div>" +
              '<div class="field">' +
                '<label class="field-label" for="mset-cal-density">Tamaño del calendario</label>' +
                '<select id="mset-cal-density" class="select" data-change="setting-select" data-key="calDensity">' +
                  '<option value="compact"' + (s.calDensity === "compact" ? " selected" : "") + ">Pequeño</option>" +
                  '<option value="normal"' + (s.calDensity === "normal" ? " selected" : "") + ">Normal</option>" +
                  '<option value="wide"' + (s.calDensity === "wide" ? " selected" : "") + ">Grande</option>" +
                "</select>" +
              "</div>" +
              '<div class="field">' +
                '<label class="check-row">' +
                  '<input type="checkbox" data-change="setting-bool" data-key="scanlines"' + (s.scanlines ? " checked" : "") + ">" +
                  "Textura de líneas (opcional)" +
                "</label>" +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="m-settings-group">' +
            '<h4 class="m-settings-subtitle">Datos por defecto</h4>' +
            '<div class="form-grid">' +
              '<div class="field">' +
                '<label class="field-label" for="mset-currency">Moneda</label>' +
                '<select id="mset-currency" class="select" data-change="setting-select" data-key="currency">' +
                  ["€", "$", "£"].map(function (cur) {
                    return '<option value="' + cur + '"' + (s.currency === cur ? " selected" : "") + ">" + cur + "</option>";
                  }).join("") +
                "</select>" +
              "</div>" +
              '<div class="field">' +
                '<label class="field-label" for="mset-in">Hora de entrada</label>' +
                '<input id="mset-in" class="input tabular" type="time" value="' + escapeHTML(s.checkInTime) + '" data-change="setting-select" data-key="checkInTime">' +
              "</div>" +
              '<div class="field">' +
                '<label class="field-label" for="mset-out">Hora de salida</label>' +
                '<input id="mset-out" class="input tabular" type="time" value="' + escapeHTML(s.checkOutTime) + '" data-change="setting-select" data-key="checkOutTime">' +
              "</div>" +
              '<div class="field">' +
                '<label class="field-label" for="mset-def-dep">Fianza habitual (' + escapeHTML(s.currency) + ")</label>" +
                '<input id="mset-def-dep" class="input tabular" type="text" inputmode="decimal" value="' + escapeHTML(formatNumInput(s.defaultDeposit)) + '" data-change="setting-num" data-key="defaultDeposit">' +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="m-settings-actions">' +
            '<button type="button" class="btn btn-ghost btn-ghost-warn" data-action="clear-sample-data">' + icon("trash", 16) + "<span>Quitar datos de ejemplo</span></button>" +
            '<button type="button" class="btn btn-ghost btn-ghost-danger" data-action="reset-all">' + icon("undo", 16) + "<span>Restablecer la app</span></button>" +
          "</div>" +
        "</details>",
      footer:
        '<span class="settings-saved-note">Los cambios se guardan solos en este dispositivo.</span>' +
        '<div class="modal-footer-right">' +
          '<button type="button" class="btn btn-primary" data-action="close-modal">' + icon("check", 15) + "<span>Listo</span></button>" +
        "</div>"
    });
  }

  function renderSettingsModal() {
    if (isMobileView()) {
      renderMobileSettingsModal();
      return;
    }
    var s = state.settings;
    var c = s.colors;

    var brandHTML =
      '<div class="settings-brand">' +
        '<img class="settings-brand-logo" src="imagenes/logo-rentos-completo.png" alt="RENT//OS" width="351" height="420">' +
        "<div>" +
          '<div class="settings-brand-name">RENT//OS <span class="brand-version">' + escapeHTML(APP_VERSION) + "</span></div>" +
          '<div class="settings-brand-sub">Tus alquileres, en orden y sin líos.</div>' +
        "</div>" +
      "</div>";

    var tabBtns =
      '<div class="settings-tabs" role="tablist" aria-label="Secciones de Ajustes">' +
        '<button type="button" class="btn seg-btn' + (state.settingsTab === "colors" ? " is-active" : "") + '" data-action="settings-tab" data-tab="colors">' + icon("palette", 14) + "<span>Colores</span></button>" +
        '<button type="button" class="btn seg-btn' + (state.settingsTab === "ui" ? " is-active" : "") + '" data-action="settings-tab" data-tab="ui">' + icon("sliders", 14) + "<span>Pantalla</span></button>" +
        '<button type="button" class="btn seg-btn' + (state.settingsTab === "data" ? " is-active" : "") + '" data-action="settings-tab" data-tab="data">' + icon("download", 14) + "<span>Copias</span></button>" +
      "</div>";

    var contentHTML = "";

    if (state.settingsTab === "colors") {
      var presetsHTML = THEME_PRESETS.map(function (tp) {
        return '<button type="button" class="theme-preset-btn" data-action="apply-theme-preset" data-id="' + tp.id + '">' +
          "<span>" + escapeHTML(tp.name) + "</span>" +
          '<span class="preset-swatches">' +
            '<span class="preset-swatch" style="background:' + tp.colors.bg + '"></span>' +
            '<span class="preset-swatch" style="background:' + tp.colors.panel + '"></span>' +
            '<span class="preset-swatch" style="background:' + tp.colors.accent + '"></span>' +
          "</span>" +
        "</button>";
      }).join("");

      var accentsHTML = ACCENT_PRESETS.map(function (a) {
        return '<button type="button" class="accent-btn" data-action="apply-accent" data-color="' + a.hex + '">' +
          '<span class="color-dot" style="background:' + a.hex + '; border:1px solid rgba(128,128,128,0.3)"></span>' +
          "<span>" + escapeHTML(a.name) + "</span>" +
        "</button>";
      }).join("");

      var colorFields = [
        { key: "accent", name: "Color de acento" },
        { key: "bg", name: "Fondo" },
        { key: "panel", name: "Paneles" },
        { key: "surface", name: "Tarjetas y campos" },
        { key: "border", name: "Bordes" },
        { key: "text", name: "Texto" },
        { key: "ok", name: "Pagado" },
        { key: "warn", name: "Pendiente" },
        { key: "danger", name: "Gastos y avisos" },
        { key: "info", name: "Fianza e información" }
      ];

      var pickersHTML = colorFields.map(function (cf) {
        var val = c[cf.key] || DEFAULT_COLORS[cf.key];
        return '<div class="color-field">' +
          '<div class="color-field-meta">' +
            '<span class="color-field-name">' + escapeHTML(cf.name) + "</span>" +
          "</div>" +
          '<div class="color-picker-wrap">' +
            '<span class="color-hex" id="hex-' + cf.key + '">' + escapeHTML(val.toUpperCase()) + "</span>" +
            '<input type="color" class="color-input" aria-label="' + escapeHTML(cf.name) + '" value="' + escapeHTML(val) + '" data-input="setting-color" data-key="' + cf.key + '">' +
          "</div>" +
        "</div>";
      }).join("");

      contentHTML =
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Elige un tema</h3>' +
          '<div class="preset-grid">' + presetsHTML + "</div>" +
        "</div>" +
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Color de acento</h3>' +
          '<div class="accent-grid">' + accentsHTML + "</div>" +
        "</div>" +
        '<div class="modal-section">' +
          '<div class="panel-header" style="margin-bottom:4px; padding-bottom:10px">' +
            '<h3 class="modal-section-title">Colores a medida</h3>' +
            '<button type="button" class="btn btn-xs btn-secondary" data-action="restore-colors">Restaurar</button>' +
          "</div>" +
          '<div class="color-pickers-grid">' + pickersHTML + "</div>" +
        "</div>";
    } else if (state.settingsTab === "ui") {
      contentHTML =
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Bordes</h3>' +
          '<div class="seg-row">' +
            [["sharp", "Rectos"], ["subtle", "Sutiles"], ["soft", "Suaves"], ["round", "Redondeados"]].map(function (opt) {
              var active = String(s.radius) === opt[0] || (opt[0] === "subtle" && s.radius === "4") || (opt[0] === "soft" && s.radius === "8") || (opt[0] === "round" && s.radius === "12") || (opt[0] === "sharp" && s.radius === "0");
              return '<button type="button" class="btn btn-sm' + (active ? " btn-primary" : " btn-secondary") + '" data-action="setting-set" data-key="radius" data-val="' + opt[0] + '">' + opt[1] + "</button>";
            }).join("") +
          "</div>" +
        "</div>" +

        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Botones</h3>' +
          '<div class="seg-row">' +
            [["solid", "Rellenos"], ["outline", "Con contorno"], ["brackets", "Con corchetes"]].map(function (opt) {
              var active = s.btnStyle === opt[0];
              return '<button type="button" class="btn btn-sm' + (active ? " btn-primary" : " btn-secondary") + '" data-action="setting-set" data-key="btnStyle" data-val="' + opt[0] + '">' + opt[1] + "</button>";
            }).join("") +
          "</div>" +
        "</div>" +

        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Texto y agenda</h3>' +
          '<div class="form-grid">' +
            '<div class="field">' +
              '<label class="field-label" for="set-font">Tipo de letra</label>' +
              '<select id="set-font" class="select" data-change="setting-select" data-key="font">' +
                '<option value="inter"' + (s.font === "inter" ? " selected" : "") + ">Inter (clara)</option>" +
                '<option value="jakarta"' + (s.font === "jakarta" ? " selected" : "") + ">Plus Jakarta Sans</option>" +
                '<option value="jetbrains"' + (s.font === "jetbrains" ? " selected" : "") + ">JetBrains Mono</option>" +
              "</select>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="set-size">Tamaño de letra</label>' +
              '<select id="set-size" class="select" data-change="setting-select" data-key="size">' +
                '<option value="compact"' + (s.size === "compact" ? " selected" : "") + ">Pequeña</option>" +
                '<option value="normal"' + (s.size === "normal" ? " selected" : "") + ">Normal</option>" +
                '<option value="large"' + (s.size === "large" ? " selected" : "") + ">Grande</option>" +
              "</select>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="set-cal-density">Tamaño del calendario</label>' +
              '<select id="set-cal-density" class="select" data-change="setting-select" data-key="calDensity">' +
                '<option value="compact"' + (s.calDensity === "compact" ? " selected" : "") + ">Pequeño</option>" +
                '<option value="normal"' + (s.calDensity === "normal" ? " selected" : "") + ">Normal</option>" +
                '<option value="wide"' + (s.calDensity === "wide" ? " selected" : "") + ">Grande</option>" +
              "</select>" +
            "</div>" +
            '<div class="field" style="justify-content:flex-end">' +
              '<label class="check-row">' +
                '<input type="checkbox" data-change="setting-bool" data-key="scanlines"' + (s.scanlines ? " checked" : "") + ">" +
                "Textura de líneas (opcional)" +
              "</label>" +
            "</div>" +
          "</div>" +
        "</div>" +

        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Datos por defecto</h3>' +
          '<div class="form-grid cols-4">' +
            '<div class="field">' +
              '<label class="field-label" for="set-currency">Moneda</label>' +
              '<select id="set-currency" class="select" data-change="setting-select" data-key="currency">' +
                ["€", "$", "£"].map(function (cur) {
                  return '<option value="' + cur + '"' + (s.currency === cur ? " selected" : "") + ">" + cur + "</option>";
                }).join("") +
              "</select>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="set-in">Hora de entrada</label>' +
              '<input id="set-in" class="input tabular" type="time" value="' + escapeHTML(s.checkInTime) + '" data-change="setting-select" data-key="checkInTime">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="set-out">Hora de salida</label>' +
              '<input id="set-out" class="input tabular" type="time" value="' + escapeHTML(s.checkOutTime) + '" data-change="setting-select" data-key="checkOutTime">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="set-def-dep">Fianza habitual (' + escapeHTML(s.currency) + ")</label>" +
              '<input id="set-def-dep" class="input tabular" type="text" inputmode="decimal" value="' + escapeHTML(formatNumInput(s.defaultDeposit)) + '" data-change="setting-num" data-key="defaultDeposit">' +
            "</div>" +
          "</div>" +
        "</div>";
    } else {
      contentHTML =
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Lo que tienes guardado</h3>' +
          '<div class="entity-stats cols-4">' +
            '<div class="stat-mini"><span class="stat-mini-k">Viviendas</span><span class="stat-mini-v">' + state.data.properties.length + "</span></div>" +
            '<div class="stat-mini"><span class="stat-mini-k">Clientes</span><span class="stat-mini-v">' + state.data.clients.length + "</span></div>" +
            '<div class="stat-mini"><span class="stat-mini-k">Reservas</span><span class="stat-mini-v">' + state.data.reservations.length + "</span></div>" +
            '<div class="stat-mini"><span class="stat-mini-k">Gastos</span><span class="stat-mini-v">' + state.data.expenses.length + "</span></div>" +
          "</div>" +
          (state.data.sampleFlag
            ? '<div class="alert-box alert-neutral mt-sm">' + icon("info", 16) + "<span>Estás viendo datos de ejemplo. Puedes quitarlos cuando empieces a apuntar los tuyos.</span></div>"
            : "") +
        "</div>" +
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Guardar y recuperar</h3>' +
          '<div class="toolbar">' +
            '<button type="button" class="btn btn-primary" data-action="export-json">' + icon("download", 15) + "<span>Guardar copia</span></button>" +
            '<label class="btn btn-secondary" for="import-json-input">' + icon("upload", 15) + "<span>Cargar copia</span></label>" +
            '<input id="import-json-input" class="file-input-hidden" type="file" accept=".json,application/json" data-change="import-json">' +
          "</div>" +
          '<span class="field-hint">La copia se descarga en tu dispositivo. Guárdala por si cambias de móvil u ordenador.</span>' +
        "</div>" +
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Empezar de cero</h3>' +
          '<div class="toolbar">' +
            '<button type="button" class="btn btn-ghost btn-ghost-warn" data-action="clear-sample-data">' + icon("trash", 14) + "<span>Quitar datos de ejemplo</span></button>" +
            '<button type="button" class="btn btn-ghost btn-ghost-danger" data-action="reset-all">' + icon("undo", 14) + "<span>Restablecer la app</span></button>" +
          "</div>" +
        "</div>";
    }

    openModal({
      title: "Ajustes",
      size: "lg",
      className: "modal-settings",
      body: brandHTML + tabBtns + contentHTML,
      footer:
        '<span class="settings-saved-note">Los cambios se guardan solos en este dispositivo.</span>' +
        '<div class="modal-footer-right">' +
          '<button type="button" class="btn btn-primary" data-action="close-modal">' + icon("check", 15) + "<span>Listo</span></button>" +
        "</div>"
    });
  }

  function exportBackupJSON() {
    var payload = {
      app: "RentOS",
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      data: state.data
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "rentos-backup-" + todayISO() + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast("Copia guardada correctamente.", "ok");
  }

  function importBackupJSON(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      try {
        var parsed = JSON.parse(String(ev.target.result || ""));
        var incomingData = parsed.data || parsed;
        if (!Array.isArray(incomingData.properties) || !Array.isArray(incomingData.reservations)) {
          throw new Error("El archivo no parece una copia de RentOS.");
        }
        state.data = {
          sampleFlag: Boolean(incomingData.sampleFlag),
          properties: incomingData.properties,
          clients: Array.isArray(incomingData.clients) ? incomingData.clients : [],
          reservations: incomingData.reservations,
          expenses: Array.isArray(incomingData.expenses) ? incomingData.expenses : []
        };
        if (parsed.settings && typeof parsed.settings === "object") {
          state.settings = Object.assign({}, createDefaultSettings(), parsed.settings, {
            themeSchemaVersion: THEME_SCHEMA_VERSION
          });
          state.settings.colors = Object.assign({}, DEFAULT_COLORS, parsed.settings.colors || {});
          saveSettings();
          applySettingsToDOM();
        }
        saveData();
        renderActiveView();
        renderSettingsModal();
        showToast("Copia cargada correctamente.", "ok");
      } catch (err) {
        showToast("No se ha podido cargar la copia: " + err.message, "danger");
      }
    };
    reader.readAsText(file);
  }

  /* ========================================================================
     Delegación central de eventos (cero inline onclick/onchange)
     ======================================================================== */
  document.addEventListener("click", function (ev) {
    var target = ev.target.closest("[data-action]");
    if (!target) return;
    var action = target.getAttribute("data-action");

    if (action === "go-tab") {
      switchTab(target.getAttribute("data-tab"));
    } else if (action === "open-settings") {
      openSettingsModal();
    } else if (action === "close-modal") {
      closeModal();
    } else if (action === "confirm-modal-ok") {
      var cb = state.confirmCallback;
      state.confirmCallback = null;
      if (typeof cb === "function") cb();
    } else if (action === "set-global-prop") {
      state.globalPropFilter = target.getAttribute("data-id") || "all";
      renderActiveView();
    } else if (action === "panel-mode") {
      state.panelPeriodMode = target.getAttribute("data-mode");
      renderActiveView();
    } else if (action === "panel-nav") {
      var dirP = parseInt(target.getAttribute("data-dir"), 10);
      if (state.panelPeriodMode === "month") state.panelCursor = addMonthsYM(state.panelCursor, dirP);
      else if (state.panelPeriodMode === "year") state.panelCursor = { y: state.panelCursor.y + dirP, m: state.panelCursor.m };
      renderActiveView();
    } else if (action === "quick-month-nav") {
      state.quickMonth = addMonthsYM(state.quickMonth || getCurrentYearMonth(), parseInt(target.getAttribute("data-dir"), 10));
      renderActiveView();
    } else if (action === "quick-pay") {
      var rpId = target.getAttribute("data-id");
      var rp = getReservation(rpId);
      if (rp) {
        var prevPaid = rp.paidAmount;
        rp.paidAmount = parseNum(rp.totalPrice);
        saveData();
        renderActiveView();
        showToast("Marcado como pagado.", "ok", {
          label: "Deshacer",
          onClick: function () {
            var rr = getReservation(rpId);
            if (rr) {
              rr.paidAmount = prevPaid;
              saveData();
              renderActiveView();
              showToast("Cambio deshecho.", "info");
            }
          }
        });
      }
    } else if (action === "quick-deposit") {
      var rdId = target.getAttribute("data-id");
      var rd = getReservation(rdId);
      if (rd) {
        var prevDep = rd.depositStatus;
        rd.depositStatus = "retenida";
        saveData();
        renderActiveView();
        showToast("Fianza marcada como recibida.", "ok", {
          label: "Deshacer",
          onClick: function () {
            var rrD = getReservation(rdId);
            if (rrD) {
              rrD.depositStatus = prevDep;
              saveData();
              renderActiveView();
              showToast("Cambio deshecho.", "info");
            }
          }
        });
      }
    } else if (action === "cal-today") {
      state.calCursor = todayISO();
      state.calSelectedDay = todayISO();
      renderActiveView();
    } else if (action === "cal-nav") {
      var dirC = parseInt(target.getAttribute("data-dir"), 10);
      if (!isMobileView() && state.calView === "week") {
        state.calCursor = addDaysISO(state.calCursor, dirC * 7);
      } else {
        var cp = parseISODate(state.calCursor);
        var nym = addMonthsYM({ y: cp.y, m: cp.m }, dirC);
        state.calCursor = toISODate(nym.y, nym.m, 1);
        if (isMobileView()) {
          var todayP = parseISODate(todayISO());
          state.calSelectedDay = (todayP.y === nym.y && todayP.m === nym.m) ? todayISO() : state.calCursor;
        }
      }
      renderActiveView();
    } else if (action === "cal-view") {
      state.calView = target.getAttribute("data-view");
      renderActiveView();
    } else if (action === "cal-cell-click") {
      if (ev.target.closest(".cal-event-bar") || ev.target.closest(".cal-more-btn")) return;
      var isoClick = target.getAttribute("data-date");
      state.calSelectedDay = isoClick;
      if (isMobileView()) renderActiveView();
      else openReservationModal({ date: isoClick });
    } else if (action === "cal-day-detail") {
      ev.stopPropagation();
      openDayDetailModal(target.getAttribute("data-date"));
    } else if (action === "new-res") {
      openReservationModal({ date: target.getAttribute("data-date") || undefined });
    } else if (action === "new-res-client") {
      openReservationModal({ clientId: target.getAttribute("data-id") });
    } else if (action === "new-res-prop") {
      openReservationModal({ propertyId: target.getAttribute("data-id") });
    } else if (action === "edit-res") {
      ev.stopPropagation();
      openReservationModal({ id: target.getAttribute("data-id") });
    } else if (action === "save-res") {
      saveReservationFromDraft();
    } else if (action === "delete-res") {
      var delId = target.getAttribute("data-id");
      openConfirmModal(
        "¿Borrar esta reserva?",
        "¿Seguro que quieres borrar esto? La reserva o bloqueo se eliminará para siempre.",
        "Sí, borrar",
        "btn-danger",
        function () {
          var removedRes = null;
          state.data.reservations = state.data.reservations.filter(function (r) {
            if (r.id === delId) { removedRes = r; return false; }
            return true;
          });
          saveData();
          closeModal();
          renderActiveView();
          showToast("Reserva borrada.", "info", {
            label: "Deshacer",
            onClick: function () {
              if (removedRes && !getReservation(removedRes.id)) {
                state.data.reservations.push(removedRes);
                saveData();
                renderActiveView();
                showToast("Reserva recuperada.", "ok");
              }
            }
          });
        }
      );
    } else if (action === "res-type" && state.resDraft) {
      state.resDraft.type = target.getAttribute("data-type");
      if (!state.resDraft.manualPrice) recalcDraftTotal(state.resDraft);
      renderReservationModal();
    } else if (action === "rp-nav" && state.resDraft) {
      state.resDraft.pickerYM = addMonthsYM(state.resDraft.pickerYM, parseInt(target.getAttribute("data-dir"), 10));
      renderReservationModal();
    } else if (action === "rp-day" && state.resDraft) {
      var picked = target.getAttribute("data-date");
      if (state.resDraft.pickPhase === "start") {
        state.resDraft.checkIn = picked;
        if (state.resDraft.checkOut < picked) state.resDraft.checkOut = addDaysISO(picked, 1);
        state.resDraft.pickPhase = "end";
      } else {
        if (picked < state.resDraft.checkIn) {
          state.resDraft.checkOut = state.resDraft.checkIn;
          state.resDraft.checkIn = picked;
        } else {
          state.resDraft.checkOut = picked;
        }
        state.resDraft.pickPhase = "start";
      }
      state.resDraft.manualPrice = false;
      recalcDraftTotal(state.resDraft);
      renderReservationModal();
    } else if (action === "res-dur" && state.resDraft) {
      var dur = target.getAttribute("data-dur");
      if (dur === "weekend") {
        var wd = getWeekdayMon0(state.resDraft.checkIn);
        var fri = wd <= 4 ? addDaysISO(state.resDraft.checkIn, 4 - wd) : state.resDraft.checkIn;
        state.resDraft.checkIn = fri;
        state.resDraft.checkOut = addDaysISO(fri, 2);
      } else {
        state.resDraft.checkOut = addDaysISO(state.resDraft.checkIn, parseInt(dur, 10));
      }
      var pStart = parseISODate(state.resDraft.checkIn);
      if (pStart) state.resDraft.pickerYM = { y: pStart.y, m: pStart.m };
      state.resDraft.pickPhase = "start";
      state.resDraft.manualPrice = false;
      recalcDraftTotal(state.resDraft);
      renderReservationModal();
    } else if (action === "res-guests" && state.resDraft) {
      var deltaG = parseInt(target.getAttribute("data-delta"), 10);
      state.resDraft.guests = Math.max(1, (state.resDraft.guests || 1) + deltaG);
      var gv = document.getElementById("res-guests-val");
      if (gv) gv.textContent = String(state.resDraft.guests);
    } else if (action === "res-mark-all-paid" && state.resDraft) {
      state.resDraft.paidAmount = parseNum(state.resDraft.totalPrice);
      var paidEl = document.getElementById("res-paid");
      if (paidEl) paidEl.value = formatNumInput(state.resDraft.paidAmount);
      updateResPaySummaryLive();
    } else if (action === "res-recalc-price" && state.resDraft) {
      state.resDraft.manualPrice = false;
      recalcDraftTotal(state.resDraft);
      var totEl = document.getElementById("res-total");
      if (totEl) totEl.value = formatNumInput(state.resDraft.totalPrice);
      updateResPaySummaryLive();
    } else if (action === "new-client") {
      openClientModal(null);
    } else if (action === "edit-client") {
      openClientModal(target.getAttribute("data-id"));
    } else if (action === "toggle-client-history") {
      var cid = target.getAttribute("data-id");
      state.expandedClients[cid] = !state.expandedClients[cid];
      renderActiveView();
    } else if (action === "clients-tag") {
      state.clientsTag = target.getAttribute("data-tag");
      renderActiveView();
    } else if (action === "delete-client") {
      var delCid = target.getAttribute("data-id");
      var cl = getClient(delCid);
      openConfirmModal(
        "¿Borrar este cliente?",
        "¿Seguro que quieres borrar esto? Se borrará la ficha de «" + (cl ? cl.name : "este cliente") + "». Sus reservas no se tocan.",
        "Sí, borrar",
        "btn-danger",
        function () {
          var removedClient = null;
          state.data.clients = state.data.clients.filter(function (x) {
            if (x.id === delCid) { removedClient = x; return false; }
            return true;
          });
          saveData();
          closeModal();
          renderActiveView();
          showToast("Cliente borrado.", "info", {
            label: "Deshacer",
            onClick: function () {
              if (removedClient && !getClient(removedClient.id)) {
                state.data.clients.push(removedClient);
                saveData();
                renderActiveView();
                showToast("Cliente recuperado.", "ok");
              }
            }
          });
        }
      );
    } else if (action === "new-prop") {
      openPropertyModal(null);
    } else if (action === "edit-prop") {
      openPropertyModal(target.getAttribute("data-id"));
    } else if (action === "toggle-archive-prop") {
      var paId = target.getAttribute("data-id");
      var pa = getProperty(paId);
      if (pa) {
        var wasArchived = Boolean(pa.archived);
        pa.archived = !pa.archived;
        saveData();
        renderActiveView();
        showToast(pa.archived ? "Vivienda archivada." : "Vivienda restaurada.", "info", {
          label: "Deshacer",
          onClick: function () {
            var pp = getProperty(paId);
            if (pp) {
              pp.archived = wasArchived;
              saveData();
              renderActiveView();
              showToast("Cambio deshecho.", "info");
            }
          }
        });
      }
    } else if (action === "archive-prop-confirm") {
      var pacId = target.getAttribute("data-id");
      var pac = getProperty(pacId);
      if (pac) {
        pac.archived = true;
        saveData();
        closeModal();
        renderActiveView();
        showToast("Vivienda archivada. Se conserva todo el historial.", "ok", {
          label: "Deshacer",
          onClick: function () {
            var ppA = getProperty(pacId);
            if (ppA) {
              ppA.archived = false;
              saveData();
              renderActiveView();
              showToast("Vivienda restaurada.", "ok");
            }
          }
        });
      }
    } else if (action === "delete-prop") {
      openDeletePropertyModal(target.getAttribute("data-id"));
    } else if (action === "force-delete-prop") {
      var fpid = target.getAttribute("data-id");
      var backupProp = getProperty(fpid);
      var backupRes = state.data.reservations.filter(function (r) { return r.propertyId === fpid; });
      var backupExp = state.data.expenses.filter(function (e) { return e.propertyId === fpid; });
      var prevGlobalFilter = state.globalPropFilter;
      state.data.properties = state.data.properties.filter(function (p) { return p.id !== fpid; });
      state.data.reservations = state.data.reservations.filter(function (r) { return r.propertyId !== fpid; });
      state.data.expenses = state.data.expenses.filter(function (e) { return e.propertyId !== fpid; });
      if (state.globalPropFilter === fpid) state.globalPropFilter = "all";
      saveData();
      closeModal();
      renderActiveView();
      showToast("Vivienda y sus apuntes borrados.", "info", {
        label: "Deshacer",
        onClick: function () {
          if (!backupProp || getProperty(backupProp.id)) return;
          state.data.properties.push(backupProp);
          backupRes.forEach(function (r) {
            if (!getReservation(r.id)) state.data.reservations.push(r);
          });
          backupExp.forEach(function (e) {
            if (!getExpense(e.id)) state.data.expenses.push(e);
          });
          if (prevGlobalFilter !== "all" && getProperty(prevGlobalFilter)) state.globalPropFilter = prevGlobalFilter;
          saveData();
          renderActiveView();
          showToast("Todo recuperado.", "ok");
        }
      });
    } else if (action === "filter-res-table-prop" || action === "filter-res-table-prop-close") {
      state.resTableProp = target.getAttribute("data-id") || "all";
      if (action === "filter-res-table-prop-close") closeModal();
      renderActiveView();
      var panelEl = document.getElementById("all-reservations-panel");
      if (panelEl) panelEl.scrollIntoView({ behavior: "smooth" });
    } else if (action === "new-expense-prop") {
      openQuickExpenseModal(target.getAttribute("data-id"));
    } else if (action === "fin-mode") {
      state.finPeriodMode = target.getAttribute("data-mode");
      renderActiveView();
    } else if (action === "fin-nav") {
      var dirF = parseInt(target.getAttribute("data-dir"), 10);
      if (state.finPeriodMode === "month") state.finCursor = addMonthsYM(state.finCursor, dirF);
      else if (state.finPeriodMode === "year") state.finCursor = { y: state.finCursor.y + dirF, m: state.finCursor.m };
      renderActiveView();
    } else if (action === "edit-expense") {
      state.finEditingExpenseId = target.getAttribute("data-id");
      renderActiveView();
      var ef = document.getElementById("expense-form");
      if (ef) ef.scrollIntoView({ behavior: "smooth" });
    } else if (action === "cancel-edit-expense") {
      state.finEditingExpenseId = null;
      renderActiveView();
    } else if (action === "delete-expense") {
      var delEid = target.getAttribute("data-id");
      openConfirmModal(
        "¿Borrar este gasto?",
        "¿Seguro que quieres borrar esto? El gasto se eliminará para siempre.",
        "Sí, borrar",
        "btn-danger",
        function () {
          var removedExp = null;
          state.data.expenses = state.data.expenses.filter(function (e) {
            if (e.id === delEid) { removedExp = e; return false; }
            return true;
          });
          if (state.finEditingExpenseId === delEid) state.finEditingExpenseId = null;
          saveData();
          closeModal();
          renderActiveView();
          showToast("Gasto borrado.", "info", {
            label: "Deshacer",
            onClick: function () {
              if (removedExp && !getExpense(removedExp.id)) {
                state.data.expenses.push(removedExp);
                saveData();
                renderActiveView();
                showToast("Gasto recuperado.", "ok");
              }
            }
          });
        }
      );
    } else if (action === "settings-tab") {
      state.settingsTab = target.getAttribute("data-tab");
      renderSettingsModal();
    } else if (action === "apply-theme-preset") {
      var pid = target.getAttribute("data-id");
      var found = THEME_PRESETS.find(function (t) { return t.id === pid; });
      if (found) {
        state.settings.colors = cloneObj(found.colors);
        saveSettings();
        applySettingsToDOM();
        renderSettingsModal();
        showToast("Tema «" + found.name + "» aplicado.", "ok");
      }
    } else if (action === "apply-accent") {
      state.settings.colors.accent = target.getAttribute("data-color");
      saveSettings();
      applySettingsToDOM();
      renderSettingsModal();
    } else if (action === "restore-colors") {
      state.settings.colors = cloneObj(DEFAULT_COLORS);
      saveSettings();
      applySettingsToDOM();
      renderSettingsModal();
      showToast("Colores de Obsidiana restaurados.", "info");
    } else if (action === "setting-set") {
      state.settings[target.getAttribute("data-key")] = target.getAttribute("data-val");
      saveSettings();
      applySettingsToDOM();
      renderSettingsModal();
    } else if (action === "export-json") {
      exportBackupJSON();
    } else if (action === "clear-sample-data") {
      openConfirmModal(
        "¿Quitar los datos de ejemplo?",
        "Se vaciarán todas las viviendas, clientes, reservas y gastos para que empieces de cero.",
        "Sí, vaciar",
        "btn-warn",
        function () {
          var prevData = cloneObj(state.data);
          state.data = createEmptyData();
          state.globalPropFilter = "all";
          saveData();
          closeModal();
          renderActiveView();
          showToast("Datos quitados. Ya puedes apuntar los tuyos.", "ok", {
            label: "Deshacer",
            onClick: function () {
              state.data = prevData;
              saveData();
              renderActiveView();
              showToast("Datos recuperados.", "ok");
            }
          });
        }
      );
    } else if (action === "reset-all") {
      openConfirmModal(
        "¿Restablecer la app?",
        "Se recuperarán los ajustes iniciales y los datos de ejemplo. Se perderán tus datos actuales.",
        "Sí, restablecer",
        "btn-danger",
        function () {
          var prevSettings = cloneObj(state.settings);
          var prevAllData = cloneObj(state.data);
          state.settings = createDefaultSettings();
          state.data = createSampleData();
          state.globalPropFilter = "all";
          saveSettings();
          saveData();
          applySettingsToDOM();
          closeModal();
          renderActiveView();
          showToast("Aplicación restablecida.", "info", {
            label: "Deshacer",
            onClick: function () {
              state.settings = prevSettings;
              state.data = prevAllData;
              saveSettings();
              saveData();
              applySettingsToDOM();
              renderActiveView();
              showToast("Todo recuperado.", "ok");
            }
          });
        }
      );
    }
  });

  document.addEventListener("change", function (ev) {
    var target = ev.target;
    var ch = target.getAttribute("data-change");
    if (!ch) return;

    if (ch === "global-prop-filter") {
      state.globalPropFilter = target.value;
      renderActiveView();
    } else if (ch === "res-prop" && state.resDraft) {
      state.resDraft.propertyId = target.value;
      var prop = getProperty(target.value);
      if (prop && !state.resDraft.id) {
        state.resDraft.depositAmount = parseNum(prop.defaultDeposit);
        state.resDraft.depositStatus = parseNum(prop.defaultDeposit) > 0 ? "pendiente" : "no_aplica";
      }
      if (!state.resDraft.manualPrice) recalcDraftTotal(state.resDraft);
      renderReservationModal();
    } else if (ch === "res-date-in" && state.resDraft) {
      if (parseISODate(target.value)) {
        state.resDraft.checkIn = target.value;
        if (state.resDraft.checkOut < target.value) state.resDraft.checkOut = addDaysISO(target.value, 1);
        var pi = parseISODate(target.value);
        state.resDraft.pickerYM = { y: pi.y, m: pi.m };
        state.resDraft.manualPrice = false;
        recalcDraftTotal(state.resDraft);
        renderReservationModal();
      }
    } else if (ch === "res-date-out" && state.resDraft) {
      if (parseISODate(target.value)) {
        state.resDraft.checkOut = target.value < state.resDraft.checkIn ? state.resDraft.checkIn : target.value;
        state.resDraft.manualPrice = false;
        recalcDraftTotal(state.resDraft);
        renderReservationModal();
      }
    } else if (ch === "res-client-pick" && state.resDraft) {
      var cid = target.value;
      var cObj = cid ? getClient(cid) : null;
      if (cObj) {
        state.resDraft.clientId = cObj.id;
        state.resDraft.clientName = cObj.name;
        state.resDraft.clientPhone = cObj.phone || "";
        state.resDraft.clientEmail = cObj.email || "";
        state.resDraft.clientDni = cObj.dni || "";
        state.resDraft.clientNotes = cObj.notes || "";
      } else {
        state.resDraft.clientId = null;
      }
      renderReservationModal();
    } else if (ch === "res-disc-type" && state.resDraft) {
      state.resDraft.discountType = target.value;
      state.resDraft.manualPrice = false;
      recalcDraftTotal(state.resDraft);
      var totEl = document.getElementById("res-total");
      if (totEl) totEl.value = formatNumInput(state.resDraft.totalPrice);
      updateResPaySummaryLive();
    } else if (ch === "res-field-change" && state.resDraft) {
      state.resDraft[target.getAttribute("data-field")] = target.value;
    } else if (ch === "res-table-prop") {
      state.resTableProp = target.value;
      renderActiveView();
    } else if (ch === "res-table-pay") {
      state.resTablePay = target.value;
      renderActiveView();
    } else if (ch === "res-table-dep") {
      state.resTableDep = target.value;
      renderActiveView();
    } else if (ch === "fin-prop") {
      state.finPropFilter = target.value;
      renderActiveView();
    } else if (ch === "fin-inc-general") {
      state.finIncludeGeneral = target.checked;
      renderActiveView();
    } else if (ch === "inline-deposit-status") {
      var depResId = target.getAttribute("data-id");
      var rDep = getReservation(depResId);
      if (rDep) {
        var prevDepStatus = rDep.depositStatus;
        rDep.depositStatus = target.value;
        saveData();
        renderActiveView();
        showToast("Fianza actualizada.", "info", {
          label: "Deshacer",
          onClick: function () {
            var rrDep = getReservation(depResId);
            if (rrDep) {
              rrDep.depositStatus = prevDepStatus;
              saveData();
              renderActiveView();
              showToast("Cambio deshecho.", "info");
            }
          }
        });
      }
    } else if (ch === "setting-select") {
      state.settings[target.getAttribute("data-key")] = target.value;
      saveSettings();
      applySettingsToDOM();
      renderActiveView();
    } else if (ch === "setting-bool") {
      var boolKey = target.getAttribute("data-key");
      state.settings[boolKey] = target.checked;
      saveSettings();
      applySettingsToDOM();
      if (boolKey === "mobileFullSections") renderActiveView();
    } else if (ch === "setting-num") {
      state.settings[target.getAttribute("data-key")] = Math.max(0, parseNum(target.value));
      saveSettings();
    } else if (ch === "import-json") {
      if (target.files && target.files[0]) importBackupJSON(target.files[0]);
      target.value = "";
    }
  });

  document.addEventListener("input", function (ev) {
    var target = ev.target;
    var inp = target.getAttribute("data-input");
    if (!inp) return;

    if (inp === "res-field" && state.resDraft) {
      var field = target.getAttribute("data-field");
      state.resDraft[field] = target.value;
      if (field === "clientName") state.resDraft.clientId = null;
    } else if (inp === "res-field-num" && state.resDraft) {
      state.resDraft[target.getAttribute("data-field")] = Math.max(0, parseNum(target.value));
    } else if (inp === "res-disc" && state.resDraft) {
      state.resDraft.discountValue = Math.max(0, parseNum(target.value));
      state.resDraft.manualPrice = false;
      recalcDraftTotal(state.resDraft);
      var totEl = document.getElementById("res-total");
      if (totEl) totEl.value = formatNumInput(state.resDraft.totalPrice);
      updateResPaySummaryLive();
    } else if (inp === "res-total-manual" && state.resDraft) {
      state.resDraft.manualPrice = true;
      state.resDraft.totalPrice = Math.max(0, parseNum(target.value));
      updateResPaySummaryLive();
    } else if (inp === "res-paid" && state.resDraft) {
      state.resDraft.paidAmount = Math.max(0, parseNum(target.value));
      updateResPaySummaryLive();
    } else if (inp === "clients-search") {
      state.clientsSearch = target.value;
      var caret = target.selectionStart;
      renderActiveView();
      var newInput = document.querySelector('[data-input="clients-search"]');
      if (newInput) {
        newInput.focus();
        try { newInput.setSelectionRange(caret, caret); } catch (e) {}
      }
    } else if (inp === "res-table-search") {
      state.resTableSearch = target.value;
      var caretT = target.selectionStart;
      renderActiveView();
      var newT = document.querySelector('[data-input="res-table-search"]');
      if (newT) {
        newT.focus();
        try { newT.setSelectionRange(caretT, caretT); } catch (e) {}
      }
    } else if (inp === "setting-color") {
      var ck = target.getAttribute("data-key");
      state.settings.colors[ck] = target.value;
      var hexLbl = document.getElementById("hex-" + ck);
      if (hexLbl) hexLbl.textContent = target.value.toUpperCase();
      applySettingsToDOM();
      saveSettings();
    }
  });

  document.addEventListener("submit", function (ev) {
    var form = ev.target;
    var action = form.getAttribute("data-submit");
    if (!action) return;
    ev.preventDefault();
    var fd = new FormData(form);

    if (action === "save-client") {
      var cid = (fd.get("id") || "").trim();
      var name = (fd.get("name") || "").trim();
      if (!name) {
        showToast("Escribe el nombre del cliente.", "danger");
        return;
      }
      var recC = {
        id: cid || uid("cli"),
        name: name,
        tag: fd.get("tag") || "Nuevo",
        phone: (fd.get("phone") || "").trim(),
        dni: (fd.get("dni") || "").trim(),
        email: (fd.get("email") || "").trim(),
        notes: (fd.get("notes") || "").trim(),
        createdAt: cid ? (getClient(cid).createdAt || todayISO()) : todayISO()
      };
      if (cid) {
        var cIdx = state.data.clients.findIndex(function (x) { return x.id === cid; });
        if (cIdx !== -1) state.data.clients[cIdx] = recC;
      } else {
        state.data.clients.push(recC);
      }
      saveData();
      closeModal();
      renderActiveView();
      showToast("Guardado correctamente", "ok");
    } else if (action === "save-prop") {
      var pid = (fd.get("id") || "").trim();
      var pname = (fd.get("name") || "").trim();
      if (!pname) {
        showToast("Escribe un nombre para la vivienda.", "danger");
        return;
      }
      var existingP = pid ? getProperty(pid) : null;
      var recP = {
        id: pid || uid("prop"),
        name: pname,
        type: fd.get("type") || "Apartamento",
        rate: Math.max(0, parseNum(fd.get("rate"))),
        defaultDeposit: Math.max(0, parseNum(fd.get("defaultDeposit"))),
        capacity: Math.max(1, parseInt(fd.get("capacity"), 10) || 1),
        color: fd.get("color") || "#5E9E82",
        notes: (fd.get("notes") || "").trim(),
        archived: existingP ? Boolean(existingP.archived) : false
      };
      if (pid) {
        var pIdx = state.data.properties.findIndex(function (x) { return x.id === pid; });
        if (pIdx !== -1) state.data.properties[pIdx] = recP;
      } else {
        state.data.properties.push(recP);
      }
      saveData();
      closeModal();
      renderActiveView();
      showToast("Guardado correctamente", "ok");
    } else if (action === "save-expense") {
      var eid = (fd.get("id") || "").trim();
      var concept = (fd.get("concept") || "").trim();
      var amount = parseNum(fd.get("amount"));
      if (!concept || amount <= 0) {
        showToast("Escribe qué es el gasto y un importe mayor que 0.", "danger");
        return;
      }
      var recE = {
        id: eid || uid("exp"),
        date: parseISODate(fd.get("date")) ? fd.get("date") : todayISO(),
        propertyId: fd.get("propertyId") || "general",
        category: fd.get("category") || "Otros",
        concept: concept,
        amount: amount,
        method: fd.get("method") || "Transferencia"
      };
      if (eid) {
        var eIdx = state.data.expenses.findIndex(function (x) { return x.id === eid; });
        if (eIdx !== -1) state.data.expenses[eIdx] = recE;
      } else {
        state.data.expenses.push(recE);
      }
      state.finEditingExpenseId = null;
      saveData();
      if (form.id === "quick-exp-form") closeModal();
      renderActiveView();
      showToast("Guardado correctamente", "ok");
    }
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      var modalRoot = document.getElementById("modal-root");
      if (modalRoot && modalRoot.classList.contains("is-open")) {
        closeModal();
      }
    }
  });

  /* ========================================================================
     Arranque inicial y cambio automático entre móvil y ordenador
     ======================================================================== */
  var lastMobileView = isMobileView();
  window.addEventListener("resize", function () {
    var nowMobile = isMobileView();
    if (nowMobile === lastMobileView) return;
    lastMobileView = nowMobile;
    if (nowMobile && isTabHiddenOnMobile(state.activeTab) && !mobileFullSectionsEnabled()) {
      state.activeTab = "panel";
    }
    syncTabUI();
    renderActiveView();
  });

  loadAll();
  applySettingsToDOM();
  switchTab("panel");
})();
