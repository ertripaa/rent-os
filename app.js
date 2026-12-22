/* ==========================================================================
   RentOS v1.14 — Lógica principal (JavaScript Vanilla clásico)
   Un solo archivo para escritorio (completo) y móvil (Modo Rápido).
   Persistencia 100% local en localStorage, sin módulos ni dependencias.
   ========================================================================== */
(function () {
  "use strict";

  var APP_VERSION = "v1.14";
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
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"></path>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path>'
  };

  function icon(name, size) {
    var s = size || 14;
    var path = ICONS[name] || "";
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
  }

  /* ========================================================================
     Trusted Types: una única política para todo el HTML generado.
     Tinyfill mínimo para navegadores antiguos sin soporte.
     ======================================================================== */
  var htmlPolicy = null;

  function ensureTrustedTypes() {
    if (window.trustedTypes && typeof window.trustedTypes.createPolicy === "function") return;
    if (!window.trustedTypes) {
      var policies = {};
      window.trustedTypes = {
        createPolicy: function (name, rules) {
          if (policies[name]) throw new Error("La política ya existe");
          var policy = {};
          if (rules && typeof rules.createHTML === "function") {
            policy.createHTML = function (input) { return rules.createHTML(String(input)); };
          }
          policies[name] = policy;
          return policy;
        }
      };
    }
  }

  function initHTMLPolicy() {
    if (htmlPolicy) return;
    ensureTrustedTypes();
    try {
      htmlPolicy = window.trustedTypes.createPolicy("rentos-ui", {
        createHTML: function (input) { return String(input); }
      });
    } catch (e) {
      htmlPolicy = null;
    }
  }

  function trustedHTML(html) {
    if (!htmlPolicy) initHTMLPolicy();
    return htmlPolicy ? htmlPolicy.createHTML(String(html)) : String(html);
  }

  function eachNode(list, fn) {
    Array.prototype.forEach.call(list || [], fn);
  }

  // Los estilos dinámicos se aplican por CSSOM después de insertar el HTML,
  // nunca con atributos style en línea (compatible con style-src estricta).
  function applyDynamicStyles(root) {
    if (!root || typeof root.querySelectorAll !== "function") return;
    eachNode(root.querySelectorAll("[data-dot-color]"), function (el) {
      el.style.setProperty("background", el.getAttribute("data-dot-color"));
    });
    eachNode(root.querySelectorAll("[data-edge-color]"), function (el) {
      var edge = el.getAttribute("data-edge-color");
      if (edge) el.style.setProperty("--edge-color", edge);
    });
    eachNode(root.querySelectorAll("[data-fill-width]"), function (el) {
      el.style.setProperty("width", el.getAttribute("data-fill-width") + "%");
    });
    eachNode(root.querySelectorAll("[data-hsv-square]"), function (el) {
      var h = parseFloat(el.getAttribute("data-hue")) || 0;
      var s = parseFloat(el.getAttribute("data-sat")) || 0;
      var v = parseFloat(el.getAttribute("data-val")) || 0;
      el.style.setProperty("--hue", String(h));
      el.style.setProperty("--sat", (s * 100) + "%");
      el.style.setProperty("--val", ((1 - v) * 100) + "%");
    });
  }

  function setHTML(el, html) {
    if (!el) return;
    try {
      el.innerHTML = trustedHTML(html);
    } catch (e) {
      // Si el navegador no admite la política, nunca ejecutamos HTML: texto plano.
      el.textContent = String(html).replace(/<[^>]*>/g, " ");
      return;
    }
    applyDynamicStyles(el);
  }

  /* ========================================================================
     Temas curados y paleta sobria (90% neutros / 10% semántico desaturado)
     ======================================================================== */
  var DEFAULT_COLORS = {
    bg: "#08090B",
    panel: "#0E1014",
    surface: "#14171D",
    border: "#1B1E25",
    text: "#F2F3F5",
    accent: "#E6E8EC",
    ok: "#4F9F7C",
    warn: "#C39A5E",
    danger: "#C96B72",
    info: "#6A8EB5"
  };

  var THEME_PRESETS = [
    {
      id: "obsidiana",
      name: "Obsidiana",
      colors: {
        bg: "#08090B", panel: "#0E1014", surface: "#14171D", border: "#1B1E25",
        text: "#F2F3F5", accent: "#E6E8EC", ok: "#4F9F7C", warn: "#C39A5E",
        danger: "#C96B72", info: "#6A8EB5"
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
      name: "Salvia Bosque",
      colors: {
        bg: "#0E1210", panel: "#141917", surface: "#1C2320", border: "#28322E",
        text: "#ECF0EE", accent: "#6FA68C", ok: "#56A882", warn: "#CCA056",
        danger: "#C96F72", info: "#6A98B8"
      }
    },
    {
      id: "costa_cadiz",
      name: "Costa Cádiz",
      colors: {
        bg: "#F7F3EA", panel: "#FFFDF8", surface: "#EFE7D8", border: "#E3D8C4",
        text: "#1B2A33", accent: "#3E6B82", ok: "#2F7D5B", warn: "#B0732A",
        danger: "#B45A45", info: "#5B7F94"
      }
    },
    {
      id: "terracota_nocturna",
      name: "Terracota Nocturna",
      colors: {
        bg: "#15100E", panel: "#1E1714", surface: "#291F1B", border: "#3A2C26",
        text: "#F3E9E2", accent: "#C98A6B", ok: "#7FA98B", warn: "#D1A05E",
        danger: "#C96A5F", info: "#8FA6B8"
      }
    },
    {
      id: "papel_editorial",
      name: "Papel Editorial",
      colors: {
        bg: "#F5F1E6", panel: "#FCFAF3", surface: "#ECE6D7", border: "#DCD3C0",
        text: "#23241F", accent: "#55634A", ok: "#4F7A58", warn: "#A9792F",
        danger: "#A64B42", info: "#4E6E86"
      }
    },
    {
      id: "alto_contraste",
      name: "Alto Contraste",
      colors: {
        bg: "#FFFFFF", panel: "#FFFFFF", surface: "#F2F2F2", border: "#111111",
        text: "#000000", accent: "#0033A0", ok: "#005A2B", warn: "#7A4A00",
        danger: "#A30000", info: "#003B73"
      }
    },
    {
      id: "terminal_clasico",
      name: "Terminal Clásico",
      colors: {
        bg: "#0D0F0D", panel: "#121512", surface: "#1A1E1A", border: "#2A322A",
        text: "#D8E6D8", accent: "#9BE15D", ok: "#6FCF97", warn: "#E0B45C",
        danger: "#E06C75", info: "#7FB4D8"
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

  /* Estilos de estudio: paleta + superficie + radio + tipografía en un toque */
  var STUDIO_PRESETS = [
    {
      id: "obsidiana_ejecutivo",
      name: "Obsidiana Ejecutivo",
      radius: "subtle",
      font: "inter",
      surfaceStyle: "flat",
      colors: {
        bg: "#08090B", panel: "#0E1014", surface: "#14171D", border: "#1B1E25",
        text: "#F4F5F7", accent: "#E6E8EC", ok: "#4F9F7C", warn: "#C39A5E",
        danger: "#C96B72", info: "#6A8EB5"
      }
    },
    {
      id: "marfil_estudio",
      name: "Marfil Estudio",
      radius: "soft",
      font: "jakarta",
      surfaceStyle: "flat",
      colors: {
        bg: "#F7F5F0", panel: "#FFFEFA", surface: "#EFECE4", border: "#E2DCD0",
        text: "#1C1B18", accent: "#8A6A3B", ok: "#2F6B4F", warn: "#9A6B22",
        danger: "#A8443C", info: "#46647A"
      }
    },
    {
      id: "pizarra_champan",
      name: "Pizarra & Champán",
      radius: "technical",
      font: "inter",
      surfaceStyle: "flat",
      colors: {
        bg: "#101012", panel: "#161619", surface: "#1E1E22", border: "#2B2B31",
        text: "#EFECE6", accent: "#C9A96E", ok: "#5FA683", warn: "#C9974A",
        danger: "#C86A6A", info: "#6E97BA"
      }
    },
    {
      id: "banca_privada_estudio",
      name: "Banca Privada",
      radius: "technical",
      font: "inter",
      surfaceStyle: "elevated",
      colors: {
        bg: "#0C1016", panel: "#121821", surface: "#192230", border: "#253042",
        text: "#E9EEF5", accent: "#6A99D6", ok: "#3FA682", warn: "#CFA053",
        danger: "#C96B77", info: "#6A99D6"
      }
    },
    {
      id: "costa_cadiz_editorial",
      name: "Costa Cádiz Editorial",
      radius: "soft",
      font: "jakarta",
      surfaceStyle: "flat",
      colors: {
        bg: "#F7F3EA", panel: "#FFFDF8", surface: "#EFE7D8", border: "#E3D8C4",
        text: "#1B2A33", accent: "#3E6B82", ok: "#2F7D5B", warn: "#B0732A",
        danger: "#B45A45", info: "#5B7F94"
      }
    },
    {
      id: "alto_contraste_estudio",
      name: "Alto Contraste",
      radius: "sharp",
      font: "inter",
      surfaceStyle: "flat",
      colors: {
        bg: "#FFFFFF", panel: "#FFFFFF", surface: "#F2F2F2", border: "#111111",
        text: "#000000", accent: "#0033A0", ok: "#005A2B", warn: "#7A4A00",
        danger: "#A30000", info: "#003B73"
      }
    }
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

  var DEFAULT_OWNER = Object.freeze({
    name: "", dni: "", phone: "", address: "", footer: "Gracias por confiar en nosotros."
  });

  var WA_TEMPLATE_DEFAULTS = Object.freeze({
    confirm: "Hola {nombre}, te confirmo la reserva en {vivienda} del {entrada} al {salida}. Total: {total}. Fianza: {fianza}. ¡Gracias!",
    payment: "Hola {nombre}, te recuerdo que queda pendiente {pendiente} de tu estancia en {vivienda} ({entrada} – {salida}).",
    checkin: "Hola {nombre}, tu entrada en {vivienda} es el {entrada}. Te espero a partir de las {llaves}. ¡Bienvenido/a!",
    thanks: "Hola {nombre}, gracias por tu estancia en {vivienda}. La fianza ({fianza}) se devuelve tras revisar la vivienda. ¡Hasta pronto!"
  });

  var WA_TEMPLATE_DEFS = Object.freeze([
    { key: "confirm", label: "Confirmar fechas", hint: "Respuesta a una reserva nueva" },
    { key: "payment", label: "Recordar pago", hint: "Aviso amable de lo pendiente" },
    { key: "checkin", label: "Entrada y llaves", hint: "Llegada, hora y acceso" },
    { key: "thanks", label: "Gracias y fianza", hint: "Despedida y devolución de fianza" }
  ]);

  var WA_TOKENS = Object.freeze(["{nombre}", "{vivienda}", "{entrada}", "{salida}", "{total}", "{pendiente}", "{fianza}", "{llaves}"]);

  var BLOCK_REASONS = Object.freeze(["Mantenimiento", "Limpieza", "Uso propio"]);

  var CAL_LEGEND_ITEMS = Object.freeze([
    { id: "pagado", label: "Pagado", dot: "is-ok" },
    { id: "parcial", label: "Parcial", dot: "is-warn" },
    { id: "pendiente", label: "Pendiente", dot: "is-danger" },
    { id: "fianza", label: "Fianza", dot: "is-info" },
    { id: "bloqueo", label: "Bloqueo", dot: "is-muted" }
  ]);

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
    expandedClients: Object.create(null),
    resTableSearch: "",
    resTableProp: "all",
    resTablePay: "all",
    resTableDep: "all",
    finPeriodMode: "month",
    finCursor: getCurrentYearMonth(),
    finPropFilter: "all",
    finIncludeGeneral: true,
    finEditingExpenseId: null,
    finSubtab: "resumen",
    quickPayId: null,
    settingsTab: "colors",
    settingsOpen: false,
    quickMonth: getCurrentYearMonth(),
    settings: null,
    data: null,
    resDraft: null,
    confirmCallback: null,
    storageBlocked: false,
    dataBlocked: false,
    settingsBlocked: false,
    locked: true,
    unlockAttempts: 0,
    unlockWaitUntil: 0,
    pendingImport: null,
    revealedSensitive: Object.create(null),
    privacyMode: false,
    staffMode: false,
    calLegendFilter: "all",
    searchQuery: "",
    pendingClientSave: null,
    waClientId: null,
    waTemplateKey: "confirm",
    quickBlockDraft: null
  };

  /* ========================================================================
     Utilidades de seguridad, formato y fechas UTC
     ======================================================================== */
  function stripInvisibleChars(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  }

  function escapeHTML(str) {
    if (str === null || str === undefined) return "";
    return stripInvisibleChars(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  var SECURITY_LIMITS = Object.freeze({
    jsonBytes: 10 * 1024 * 1024,
    stringShort: 120,
    stringMedium: 240,
    stringLong: 2000,
    url: 600,
    id: 90,
    maxProperties: 500,
    maxClients: 5000,
    maxReservations: 20000,
    maxExpenses: 20000
  });

  function deepFreeze(value) {
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
      Object.freeze(value);
      Object.keys(value).forEach(function (k) { deepFreeze(value[k]); });
    }
    return value;
  }

  var idCounter = 0;

  function randomHex(bytes) {
    var n = Math.max(1, Math.min(64, parseInt(bytes, 10) || 1));
    var arr = new Uint8Array(n);
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      window.crypto.getRandomValues(arr);
    } else {
      // Fallback determinista solo para IDs no sensibles cuando no hay Web Crypto.
      var seed = (Date.now() ^ (idCounter * 2654435761)) >>> 0;
      for (var i = 0; i < n; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        arr[i] = seed & 255;
      }
    }
    var out = "";
    for (var j = 0; j < arr.length; j++) out += ("0" + arr[j].toString(16)).slice(-2);
    return out;
  }

  function uid(prefix) {
    idCounter++;
    return (prefix || "id") + "_" + Date.now().toString(36) + "_" + idCounter.toString(36) + randomHex(4);
  }

  function randomIndex(max) {
    var n = Math.max(1, parseInt(max, 10) || 1);
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      var limit = Math.floor(256 / n) * n;
      var arr = new Uint8Array(1);
      do { window.crypto.getRandomValues(arr); } while (arr[0] >= limit);
      return arr[0] % n;
    }
    return Date.now() % n;
  }

  function escapeAttr(str) {
    return escapeHTML(str)
      .replace(/\r/g, "&#13;")
      .replace(/\n/g, "&#10;")
      .replace(/\t/g, "&#9;");
  }

  var SAFE_URL_SCHEMES = Object.freeze({ "http:": true, "https:": true, "tel:": true, "mailto:": true });

  function sanitizeUrl(url) {
    if (!url) return "";
    var raw = String(url).trim();
    if (!raw || raw.length > SECURITY_LIMITS.url) return "";
    if (/[\u0000-\u001F\u007F]/.test(raw)) return "";
    var m = /^([a-z][a-z0-9+.-]*):(.*)$/i.exec(raw);
    if (!m) return "";
    var scheme = m[1].toLowerCase() + ":";
    var rest = m[2];
    if (!SAFE_URL_SCHEMES[scheme]) return "";
    if (scheme === "https:" || scheme === "http:") {
      if (!/^\/\/[^\s]+$/i.test(rest)) return "";
    } else if (scheme === "tel:") {
      if (!/^[0-9+().\-\s]+$/.test(rest)) return "";
    } else if (scheme === "mailto:") {
      if (!/^[^\s<>"']+$/i.test(rest)) return "";
    }
    return scheme + rest;
  }

  function isUnsafeKey(key) {
    return key === "__proto__" || key === "constructor" || key === "prototype" ||
      key === "__defineGetter__" || key === "__defineSetter__" ||
      key === "__lookupGetter__" || key === "__lookupSetter__";
  }

  function jsonDepthExceeds(raw, maxDepth) {
    var depth = 0;
    var inString = false;
    var escaped = false;
    for (var i = 0; i < raw.length; i++) {
      var ch = raw.charAt(i);
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') { inString = true; continue; }
      if (ch === "{" || ch === "[") {
        depth++;
        if (depth > maxDepth) return true;
      } else if (ch === "}" || ch === "]") {
        depth--;
        if (depth < 0) return true;
      }
    }
    return false;
  }

  function safeJsonParse(raw) {
    if (typeof raw !== "string" || raw.length === 0) return { ok: false, value: null };
    if (raw.length > SECURITY_LIMITS.jsonBytes || jsonDepthExceeds(raw, 20)) return { ok: false, value: null };
    try {
      var value = JSON.parse(raw, function (key, val) {
        return isUnsafeKey(key) ? undefined : val;
      });
      return { ok: true, value: value };
    } catch (e) {
      return { ok: false, value: null };
    }
  }

  function safeGetItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeRemoveItem(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }

  function safeSetItem(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      var quota = e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED" || e.code === 22 || e.code === 1014);
      showToast(
        quota
          ? "No hay espacio en este dispositivo. No se ha borrado la copia anterior."
          : "No se ha podido guardar en este dispositivo. La copia anterior sigue intacta.",
        "danger"
      );
      return false;
    }
  }

  function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function cleanText(value, max) {
    if (value === null || value === undefined) return "";
    var s = stripInvisibleChars(value);
    return s.length > max ? s.slice(0, max) : s;
  }

  function cleanTrim(value, max) {
    return cleanText(value, max).trim();
  }

  function safeFiniteNumber(value, fallback, min, max) {
    var n = typeof value === "number" ? value : parseNum(value);
    if (!Number.isFinite(n)) n = fallback;
    if (typeof min === "number" && n < min) n = min;
    if (typeof max === "number" && n > max) n = max;
    return Math.round(n * 100) / 100;
  }

  function safeHexColor(value, fallback) {
    var s = String(value || "").trim();
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toUpperCase() : fallback;
  }

  function safeChoice(value, allowed, fallback) {
    return allowed.indexOf(value) !== -1 ? value : fallback;
  }

  function safeDateISO(value, fallback) {
    return parseISODate(value) ? value : fallback;
  }

  function safeId(value, prefix) {
    var s = cleanText(value, SECURITY_LIMITS.id).replace(/[^A-Za-z0-9_-]/g, "");
    if (!s || isUnsafeKey(s)) return uid(prefix || "id");
    return s;
  }

  function sanitizeUnknown(value, depth) {
    if (depth > 6) return undefined;
    if (value === null) return null;
    var t = typeof value;
    if (t === "string") return value.slice(0, 1000);
    if (t === "number") return Number.isFinite(value) ? value : 0;
    if (t === "boolean") return value;
    if (Array.isArray(value)) {
      return value.slice(0, 100).map(function (v) { return sanitizeUnknown(v, depth + 1); })
        .filter(function (v) { return v !== undefined; });
    }
    if (t === "object") {
      var out = {};
      Object.keys(value).slice(0, 100).forEach(function (k) {
        if (isUnsafeKey(k)) return;
        var v = sanitizeUnknown(value[k], depth + 1);
        if (v !== undefined) out[k] = v;
      });
      return out;
    }
    return undefined;
  }

  function copyExtraFields(target, raw, known) {
    Object.keys(raw).forEach(function (k) {
      if (known.indexOf(k) !== -1 || isUnsafeKey(k)) return;
      var v = sanitizeUnknown(raw[k], 0);
      if (v !== undefined) target[k] = v;
    });
  }

  var CLIENT_FIELDS = ["id", "name", "tag", "phone", "email", "dni", "address", "birthdate", "notes", "createdAt"];
  var PROPERTY_FIELDS = ["id", "name", "type", "rate", "defaultDeposit", "capacity", "color", "notes", "archived"];
  var RESERVATION_FIELDS = ["id", "type", "propertyId", "clientId", "clientName", "clientPhone", "clientEmail", "clientDni", "clientNotes", "checkIn", "checkOut", "guests", "discountType", "discountValue", "totalPrice", "paidAmount", "paymentMethod", "depositAmount", "depositStatus", "notes"];
  var EXPENSE_FIELDS = ["id", "date", "propertyId", "category", "concept", "amount", "method"];
  var SETTINGS_FIELDS = [
    "themeSchemaVersion", "colors", "radius", "btnStyle", "font", "size", "fontScale", "headingWeight",
    "tabularNums", "calDensity", "scanlines", "surfaceStyle", "texture", "contentWidth", "density",
    "weekStart", "highlightWeekends", "showWeekNumbers", "navStyle", "mobileNavStyle", "animations", "effects",
    "timeFormat", "dateFormat", "decimals", "currency", "checkInTime", "checkOutTime", "defaultDeposit",
    "kdfIterations", "mobileFullSections", "surfaceTint", "borderIntensity", "calLabelStyle", "followSystemTheme",
    "customThemes", "autoLockMinutes", "lockOnVisibility", "lockOnBlur", "privacyCurtain", "maskSensitive",
    "clipboardClear", "panicWipe", "staffPin", "auditLog", "owner", "waTemplates", "easyRead", "lastBackupAt"
  ];
  var DEPOSIT_STATUSES = ["no_aplica", "pendiente", "retenida", "devuelta", "parcial"];

  function sanitizeClient(raw, strict) {
    if (!isPlainObject(raw)) return null;
    var name = cleanTrim(raw.name, SECURITY_LIMITS.stringShort);
    if (!name && strict) return null;
    var c = {
      id: safeId(raw.id, "cli"),
      name: name || "Cliente sin nombre",
      tag: safeChoice(cleanText(raw.tag, 40), CLIENT_TAGS, "Nuevo"),
      phone: cleanTrim(raw.phone, 40).replace(/[^0-9+().\-\s]/g, ""),
      email: cleanTrim(raw.email, 200),
      dni: cleanTrim(raw.dni, 40),
      address: cleanTrim(raw.address, 200),
      birthdate: safeDateISO(raw.birthdate, ""),
      notes: cleanText(raw.notes, SECURITY_LIMITS.stringLong),
      createdAt: safeDateISO(raw.createdAt, todayISO())
    };
    if (!strict) copyExtraFields(c, raw, CLIENT_FIELDS);
    return c;
  }

  function sanitizeProperty(raw, strict) {
    if (!isPlainObject(raw)) return null;
    var name = cleanTrim(raw.name, SECURITY_LIMITS.stringShort);
    if (!name && strict) return null;
    var p = {
      id: safeId(raw.id, "prop"),
      name: name || "Vivienda sin nombre",
      type: safeChoice(cleanText(raw.type, 40), PROP_TYPES, "Apartamento"),
      rate: safeFiniteNumber(raw.rate, 0, 0, 1e9),
      defaultDeposit: safeFiniteNumber(raw.defaultDeposit, 0, 0, 1e9),
      capacity: Math.max(1, Math.min(50, parseInt(raw.capacity, 10) || 1)),
      color: safeHexColor(raw.color, PROP_COLORS[0]),
      notes: cleanText(raw.notes, SECURITY_LIMITS.stringLong),
      archived: Boolean(raw.archived)
    };
    if (!strict) copyExtraFields(p, raw, PROPERTY_FIELDS);
    return p;
  }

  function sanitizeReservation(raw, strict) {
    if (!isPlainObject(raw)) return null;
    var checkIn = safeDateISO(raw.checkIn, todayISO());
    var checkOut = safeDateISO(raw.checkOut, addDaysISO(checkIn, 1));
    if (checkOut < checkIn) checkOut = addDaysISO(checkIn, 1);
    var type = raw.type === "block" ? "block" : "booking";
    var total = safeFiniteNumber(raw.totalPrice, 0, 0, 1e9);
    var paid = safeFiniteNumber(raw.paidAmount, 0, 0, 1e9);
    var depositAmount = safeFiniteNumber(raw.depositAmount, 0, 0, 1e9);
    var depositStatus = safeChoice(cleanText(raw.depositStatus, 30), DEPOSIT_STATUSES, "no_aplica");
    if (depositAmount <= 0) depositStatus = "no_aplica";
    var r = {
      id: safeId(raw.id, "res"),
      type: type,
      propertyId: cleanText(raw.propertyId, SECURITY_LIMITS.id) || "general",
      clientId: raw.clientId ? cleanText(raw.clientId, SECURITY_LIMITS.id) : null,
      clientName: type === "block" ? "" : cleanTrim(raw.clientName, SECURITY_LIMITS.stringShort),
      clientPhone: cleanTrim(raw.clientPhone, 40).replace(/[^0-9+().\-\s]/g, ""),
      clientEmail: cleanTrim(raw.clientEmail, 200),
      clientDni: cleanTrim(raw.clientDni, 40),
      clientNotes: cleanText(raw.clientNotes, SECURITY_LIMITS.stringLong),
      checkIn: checkIn,
      checkOut: checkOut,
      guests: Math.max(1, Math.min(50, parseInt(raw.guests, 10) || 1)),
      discountType: raw.discountType === "pct" ? "pct" : "eur",
      discountValue: safeFiniteNumber(raw.discountValue, 0, 0, 1e9),
      totalPrice: total,
      paidAmount: paid,
      paymentMethod: safeChoice(cleanText(raw.paymentMethod, 40), PAYMENT_METHODS, "Transferencia"),
      depositAmount: depositAmount,
      depositStatus: depositStatus,
      notes: cleanText(raw.notes, SECURITY_LIMITS.stringLong)
    };
    if (!strict) copyExtraFields(r, raw, RESERVATION_FIELDS);
    return r;
  }

  function sanitizeExpense(raw, strict) {
    if (!isPlainObject(raw)) return null;
    var concept = cleanTrim(raw.concept, SECURITY_LIMITS.stringMedium);
    if (!concept && strict) return null;
    var e = {
      id: safeId(raw.id, "exp"),
      date: safeDateISO(raw.date, todayISO()),
      propertyId: cleanText(raw.propertyId, SECURITY_LIMITS.id) || "general",
      category: safeChoice(cleanText(raw.category, 40), EXPENSE_CATEGORIES, "Otros"),
      concept: concept || "Gasto sin concepto",
      amount: safeFiniteNumber(raw.amount, 0, 0, 1e9),
      method: safeChoice(cleanText(raw.method, 40), PAYMENT_METHODS, "Transferencia")
    };
    if (!strict) copyExtraFields(e, raw, EXPENSE_FIELDS);
    return e;
  }

  function sanitizeList(rawList, max, fn, strict) {
    if (!Array.isArray(rawList)) return [];
    var seen = Object.create(null);
    var out = [];
    rawList.slice(0, max).forEach(function (item) {
      var clean = fn(item, strict);
      if (!clean) return;
      if (seen[clean.id]) {
        var prefix = String(clean.id).split("_")[0] || "id";
        clean.id = uid(prefix);
      }
      seen[clean.id] = true;
      out.push(clean);
    });
    return out;
  }

  function sanitizeCleanings(raw) {
    var out = Object.create(null);
    if (!isPlainObject(raw)) return out;
    var keys = Object.keys(raw).slice(0, 5000);
    keys.forEach(function (k) {
      if (isUnsafeKey(k) || !/^[A-Za-z0-9_-]{1,80}\|\d{4}-\d{2}-\d{2}$/.test(k)) return;
      if (raw[k]) out[k] = true;
    });
    return out;
  }

  function sanitizeData(raw, strict) {
    var out = createEmptyData();
    if (!isPlainObject(raw)) return out;
    out.sampleFlag = Boolean(raw.sampleFlag);
    out.properties = sanitizeList(raw.properties, SECURITY_LIMITS.maxProperties, sanitizeProperty, strict);
    out.clients = sanitizeList(raw.clients, SECURITY_LIMITS.maxClients, sanitizeClient, strict);
    out.reservations = sanitizeList(raw.reservations, SECURITY_LIMITS.maxReservations, sanitizeReservation, strict);
    out.expenses = sanitizeList(raw.expenses, SECURITY_LIMITS.maxExpenses, sanitizeExpense, strict);
    out.cleanings = sanitizeCleanings(raw.cleanings);
    return out;
  }

  function boolOr(value, fallback) {
    return value === undefined ? fallback : Boolean(value);
  }

  function sanitizeColorMap(raw) {
    var colors = {};
    Object.keys(DEFAULT_COLORS).forEach(function (k) {
      colors[k] = safeHexColor(raw && raw[k], DEFAULT_COLORS[k]);
    });
    return colors;
  }

  function sanitizeCustomThemes(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = Object.create(null);
    return raw.slice(0, 20).map(function (t, i) {
      if (!isPlainObject(t)) return null;
      var name = cleanTrim(t.name, 30);
      if (!name) return null;
      var id = safeId(t.id || ("custom_" + i), "theme");
      if (seen[id]) id = uid("theme");
      seen[id] = true;
      return { id: id, name: name, colors: sanitizeColorMap(t.colors) };
    }).filter(Boolean);
  }

  function sanitizeAuditEntry(raw) {
    if (!isPlainObject(raw)) return null;
    var t = Number(raw.t);
    if (!Number.isFinite(t) || t < 0) return null;
    var type = cleanText(raw.type, 40).replace(/[^a-z_]/gi, "");
    if (!type) return null;
    var prevHash = String(raw.prevHash || "").toLowerCase();
    var hash = String(raw.hash || "").toLowerCase();
    if (!/^[0-9a-f]{0,64}$/.test(prevHash) || !/^[0-9a-f]{64}$/.test(hash)) return null;
    return { t: Math.round(t), type: type, prevHash: prevHash, hash: hash };
  }

  function sanitizeStaffPin(raw) {
    if (!isPlainObject(raw)) return null;
    var iter = parseInt(raw.iter, 10);
    if (!Number.isInteger(iter) || iter < 100000 || iter > 2000000) return null;
    var salt = cleanText(raw.salt, 100);
    var iv = cleanText(raw.iv, 100);
    var ct = cleanText(raw.ct, 1000);
    if (!salt || !iv || !ct) return null;
    return { iter: iter, salt: salt, iv: iv, ct: ct };
  }

  function sanitizeOwner(raw) {
    var o = isPlainObject(raw) ? raw : {};
    return {
      name: cleanTrim(o.name, SECURITY_LIMITS.stringShort),
      dni: cleanTrim(o.dni, 40),
      phone: cleanTrim(o.phone, 40).replace(/[^0-9+().\-\s]/g, ""),
      address: cleanText(o.address, SECURITY_LIMITS.stringMedium).trim(),
      footer: cleanText(o.footer === undefined ? DEFAULT_OWNER.footer : o.footer, SECURITY_LIMITS.stringMedium).trim()
    };
  }

  function sanitizeWaTemplates(raw) {
    var t = isPlainObject(raw) ? raw : {};
    var out = {};
    Object.keys(WA_TEMPLATE_DEFAULTS).forEach(function (k) {
      var v = cleanText(t[k], 600).trim();
      out[k] = v || WA_TEMPLATE_DEFAULTS[k];
    });
    return out;
  }

  function sanitizeSettings(raw, strict) {
    var def = createDefaultSettings();
    if (!isPlainObject(raw)) return def;
    var clean = Object.assign({}, def, {
      themeSchemaVersion: THEME_SCHEMA_VERSION,
      colors: sanitizeColorMap(raw.colors),
      radius: (function () {
        var legacy = { "0": "sharp", "4": "technical", "8": "subtle", "12": "soft" };
        var value = String(raw.radius === undefined ? def.radius : raw.radius);
        return legacy[value] || safeChoice(value, ["sharp", "technical", "subtle", "soft", "round"], def.radius);
      })(),
      btnStyle: safeChoice(cleanText(raw.btnStyle, 20), ["solid", "outline"], def.btnStyle),
      font: safeChoice(cleanText(raw.font, 20), ["inter", "jakarta", "jetbrains"], def.font),
      size: safeChoice(cleanText(raw.size, 20), ["compact", "normal", "comfortable", "large"], def.size),
      fontScale: Math.round(safeFiniteNumber(raw.fontScale, def.fontScale, 85, 115)),
      headingWeight: safeChoice(cleanText(raw.headingWeight, 20), ["normal", "bold"], def.headingWeight),
      tabularNums: boolOr(raw.tabularNums, def.tabularNums),
      calDensity: safeChoice(cleanText(raw.calDensity, 20), ["compact", "normal", "wide"], def.calDensity),
      scanlines: boolOr(raw.scanlines, def.scanlines),
      surfaceStyle: safeChoice(cleanText(raw.surfaceStyle, 20), ["flat", "elevated", "glass"], def.surfaceStyle),
      texture: safeChoice(cleanText(raw.texture, 20), ["none", "linen", "grid", "dots", "grain"], def.texture),
      contentWidth: safeChoice(cleanText(raw.contentWidth, 20), ["balanced", "wide", "full"], def.contentWidth),
      density: safeChoice(cleanText(raw.density, 20), ["compact", "standard", "airy"], def.density),
      weekStart: safeChoice(cleanText(raw.weekStart, 20), ["monday", "sunday"], def.weekStart),
      highlightWeekends: boolOr(raw.highlightWeekends, def.highlightWeekends),
      showWeekNumbers: boolOr(raw.showWeekNumbers, def.showWeekNumbers),
      navStyle: safeChoice(cleanText(raw.navStyle, 20), ["fixed", "compact"], def.navStyle),
      mobileNavStyle: safeChoice(cleanText(raw.mobileNavStyle, 20), ["floating", "bar"], def.mobileNavStyle),
      animations: safeChoice(cleanText(raw.animations, 20), ["full", "reduced", "off"], def.animations),
      effects: safeChoice(cleanText(raw.effects, 20), ["standard", "lite"], def.effects),
      timeFormat: safeChoice(cleanText(raw.timeFormat, 20), ["24h", "12h"], def.timeFormat),
      dateFormat: safeChoice(cleanText(raw.dateFormat, 20), ["dmy", "iso"], def.dateFormat),
      decimals: safeChoice(parseInt(raw.decimals, 10), [0, 2], def.decimals),
      currency: safeChoice(cleanText(raw.currency, 4), ["€", "$", "£"], def.currency),
      checkInTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.checkInTime || "") ? raw.checkInTime : def.checkInTime,
      checkOutTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.checkOutTime || "") ? raw.checkOutTime : def.checkOutTime,
      defaultDeposit: safeFiniteNumber(raw.defaultDeposit, def.defaultDeposit, 0, 1e9),
      kdfIterations: safeChoice(parseInt(raw.kdfIterations, 10), [600000, 800000, 1000000], def.kdfIterations),
      mobileFullSections: boolOr(raw.mobileFullSections, def.mobileFullSections),
      surfaceTint: safeChoice(cleanText(raw.surfaceTint, 20), ["neutral", "cool", "warm", "sage"], def.surfaceTint),
      borderIntensity: safeChoice(cleanText(raw.borderIntensity, 20), ["subtle", "marked", "flat"], def.borderIntensity),
      calLabelStyle: safeChoice(cleanText(raw.calLabelStyle, 20), ["pill", "outline", "solid", "dot"], def.calLabelStyle),
      followSystemTheme: boolOr(raw.followSystemTheme, def.followSystemTheme),
      customThemes: sanitizeCustomThemes(raw.customThemes),
      autoLockMinutes: safeChoice(parseInt(raw.autoLockMinutes, 10), [1, 3, 5, 10, 30], def.autoLockMinutes),
      lockOnVisibility: boolOr(raw.lockOnVisibility, def.lockOnVisibility),
      lockOnBlur: boolOr(raw.lockOnBlur, def.lockOnBlur),
      privacyCurtain: boolOr(raw.privacyCurtain, def.privacyCurtain),
      maskSensitive: boolOr(raw.maskSensitive, def.maskSensitive),
      clipboardClear: boolOr(raw.clipboardClear, def.clipboardClear),
      panicWipe: boolOr(raw.panicWipe, def.panicWipe),
      staffPin: sanitizeStaffPin(raw.staffPin),
      auditLog: Array.isArray(raw.auditLog) ? raw.auditLog.slice(-200).map(sanitizeAuditEntry).filter(Boolean) : [],
      owner: sanitizeOwner(raw.owner),
      waTemplates: sanitizeWaTemplates(raw.waTemplates),
      easyRead: boolOr(raw.easyRead, def.easyRead),
      lastBackupAt: safeFiniteNumber(raw.lastBackupAt, 0, 0, 9007199254740000)
    });
    if (!strict) copyExtraFields(clean, raw, SETTINGS_FIELDS);
    return clean;
  }

  function sanitizeState(payload, strict) {
    var raw = isPlainObject(payload) ? payload : {};
    var dataRaw = isPlainObject(raw.data) ? raw.data : raw;
    return {
      data: sanitizeData(dataRaw, strict),
      settings: isPlainObject(raw.settings) ? sanitizeSettings(raw.settings, strict) : createDefaultSettings()
    };
  }

  function extractBackupPayload(parsed) {
    if (!isPlainObject(parsed)) return null;
    var dataRaw = isPlainObject(parsed.data) ? parsed.data : parsed;
    if (!isPlainObject(dataRaw)) return null;
    var listKeys = ["properties", "clients", "reservations", "expenses"];
    var hasList = false;
    for (var i = 0; i < listKeys.length; i++) {
      var k = listKeys[i];
      if (dataRaw[k] === undefined) continue;
      if (!Array.isArray(dataRaw[k])) return null;
      hasList = true;
    }
    if (!hasList) return null;
    var clean = sanitizeState({ data: dataRaw, settings: parsed.settings }, true);
    return {
      data: clean.data,
      settings: isPlainObject(parsed.settings) ? clean.settings : null
    };
  }

  function csvCell(value) {
    var s = value === null || value === undefined ? "" : String(value);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildCSV(rows) {
    if (!Array.isArray(rows)) return "";
    return rows.map(function (row) {
      return (Array.isArray(row) ? row : [row]).map(csvCell).join(",");
    }).join("\r\n");
  }

  // Constantes internas inmutables.
  [
    DEFAULT_COLORS, THEME_PRESETS, ACCENT_PRESETS, STUDIO_PRESETS, PROP_COLORS, PROP_TYPES, CLIENT_TAGS,
    PAYMENT_METHODS, EXPENSE_CATEGORIES, CATEGORY_DOT_COLORS, DEPOSIT_OPTIONS, ICONS,
    MONTHS_ES, MONTHS_SHORT_ES, WEEKDAYS_SHORT_ES, CLIENT_FIELDS, PROPERTY_FIELDS,
    RESERVATION_FIELDS, EXPENSE_FIELDS, SETTINGS_FIELDS, DEPOSIT_STATUSES
  ].forEach(deepFreeze);

  function buildStorageAlertHTML() {
    if (!state.storageBlocked) return "";
    return '<div class="alert-box alert-danger">' + icon("info", 16) +
      "<span>No se han podido leer tus datos guardados y no se sobrescribirán. Puedes cargar una copia o restablecer la app desde Ajustes → Copias.</span></div>";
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

  function hexToRgb(hex) {
    var clean = String(hex || "").replace("#", "");
    if (clean.length === 3) clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 0, g: 0, b: 0 };
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function rgbToHex(r, g, b) {
    function part(n) {
      var v = Math.max(0, Math.min(255, Math.round(n)));
      return (v < 16 ? "0" : "") + v.toString(16);
    }
    return ("#" + part(r) + part(g) + part(b)).toUpperCase();
  }

  function mixHex(a, b, amount) {
    var ca = hexToRgb(a);
    var cb = hexToRgb(b);
    var t = Math.max(0, Math.min(1, Number(amount) || 0));
    return rgbToHex(ca.r + (cb.r - ca.r) * t, ca.g + (cb.g - ca.g) * t, ca.b + (cb.b - ca.b) * t);
  }

  function rgbToHsv(hex) {
    var c = hexToRgb(hex);
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var d = max - min;
    var h = 0;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return { h: Math.round(h), s: max === 0 ? 0 : d / max, v: max };
  }

  function hsvToHex(h, s, v) {
    var hh = ((h % 360) + 360) % 360;
    var sat = Math.max(0, Math.min(1, s));
    var val = Math.max(0, Math.min(1, v));
    var c = val * sat;
    var x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
    var m = val - c;
    var r = 0, g = 0, b = 0;
    if (hh < 60) { r = c; g = x; }
    else if (hh < 120) { r = x; g = c; }
    else if (hh < 180) { g = c; b = x; }
    else if (hh < 240) { g = x; b = c; }
    else if (hh < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  }

  function getWcagLuminance(hex) {
    var c = hexToRgb(hex);
    function channel(v) {
      var s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
  }

  function getContrastRatio(a, b) {
    var la = getWcagLuminance(a);
    var lb = getWcagLuminance(b);
    var high = Math.max(la, lb);
    var low = Math.min(la, lb);
    return Math.round(((high + 0.05) / (low + 0.05)) * 100) / 100;
  }

  function getContrastText(hex) {
    return getContrastRatio(hex, "#FFFFFF") >= getContrastRatio(hex, "#0A0B0D") ? "#FFFFFF" : "#0A0B0D";
  }

  function applySystemThemePreference() {
    if (!state.settings || !state.settings.followSystemTheme) return false;
    var light = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    var preset = THEME_PRESETS.find(function (t) { return t.id === (light ? "marfil" : "obsidiana"); });
    if (!preset) return false;
    state.settings.colors = cloneObj(preset.colors);
    saveSettings();
    applySettingsToDOM();
    return true;
  }

  function applyColorCharacter(colors, s) {
    var out = Object.assign({}, colors);
    var tint = s.surfaceTint || "neutral";
    if (tint !== "neutral") {
      var target = tint === "cool" ? "#6E8BB0" : (tint === "warm" ? "#C9A46E" : "#7FA68C");
      out.bg = mixHex(out.bg, target, 0.06);
      out.panel = mixHex(out.panel, target, 0.05);
      out.surface = mixHex(out.surface, target, 0.04);
    }
    var intensity = s.borderIntensity || "subtle";
    if (intensity === "marked") out.border = mixHex(out.border, out.text, 0.28);
    else if (intensity === "flat") out.border = mixHex(out.border, out.bg, 0.55);
    return out;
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
    var decimals = state.settings && state.settings.decimals === 0 ? 0 : 2;
    var num = isFinite(Number(value)) ? Number(value) : 0;
    var fixed = num.toFixed(decimals);
    var parts = fixed.split(".");
    var intPart = parts[0];
    var sign = "";
    if (intPart.charAt(0) === "-") {
      sign = "-";
      intPart = intPart.slice(1);
    }
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return { main: sign + intPart, dec: (decimals ? "," + parts[1] : "") + " " + cur };
  }

  function formatMoney(value) {
    if (state.staffMode) return "•••";
    var p = formatMoneyParts(value);
    return p.main + p.dec;
  }

  function formatMoneyHTML(value) {
    if (state.staffMode) return '<span class="masked-value">•••</span>';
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

  function getJsWeekday(iso) {
    var p = parseISODate(iso);
    if (!p) return 0;
    return new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay();
  }

  function getWeekdayOffset(iso) {
    var jsDay = getJsWeekday(iso);
    return state.settings && state.settings.weekStart === "sunday" ? jsDay : (jsDay + 6) % 7;
  }

  function getWeekdayLabels() {
    var labels = WEEKDAYS_SHORT_ES.slice();
    if (state.settings && state.settings.weekStart === "sunday") labels.unshift(labels.pop());
    return labels;
  }

  function isWeekendISO(iso) {
    var d = getJsWeekday(iso);
    return d === 0 || d === 6;
  }

  function getISOWeekNumber(iso) {
    var p = parseISODate(iso);
    if (!p) return 0;
    var d = new Date(Date.UTC(p.y, p.m, p.d));
    var day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  }

  function formatDateES(iso) {
    var p = parseISODate(iso);
    if (!p) return "—";
    if (state.settings && state.settings.dateFormat === "iso") return iso;
    return pad2(p.d) + "/" + pad2(p.m + 1) + "/" + p.y;
  }

  function formatTimeLabel(hhmm) {
    var raw = String(hhmm || "");
    if (!state.settings || state.settings.timeFormat !== "12h") return raw;
    var m = /^(\d{2}):(\d{2})$/.exec(raw);
    if (!m) return raw;
    var h = parseInt(m[1], 10);
    var suffix = h >= 12 ? "p. m." : "a. m.";
    var h12 = h % 12 || 12;
    return h12 + ":" + m[2] + " " + suffix;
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
    for (var i = 0; i < getData().properties.length; i++) {
      if (getData().properties[i].id === id) return getData().properties[i];
    }
    return null;
  }

  function getClient(id) {
    for (var i = 0; i < getData().clients.length; i++) {
      if (getData().clients[i].id === id) return getData().clients[i];
    }
    return null;
  }

  function getReservation(id) {
    for (var i = 0; i < getData().reservations.length; i++) {
      if (getData().reservations[i].id === id) return getData().reservations[i];
    }
    return null;
  }

  function getExpense(id) {
    for (var i = 0; i < getData().expenses.length; i++) {
      if (getData().expenses[i].id === id) return getData().expenses[i];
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
    for (var i = 0; i < getData().reservations.length; i++) {
      var r = getData().reservations[i];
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
    var name = cleanTrim(draft.clientName, SECURITY_LIMITS.stringShort);
    if (!name) return null;
    if (draft.clientId) {
      var existingById = getClient(draft.clientId);
      if (existingById) return existingById.id;
    }
    var lower = name.toLowerCase();
    for (var i = 0; i < getData().clients.length; i++) {
      var c = getData().clients[i];
      if (c.name.trim().toLowerCase() === lower) {
        if (!c.phone && draft.clientPhone) c.phone = cleanTrim(draft.clientPhone, 40).replace(/[^0-9+().\-\s]/g, "");
        if (!c.dni && draft.clientDni) c.dni = cleanTrim(draft.clientDni, 40);
        if (!c.email && draft.clientEmail) c.email = cleanTrim(draft.clientEmail, 200);
        return c.id;
      }
    }
    var newClient = {
      id: uid("cli"),
      name: name,
      tag: "Nuevo",
      phone: cleanTrim(draft.clientPhone, 40).replace(/[^0-9+().\-\s]/g, ""),
      email: cleanTrim(draft.clientEmail, 200),
      dni: cleanTrim(draft.clientDni, 40),
      notes: cleanText(draft.clientNotes, SECURITY_LIMITS.stringLong).trim(),
      createdAt: todayISO()
    };
    getData().clients.push(newClient);
    return newClient.id;
  }

  function getActiveProperties() {
    return getData().properties.filter(function (p) { return !p.archived; });
  }

  /* ========================================================================
     Utilidades v1.2: plantillas, búsqueda, impresión, .ics y limpiezas
     ======================================================================== */
  function normalizePhoneDigits(phone) {
    return String(phone || "").replace(/[^0-9]/g, "");
  }

  function normalizeNameKey(name) {
    return String(name || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function findDuplicateClient(name, phone, excludeId) {
    var phoneDigits = normalizePhoneDigits(phone);
    var nameKey = normalizeNameKey(name);
    for (var i = 0; i < getData().clients.length; i++) {
      var c = getData().clients[i];
      if (excludeId && c.id === excludeId) continue;
      if (phoneDigits.length >= 6 && normalizePhoneDigits(c.phone) === phoneDigits) return c;
      if (nameKey && normalizeNameKey(c.name) === nameKey) return c;
    }
    return null;
  }

  function buildWhatsAppMessageUrl(phone, text) {
    var base = buildWhatsAppUrl(phone);
    if (!base) return "";
    var msg = String(text || "").trim();
    if (!msg) return base;
    var encoded = encodeURIComponent(msg);
    var maxAlloc = SECURITY_LIMITS.url - base.length - 6;
    if (maxAlloc <= 0) return base;
    if (encoded.length > maxAlloc) {
      encoded = encoded.slice(0, maxAlloc).replace(/%[0-9A-F]?$/i, "");
    }
    return sanitizeUrl(base + "?text=" + encoded);
  }

  function findClientTemplateReservation(c) {
    var stats = getClientStats(c);
    return stats.nextStay || stats.lastStay || null;
  }

  function buildTemplateContext(c, r) {
    var prop = r ? getProperty(r.propertyId) : null;
    return {
      "{nombre}": c ? c.name : "",
      "{vivienda}": prop ? prop.name : "",
      "{entrada}": r ? formatDateES(r.checkIn) : "",
      "{salida}": r ? formatDateES(r.checkOut) : "",
      "{total}": r ? formatMoney(r.totalPrice) : "",
      "{pendiente}": r ? formatMoney(getPendingAmount(r)) : "",
      "{fianza}": r ? formatMoney(r.depositAmount) : "",
      "{llaves}": (state.settings && state.settings.checkInTime) || "15:00"
    };
  }

  function renderWhatsAppTemplate(tpl, ctx) {
    var out = String(tpl || "");
    WA_TOKENS.forEach(function (token) {
      out = out.split(token).join(ctx[token] !== undefined ? ctx[token] : "");
    });
    return out;
  }

  function cleaningKey(propId, dateISO) {
    return String(propId || "") + "|" + String(dateISO || "");
  }

  function isCleaningDone(propId, dateISO) {
    if (!state.data) return false;
    var d = getData();
    return Boolean(d.cleanings && d.cleanings[cleaningKey(propId, dateISO)]);
  }

  function setCleaningDone(propId, dateISO, done) {
    if (!getData().cleanings || typeof getData().cleanings !== "object") getData().cleanings = Object.create(null);
    var k = cleaningKey(propId, dateISO);
    if (done) getData().cleanings[k] = true;
    else delete getData().cleanings[k];
  }

  function reservationMatchesLegend(r, filter) {
    if (!filter || filter === "all") return true;
    if (filter === "bloqueo") return r.type === "block";
    if (r.type === "block") return false;
    var ps = getPaymentStatus(r);
    if (filter === "pagado") return ps === "pagado";
    if (filter === "parcial") return ps === "parcial";
    if (filter === "pendiente") return ps === "sin_pagar";
    if (filter === "fianza") return r.depositStatus === "pendiente" || r.depositStatus === "retenida" || r.depositStatus === "parcial";
    return true;
  }

  function buildLegendStripHTML() {
    var cur = state.calLegendFilter || "all";
    return '<div class="legend-strip" role="group" aria-label="Filtrar agenda por estado">' +
      CAL_LEGEND_ITEMS.map(function (it) {
        var active = cur === it.id;
        return '<button type="button" class="legend-chip' + (active ? " is-active" : "") + '" data-action="cal-legend-filter" data-filter="' + it.id + '" aria-pressed="' + (active ? "true" : "false") + '">' +
          '<span class="legend-dot ' + it.dot + '"></span><span>' + escapeHTML(it.label) + "</span>" +
        "</button>";
      }).join("") +
      (cur !== "all" ? '<button type="button" class="legend-clear" data-action="cal-legend-filter" data-filter="all">Quitar filtro</button>' : "") +
    "</div>";
  }

  function buildOwnerPrintHeaderHTML(docTitle, subtitle) {
    var o = sanitizeOwner(state.settings.owner);
    return '<header class="print-head">' +
      "<div>" +
        '<div class="print-owner-label">Propietario / arrendador</div>' +
        '<div class="print-owner">' + escapeHTML(o.name || "—") + "</div>" +
        '<div class="print-owner-meta">' +
          (o.dni ? "<span>DNI/NIF: " + escapeHTML(o.dni) + "</span>" : "") +
          (o.phone ? "<span>Tel.: " + escapeHTML(o.phone) + "</span>" : "") +
          (o.address ? "<span>" + escapeHTML(o.address) + "</span>" : "") +
        "</div>" +
      "</div>" +
      '<div class="print-doc">' +
        '<div class="print-doc-title">' + escapeHTML(docTitle) + "</div>" +
        (subtitle ? '<div class="print-doc-sub">' + escapeHTML(subtitle) + "</div>" : "") +
        '<div class="print-doc-date">Emitido el ' + escapeHTML(formatDateES(todayISO())) + "</div>" +
      "</div>" +
    "</header>";
  }

  function printSheet(bodyHTML) {
    if (state.staffMode) {
      showToast("No disponible en modo Staff.", "warn");
      return;
    }
    if (state.privacyMode) {
      showToast("Sal del modo privacidad para imprimir.", "warn");
      return;
    }
    var root = document.getElementById("print-root");
    if (!root) return;
    setHTML(root, '<div class="print-sheet" id="printSheet">' + bodyHTML + "</div>");
    document.body.classList.add("is-printing-sheet");
    var prevTitle = document.title;
    var titleRestored = false;
    function restoreTitle() {
      if (titleRestored) return;
      titleRestored = true;
      document.title = prevTitle;
    }
    var docTitleEl = root.querySelector ? root.querySelector(".print-doc-title") : null;
    var propMetaEl = root.querySelector ? root.querySelector(".print-meta-property") : null;
    var neutralTitle = docTitleEl && docTitleEl.textContent.trim() ? docTitleEl.textContent.trim() : "Documento";
    if (propMetaEl && propMetaEl.textContent.trim()) neutralTitle += " - " + propMetaEl.textContent.trim();
    document.title = neutralTitle;
    var cleaned = false;
    function cleanup() {
      if (cleaned) return;
      cleaned = true;
      restoreTitle();
      document.body.classList.remove("is-printing-sheet");
      root.textContent = "";
      window.removeEventListener("afterprint", cleanup);
    }
    if (typeof window.print !== "function") {
      showToast("Este entorno no permite imprimir directamente.", "warn");
      cleanup();
      return;
    }
    window.addEventListener("afterprint", cleanup);
    window.setTimeout(restoreTitle, 4000);
    try { window.print(); } catch (e) { cleanup(); }
    if (!window.requestAnimationFrame) restoreTitle();
  }

  function buildPrintMonthHTML() {
    var cursorP = parseISODate(state.calCursor) || parseISODate(todayISO());
    var firstISO = toISODate(cursorP.y, cursorP.m, 1);
    var startOffset = getWeekdayOffset(firstISO);
    var daysInMonth = getDaysInMonth(cursorP.y, cursorP.m);
    var totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    var reservations = getData().reservations.filter(function (r) {
      return state.globalPropFilter === "all" || r.propertyId === state.globalPropFilter;
    });
    var weekdays = getWeekdayLabels();
    var rows = "";
    for (var w = 0; w < totalCells / 7; w++) {
      rows += "<tr>";
      for (var c = 0; c < 7; c++) {
        var idx = w * 7 + c;
        var dayNum = idx - startOffset + 1;
        var iso = toISODate(cursorP.y, cursorP.m, dayNum);
        var p = parseISODate(iso);
        var isOther = p.m !== cursorP.m;
        var evs = reservations.filter(function (r) { return isDateInBooking(iso, r); });
        var evHTML = evs.map(function (r) {
          if (r.type === "block") {
            return '<div class="print-ev is-block">Bloqueo' + (r.notes ? " · " + escapeHTML(r.notes) : "") + "</div>";
          }
          var prop = getProperty(r.propertyId);
          return '<div class="print-ev">' + escapeHTML(r.clientName) + (prop ? ' <span class="print-ev-prop">(' + escapeHTML(prop.name) + ")</span>" : "") + "</div>";
        }).join("");
        rows += '<td class="' + (isOther ? "is-other" : "") + '"><div class="print-daynum">' + p.d + "</div>" + evHTML + "</td>";
      }
      rows += "</tr>";
    }
    var propLabel = state.globalPropFilter !== "all" && getProperty(state.globalPropFilter) ? " · " + getProperty(state.globalPropFilter).name : "";
    return buildOwnerPrintHeaderHTML("Agenda mensual", MONTHS_ES[cursorP.m] + " " + cursorP.y + propLabel) +
      '<table class="print-cal"><thead><tr>' +
        weekdays.map(function (wd) { return "<th>" + escapeHTML(wd) + "</th>"; }).join("") +
      "</tr></thead><tbody>" + rows + "</tbody></table>" +
      '<div class="print-legend">Las reservas se muestran por nombre de cliente y vivienda. Los bloqueos indican mantenimiento, limpieza o uso propio.</div>' +
      '<footer class="print-foot">' + escapeHTML(sanitizeOwner(state.settings.owner).footer || "") + "</footer>";
  }

  function printCalendarMonth() {
    printSheet(buildPrintMonthHTML());
  }

  function buildReceiptHTML(res) {
    var prop = getProperty(res.propertyId);
    var client = res.clientId ? getClient(res.clientId) : null;
    var units = getBookingUnits(res.checkIn, res.checkOut);
    var pending = getPendingAmount(res);
    var payMeta = getPaymentMeta(getPaymentStatus(res));
    var depMeta = getDepositMeta(res.depositStatus);
    var owner = sanitizeOwner(state.settings.owner);
    return buildOwnerPrintHeaderHTML("Recibo / comprobante de reserva", (prop ? prop.name : "Vivienda") + " · " + formatDateES(res.checkIn) + " – " + formatDateES(res.checkOut)) +
      '<section class="print-section print-cols">' +
        "<div>" +
          '<h2 class="print-h2">Cliente</h2>' +
          '<div class="print-kv"><span>Nombre</span><strong>' + escapeHTML(res.clientName || (client ? client.name : "—")) + "</strong></div>" +
          (res.clientDni || (client && client.dni) ? '<div class="print-kv"><span>DNI / NIF</span><strong>' + escapeHTML(res.clientDni || client.dni) + "</strong></div>" : "") +
          (res.clientPhone || (client && client.phone) ? '<div class="print-kv"><span>Teléfono</span><strong>' + escapeHTML(res.clientPhone || client.phone) + "</strong></div>" : "") +
          (res.clientEmail || (client && client.email) ? '<div class="print-kv"><span>Email</span><strong>' + escapeHTML(res.clientEmail || client.email) + "</strong></div>" : "") +
        "</div>" +
        "<div>" +
          '<h2 class="print-h2">Estancia</h2>' +
          '<div class="print-kv"><span>Vivienda</span><strong>' + escapeHTML(prop ? prop.name : "—") + "</strong></div>" +
          '<div class="print-kv"><span>Entrada</span><strong>' + escapeHTML(formatDateES(res.checkIn)) + " · " + escapeHTML(formatTimeLabel(state.settings.checkInTime)) + "</strong></div>" +
          '<div class="print-kv"><span>Salida</span><strong>' + escapeHTML(formatDateES(res.checkOut)) + " · " + escapeHTML(formatTimeLabel(state.settings.checkOutTime)) + "</strong></div>" +
          '<div class="print-kv"><span>Duración</span><strong>' + units + " " + escapeHTML(getUnitWord(prop, units)) + "</strong></div>" +
          '<div class="print-kv"><span>Huéspedes</span><strong>' + (res.guests || 1) + "</strong></div>" +
        "</div>" +
      "</section>" +
      '<table class="print-table print-money-table">' +
        "<tbody>" +
          '<tr><td>Total</td><td class="num">' + escapeHTML(formatMoney(res.totalPrice)) + "</td></tr>" +
          '<tr><td>Pagado</td><td class="num">' + escapeHTML(formatMoney(res.paidAmount)) + "</td></tr>" +
          '<tr class="is-strong"><td>Pendiente</td><td class="num">' + escapeHTML(formatMoney(pending)) + "</td></tr>" +
          '<tr><td>Fianza</td><td class="num">' + escapeHTML(formatMoney(res.depositAmount)) + " · " + escapeHTML(getDepositLongLabel(res.depositStatus)) + "</td></tr>" +
        "</tbody>" +
      "</table>" +
      '<div class="print-status">Estado de pago: <strong>' + escapeHTML(payMeta.label) + "</strong> · Fianza: <strong>" + escapeHTML(depMeta.short) + "</strong> · Forma de pago: <strong>" + escapeHTML(res.paymentMethod || "—") + "</strong></div>" +
      (res.notes ? '<div class="print-notes"><strong>Notas:</strong> ' + escapeHTML(res.notes) + "</div>" : "") +
      '<footer class="print-foot">' +
        (owner.footer ? '<div>' + escapeHTML(owner.footer) + "</div>" : "") +
        '<div class="print-sign">Firma del arrendador: ______________________________</div>' +
      "</footer>";
  }

  function printReceipt(resId) {
    var res = getReservation(resId);
    if (!res || res.type === "block") {
      showToast("Elige una reserva para imprimir el recibo.", "warn");
      return;
    }
    printSheet(buildReceiptHTML(res));
  }

  function buildFinancesPrintHTML() {
    var m = computeMetrics(state.finPeriodMode, state.finCursor, state.finPropFilter, state.finIncludeGeneral);
    var period = getPeriodLabel(state.finPeriodMode, state.finCursor);
    var propLabel = state.finPropFilter !== "all" && getProperty(state.finPropFilter) ? " · " + getProperty(state.finPropFilter).name : "";
    var pendingRes = getPendingReservations(state.finPropFilter);
    var depositRes = getDepositReservations(state.finPropFilter);
    var expenses = getData().expenses.filter(function (e) {
      if (!dateMatchesPeriod(e.date, state.finPeriodMode, state.finCursor)) return false;
      if (state.finPropFilter !== "all") {
        if (e.propertyId === "general") {
          if (!state.finIncludeGeneral) return false;
        } else if (e.propertyId !== state.finPropFilter) {
          return false;
        }
      }
      return true;
    }).sort(function (a, b) { return b.date.localeCompare(a.date); });

    var pendingRows = pendingRes.length === 0
      ? '<tr><td colspan="6" class="print-empty">Sin importes pendientes.</td></tr>'
      : pendingRes.map(function (r) {
          var prop = getProperty(r.propertyId);
          return "<tr><td>" + escapeHTML(r.clientName) + "</td><td>" + escapeHTML(prop ? prop.name : "—") + "</td><td>" + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + "</td><td class=\"num\">" + escapeHTML(formatMoney(r.totalPrice)) + "</td><td class=\"num\">" + escapeHTML(formatMoney(r.paidAmount)) + "</td><td class=\"num\">" + escapeHTML(formatMoney(getPendingAmount(r))) + "</td></tr>";
        }).join("");
    var expenseRows = expenses.length === 0
      ? '<tr><td colspan="5" class="print-empty">Sin gastos en el periodo.</td></tr>'
      : expenses.map(function (e) {
          var prop = e.propertyId === "general" ? null : getProperty(e.propertyId);
          return "<tr><td>" + escapeHTML(formatDateES(e.date)) + "</td><td>" + (e.propertyId === "general" ? "General" : escapeHTML(prop ? prop.name : "—")) + "</td><td>" + escapeHTML(e.category) + "</td><td>" + escapeHTML(e.concept) + "</td><td class=\"num\">" + escapeHTML(formatMoney(e.amount)) + "</td></tr>";
        }).join("");
    var depositsHTML = depositRes.length === 0
      ? '<p class="print-note">Sin fianzas registradas con este filtro.</p>'
      : '<table class="print-table"><thead><tr><th>Cliente</th><th>Vivienda</th><th>Fechas</th><th>Estado</th><th class="num">Importe</th></tr></thead><tbody>' +
        depositRes.map(function (r) {
          var prop = getProperty(r.propertyId);
          return "<tr><td>" + escapeHTML(r.clientName) + "</td><td>" + escapeHTML(prop ? prop.name : "—") + "</td><td>" + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + "</td><td>" + escapeHTML(getDepositLongLabel(r.depositStatus)) + "</td><td class=\"num\">" + escapeHTML(formatMoney(r.depositAmount)) + "</td></tr>";
        }).join("") + "</tbody></table>";

    return buildOwnerPrintHeaderHTML("Resumen de cuentas", period + propLabel) +
      '<div class="print-kpis">' +
        '<div><span>Cobrado</span><strong>' + escapeHTML(formatMoney(m.collected)) + "</strong></div>" +
        '<div><span>Por cobrar</span><strong>' + escapeHTML(formatMoney(m.pending)) + "</strong></div>" +
        '<div><span>Gastos</span><strong>' + escapeHTML(formatMoney(m.expenses)) + "</strong></div>" +
        '<div><span>Ganancias</span><strong>' + escapeHTML(formatMoney(m.net)) + "</strong></div>" +
      "</div>" +
      '<h2 class="print-h2">Por cobrar</h2>' +
      '<table class="print-table"><thead><tr><th>Cliente</th><th>Vivienda</th><th>Fechas</th><th class="num">Total</th><th class="num">Pagado</th><th class="num">Pendiente</th></tr></thead><tbody>' + pendingRows + "</tbody></table>" +
      '<h2 class="print-h2">Fianzas</h2>' + depositsHTML +
      '<h2 class="print-h2">Gastos del periodo</h2>' +
      '<table class="print-table"><thead><tr><th>Fecha</th><th>Vivienda</th><th>Categoría</th><th>Concepto</th><th class="num">Importe</th></tr></thead><tbody>' + expenseRows + "</tbody></table>" +
      '<footer class="print-foot"><div>' + escapeHTML(sanitizeOwner(state.settings.owner).footer || "") + "</div></footer>";
  }

  function printFinancesSummary() {
    printSheet(buildFinancesPrintHTML());
  }

  function formatPrintStamp(date) {
    var d = date || new Date();
    function pad(n) { return n < 10 ? "0" + n : String(n); }
    return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + String(d.getFullYear()).slice(-2) +
      ", " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function getClientPrintPropertyLabel(stats) {
    if (!stats || !stats.stays || stats.stays.length === 0) return "";
    var recent = stats.stays.slice().sort(function (a, b) { return b.checkIn.localeCompare(a.checkIn); });
    var names = [];
    recent.forEach(function (r) {
      var prop = getProperty(r.propertyId);
      if (prop && prop.name && names.indexOf(prop.name) === -1) names.push(prop.name);
    });
    if (names.length === 0) return "";
    if (names.length === 1) return names[0];
    var joined = names.join(" · ");
    return joined.length <= 38 ? joined : names[0];
  }

  function buildClientSheetHTML(c) {
    var stats = getClientStats(c);
    var paidTotalC = stats.stays.reduce(function (acc, r) { return acc + toCents(r.paidAmount); }, 0);
    var stays = stats.stays.slice().sort(function (a, b) { return a.checkIn.localeCompare(b.checkIn); });
    var staysHTML = stays.length === 0
      ? '<tr><td colspan="9" class="print-empty">Sin estancias apuntadas.</td></tr>'
      : stays.map(function (r) {
          var prop = getProperty(r.propertyId);
          var units = getBookingUnits(r.checkIn, r.checkOut);
          var unitShort = isDayBased(prop) ? "d" : "n";
          var dep = toCents(r.depositAmount) > 0
            ? getDepositMeta(r.depositStatus).short + " · " + formatMoney(r.depositAmount)
            : "—";
          return "<tr>" +
            "<td>" + escapeHTML(prop ? prop.name : "—") + "</td>" +
            "<td>" + escapeHTML(formatDateES(r.checkIn)) + " → " + escapeHTML(formatDateES(r.checkOut)) + "</td>" +
            '<td class="num">' + units + " " + unitShort + "</td>" +
            '<td class="num">' + (r.guests || 1) + "</td>" +
            '<td class="num">' + escapeHTML(formatMoney(r.totalPrice)) + "</td>" +
            '<td class="num">' + escapeHTML(formatMoney(r.paidAmount)) + "</td>" +
            '<td class="num">' + escapeHTML(formatMoney(getPendingAmount(r))) + "</td>" +
            "<td>" + escapeHTML(dep) + "</td>" +
            "<td>" + escapeHTML(r.notes || r.clientNotes || "—") + "</td>" +
          "</tr>";
        }).join("");
    var propertyLabel = getClientPrintPropertyLabel(stats);
    return '<div class="print-meta-row">' +
        '<span class="print-meta-date">' + escapeHTML(formatPrintStamp()) + "</span>" +
        '<span class="print-meta-property">' + escapeHTML(propertyLabel) + "</span>" +
      "</div>" +
      buildOwnerPrintHeaderHTML("Ficha de cliente", c.name) +
      '<section class="print-section print-cols">' +
        "<div>" +
          '<h2 class="print-h2">Datos del cliente</h2>' +
          '<div class="print-kv"><span>Nombre</span><strong>' + escapeHTML(c.name) + "</strong></div>" +
          '<div class="print-kv"><span>Etiqueta</span><strong>' + escapeHTML(getClientDisplayTag(c.tag)) + "</strong></div>" +
          (c.phone ? '<div class="print-kv"><span>Teléfono</span><strong>' + escapeHTML(c.phone) + "</strong></div>" : "") +
          (c.email ? '<div class="print-kv"><span>Email</span><strong>' + escapeHTML(c.email) + "</strong></div>" : "") +
          (c.dni ? '<div class="print-kv"><span>DNI / NIE / Pasaporte</span><strong>' + escapeHTML(c.dni) + "</strong></div>" : "") +
          (c.address ? '<div class="print-kv"><span>Dirección</span><strong>' + escapeHTML(c.address) + "</strong></div>" : "") +
          (c.birthdate ? '<div class="print-kv"><span>Fecha de nacimiento</span><strong>' + escapeHTML(formatDateES(c.birthdate)) + "</strong></div>" : "") +
        "</div>" +
        "<div>" +
          '<h2 class="print-h2">Resumen</h2>' +
          '<div class="print-kv"><span>Estancias</span><strong>' + stats.stays.length + "</strong></div>" +
          '<div class="print-kv"><span>Total pagado</span><strong>' + escapeHTML(formatMoney(fromCents(paidTotalC))) + "</strong></div>" +
          '<div class="print-kv"><span>Pendiente actual</span><strong>' + escapeHTML(formatMoney(stats.pending)) + "</strong></div>" +
          '<div class="print-kv"><span>Vivienda habitual</span><strong>' + escapeHTML(stats.propertyName || "—") + "</strong></div>" +
          (stats.nextStay ? '<div class="print-kv"><span>Próxima estancia</span><strong>' + escapeHTML(formatDateES(stats.nextStay.checkIn)) + "</strong></div>" : "") +
        "</div>" +
      "</section>" +
      (c.notes ? '<div class="print-notes"><strong>Notas y preferencias:</strong> ' + escapeHTML(c.notes) + "</div>" : "") +
      '<h2 class="print-h2">Historial de reservas</h2>' +
      '<table class="print-table is-client"><thead><tr><th>Vivienda</th><th>Entrada → salida</th><th class="num">Noches</th><th class="num">Pers.</th><th class="num">Total</th><th class="num">Pagado</th><th class="num">Pendiente</th><th>Fianza</th><th>Notas</th></tr></thead><tbody>' + staysHTML + "</tbody></table>" +
      '<footer class="print-foot"><div>' + escapeHTML(sanitizeOwner(state.settings.owner).footer || "") + "</div></footer>";
  }

  function printClientSheet(clientId) {
    var c = getClient(clientId);
    if (!c) return;
    if (state.staffMode) {
      showToast("No disponible en modo Staff.", "warn");
      return;
    }
    if (state.settings && state.settings.maskSensitive && !state.privacyMode) {
      openConfirmModal(
        "Imprimir ficha con datos completos",
        "Tienes el enmascarado activo. La ficha impresa mostrará el DNI y el teléfono completos. ¿Quieres imprimirla así?",
        "Sí, imprimir completa",
        "btn-primary",
        function () { printSheet(buildClientSheetHTML(c)); }
      );
      return;
    }
    printSheet(buildClientSheetHTML(c));
  }


  function icsEscapeLine(value) {
    return String(value || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  }

  function icsCompactDate(iso) {
    return String(iso || "").replace(/-/g, "");
  }

  function icsNowStamp() {
    var d = new Date();
    function p(n) { return n < 10 ? "0" + n : String(n); }
    return d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + "T" + p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds()) + "Z";
  }

  function buildICSForProperty(propId) {
    var prop = getProperty(propId);
    if (!prop) return "";
    var stamp = icsNowStamp();
    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//RentOS//v1.14//ES",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:" + icsEscapeLine("RentOS · " + prop.name)
    ];
    var list = getData().reservations.filter(function (r) { return r.propertyId === propId; });
    list.sort(function (a, b) { return a.checkIn.localeCompare(b.checkIn); });
    list.forEach(function (r) {
      var isBlock = r.type === "block";
      var endISO = getEffectiveEnd(r.checkIn, r.checkOut);
      var summary = isBlock ? ("Bloqueo · " + (r.notes || prop.name)) : (r.clientName + " · " + prop.name);
      var desc = isBlock ? (r.notes || "Bloqueo") : ("Reserva en " + prop.name + (r.paidAmount ? " · Pagado " + formatMoney(r.paidAmount) : ""));
      lines.push("BEGIN:VEVENT");
      lines.push("UID:" + icsEscapeLine(r.id + "@rentos.local"));
      lines.push("DTSTAMP:" + stamp);
      lines.push("DTSTART;VALUE=DATE:" + icsCompactDate(r.checkIn));
      lines.push("DTEND;VALUE=DATE:" + icsCompactDate(endISO));
      lines.push("SUMMARY:" + icsEscapeLine(summary));
      lines.push("DESCRIPTION:" + icsEscapeLine(desc));
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n") + "\r\n";
  }

  function exportPropertyICS(propId) {
    var prop = getProperty(propId);
    if (!prop) return;
    var ics = buildICSForProperty(propId);
    var safeName = prop.name.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "vivienda";
    downloadTextFile(ics, "rentos-" + safeName + "-" + todayISO() + ".ics", "text/calendar;charset=utf-8");
    showToast("Calendario .ics exportado.", "ok");
  }

  function parseICSDateValue(value) {
    var m = /(\d{4})(\d{2})(\d{2})/.exec(String(value || ""));
    if (!m) return null;
    var iso = m[1] + "-" + m[2] + "-" + m[3];
    return parseISODate(iso) ? iso : null;
  }

  function parseICS(text) {
    var raw = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (raw.length > 1024 * 1024) return { events: [], error: "El archivo .ics es demasiado grande." };
    var unfolded = raw.replace(/\n[ \t]/g, "");
    var lines = unfolded.split("\n");
    var events = [];
    var cur = null;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var upper = line.toUpperCase();
      if (upper === "BEGIN:VEVENT") {
        if (events.length >= 500) break;
        cur = { start: "", end: "", summary: "", desc: "" };
      } else if (upper === "END:VEVENT") {
        if (cur) {
          var st = parseICSDateValue(cur.start);
          var en = parseICSDateValue(cur.end);
          if (st) {
            if (!en || en <= st) en = addDaysISO(st, 1);
            events.push({ checkIn: st, checkOut: en, summary: cleanTrim(cur.summary, 80), desc: cleanText(cur.desc, 200) });
          }
        }
        cur = null;
      } else if (cur) {
        var colon = line.indexOf(":");
        if (colon === -1) continue;
        var key = line.slice(0, colon).toUpperCase();
        var val = line.slice(colon + 1);
        if (key.indexOf("DTSTART") === 0) cur.start = val.trim();
        else if (key.indexOf("DTEND") === 0) cur.end = val.trim();
        else if (key.indexOf("SUMMARY") === 0) cur.summary = val.trim();
        else if (key.indexOf("DESCRIPTION") === 0) cur.desc = val.trim();
      }
    }
    return { events: events, error: "" };
  }

  function importICSFile(file, propId) {
    if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
    var prop = getProperty(propId);
    if (!prop) { showToast("Elige una vivienda.", "warn"); return; }
    if (!file) return;
    if (file.size > 1024 * 1024) { showToast("El archivo .ics supera 1 MB.", "danger"); return; }
    if (typeof FileReader === "undefined") { showToast("Este entorno no puede leer archivos.", "warn"); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var parsed = parseICS(String(reader.result || ""));
      if (parsed.error) { showToast(parsed.error, "danger"); return; }
      var added = 0;
      var skipped = 0;
      parsed.events.forEach(function (ev) {
        if (overlapFound(propId, ev.checkIn, ev.checkOut, null)) { skipped++; return; }
        var noteBase = "Importado .ics" + (ev.summary ? ": " + ev.summary : "");
        var rec = {
          id: uid("res"),
          type: "block",
          propertyId: propId,
          clientId: null,
          clientName: "",
          clientPhone: "",
          clientEmail: "",
          clientDni: "",
          clientNotes: "",
          checkIn: ev.checkIn,
          checkOut: ev.checkOut,
          guests: 1,
          discountType: "eur",
          discountValue: 0,
          totalPrice: 0,
          paidAmount: 0,
          paymentMethod: "Transferencia",
          depositAmount: 0,
          depositStatus: "no_aplica",
          notes: cleanText(noteBase, SECURITY_LIMITS.stringLong).trim()
        };
        getData().reservations.push(rec);
        added++;
      });
      if (added > 0) saveData();
      closeModal();
      renderActiveView();
      if (added > 0) appendAudit("import_ics");
      showToast(added + (added === 1 ? " fecha importada" : " fechas importadas") + (skipped > 0 ? " · " + skipped + " omitidas por solapamiento" : ""), added > 0 ? "ok" : "info");
    };
    reader.onerror = function () { showToast("No se ha podido leer el archivo .ics.", "danger"); };
    reader.readAsText(file);
  }

  function overlapFound(propertyId, checkIn, checkOut, excludeId) {
    return Boolean(findOverlap(propertyId, checkIn, checkOut, excludeId));
  }

  function openICSImportModal(propId) {
    if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
    var activeProps = getActiveProperties();
    if (activeProps.length === 0) { showToast("Añade primero una vivienda.", "warn"); return; }
    openModal({
      title: "Importar calendario .ics",
      size: "sm",
      body:
        '<div class="modal-section">' +
          '<p class="field-hint">Las fechas del archivo se añaden como bloqueos importados. Si una fecha ya está ocupada, se omite. No se importan pagos.</p>' +
          '<div class="form-grid">' +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="ics-prop">Vivienda de destino</label>' +
              '<select id="ics-prop" class="select">' +
                activeProps.map(function (p) { return '<option value="' + escapeHTML(p.id) + '"' + (p.id === propId ? " selected" : "") + ">" + escapeHTML(p.name) + "</option>"; }).join("") +
              "</select>" +
            "</div>" +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="ics-file">Archivo .ics</label>' +
              '<input id="ics-file" class="input" type="file" accept=".ics,text/calendar">' +
            "</div>" +
          "</div>" +
        "</div>",
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>' +
          '<button type="button" class="btn btn-primary" data-action="ics-import-run">' + icon("upload", 15) + "<span>Importar</span></button>" +
        "</div>"
    });
  }

  function openSearchModal() {
    if (state.locked) return;
    if (state.privacyMode) {
      showToast("Sal del modo privacidad para buscar.", "warn");
      return;
    }
    state.searchQuery = "";
    openModal({
      title: "Buscar",
      size: "md",
      className: "modal-search",
      body:
        '<div class="search-wrap search-modal-wrap">' +
          '<span class="search-icon">' + icon("search", 16) + "</span>" +
          '<input id="global-search-input" class="input" type="search" autocomplete="off" placeholder="Cliente, teléfono, DNI, vivienda o mes de reserva..." aria-label="Buscar en la aplicación" data-input="global-search">' +
        "</div>" +
        '<div id="global-search-results" class="search-results"></div>',
      footer: '<span class="field-hint">Atajo: Ctrl + K</span><button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>'
    });
    var input = document.getElementById("global-search-input");
    if (input) {
      input.focus({ preventScroll: true });
      setHTML(document.getElementById("global-search-results"), buildSearchResultsHTML(""));
    }
  }

  function buildSearchResultsHTML(query) {
    var q = String(query || "").trim().toLowerCase();
    if (!q) {
      return '<div class="empty-state">Escribe para buscar clientes, viviendas o reservas.</div>';
    }
    var digits = normalizePhoneDigits(q);
    var qNorm = q.normalize ? q.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : q;
    function norm(s) {
      var v = String(s || "").toLowerCase();
      return v.normalize ? v.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : v;
    }
    var clients = getData().clients.filter(function (c) {
      if (norm(c.name).indexOf(qNorm) !== -1) return true;
      if (norm(c.email).indexOf(qNorm) !== -1) return true;
      if (norm(c.dni).indexOf(qNorm) !== -1) return true;
      if (digits.length >= 3 && normalizePhoneDigits(c.phone).indexOf(digits) !== -1) return true;
      return false;
    }).slice(0, 8);
    var props = getData().properties.filter(function (p) {
      return norm(p.name).indexOf(qNorm) !== -1 || norm(p.type).indexOf(qNorm) !== -1;
    }).slice(0, 6);
    var reservations = getData().reservations.filter(function (r) {
      if (r.type === "block") {
        return norm(r.notes).indexOf(qNorm) !== -1 || norm("bloqueo").indexOf(qNorm) !== -1;
      }
      var prop = getProperty(r.propertyId);
      var p = parseISODate(r.checkIn);
      var monthLabel = p ? norm(MONTHS_ES[p.m] + " " + p.y) : "";
      var monthShort = p ? norm(MONTHS_SHORT_ES[p.m] + " " + p.y) : "";
      if (norm(r.clientName).indexOf(qNorm) !== -1) return true;
      if (r.checkIn.indexOf(q) !== -1) return true;
      if (monthLabel.indexOf(qNorm) !== -1 || monthShort.indexOf(qNorm) !== -1) return true;
      if (prop && norm(prop.name).indexOf(qNorm) !== -1) return true;
      var client = r.clientId ? getClient(r.clientId) : null;
      if (client && (norm(client.name).indexOf(qNorm) !== -1 || (digits.length >= 3 && normalizePhoneDigits(client.phone).indexOf(digits) !== -1))) return true;
      return false;
    }).sort(function (a, b) { return b.checkIn.localeCompare(a.checkIn); }).slice(0, 10);

    var html = "";
    var hideSensitive = state.staffMode || Boolean(state.settings && state.settings.maskSensitive);
    if (clients.length) {
      html += '<div class="search-group"><div class="search-group-title">Clientes</div>' +
        clients.map(function (c) {
          var phoneShown = c.phone ? (hideSensitive ? maskValue(c.phone, "phone") : c.phone) : "";
          var dniShown = c.dni ? (hideSensitive ? maskValue(c.dni, "dni") : c.dni) : "";
          return '<button type="button" class="search-result" data-action="search-open-client" data-id="' + escapeHTML(c.id) + '">' +
            '<span class="search-result-main"><strong>' + escapeHTML(c.name) + "</strong><span>" + escapeHTML([phoneShown, dniShown].filter(Boolean).join(" · ") || "Sin teléfono") + "</span></span>" +
            '<span class="search-result-kind">Cliente</span>' +
          "</button>";
        }).join("") + "</div>";
    }
    if (props.length) {
      html += '<div class="search-group"><div class="search-group-title">Viviendas</div>' +
        props.map(function (p) {
          return '<button type="button" class="search-result" data-action="search-open-prop" data-id="' + escapeHTML(p.id) + '">' +
            '<span class="search-result-main"><strong>' + escapeHTML(p.name) + "</strong><span>" + escapeHTML(p.type + " · " + formatMoney(p.rate) + getRateUnit(p)) + "</span></span>" +
            '<span class="search-result-kind">Vivienda</span>' +
          "</button>";
        }).join("") + "</div>";
    }
    if (reservations.length) {
      html += '<div class="search-group"><div class="search-group-title">Reservas y bloqueos</div>' +
        reservations.map(function (r) {
          var prop = getProperty(r.propertyId);
          var isBlock = r.type === "block";
          return '<button type="button" class="search-result" data-action="search-open-res" data-id="' + escapeHTML(r.id) + '">' +
            '<span class="search-result-main"><strong>' + escapeHTML(isBlock ? "Bloqueo" + (r.notes ? " · " + r.notes : "") : r.clientName) + "</strong><span>" + escapeHTML((prop ? prop.name : "Vivienda") + " · " + formatDateES(r.checkIn) + " – " + formatDateES(r.checkOut)) + "</span></span>" +
            '<span class="search-result-kind">' + (isBlock ? "Bloqueo" : "Reserva") + "</span>" +
          "</button>";
        }).join("") + "</div>";
    }
    if (!html) html = '<div class="empty-state">Sin resultados para «' + escapeHTML(query) + "».</div>";
    return html;
  }

  function openQuickBlockModal(dateISO, wantedPropId) {
    if (state.staffMode) { showToast("Modo Staff: solo consulta.", "warn"); return; }
    var activeProps = getActiveProperties();
    if (activeProps.length === 0) { showToast("Añade primero una vivienda.", "warn"); return; }
    var start = parseISODate(dateISO) ? dateISO : (parseISODate(state.calSelectedDay) ? state.calSelectedDay : todayISO());
    var end = addDaysISO(start, 1);
    var propId = wantedPropId && getProperty(wantedPropId)
      ? wantedPropId
      : (state.globalPropFilter !== "all" && getProperty(state.globalPropFilter) ? state.globalPropFilter : activeProps[0].id);
    openModal({
      title: "Bloquear días",
      size: "sm",
      body:
        '<form id="quick-block-form" data-submit="save-quick-block">' +
          '<div class="form-grid">' +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="qb-prop">Vivienda</label>' +
              '<select id="qb-prop" class="select" name="propertyId">' + buildPropOptionsHTML(propId, false, false) + "</select>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="qb-in">Desde</label>' +
              '<input id="qb-in" class="input tabular" type="date" name="checkIn" required value="' + escapeHTML(start) + '">' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="qb-out">Hasta</label>' +
              '<input id="qb-out" class="input tabular" type="date" name="checkOut" required value="' + escapeHTML(end) + '">' +
            "</div>" +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="qb-reason">Motivo</label>' +
              '<select id="qb-reason" class="select" name="reason">' +
                BLOCK_REASONS.map(function (r) { return '<option value="' + escapeHTML(r) + '">' + escapeHTML(r) + "</option>"; }).join("") +
              "</select>" +
            "</div>" +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="qb-detail">Detalle (opcional)</label>' +
              '<input id="qb-detail" class="input" type="text" name="detail" maxlength="120" placeholder="Ej. Pintura del baño, revisión caldera...">' +
            "</div>" +
          "</div>" +
        "</form>",
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>' +
          '<button type="submit" form="quick-block-form" class="btn btn-primary">' + icon("archive", 15) + "<span>Bloquear</span></button>" +
        "</div>"
    });
  }

  function openWhatsAppModal(clientId) {
    var c = getClient(clientId);
    if (!c) return;
    if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
    if (state.privacyMode) { showToast("Sal del modo privacidad para abrir WhatsApp.", "warn"); return; }
    state.waClientId = clientId;
    state.waTemplateKey = "confirm";
    renderWhatsAppModal();
  }

  function renderWhatsAppModal() {
    var c = getClient(state.waClientId);
    if (!c) return;
    var stats = getClientStats(c);
    var res = stats.nextStay || stats.lastStay || null;
    var key = state.waTemplateKey || "confirm";
    if (!WA_TEMPLATE_DEFAULTS[key]) key = "confirm";
    var tpl = (state.settings.waTemplates && state.settings.waTemplates[key]) || WA_TEMPLATE_DEFAULTS[key];
    var ctx = buildTemplateContext(c, res);
    var message = renderWhatsAppTemplate(tpl, ctx);
    var prop = res ? getProperty(res.propertyId) : null;
    var choicesHTML = WA_TEMPLATE_DEFS.map(function (t) {
      return '<button type="button" class="wa-choice' + (t.key === key ? " is-active" : "") + '" data-action="wa-template" data-key="' + t.key + '">' +
        "<strong>" + escapeHTML(t.label) + "</strong><span>" + escapeHTML(t.hint) + "</span></button>";
    }).join("");
    var resLine = res
      ? "<span>" + escapeHTML(prop ? prop.name : "Vivienda") + " · " + escapeHTML(formatDateES(res.checkIn)) + " – " + escapeHTML(formatDateES(res.checkOut)) + " · Pendiente " + escapeHTML(formatMoney(getPendingAmount(res))) + "</span>"
      : "<span>Sin próximas reservas: las fechas y el importe quedarán vacíos.</span>";

    openModal({
      title: "WhatsApp · " + c.name,
      size: "lg",
      className: "modal-wa",
      body:
        '<div class="modal-section">' +
          '<div class="wa-client-line">' +
            icon("phone", 15) +
            "<span>" + escapeHTML(c.phone || "Sin teléfono guardado") + "</span>" +
            '<button type="button" class="btn btn-xs btn-ghost" data-action="wa-copy-phone">Copiar teléfono</button>' +
          "</div>" +
          '<div class="field-hint">' + resLine + "</div>" +
        "</div>" +
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Elige un mensaje</h3>' +
          '<div class="wa-choices">' + choicesHTML + "</div>" +
        "</div>" +
        '<div class="modal-section">' +
          '<label class="field-label" for="wa-message-preview">Mensaje (puedes editarlo antes de enviar)</label>' +
          '<textarea id="wa-message-preview" class="textarea" rows="5" data-input="wa-preview">' + escapeHTML(message) + "</textarea>" +
        "</div>",
      footer:
        '<button type="button" class="btn btn-secondary" data-action="wa-copy-msg">' + "Copiar mensaje</button>" +
        '<div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>' +
          '<button type="button" class="btn btn-primary" data-action="wa-open">Abrir WhatsApp</button>' +
        "</div>"
    });
  }

  function closeModalCleanupExtra() {
    state.pendingClientSave = null;
    state.waClientId = null;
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
      fontScale: 100,
      headingWeight: "normal",
      tabularNums: true,
      calDensity: "normal",
      scanlines: false,
      surfaceStyle: "flat",
      texture: "none",
      contentWidth: "balanced",
      density: "standard",
      weekStart: "monday",
      highlightWeekends: false,
      showWeekNumbers: false,
      navStyle: "fixed",
      mobileNavStyle: "floating",
      animations: "full",
      effects: "standard",
      timeFormat: "24h",
      dateFormat: "dmy",
      decimals: 2,
      currency: "€",
      checkInTime: "15:00",
      checkOutTime: "11:00",
      defaultDeposit: 200,
      kdfIterations: 600000,
      mobileFullSections: false,
      surfaceTint: "neutral",
      borderIntensity: "subtle",
      calLabelStyle: "pill",
      followSystemTheme: false,
      customThemes: [],
      autoLockMinutes: 10,
      lockOnVisibility: false,
      lockOnBlur: false,
      privacyCurtain: true,
      maskSensitive: false,
      clipboardClear: true,
      panicWipe: false,
      staffPin: null,
      auditLog: [],
      owner: { name: "", dni: "", phone: "", address: "", footer: "Gracias por confiar en nosotros." },
      waTemplates: {
        confirm: WA_TEMPLATE_DEFAULTS.confirm,
        payment: WA_TEMPLATE_DEFAULTS.payment,
        checkin: WA_TEMPLATE_DEFAULTS.checkin,
        thanks: WA_TEMPLATE_DEFAULTS.thanks
      },
      easyRead: false,
      lastBackupAt: 0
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
      ],
      cleanings: Object.create(null)
    };
  }

  function createEmptyData() {
    return {
      sampleFlag: false,
      properties: [],
      clients: [],
      reservations: [],
      expenses: [],
      cleanings: Object.create(null)
    };
  }

  /* ========================================================================
     v1.14 — Acceso blindado al estado: nunca leer .properties sobre null.
     Si la app está bloqueada devuelve estructuras vacías; si está desbloqueada
     repara cualquier colección ausente/corrupta.
     ======================================================================== */
  function ensureState() {
    if (state.locked) return null;
    var d = state.data;
    if (!isPlainObject(d)) {
      d = createEmptyData();
      state.data = d;
    }
    if (!Array.isArray(d.properties)) d.properties = [];
    if (!Array.isArray(d.clients)) d.clients = [];
    if (!Array.isArray(d.reservations)) d.reservations = [];
    if (!Array.isArray(d.expenses)) d.expenses = [];
    if (!isPlainObject(d.cleanings)) d.cleanings = Object.create(null);
    return d;
  }

  function getData() {
    var d = ensureState();
    return d || createEmptyData();
  }

  function getProperties() { return getData().properties; }
  function getClients() { return getData().clients; }
  function getReservations() { return getData().reservations; }
  function getExpenses() { return getData().expenses; }

  /* ========================================================================
     Almacenamiento blindado, protección opcional con contraseña y bloqueo
     ======================================================================== */
  var CRYPTO_META = Object.freeze({
    v: 1, alg: "AES-GCM", iter: 600000, saltBytes: 16, ivBytes: 12, keyBits: 256,
    kekSaltBytes: 32, dekBytes: 32, keyringVersion: 2
  });
  var KEYRING_KEY = "rentos_v06_keyring";
  var KEYRING_VERSION = 2;
  var UNLOCK_GUARD_KEY = "rentos_unlock_guard";
  var PANIC_FLAG_KEY = "rentos_panic_flag";
  var WEBAUTHN_FLAG_KEY = "rentos_webauthn_registered";
  var RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var cryptoKey = null;
  var cryptoSalt = null;
  var keyMode = "none";
  var keyringCache = null;
  var saveQueue = Promise.resolve();
  var auditQueue = Promise.resolve();
  var colorSaveTimer = null;
  var colorPickerKey = "accent";
  var colorPickerH = 0;
  var colorPickerS = 0;
  var colorPickerV = 0;
  var hsvDrag = null;
  var protectionBusy = false;
  var autoLockTimer = null;
  var unlockTimer = null;
  var lockChannel = null;
  var lastStorageWarn = 0;
  var lockTitleBackup = "";

  function bytesToBase64(bytes) {
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    var bin = atob(String(b64 || ""));
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function cryptoAvailable() {
    return !!(window.crypto && window.crypto.subtle && typeof window.crypto.getRandomValues === "function");
  }

  function requireCrypto() {
    if (cryptoAvailable()) return true;
    showToast("Este navegador o esta dirección no permiten cifrar. Abre la app en local o por HTTPS con un navegador moderno.", "danger");
    return false;
  }

  function secureRandomBytes(n) {
    if (!window.crypto || typeof window.crypto.getRandomValues !== "function") {
      throw new Error("Sin generador seguro.");
    }
    var arr = new Uint8Array(n);
    window.crypto.getRandomValues(arr);
    return arr;
  }

  function cryptoHeader(iter) {
    return { v: CRYPTO_META.v, alg: CRYPTO_META.alg, iter: iter || CRYPTO_META.iter };
  }

  function aadBytes(header) {
    return new TextEncoder().encode(JSON.stringify({ v: header.v, alg: header.alg, iter: header.iter }));
  }

  function deriveCryptoKey(password, saltBytes, iterations) {
    if (!cryptoAvailable()) return Promise.reject(new Error("Este navegador no permite cifrar."));
    var iter = Number.isInteger(iterations) ? iterations : CRYPTO_META.iter;
    var enc = new TextEncoder();
    var pwBytes = enc.encode(String(password));
    return window.crypto.subtle.importKey("raw", pwBytes, "PBKDF2", false, ["deriveKey"])
      .then(function (baseKey) {
        pwBytes.fill(0);
        return window.crypto.subtle.deriveKey(
          { name: "PBKDF2", salt: saltBytes, iterations: iter, hash: "SHA-256" },
          baseKey,
          { name: "AES-GCM", length: CRYPTO_META.keyBits },
          false,
          ["encrypt", "decrypt"]
        );
      }, function (err) {
        pwBytes.fill(0);
        throw err;
      });
  }

  function encryptObject(key, saltBytes, obj) {
    var header = cryptoHeader(CRYPTO_META.iter);
    var iv = secureRandomBytes(CRYPTO_META.ivBytes);
    var plain = new TextEncoder().encode(JSON.stringify(obj));
    return window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv, additionalData: aadBytes(header), tagLength: 128 },
      key,
      plain
    ).then(function (cipher) {
      plain.fill(0);
      return {
        __rentosEnc: 1,
        v: header.v,
        alg: header.alg,
        iter: header.iter,
        salt: bytesToBase64(saltBytes),
        iv: bytesToBase64(iv),
        ct: bytesToBase64(new Uint8Array(cipher))
      };
    });
  }

  function parseEnvelope(raw) {
    if (typeof raw !== "string") return null;
    var parsed = safeJsonParse(raw);
    var val = parsed.ok ? parsed.value : null;
    if (!isPlainObject(val)) return null;
    if (!Number.isInteger(val.iter) || val.iter < 100000 || val.iter > 2000000) return null;
    if (typeof val.iv !== "string" || typeof val.ct !== "string" || !val.iv || !val.ct) return null;
    if (val.ct.length > SECURITY_LIMITS.jsonBytes * 2) return null;
    if (val.__rentosEnc === 1) {
      if (val.v !== CRYPTO_META.v || val.alg !== CRYPTO_META.alg) return null;
      if (typeof val.salt !== "string" || !val.salt) return null;
      return val;
    }
    if (val.__rentosEnc === 2) {
      if (val.v !== 2 || val.alg !== CRYPTO_META.alg) return null;
      if (["state", "settings", "backup", "audit"].indexOf(val.purpose) === -1) return null;
      return val;
    }
    return null;
  }

  function looksEncrypted(raw) {
    if (typeof raw !== "string") return false;
    var parsed = safeJsonParse(raw);
    if (parsed.ok) return isPlainObject(parsed.value) && Object.prototype.hasOwnProperty.call(parsed.value, "__rentosEnc");
    return /^\s*\{\s*"__rentosEnc"\s*:/.test(raw);
  }

  function looksKeyring(raw) {
    if (typeof raw !== "string") return false;
    var parsed = safeJsonParse(raw);
    if (parsed.ok) return isPlainObject(parsed.value) && Object.prototype.hasOwnProperty.call(parsed.value, "__rentosKeyring");
    return /^\s*\{\s*"__rentosKeyring"\s*:/.test(raw);
  }

  function readStoredEnvelope(key) {
    var raw = safeGetItem(key);
    return raw ? parseEnvelope(raw) : null;
  }

  function detectStoredEncryption() {
    var rawD = safeGetItem(STORAGE_DATA_KEY);
    var rawS = safeGetItem(STORAGE_SETTINGS_KEY);
    var rawK = safeGetItem(KEYRING_KEY);
    var envD = rawD ? parseEnvelope(rawD) : null;
    var envS = rawS ? parseEnvelope(rawS) : null;
    var keyring = rawK ? parseKeyring(rawK) : null;
    var accountD = rawD ? parseAccountEnvelope(rawD) : null;
    var accountS = rawS ? parseAccountEnvelope(rawS) : null;
    if (accountD || accountS) {
      return {
        enabled: true,
        account: true,
        dataAccount: accountD,
        settingsAccount: accountS,
        accountEnv: accountD || accountS,
        keyring: null,
        dataEnv: null,
        settingsEnv: null,
        legacy: false,
        corrupt: false
      };
    }
    var looksD = rawD ? looksEncrypted(rawD) : false;
    var looksS = rawS ? looksEncrypted(rawS) : false;
    var looksK = rawK ? looksKeyring(rawK) : false;
    if (envD || envS || keyring || looksD || looksS || looksK) {
      return {
        enabled: true,
        keyring: keyring,
        dataEnv: envD,
        settingsEnv: envS,
        legacy: !keyring && Boolean((envD && envD.__rentosEnc === 1) || (envS && envS.__rentosEnc === 1)),
        corrupt: (looksD && !envD) || (looksS && !envS) || (looksK && !keyring)
      };
    }
    return { enabled: false, keyring: null, dataEnv: null, settingsEnv: null, legacy: false, corrupt: false };
  }

  function decryptEnvelopeWithKey(env, key) {
    var iv = base64ToBytes(env.iv);
    var ct = base64ToBytes(env.ct);
    if (iv.length !== CRYPTO_META.ivBytes) return Promise.reject(new Error("Copia dañada."));
    var header = cryptoHeader(env.iter);
    return window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv, additionalData: aadBytes(header), tagLength: 128 },
      key,
      ct
    ).then(function (plain) {
      var bytes = new Uint8Array(plain);
      var text = new TextDecoder().decode(bytes);
      bytes.fill(0);
      var parsed = safeJsonParse(text);
      if (!parsed.ok) throw new Error("Contenido dañado.");
      return parsed.value;
    });
  }

  function decryptEnvelope(env, password) {
    var salt = base64ToBytes(env.salt);
    if (salt.length !== CRYPTO_META.saltBytes) return Promise.reject(new Error("Copia dañada."));
    return deriveCryptoKey(password, salt, env.iter).then(function (key) {
      return decryptEnvelopeWithKey(env, key).then(function (value) {
        return { key: key, salt: salt, value: value };
      });
    });
  }

  /* ---------- Envelope v2: KEK + DEK, propósito autenticado ---------- */
  function aadV2(purpose, iter) {
    return new TextEncoder().encode(JSON.stringify({
      v: KEYRING_VERSION,
      alg: CRYPTO_META.alg,
      iter: iter || CRYPTO_META.iter,
      purpose: purpose
    }));
  }

  function wrapDEKRaw(kek, rawDek, purpose, iter) {
    var iv = secureRandomBytes(CRYPTO_META.ivBytes);
    return window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv, additionalData: aadV2(purpose, iter), tagLength: 128 },
      kek,
      rawDek
    ).then(function (cipher) {
      return { iv: bytesToBase64(iv), ct: bytesToBase64(new Uint8Array(cipher)) };
    });
  }

  function unwrapDEKRaw(kek, wrap, purpose, iter) {
    var iv = base64ToBytes(wrap.iv);
    var ct = base64ToBytes(wrap.ct);
    if (iv.length !== CRYPTO_META.ivBytes || !ct.length) return Promise.reject(new Error("Sobre dañado."));
    return window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv, additionalData: aadV2(purpose, iter), tagLength: 128 },
      kek,
      ct
    ).then(function (plain) {
      var raw = new Uint8Array(plain);
      if (raw.length !== CRYPTO_META.dekBytes) {
        raw.fill(0);
        throw new Error("Clave dañada.");
      }
      return raw;
    });
  }

  function importDEKRaw(rawDek) {
    return window.crypto.subtle.importKey(
      "raw",
      rawDek,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  function encryptV2(dek, obj, purpose, iter) {
    var useIter = iter || CRYPTO_META.iter;
    var iv = secureRandomBytes(CRYPTO_META.ivBytes);
    var plain = new TextEncoder().encode(JSON.stringify(obj));
    return window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv, additionalData: aadV2(purpose, useIter), tagLength: 128 },
      dek,
      plain
    ).then(function (cipher) {
      plain.fill(0);
      return {
        __rentosEnc: 2,
        v: 2,
        alg: CRYPTO_META.alg,
        iter: useIter,
        purpose: purpose,
        iv: bytesToBase64(iv),
        ct: bytesToBase64(new Uint8Array(cipher))
      };
    });
  }

  function decryptV2(dek, env) {
    if (!isPlainObject(env) || env.__rentosEnc !== 2 || env.v !== 2 || env.alg !== CRYPTO_META.alg) {
      return Promise.reject(new Error("Sobre no válido."));
    }
    if (!Number.isInteger(env.iter) || env.iter < 100000 || env.iter > 2000000) {
      return Promise.reject(new Error("Iteraciones no válidas."));
    }
    if (["state", "settings", "backup", "audit"].indexOf(env.purpose) === -1) {
      return Promise.reject(new Error("Propósito no válido."));
    }
    var iv = base64ToBytes(env.iv);
    var ct = base64ToBytes(env.ct);
    if (iv.length !== CRYPTO_META.ivBytes || !ct.length) return Promise.reject(new Error("Sobre dañado."));
    return window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv, additionalData: aadV2(env.purpose, env.iter), tagLength: 128 },
      dek,
      ct
    ).then(function (plain) {
      var bytes = new Uint8Array(plain);
      var text = new TextDecoder().decode(bytes);
      bytes.fill(0);
      var parsed = safeJsonParse(text);
      if (!parsed.ok) throw new Error("Contenido dañado.");
      return parsed.value;
    });
  }

  function parseKeyring(raw) {
    var parsed = safeJsonParse(raw);
    var val = parsed.ok ? parsed.value : null;
    if (!isPlainObject(val) || val.__rentosKeyring !== KEYRING_VERSION || val.v !== KEYRING_VERSION) return null;
    if (val.alg !== CRYPTO_META.alg) return null;
    var iter = parseInt(val.iter, 10);
    if (!Number.isInteger(iter) || iter < 100000 || iter > 2000000) return null;
    function validWrap(w) {
      return isPlainObject(w) &&
        /^[A-Za-z0-9+/=]{16,200}$/.test(String(w.salt || "")) &&
        /^[A-Za-z0-9+/=]{8,200}$/.test(String(w.iv || "")) &&
        /^[A-Za-z0-9+/=]{8,4000}$/.test(String(w.ct || ""));
    }
    if (!validWrap(val.password)) return null;
    var out = {
      __rentosKeyring: KEYRING_VERSION,
      v: KEYRING_VERSION,
      alg: CRYPTO_META.alg,
      iter: iter,
      password: { salt: val.password.salt, iv: val.password.iv, ct: val.password.ct },
      recovery: null
    };
    if (validWrap(val.recovery)) {
      out.recovery = { salt: val.recovery.salt, iv: val.recovery.iv, ct: val.recovery.ct };
    }
    return out;
  }

  function readStoredKeyring() {
    return parseKeyring(safeGetItem(KEYRING_KEY));
  }

  function generateRecoveryCode() {
    var bytes = secureRandomBytes(32);
    var out = "";
    for (var i = 0; i < 32; i++) out += RECOVERY_ALPHABET.charAt(bytes[i] % RECOVERY_ALPHABET.length);
    bytes.fill(0);
    return out;
  }

  function formatRecoveryCode(code) {
    return String(code || "").replace(/(.{4})/g, "$1-").replace(/-$/, "");
  }

  function normalizeRecoveryCode(code) {
    var s = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (s.length !== 32) return "";
    for (var i = 0; i < s.length; i++) {
      if (RECOVERY_ALPHABET.indexOf(s.charAt(i)) === -1) return "";
    }
    return s;
  }

  function restoreStoredKey(key, prev) {
    try {
      if (prev === null) localStorage.removeItem(key);
      else localStorage.setItem(key, prev);
    } catch (e) {}
  }

  function writeTripleAtomic(valueK, valueD, valueS) {
    var prevK = safeGetItem(KEYRING_KEY);
    var prevD = safeGetItem(STORAGE_DATA_KEY);
    var prevS = safeGetItem(STORAGE_SETTINGS_KEY);
    try {
      localStorage.setItem(KEYRING_KEY, valueK);
      localStorage.setItem(STORAGE_DATA_KEY, valueD);
      localStorage.setItem(STORAGE_SETTINGS_KEY, valueS);
      return true;
    } catch (e) {
      restoreStoredKey(KEYRING_KEY, prevK);
      restoreStoredKey(STORAGE_DATA_KEY, prevD);
      restoreStoredKey(STORAGE_SETTINGS_KEY, prevS);
      showToast("No hay espacio para guardar el cambio. La copia anterior sigue intacta.", "danger");
      return false;
    }
  }

  function writePairAtomic(valueD, valueS) {
    var prevD = safeGetItem(STORAGE_DATA_KEY);
    var prevS = safeGetItem(STORAGE_SETTINGS_KEY);
    try {
      localStorage.setItem(STORAGE_DATA_KEY, valueD);
      localStorage.setItem(STORAGE_SETTINGS_KEY, valueS);
      return true;
    } catch (e) {
      try {
        if (prevD === null) localStorage.removeItem(STORAGE_DATA_KEY); else localStorage.setItem(STORAGE_DATA_KEY, prevD);
        if (prevS === null) localStorage.removeItem(STORAGE_SETTINGS_KEY); else localStorage.setItem(STORAGE_SETTINGS_KEY, prevS);
      } catch (e2) {}
      showToast("No hay espacio para guardar el cambio. La copia anterior sigue intacta.", "danger");
      return false;
    }
  }

  function warnStorageBlocked() {
    var now = Date.now();
    if (now - lastStorageWarn < 5000) return;
    lastStorageWarn = now;
    showToast("No se ha guardado: tus datos anteriores están intactos. Carga una copia válida o restablece la app desde Ajustes.", "danger");
  }

  function queueEncryptedWrite(storageKey, value) {
    var keyRef = cryptoKey;
    var saltRef = cryptoSalt;
    if (!keyRef || !saltRef) return;
    var snapshot = cloneObj(value);
    saveQueue = saveQueue.then(function () {
      return encryptObject(keyRef, saltRef, snapshot).then(function (env) {
        safeSetItem(storageKey, JSON.stringify(env));
      });
    }).catch(function () {
      showToast("No se han podido cifrar los datos. La copia anterior sigue intacta.", "danger");
    });
  }

  function queueV2Write(storageKey, value, purpose) {
    var dekRef = cryptoKey;
    var iterRef = keyringCache ? keyringCache.iter : CRYPTO_META.iter;
    if (!dekRef) return;
    var snapshot = cloneObj(value);
    saveQueue = saveQueue.then(function () {
      return encryptV2(dekRef, snapshot, purpose, iterRef).then(function (env) {
        safeSetItem(storageKey, JSON.stringify(env));
      });
    }).catch(function () {
      showToast("No se han podido cifrar los datos. La copia anterior sigue intacta.", "danger");
    });
  }

  function saveData() {
    if (state.locked || !state.data) return;
    if (state.dataBlocked) { warnStorageBlocked(); return; }
    noteLocalChange();
    if (keyMode === "account") { queueAccountWrite(STORAGE_DATA_KEY, state.data, "state"); return; }
    if (keyMode === "v2") { queueV2Write(STORAGE_DATA_KEY, state.data, "state"); return; }
    if (keyMode === "legacy") { queueEncryptedWrite(STORAGE_DATA_KEY, state.data); return; }
    safeSetItem(STORAGE_DATA_KEY, JSON.stringify(state.data));
  }

  function saveSettings() {
    if (state.locked || !state.settings) return;
    if (state.settingsBlocked) { warnStorageBlocked(); return; }
    noteLocalChange();
    if (keyMode === "account") { queueAccountWrite(STORAGE_SETTINGS_KEY, state.settings, "settings"); return; }
    if (keyMode === "v2") { queueV2Write(STORAGE_SETTINGS_KEY, state.settings, "settings"); return; }
    if (keyMode === "legacy") { queueEncryptedWrite(STORAGE_SETTINGS_KEY, state.settings); return; }
    safeSetItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
  }

  /* ========================================================================
     Cuenta RentOS + Google Drive (capa independiente sobre el almacenamiento)
     ======================================================================== */
  var accountKey = null;
  var accountUser = "";
  var accountSalt = "";
  var accountIter = 600000;
  var accountRemember = false;
  var accountPersistent = false;
  var accountApplyingRemote = false;
  var appReadyForSync = false;
  var lastLocalUpdatedAt = 0;
  var pendingDriveVault = null;
  var accountMode = "unlock";
  var accountNoticeText = "";
  var autoLockExplicit = safeGetItem("rentos_autolock_explicit") === "1";
  var SESSION_LOCKED_KEY = "rentos_session_locked";

  function driveModule() {
    return window.RentOSDrive || null;
  }

  function normalizeAccountUser(user) {
    var drive = driveModule();
    return drive ? drive.normalizeUser(user) : String(user || "").trim().toLowerCase();
  }

  function parseAccountEnvelope(raw) {
    if (!raw) return null;
    var parsed = safeJsonParse(raw);
    if (!parsed.ok || !isPlainObject(parsed.value)) return null;
    var env = parsed.value;
    if (env.__rentosAccount !== 1) return null;
    if (["state", "settings"].indexOf(env.purpose) === -1) return null;
    return env;
  }

  function noteLocalChange() {
    if (!appReadyForSync || accountApplyingRemote) return;
    lastLocalUpdatedAt = Date.now();
    var drive = driveModule();
    if (drive && drive.isLinked()) drive.scheduleSync(1500);
  }

  function queueAccountWrite(storageKey, value, purpose) {
    if (!accountKey) return;
    var drive = driveModule();
    if (!drive || !drive.cryptoAvailable()) return;
    var snapshot = JSON.parse(JSON.stringify(value));
    var stamp = lastLocalUpdatedAt;
    saveQueue = saveQueue.then(function () {
      return drive.encryptPayload(snapshot, accountKey, accountUser, accountIter, accountSalt, purpose).then(function (vault) {
        safeSetItem(storageKey, JSON.stringify({
          __rentosAccount: 1,
          purpose: purpose,
          updatedAt: stamp,
          v: vault.v,
          alg: vault.alg,
          iter: vault.iter,
          salt: vault.salt,
          iv: vault.iv,
          meta: vault.meta,
          ct: vault.ct
        }));
      });
    }).catch(function () {});
  }

  function accountSnapshot() {
    return { data: getData(), settings: state.settings || createDefaultSettings() };
  }

  function accountUpdatedAtFromEnvelopes(info) {
    var a = info && info.dataAccount ? parseInt(info.dataAccount.updatedAt, 10) || 0 : 0;
    var b = info && info.settingsAccount ? parseInt(info.settingsAccount.updatedAt, 10) || 0 : 0;
    return Math.max(a, b, 0);
  }

  function requestPersistStorage() {
    try {
      if (navigator.storage && typeof navigator.storage.persist === "function") {
        navigator.storage.persist().catch(function () {});
      }
    } catch (e) {}
  }

  function updateDriveIndicator(status) {
    var label = document.getElementById("drive-indicator-label");
    var btn = document.getElementById("drive-indicator");
    if (!label || !btn) return;
    var map = {
      ok: ["Drive OK", "is-ok"],
      saving: ["Guardando...", "is-saving"],
      pending: ["Pendiente", "is-pending"],
      reconnect: ["Reconectar", "is-warn"],
      local: ["Local", "is-local"]
    };
    var item = map[status] || map.local;
    label.textContent = item[0];
    btn.className = "btn btn-settings drive-indicator " + item[1];
    btn.setAttribute("title", status === "reconnect" ? "Sesión de Drive expirada · Pulsa para renovar" : "Estado de Drive: " + item[0]);
  }

  function shouldOfferDriveEntry() {
    var drive = driveModule();
    if (!drive || !drive.canUseDrive()) return false;
    if (drive.readMeta().skipDriveEntry) return false;
    /* v1.14: si Google Identity (GIS) no está disponible (bloqueado, sin red o
       aún no cargado), no se bloquea el arranque: la app abre en modo local. */
    if (!(window.google && window.google.accounts && window.google.accounts.oauth2)) return false;
    return true;
  }

  function initDriveLayer() {
    var drive = driveModule();
    if (!drive) { updateDriveIndicator("local"); return; }
    drive.init({
      getUser: function () { return accountUser; },
      getKey: function () { return accountKey; },
      getSalt: function () { return accountSalt; },
      getIter: function () { return accountIter; },
      getUpdatedAt: function () { return lastLocalUpdatedAt; },
      getSnapshot: function () { return accountSnapshot(); },
      applyRemote: function (payload, updatedAt) {
        return applyRemoteAccountPayload(payload, updatedAt);
      },
      onStatus: function (status) {
        updateDriveIndicator(status);
        if (state.settingsOpen && status !== "saving") refreshFoldBriefs();
      }
    });
    updateDriveIndicator(drive.isLinked() ? "ok" : "local");
  }

  function applyRemoteAccountPayload(payload, updatedAt) {
    if (!payload || !isPlainObject(payload)) return Promise.reject(new Error("Copia remota no válida."));
    var prevData = state.data;
    var prevSettings = state.settings;
    try {
      accountApplyingRemote = true;
      state.data = sanitizeData(payload.data, false);
      state.settings = sanitizeSettings(payload.settings);
      lastLocalUpdatedAt = Math.max(0, parseInt(updatedAt, 10) || 0);
      saveData();
      saveSettings();
      applySettingsToDOM();
      renderActiveView();
      if (state.settingsOpen) renderSettingsKeepingScroll();
      return waitForSaves().then(function () {
        accountApplyingRemote = false;
        showToast("Datos actualizados desde Drive.", "ok");
      });
    } catch (e) {
      state.data = prevData;
      state.settings = prevSettings;
      accountApplyingRemote = false;
      return Promise.reject(e);
    }
  }

  /* ---------- Pantalla de acceso de la cuenta ---------- */
  var lastLockModeBeforeConnect = "local";

  function setLockAccountMode(mode) {
    if (mode !== "connect" && accountMode === "connect") lastLockModeBeforeConnect = mode;
    else if (mode === "connect" && accountMode !== "connect") lastLockModeBeforeConnect = accountMode;
    accountMode = mode;
    var isConnect = mode === "connect";
    var isCreate = mode === "create";
    var isUnlock = mode === "unlock";
    var isLocal = mode === "local";
    var userField = document.getElementById("account-user-field");
    if (userField) userField.hidden = !(isUnlock || isCreate);
    var passField = document.getElementById("account-password-field");
    if (passField) passField.hidden = isConnect;
    var confirmField = document.getElementById("account-confirm-field");
    if (confirmField) confirmField.hidden = !isCreate;
    var rememberRow = document.getElementById("account-remember-row");
    if (rememberRow) rememberRow.hidden = !(isUnlock || isCreate);
    var notice = document.getElementById("account-notice");
    if (notice) {
      var showNotice = !isLocal && Boolean(accountNoticeText);
      notice.hidden = !showNotice;
      notice.textContent = showNotice ? accountNoticeText : "";
    }
    var driveActions = document.getElementById("account-drive-actions");
    if (driveActions) driveActions.hidden = !isConnect;
    var driveBtn = document.getElementById("account-drive-btn");
    if (driveBtn && isConnect) {
      driveBtn.textContent = (driveModule() && driveModule().isLinked()) ? "Reconectar Google Drive" : "Conectar con Google Drive";
    }
    var switchBtn = document.getElementById("account-switch-action");
    if (switchBtn) {
      var canSwitch = isConnect
        ? (lastLockModeBeforeConnect === "unlock" || lastLockModeBeforeConnect === "local")
        : (isUnlock && (Boolean(pendingDriveVault) || Boolean(driveModule() && driveModule().canUseDrive())));
      switchBtn.hidden = !canSwitch;
      switchBtn.textContent = isConnect ? "Volver a desbloquear" : "Conectar con Google Drive";
    }
    var title = document.getElementById("lock-title");
    if (title) {
      title.textContent = isCreate
        ? "Crear cuenta de RentOS"
        : (isUnlock ? "RentOS · Iniciar sesión" : (isConnect ? "RentOS" : "RentOS protegido"));
    }
    var sub = document.getElementById("lock-sub");
    if (sub) {
      sub.textContent = isCreate
        ? "Tu contraseña cifra tus datos en Drive y en este navegador."
        : (isConnect
            ? "Conecta tu Drive privado o sigue usando RentOS solo en este dispositivo."
            : (isUnlock ? "Escribe tu usuario y contraseña para abrir tu bóveda." : "Escribe tu contraseña para abrir tus datos en este dispositivo."));
    }
    var submit = document.getElementById("unlock-submit");
    if (submit) {
      submit.hidden = isConnect;
      var lbl = submit.querySelector("span");
      if (lbl) lbl.textContent = isCreate ? "Crear cuenta" : "Desbloquear";
    }
  }

  function prepareAccountLockScreen(info) {
    setLockAccountMode("unlock");
    accountNoticeText = "Tu contraseña cifra tus datos. No hay recuperación por correo: guárdala en un gestor de contraseñas.";
    var drive = driveModule();
    var userInput = document.getElementById("unlock-username");
    if (userInput && accountUser) userInput.value = accountUser;
    var driveBtn = document.getElementById("account-drive-btn");
    if (driveBtn) driveBtn.hidden = !(drive && drive.canUseDrive());
    var notice = document.getElementById("account-notice");
    if (notice) { notice.hidden = false; notice.textContent = accountNoticeText; }
    if (info && info.accountEnv && info.accountEnv.iter) accountIter = parseInt(info.accountEnv.iter, 10) || accountIter;
  }

  function unlockWithAccount(password, info) {
    var drive = driveModule();
    if (!drive || !drive.cryptoAvailable()) {
      showUnlockError("Este navegador no puede descifrar aquí. Abre la app en local o por HTTPS.");
      return Promise.resolve(false);
    }
    var userInput = document.getElementById("unlock-username");
    var user = normalizeAccountUser(userInput ? userInput.value : accountUser);
    if (!user) { showUnlockError("Escribe tu usuario."); return Promise.resolve(false); }
    if (!password) { showUnlockError("Escribe tu contraseña."); return Promise.resolve(false); }
    if (Date.now() < state.unlockWaitUntil) { updateUnlockCooldown(); return Promise.resolve(false); }
    var env = pendingDriveVault ? pendingDriveVault.vault : (info && info.accountEnv);
    if (!env) { showUnlockError("No hay datos de cuenta que abrir."); return Promise.resolve(false); }
    var salt = env.salt;
    var iter = parseInt(env.iter, 10) || 600000;
    var rememberEl = document.getElementById("unlock-remember");
    var remember = rememberEl ? Boolean(rememberEl.checked) : false;
    var btn = document.getElementById("unlock-submit");
    if (btn) btn.disabled = true;

    return drive.deriveVaultKey(password, salt, iter, user, false).then(function (key) {
      if (pendingDriveVault) {
        return drive.decryptPayload(pendingDriveVault.vault, key, user).then(function (payload) {
          var prevRawD = safeGetItem(STORAGE_DATA_KEY);
          var prevRawS = safeGetItem(STORAGE_SETTINGS_KEY);
          if (prevRawD) safeSetItem("rentos_pre_drive_merge_data", prevRawD);
          if (prevRawS) safeSetItem("rentos_pre_drive_merge_settings", prevRawS);
          accountKey = key;
          accountUser = user;
          accountSalt = salt;
          accountIter = iter;
          accountRemember = remember;
          lastLocalUpdatedAt = Math.max(0, parseInt(pendingDriveVault.updatedAt, 10) || 0);
          var remote = pendingDriveVault;
          pendingDriveVault = null;
          var opened = finishAccountOpen(payload.data, payload.settings, key, salt);
          accountApplyingRemote = true;
          saveData();
          saveSettings();
          waitForSaves().then(function () { accountApplyingRemote = false; });
          return finishAccountSession(remember, remote.updatedAt).then(function () {
            if (prevRawD || prevRawS) showToast("Se ha guardado una copia de los datos anteriores antes de aplicar Drive.", "info");
            return opened;
          });
        });
      }
      var dataPromise = info.dataAccount ? drive.decryptPayload(info.dataAccount, key, user, "state") : Promise.resolve(null);
      var settingsPromise = info.settingsAccount ? drive.decryptPayload(info.settingsAccount, key, user, "settings").catch(function () { return null; }) : Promise.resolve(null);
      return Promise.all([dataPromise, settingsPromise]).then(function (values) {
        accountKey = key;
        accountUser = user;
        accountSalt = salt;
        accountIter = iter;
        accountRemember = remember;
        lastLocalUpdatedAt = accountUpdatedAtFromEnvelopes(info);
        var opened = finishAccountOpen(dataValueOrEmpty(values[0]), values[1], key, salt);
        return finishAccountSession(remember, lastLocalUpdatedAt).then(function () { return opened; });
      });
    }).then(function (result) {
      if (btn) btn.disabled = false;
      return result;
    }).catch(function () {
      if (btn) btn.disabled = false;
      registerUnlockFailure("Usuario o contraseña incorrectos.");
      return false;
    });
  }

  function dataValueOrEmpty(value) {
    return value === null || value === undefined ? createEmptyData() : value;
  }

  function finishAccountOpen(dataValue, settingsValue, key, salt) {
    var opened = finishUnlock(dataValue, settingsValue, false, "account", key, salt, null);
    appReadyForSync = true;
    try { localStorage.removeItem(SESSION_LOCKED_KEY); } catch (e) {}
    requestPersistStorage();
    var drive = driveModule();
    if (drive && drive.isLinked()) drive.scheduleSync(1200);
    return opened;
  }

  function finishAccountSession(remember, updatedAt) {
    accountPersistent = Boolean(remember);
    resetAutoLock();
    var drive = driveModule();
    if (!drive) return Promise.resolve();
    try { drive.writeMeta({ remember: Boolean(remember) }); } catch (e) {}
    if (!remember) return Promise.resolve(drive.sessionClear()).catch(function () {});
    return Promise.resolve(drive.sessionSave(accountKey, {
      user: accountUser,
      salt: accountSalt,
      iter: accountIter,
      remember: true
    })).catch(function () {
      /* v1.14: si IndexedDB falla (modo privado/cuota), la sesión abierta sigue siendo válida. */
      accountPersistent = false;
      return null;
    });
  }

  function createAccountFromForm() {
    var drive = driveModule();
    if (!drive || !drive.cryptoAvailable()) {
      showUnlockError("Este navegador no puede cifrar aquí. Abre la app en local o por HTTPS.");
      return Promise.resolve(false);
    }
    var user = normalizeAccountUser(readFieldValue("unlock-username"));
    var pass = readFieldValue("unlock-password");
    var confirm = readFieldValue("unlock-confirm");
    if (!user || user.length < 2) { showUnlockError("Escribe un usuario de al menos 2 letras."); return Promise.resolve(false); }
    if (passwordLength(pass) < 10) { showUnlockError("Usa una contraseña de 10 caracteres o más."); return Promise.resolve(false); }
    if (pass !== confirm) { showUnlockError("Las contraseñas no coinciden."); return Promise.resolve(false); }
    if (Date.now() < state.unlockWaitUntil) { updateUnlockCooldown(); return Promise.resolve(false); }
    var info = detectStoredEncryption();
    if (info.enabled && !info.account) {
      showUnlockError("Primero desbloquea la copia local existente; no se sobrescribe nada.");
      return Promise.resolve(false);
    }
    if (!state.data || !state.settings) loadAll();
    var rememberEl = document.getElementById("unlock-remember");
    var remember = rememberEl ? Boolean(rememberEl.checked) : false;
    var salt = bytesToBase64(secureRandomBytes(16));
    var iter = 600000;
    var btn = document.getElementById("unlock-submit");
    if (btn) btn.disabled = true;
    return drive.deriveVaultKey(pass, salt, iter, user, false).then(function (key) {
      accountKey = key;
      accountUser = user;
      accountSalt = salt;
      accountIter = iter;
      accountRemember = remember;
      keyMode = "account";
      lastLocalUpdatedAt = Date.now();
      state.locked = false;
      saveData();
      saveSettings();
      return waitForSaves();
    }).then(function () {
      appReadyForSync = true;
      hideLockScreen();
      switchTab("panel");
      resetAutoLock();
      requestPersistStorage();
      var upload = drive.isLinked() ? drive.syncNow(true) : Promise.resolve();
      return upload.then(function () { return finishAccountSession(remember, lastLocalUpdatedAt); });
    }).then(function () {
      if (btn) btn.disabled = false;
      showToast("Cuenta creada. Tus datos siguen intactos y ya están cifrados.", "ok");
      return true;
    }).catch(function () {
      if (btn) btn.disabled = false;
      showUnlockError("No se pudo crear la cuenta. No se ha borrado nada.");
      return false;
    });
  }

  function tryRestoreAccountSession(info) {
    var drive = driveModule();
    if (!drive || localStorage.getItem(SESSION_LOCKED_KEY) === "1") return;
    drive.sessionLoad().then(function (session) {
      if (!session || !session.key) return;
      var user = normalizeAccountUser(session.user);
      var dataPromise = info.dataAccount ? drive.decryptPayload(info.dataAccount, session.key, user, "state") : Promise.resolve(null);
      var settingsPromise = info.settingsAccount ? drive.decryptPayload(info.settingsAccount, session.key, user, "settings").catch(function () { return null; }) : Promise.resolve(null);
      return Promise.all([dataPromise, settingsPromise]).then(function (values) {
        accountKey = session.key;
        accountUser = user;
        accountSalt = session.salt || (info.accountEnv ? info.accountEnv.salt : "");
        accountIter = parseInt(session.iter, 10) || 600000;
        accountRemember = true;
        accountPersistent = true;
        lastLocalUpdatedAt = accountUpdatedAtFromEnvelopes(info);
        finishUnlock(dataValueOrEmpty(values[0]), values[1], false, "account", session.key, accountSalt, null);
        appReadyForSync = true;
        requestPersistStorage();
        if (drive.isLinked()) drive.scheduleSync(1200);
        showToast("Sesión recordada en este navegador.", "ok");
      });
    }).catch(function () {});
  }

  /* ---------- Controles de Drive en Ajustes ---------- */
  function driveAccountBriefHTML() {
    var drive = driveModule();
    if (!drive || !drive.isLinked()) return briefText("Local · sin Drive");
    return briefText(accountUser ? "Conectado · " + accountUser : "Conectado");
  }

  function buildDriveAccountHTML() {
    var drive = driveModule();
    var configured = drive && drive.isConfigured();
    var available = drive && drive.canUseDrive();
    var linked = drive && drive.isLinked();
    var meta = drive ? drive.readMeta() : { lastSyncAt: 0, pendingSync: false };
    var last = meta.lastSyncAt ? new Date(meta.lastSyncAt).toLocaleString() : "Todavía no hay sincronización";
    return '<div class="drive-account">' +
      '<div class="drive-account-status">' +
        '<span class="drive-account-state">' + (linked ? "Drive conectado" : "Solo en este navegador") + '</span>' +
        '<span class="field-hint">' + (accountUser ? "Cuenta: " + escapeHTML(accountUser) : "Sin cuenta de RentOS activa") + "</span>" +
        '<span class="field-hint">Última copia: ' + escapeHTML(last) + (meta.pendingSync ? " · cambios pendientes" : "") + "</span>" +
      "</div>" +
      '<div class="toolbar drive-account-actions">' +
        '<button type="button" class="btn btn-sm btn-secondary" data-action="drive-connect">' + (linked ? "Reconectar Drive" : "Conectar Drive") + "</button>" +
        (linked ? '<button type="button" class="btn btn-sm btn-secondary" data-action="drive-sync">Sincronizar ahora</button>' +
          '<button type="button" class="btn btn-sm btn-ghost" data-action="drive-unlink">Desvincular Drive</button>' : "") +
      "</div>" +
      (accountKey
        ? '<label class="check-row settings-check"><input type="checkbox" data-change="account-remember"' + ((accountRemember || (drive && drive.readMeta().remember)) ? " checked" : "") + "><span>Mantener sesión iniciada en este navegador</span></label>" +
          '<div class="toolbar">' +
            '<button type="button" class="btn btn-sm btn-secondary" data-action="account-change">Cambiar contraseña / usuario</button>' +
            '<button type="button" class="btn btn-sm btn-ghost btn-ghost-danger" data-action="account-logout">Cerrar sesión en este navegador</button>' +
          "</div>"
        : "") +
      (!configured
        ? '<p class="field-hint">Falta configurar <code>CLIENT_ID</code> en <code>drive.js</code>. La app sigue funcionando en local.</p>'
        : (!available ? '<p class="field-hint">Drive necesita HTTPS (o localhost) y Web Crypto. En <code>file://</code> se usa solo el modo local.</p>' : "")) +
    "</div>";
  }

  function resumeDriveEntry() {
    var drive = driveModule();
    if (!drive) return;
    accountNoticeText = "Sesión de Drive recordada. Reconectando…";
    setLockAccountMode("connect");
    drive.trySilentRenew().then(function (token) {
      if (!token) {
        accountNoticeText = "Sesión de Drive expirada. Pulsa Reconectar.";
        setLockAccountMode("connect");
        updateDriveIndicator("reconnect");
        return null;
      }
      updateDriveIndicator("ok");
      return drive.findFile().then(function (file) {
        if (!file) {
          accountNoticeText = "No hay datos en Drive: crea tu cuenta y subiremos los de este navegador.";
          setLockAccountMode("create");
          return null;
        }
        return drive.downloadFile(file.id).then(function (text) {
          var parsed = drive.parseVaultFile(text);
          pendingDriveVault = { vault: parsed.vault, updatedAt: parsed.updatedAt, fileId: file.id };
          accountNoticeText = "Inicia sesión para descifrar la copia de Drive.";
          setLockAccountMode("unlock");
        });
      });
    }).catch(function () {
      accountNoticeText = "No se pudo comprobar Drive. Pulsa Reconectar.";
      setLockAccountMode("connect");
      updateDriveIndicator("reconnect");
    });
  }

  function handleDriveStatusClick() {
    var drive = driveModule();
    if (!drive) { openSettingsModal("data"); return; }
    var label = document.getElementById("drive-indicator-label");
    var text = label ? label.textContent : "";
    if (text === "Reconectar") {
      drive.connect().then(function () {
        updateDriveIndicator("ok");
        return drive.syncNow(true);
      }).catch(function () { showToast("No se pudo reconectar Drive.", "warn"); });
      return;
    }
    if (drive.isLinked()) {
      drive.syncNow(true).then(function (res) {
        var msg = res.status === "pulled" ? "Datos actualizados desde Drive."
          : (res.status === "pushed" ? "Copia subida a Drive." : "Drive al día.");
        showToast(msg, res.status === "error" ? "warn" : "ok");
      });
      return;
    }
    openSettingsModal("data");
  }

  function connectDriveFromLock() {
    var drive = driveModule();
    if (!drive || !drive.canUseDrive()) {
      showUnlockError("Drive no está disponible aquí. Puedes seguir en local.");
      return;
    }
    drive.connect().then(function () {
      return drive.findFile();
    }).then(function (file) {
      if (!file) {
        accountNoticeText = "No hay datos en Drive: crea tu cuenta y subiremos los de este navegador.";
        setLockAccountMode("create");
        return null;
      }
      return drive.downloadFile(file.id).then(function (text) {
        var parsed = drive.parseVaultFile(text);
        pendingDriveVault = { vault: parsed.vault, updatedAt: parsed.updatedAt, fileId: file.id };
        accountNoticeText = "Inicia sesión para descifrar la copia de Drive.";
        setLockAccountMode("unlock");
      });
    }).catch(function () {
      showUnlockError("No se pudo conectar con Drive. Puedes seguir usando RentOS en local.");
    });
  }

  function useLocalFromConnect() {
    var info = detectStoredEncryption();
    if (info.enabled) {
      if (info.account) {
        prepareAccountLockScreen(info);
      } else {
        showLockScreen("");
        setLockAccountMode("local");
      }
      return;
    }
    var drive = driveModule();
    if (drive) drive.writeMeta({ skipDriveEntry: true });
    hideLockScreen();
    loadAll();
    syncPanicFlag();
    applySystemThemePreference();
    applySettingsToDOM();
    switchTab("panel");
    appReadyForSync = true;
  }

  function connectDriveFromSettings() {
    var drive = driveModule();
    if (!drive) return;
    drive.writeMeta({ skipDriveEntry: false });
    drive.connect().then(function () {
      updateDriveIndicator("ok");
      if (state.settingsOpen) renderSettingsKeepingScroll();
      showToast("Drive conectado.", "ok");
    }).catch(function () {
      showToast("No se pudo conectar Drive. Revisa CLIENT_ID y la conexión.", "warn");
    });
  }

  function syncDriveFromSettings() {
    var drive = driveModule();
    if (!drive) return;
    drive.syncNow(true).then(function (res) {
      if (state.settingsOpen) renderSettingsKeepingScroll();
      showToast(res.status === "pulled" ? "Datos actualizados desde Drive."
        : (res.status === "pushed" ? "Copia subida a Drive." : "Drive al día."), res.status === "error" ? "warn" : "ok");
    });
  }

  function unlinkDriveFromSettings() {
    var drive = driveModule();
    if (!drive) return;
    drive.disconnect();
    if (state.settingsOpen) renderSettingsKeepingScroll();
    showToast("Drive desvinculado. Tus datos siguen en este navegador.", "info");
  }

  function logoutAccountFromSettings() {
    var drive = driveModule();
    Promise.resolve(drive ? drive.sessionClear() : null).then(function () {
      accountRemember = false;
      accountPersistent = false;
      try { localStorage.setItem(SESSION_LOCKED_KEY, "1"); } catch (e) {}
      closeModal();
      lockApp(false);
      prepareAccountLockScreen(detectStoredEncryption());
      showToast("Sesión cerrada en este navegador.", "info");
    });
  }

  function openChangeAccountModal() {
    if (!accountKey) { showToast("Inicia sesión primero.", "warn"); return; }
    openModal({
      title: "Cambiar contraseña o usuario",
      size: "sm",
      className: "modal-account-change",
      body:
        '<form id="account-change-form" data-submit="account-change" novalidate>' +
          '<div class="form-grid">' +
            '<div class="field col-span-full">' +
              '<label class="field-label" for="acct-current">Contraseña actual</label>' +
              '<input id="acct-current" class="input" type="password" autocomplete="current-password" required>' +
            "</div>" +
            '<div class="field col-span-full">' +
              '<label class="field-label" for="acct-user">Usuario</label>' +
              '<input id="acct-user" class="input" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" value="' + escapeAttr(accountUser) + '" required>' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="acct-new">Nueva contraseña</label>' +
              '<input id="acct-new" class="input" type="password" autocomplete="new-password" required>' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="acct-confirm">Repite la nueva</label>' +
              '<input id="acct-confirm" class="input" type="password" autocomplete="new-password" required>' +
            "</div>" +
          "</div>" +
          '<p class="field-hint">Se vuelve a cifrar tu bóveda con la nueva clave. No hay recuperación por correo.</p>' +
        "</form>",
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>' +
          '<button type="submit" form="account-change-form" class="btn btn-primary">' + icon("check", 15) + "<span>Guardar</span></button>" +
        "</div>"
    });
  }

  function changeAccountCredentials() {
    var drive = driveModule();
    var current = readFieldValue("acct-current");
    var newUser = normalizeAccountUser(readFieldValue("acct-user"));
    var newPass = readFieldValue("acct-new");
    var confirm = readFieldValue("acct-confirm");
    if (!accountKey || !drive) { showToast("Inicia sesión primero.", "warn"); return; }
    if (!newUser) { showToast("Escribe un usuario.", "danger"); return; }
    if (passwordLength(newPass) < 10) { showToast("Usa una contraseña de 10 caracteres o más.", "danger"); return; }
    if (newPass !== confirm) { showToast("Las contraseñas no coinciden.", "danger"); return; }
    var info = detectStoredEncryption();
    if (!info.dataAccount) { showToast("No hay bóveda local que cambiar.", "warn"); return; }
    drive.deriveVaultKey(current, info.dataAccount.salt, info.dataAccount.iter, accountUser, false).then(function (currentKey) {
      return drive.decryptPayload(info.dataAccount, currentKey, accountUser, "state");
    }).then(function () {
      var salt = bytesToBase64(secureRandomBytes(16));
      return drive.deriveVaultKey(newPass, salt, 600000, newUser, false).then(function (key) {
        accountKey = key;
        accountUser = newUser;
        accountSalt = salt;
        accountIter = 600000;
        lastLocalUpdatedAt = Date.now();
        saveData();
        saveSettings();
        return waitForSaves();
      });
    }).then(function () {
      if (!accountPersistent) return null;
      return drive.sessionSave(accountKey, { user: accountUser, salt: accountSalt, iter: accountIter, remember: true });
    }).then(function () {
      closeModal();
      showToast("Cuenta actualizada. La próxima vez usa el nuevo usuario y la nueva contraseña.", "ok");
      if (drive.isLinked()) drive.syncNow(true);
    }).catch(function () {
      showToast("No se pudo cambiar. Comprueba la contraseña actual.", "danger");
    });
  }

  var settingsSaveTimer = 0;
  function scheduleSettingsSave() {
    if (!window.requestAnimationFrame || !window.setTimeout) { saveSettings(); return; }
    if (settingsSaveTimer) window.clearTimeout(settingsSaveTimer);
    settingsSaveTimer = window.setTimeout(saveSettings, 350);
  }
  function flushSettingsSave() {
    if (!settingsSaveTimer) return;
    window.clearTimeout(settingsSaveTimer);
    settingsSaveTimer = 0;
    saveSettings();
  }

  function waitForSaves() {
    return saveQueue.then(function () { return null; }, function () { return null; });
  }

  /* ---------- Auditoría encadenada (SHA-256) ---------- */
  var AUDIT_PENDING_KEY = "rentos_audit_pending";

  function sha256Hex(text) {
    if (!cryptoAvailable()) return Promise.reject(new Error("Sin Web Crypto."));
    return window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text))).then(function (buf) {
      var arr = new Uint8Array(buf);
      var out = "";
      for (var i = 0; i < arr.length; i++) out += ("0" + arr[i].toString(16)).slice(-2);
      return out;
    });
  }

  function auditEntryPayload(entry) {
    return JSON.stringify({ t: entry.t, type: entry.type, prevHash: entry.prevHash });
  }

  function appendAudit(type) {
    if (!state.settings) return;
    var cleanType = String(type || "").replace(/[^a-z_]/gi, "").slice(0, 40);
    if (!cleanType) return;
    auditQueue = auditQueue.then(function () {
      if (!state.settings) return null;
      var log = Array.isArray(state.settings.auditLog) ? state.settings.auditLog.slice() : [];
      var prev = log.length ? log[log.length - 1].hash : "0".repeat(64);
      var entry = { t: Date.now(), type: cleanType, prevHash: prev, hash: "" };
      return sha256Hex(auditEntryPayload(entry)).then(function (hash) {
        entry.hash = hash;
        log.push(entry);
        if (log.length > 200) log = log.slice(log.length - 200);
        if (state.settings) {
          state.settings.auditLog = log;
          saveSettings();
        }
      });
    }).catch(function () {});
  }

  function appendPendingAudit(type) {
    var cleanType = String(type || "").replace(/[^a-z_]/gi, "").slice(0, 40);
    if (!cleanType) return;
    try {
      var raw = localStorage.getItem(AUDIT_PENDING_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) arr = [];
      arr.push({ t: Date.now(), type: cleanType });
      if (arr.length > 50) arr = arr.slice(-50);
      localStorage.setItem(AUDIT_PENDING_KEY, JSON.stringify(arr));
    } catch (e) {}
  }

  function drainPendingAudit() {
    try {
      var raw = localStorage.getItem(AUDIT_PENDING_KEY);
      if (!raw) return;
      var arr = JSON.parse(raw);
      localStorage.removeItem(AUDIT_PENDING_KEY);
      if (Array.isArray(arr)) {
        arr.slice(-50).forEach(function (item) {
          if (item && item.type) appendAudit(item.type);
        });
      }
    } catch (e) {}
  }

  function performPanicWipe(reason) {
    try {
      localStorage.removeItem(STORAGE_DATA_KEY);
      localStorage.removeItem(STORAGE_SETTINGS_KEY);
      localStorage.removeItem(KEYRING_KEY);
      localStorage.removeItem(UNLOCK_GUARD_KEY);
      localStorage.removeItem(AUDIT_PENDING_KEY);
      localStorage.removeItem(PANIC_FLAG_KEY);
      localStorage.removeItem(WEBAUTHN_FLAG_KEY);
      localStorage.removeItem("rentos_lock_signal");
    } catch (e) {}
    try {
      sessionStorage.removeItem(UNLOCK_GUARD_KEY);
      sessionStorage.clear();
    } catch (e) {}
    try {
      if (window.indexedDB && typeof window.indexedDB.databases === "function") {
        window.indexedDB.databases().then(function (dbs) {
          (dbs || []).forEach(function (db) {
            if (db && /^rentos/i.test(String(db.name || ""))) {
              window.indexedDB.deleteDatabase(db.name);
            }
          });
        }).catch(function () {});
      }
    } catch (e) {}
    cryptoKey = null;
    cryptoSalt = null;
    keyMode = "none";
    keyringCache = null;
    state.data = createEmptyData();
    state.settings = createDefaultSettings();
    state.storageBlocked = false;
    state.dataBlocked = false;
    state.settingsBlocked = false;
    state.staffMode = false;
    document.body.classList.remove("is-staff-mode");
    closeModal();
    applySettingsToDOM();
    switchTab("panel");
    updateLockIndicator();
    if (reason === "auto" && window.location && typeof window.location.reload === "function") {
      window.location.reload();
      return;
    }
    showToast("Todos los datos locales se han borrado.", "info");
  }

  function buildStaffPinVerifier(pin) {
    var salt = secureRandomBytes(16);
    var iv = secureRandomBytes(CRYPTO_META.ivBytes);
    var iter = CRYPTO_META.iter;
    return deriveCryptoKey(pin, salt, iter).then(function (kek) {
      return window.crypto.subtle.encrypt(
        { name: "AES-GCM", iv: iv, additionalData: aadV2("staff", iter), tagLength: 128 },
        kek,
        new TextEncoder().encode("rentos-staff-v1")
      ).then(function (cipher) {
        return {
          iter: iter,
          salt: bytesToBase64(salt),
          iv: bytesToBase64(iv),
          ct: bytesToBase64(new Uint8Array(cipher))
        };
      });
    });
  }

  function checkStaffPin(pin, verifier) {
    if (!verifier) return Promise.resolve(false);
    var salt = base64ToBytes(verifier.salt);
    var iv = base64ToBytes(verifier.iv);
    var ct = base64ToBytes(verifier.ct);
    return deriveCryptoKey(pin, salt, verifier.iter).then(function (kek) {
      return window.crypto.subtle.decrypt(
        { name: "AES-GCM", iv: iv, additionalData: aadV2("staff", verifier.iter), tagLength: 128 },
        kek,
        ct
      );
    }).then(function (plain) {
      var bytes = new Uint8Array(plain);
      var text = new TextDecoder().decode(bytes);
      bytes.fill(0);
      return text === "rentos-staff-v1";
    }).catch(function () {
      return false;
    });
  }

  function openPinModal(mode) {
    var isNew = mode === "create" || mode === "change";
    var needsCurrent = mode !== "create";
    var title = mode === "create" ? "Crear PIN de Staff"
      : mode === "change" ? "Cambiar PIN de Staff"
      : mode === "remove" ? "Quitar PIN de Staff"
      : mode === "exit" ? "Salir de modo Staff"
      : "Entrar en modo Staff";
    openModal({
      title: title,
      size: "sm",
      className: "modal-password",
      body:
        '<form id="staff-pin-form" data-submit="staff-' + mode + '" novalidate>' +
          (needsCurrent
            ? '<div class="field"><label class="field-label" for="staff-current">PIN actual</label>' +
              '<input id="staff-current" class="input tabular" type="password" inputmode="numeric" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="12" required></div>'
            : "") +
          (isNew
            ? '<div class="field"><label class="field-label" for="staff-new">Nuevo PIN (4–12 dígitos)</label>' +
              '<input id="staff-new" class="input tabular" type="password" inputmode="numeric" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="12" required></div>' +
              '<div class="field"><label class="field-label" for="staff-confirm">Repite el PIN</label>' +
              '<input id="staff-confirm" class="input tabular" type="password" inputmode="numeric" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="12" required></div>'
            : "") +
          '<p class="field-hint">El PIN se guarda derivado con PBKDF2 y sal independiente; nunca en claro.</p>' +
        "</form>",
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>' +
          '<button type="submit" form="staff-pin-form" class="btn btn-primary">' + icon("check", 15) + "<span>Guardar</span></button>" +
        "</div>"
    });
  }

  var auditVerifyCache = null;

  function auditLogFingerprint() {
    var log = (state.settings && Array.isArray(state.settings.auditLog)) ? state.settings.auditLog : [];
    var last = log.length ? log[log.length - 1] : null;
    return log.length + ":" + (last ? String(last.hash || "") + ":" + String(last.t || "") : "");
  }

  function paintAuditVerifyResult(result) {
    var auditStatus = document.getElementById("audit-status");
    var msg = result.empty
      ? "Sin eventos que verificar."
      : (result.ok ? "Cadena íntegra · " + result.count + " eventos." : "La cadena no cuadra: puede haber líneas modificadas o borradas.");
    if (auditStatus) auditStatus.textContent = msg;
    var diagAudit = document.getElementById("diag-audit");
    if (diagAudit) diagAudit.textContent = msg;
    var diagBadge = document.getElementById("diag-audit-badge");
    if (diagBadge) {
      diagBadge.textContent = result.ok ? "OK" : "Aviso";
      diagBadge.className = "badge " + (result.ok ? "badge-ok" : "badge-warn");
    }
    showToast(msg, result.ok ? "ok" : "danger");
  }

  function verifyAuditChain() {
    if (!state.settings) return Promise.resolve({ ok: false, reason: "Sin ajustes." });
    var log = Array.isArray(state.settings.auditLog) ? state.settings.auditLog : [];
    if (!log.length) return Promise.resolve({ ok: true, empty: true, count: 0 });
    var chain = Promise.resolve(true);
    log.forEach(function (entry, idx) {
      chain = chain.then(function (prevOk) {
        if (!prevOk) return false;
        var expectedPrev = idx === 0 ? entry.prevHash : log[idx - 1].hash;
        if (entry.prevHash !== expectedPrev) return false;
        return sha256Hex(auditEntryPayload(entry)).then(function (h) { return h === entry.hash; });
      });
    });
    return chain.then(function (okResult) { return { ok: okResult, count: log.length }; })
      .catch(function () { return { ok: false, count: log.length, reason: "No se pudo verificar." }; });
  }

  function loadAll() {
    var rawS = safeGetItem(STORAGE_SETTINGS_KEY);
    var rawD = safeGetItem(STORAGE_DATA_KEY);
    var sParsed = rawS ? safeJsonParse(rawS) : { ok: true, value: null };
    var dParsed = rawD ? safeJsonParse(rawD) : { ok: true, value: null };
    var settingsBlocked = false;
    var dataBlocked = false;

    if (rawS && (!sParsed.ok || !isPlainObject(sParsed.value))) {
      settingsBlocked = true;
      state.settings = createDefaultSettings();
    } else if (sParsed.value !== null && sParsed.value !== undefined) {
      state.settings = sanitizeSettings(sParsed.value);
    } else {
      state.settings = createDefaultSettings();
    }

    if (rawD && (!dParsed.ok || !isPlainObject(dParsed.value))) {
      dataBlocked = true;
      state.data = createEmptyData();
    } else if (dParsed.value !== null && dParsed.value !== undefined) {
      state.data = sanitizeData(dParsed.value, false);
    } else {
      state.data = createSampleData();
      if (!dataBlocked) saveData();
    }

    state.dataBlocked = dataBlocked;
    state.settingsBlocked = settingsBlocked;
    state.storageBlocked = dataBlocked || settingsBlocked;
    if (state.storageBlocked) {
      showToast("No se han podido leer tus datos guardados. No se ha borrado nada.", "danger");
    }
  }

  function passwordLength(pw) {
    var s = String(pw || "");
    return typeof Array.from === "function" ? Array.from(s).length : s.length;
  }

  function estimatePasswordStrength(pw) {
    var s = String(pw || "");
    if (!s) return { score: 0, label: "Usa 12 caracteres o más, mejor una frase larga.", entropy: 0 };
    var classes = 0;
    if (/[a-z]/.test(s)) classes++;
    if (/[A-Z]/.test(s)) classes++;
    if (/[0-9]/.test(s)) classes++;
    if (/[^A-Za-z0-9]/.test(s)) classes++;
    var charset = classes <= 1 ? 26 : (classes === 2 ? 52 : (classes === 3 ? 72 : 95));
    var entropy = s.length * Math.log2(charset);
    var lower = s.toLowerCase();
    var penalty = 0;
    ["123456", "password", "contraseña", "qwerty", "abc123", "111111", "000000", "iloveyou", "admin", "welcome", "rentos"].forEach(function (w) {
      if (lower.indexOf(w) !== -1) penalty += 25;
    });
    if (/(.)\1{2,}/.test(s)) penalty += 15;
    if (/^(?:0123|1234|abcd)/i.test(s)) penalty += 10;
    var score = entropy >= 90 && penalty < 20 ? 4 : (entropy >= 70 && penalty < 20 ? 3 : (entropy >= 50 && penalty < 30 ? 2 : (entropy >= 30 ? 1 : 0)));
    if (penalty >= 40) score = Math.min(score, 1);
    var labels = ["Muy débil", "Débil", "Aceptable", "Fuerte", "Muy fuerte"];
    return { score: score, label: labels[score] + " · ~" + Math.round(entropy) + " bits estimados", entropy: Math.round(entropy) };
  }

  function readFieldValue(id) {
    var el = document.getElementById(id);
    return el ? String(el.value || "") : "";
  }

  function showUnlockError(message) {
    var el = document.getElementById("unlock-error");
    if (el) el.textContent = message || "";
  }

  function updateUnlockCooldown() {
    if (unlockTimer) { window.clearTimeout(unlockTimer); unlockTimer = null; }
    var btn = document.getElementById("unlock-submit");
    var remaining = Math.max(0, Math.ceil((state.unlockWaitUntil - Date.now()) / 1000));
    if (btn) btn.disabled = remaining > 0;
    if (remaining > 0) {
      showUnlockError("Espera " + remaining + " s antes de volver a intentarlo.");
      if (typeof window.setTimeout === "function") unlockTimer = window.setTimeout(updateUnlockCooldown, 1000);
    }
  }

  function readUnlockGuard() {
    try {
      var parsed = safeJsonParse(localStorage.getItem(UNLOCK_GUARD_KEY));
      if (parsed.ok && isPlainObject(parsed.value)) {
        return {
          failures: Math.max(0, Math.min(20, parseInt(parsed.value.failures, 10) || 0)),
          until: Math.max(0, Math.min(Date.now() + 3600000, parseInt(parsed.value.until, 10) || 0))
        };
      }
    } catch (e) {}
    return { failures: 0, until: 0 };
  }

  function writeUnlockGuard() {
    try {
      localStorage.setItem(UNLOCK_GUARD_KEY, JSON.stringify({ failures: state.unlockAttempts, until: state.unlockWaitUntil }));
    } catch (e) {}
  }

  function clearUnlockGuard() {
    try {
      localStorage.removeItem(UNLOCK_GUARD_KEY);
    } catch (e) {}
  }

  function restoreUnlockGuard() {
    var guard = readUnlockGuard();
    state.unlockAttempts = guard.failures;
    state.unlockWaitUntil = guard.until;
  }

  function registerUnlockFailure(message) {
    appendPendingAudit("unlock_failed");
    state.unlockAttempts++;
    if (state.unlockAttempts >= 10 && safeGetItem(PANIC_FLAG_KEY) === "1") {
      performPanicWipe("auto");
      return;
    }
    var wait = 0;
    if (state.unlockAttempts >= 3) {
      var delays = [5, 15, 30, 60, 300, 900];
      wait = delays[Math.min(state.unlockAttempts - 3, delays.length - 1)];
      state.unlockWaitUntil = Date.now() + wait * 1000;
    }
    writeUnlockGuard();
    showUnlockError((message || "Contraseña incorrecta.") + (wait ? " Espera " + wait + " s." : ""));
    updateUnlockCooldown();
  }

  function showLockScreen(message) {
    state.locked = true;
    var app = document.getElementById("app-shell");
    if (app) app.hidden = true;
    var ls = document.getElementById("lock-screen");
    if (ls) ls.hidden = false;
    showUnlockError(message || "");
    var inp = document.getElementById("unlock-password");
    if (inp) {
      inp.value = "";
      if (typeof inp.focus === "function") inp.focus({ preventScroll: true });
    }
    updateLockScreenExtras();
    updateUnlockCooldown();
  }

  function hideLockScreen() {
    state.locked = false;
    if (unlockTimer) {
      window.clearTimeout(unlockTimer);
      unlockTimer = null;
    }
    var app = document.getElementById("app-shell");
    if (app) app.hidden = false;
    var ls = document.getElementById("lock-screen");
    if (ls) ls.hidden = true;
    showUnlockError("");
  }

  function finishUnlock(dataValue, settingsValue, blocked, mode, key, salt, keyring) {
    cryptoKey = key;
    cryptoSalt = salt || null;
    keyMode = mode;
    keyringCache = keyring || null;
    state.data = dataValue !== null && dataValue !== undefined ? sanitizeData(dataValue, false) : createEmptyData();
    state.settings = settingsValue !== null && settingsValue !== undefined ? sanitizeSettings(settingsValue) : createDefaultSettings();
    state.storageBlocked = blocked;
    state.dataBlocked = blocked;
    state.settingsBlocked = blocked;
    state.unlockAttempts = 0;
    state.unlockWaitUntil = 0;
    clearUnlockGuard();
    syncPanicFlag();
    hideLockScreen();
    applySystemThemePreference();
    applySettingsToDOM();
    switchTab("panel");
    updateLockIndicator();
    resetAutoLock();
    appendAudit("unlock");
    drainPendingAudit();
    showToast(blocked ? "Datos abiertos, pero una parte no se pudo leer. No se ha borrado nada." : "Datos desbloqueados.", blocked ? "warn" : "ok");
    return true;
  }

  function unlockWithKeyring(password, info) {
    var kr = info.keyring;
    var salt = base64ToBytes(kr.password.salt);
    return deriveCryptoKey(password, salt, kr.iter).then(function (kek) {
      return unwrapDEKRaw(kek, kr.password, "dek-password", kr.iter);
    }).then(function (rawDek) {
      return importDEKRaw(rawDek).then(function (dek) {
        rawDek.fill(0);
        var dataPromise = info.dataEnv
          ? (info.dataEnv.__rentosEnc === 2
              ? decryptV2(dek, info.dataEnv)
              : decryptEnvelope(info.dataEnv, password).then(function (res) { return res.value; }))
          : Promise.resolve(null);
        return dataPromise.then(function (dataValue) {
          var settingsPromise = info.settingsEnv
            ? (info.settingsEnv.__rentosEnc === 2
                ? decryptV2(dek, info.settingsEnv)
                : decryptEnvelope(info.settingsEnv, password).then(function (res) { return res.value; }))
            : Promise.resolve(null);
          return settingsPromise.catch(function () { return null; }).then(function (settingsValue) {
            var blocked = false;
            if (dataValue === null) {
              var rawD = safeGetItem(STORAGE_DATA_KEY);
              if (rawD) {
                var pd = safeJsonParse(rawD);
                if (pd.ok && isPlainObject(pd.value)) dataValue = pd.value;
                else blocked = true;
              }
            }
            if (settingsValue === null) {
              var rawS = safeGetItem(STORAGE_SETTINGS_KEY);
              if (rawS) {
                var ps = safeJsonParse(rawS);
                if (ps.ok && isPlainObject(ps.value)) settingsValue = ps.value;
                else blocked = true;
              }
            }
            return finishUnlock(dataValue, settingsValue, blocked, "v2", dek, null, kr);
          });
        });
      }).catch(function (err) {
        rawDek.fill(0);
        throw err;
      });
    });
  }

  function performUnlock(password) {
    if (accountMode === "create") return createAccountFromForm();
    if (accountMode === "connect") return Promise.resolve(false);
    var info = detectStoredEncryption();
    if (!info.enabled && !pendingDriveVault) { hideLockScreen(); return Promise.resolve(true); }
    if (info.corrupt) {
      showUnlockError("No se pueden leer los datos cifrados. No se ha borrado nada.");
      return Promise.resolve(false);
    }
    if (!cryptoAvailable()) {
      showUnlockError("Este navegador no puede descifrar aquí. Abre la app en local o por HTTPS.");
      return Promise.resolve(false);
    }
    if (!password) {
      showUnlockError("Escribe tu contraseña.");
      return Promise.resolve(false);
    }
    if (Date.now() < state.unlockWaitUntil) {
      updateUnlockCooldown();
      return Promise.resolve(false);
    }
    var btn = document.getElementById("unlock-submit");
    if (btn) btn.disabled = true;

    if (info.account || pendingDriveVault) {
      return unlockWithAccount(password, info).then(function (result) {
        if (btn && Date.now() >= state.unlockWaitUntil) btn.disabled = false;
        return result;
      });
    }

    if (info.keyring) {
      return unlockWithKeyring(password, info).catch(function () {
        registerUnlockFailure();
        return false;
      }).then(function (result) {
        if (btn && Date.now() >= state.unlockWaitUntil) btn.disabled = false;
        return result;
      });
    }

    var chain = info.dataEnv ? decryptEnvelope(info.dataEnv, password) : Promise.resolve(null);
    return chain.then(function (dataRes) {
      var key = dataRes ? dataRes.key : null;
      var salt = dataRes ? dataRes.salt : null;
      var settingsPromise;
      var settingsFailed = false;
      if (info.settingsEnv) {
        if (key && info.dataEnv && info.settingsEnv.salt === info.dataEnv.salt) {
          settingsPromise = decryptEnvelopeWithKey(info.settingsEnv, key).then(function (value) { return { value: value }; });
        } else {
          settingsPromise = decryptEnvelope(info.settingsEnv, password);
        }
        settingsPromise = settingsPromise.catch(function (err) {
          if (dataRes) { settingsFailed = true; return null; }
          throw err;
        });
      } else {
        settingsPromise = Promise.resolve(null);
      }
      return settingsPromise.then(function (settingsRes) {
        var finalKey = key || (settingsRes ? settingsRes.key : null);
        var finalSalt = salt || (settingsRes ? settingsRes.salt : null);
        var dataValue = dataRes ? dataRes.value : null;
        var settingsValue = settingsRes ? settingsRes.value : null;
        var blocked = settingsFailed;

        if (dataValue === null) {
          var rawD = safeGetItem(STORAGE_DATA_KEY);
          if (rawD) {
            var pd = safeJsonParse(rawD);
            if (pd.ok && isPlainObject(pd.value)) dataValue = pd.value;
            else blocked = true;
          }
        }
        if (settingsValue === null) {
          var rawS = safeGetItem(STORAGE_SETTINGS_KEY);
          if (rawS) {
            var ps = safeJsonParse(rawS);
            if (ps.ok && isPlainObject(ps.value)) settingsValue = ps.value;
            else blocked = true;
          }
        }

        cryptoKey = finalKey;
        cryptoSalt = finalSalt;
        keyMode = "legacy";
        keyringCache = null;
        state.data = dataValue !== null && dataValue !== undefined ? sanitizeData(dataValue, false) : createEmptyData();
        state.settings = settingsValue !== null && settingsValue !== undefined ? sanitizeSettings(settingsValue) : createDefaultSettings();
        state.storageBlocked = blocked;
        state.dataBlocked = blocked;
        state.settingsBlocked = blocked;
        state.unlockAttempts = 0;
        state.unlockWaitUntil = 0;
        clearUnlockGuard();
        hideLockScreen();
        applySettingsToDOM();
        switchTab("panel");
        updateLockIndicator();
        resetAutoLock();
        appendAudit("unlock");
        drainPendingAudit();
        showToast(blocked ? "Datos abiertos, pero una parte no se pudo leer. No se ha borrado nada." : "Datos desbloqueados.", blocked ? "warn" : "ok");
        if (!blocked) migrateLegacyEncryption(password);
        return true;
      });
    }).catch(function () {
      registerUnlockFailure();
      return false;
    }).then(function (result) {
      if (btn && Date.now() >= state.unlockWaitUntil) btn.disabled = false;
      return result;
    });
  }

  function lockApp(auto, noBroadcast) {
    if (!cryptoKey) return;
    if (!noBroadcast) broadcastLock();
    appendPendingAudit("lock");
    cryptoKey = null;
    cryptoSalt = null;
    accountKey = null;
    if (!auto) {
      try { localStorage.setItem(SESSION_LOCKED_KEY, "1"); } catch (e) {}
    }
    state.locked = true;
    state.data = createEmptyData();
    state.settings = null;
    state.pendingImport = null;
    state.resDraft = null;
    state.confirmCallback = null;
    state.clientsSearch = "";
    state.resTableSearch = "";
    state.expandedClients = Object.create(null);
    state.quickPayId = null;
    state.finEditingExpenseId = null;
    state.revealedSensitive = Object.create(null);
    state.staffMode = false;
    document.body.classList.remove("is-staff-mode");
    Object.keys(sensitiveTimers).forEach(function (k) {
      window.clearTimeout(sensitiveTimers[k]);
      delete sensitiveTimers[k];
    });
    setPrivacyMode(false);
    if (colorSaveTimer) {
      window.clearTimeout(colorSaveTimer);
      colorSaveTimer = null;
    }
    clearAutoLock();
    closeModal();
    ["panel", "calendario", "clientes", "propiedades", "finanzas"].forEach(function (tab) {
      var viewEl = document.getElementById("view-" + tab);
      if (viewEl) viewEl.textContent = "";
    });
    var globalSel = document.getElementById("global-prop-filter");
    if (globalSel) globalSel.textContent = "";
    var toastBox = document.getElementById("toast-container");
    if (toastBox) toastBox.textContent = "";
    showLockScreen(auto ? "Bloqueado por inactividad. Escribe tu contraseña." : "");
    if (keyMode === "account") prepareAccountLockScreen(detectStoredEncryption());
    else setLockAccountMode("local");
    updateLockIndicator();
  }

  function clearAutoLock() {
    if (autoLockTimer) {
      window.clearTimeout(autoLockTimer);
      autoLockTimer = null;
    }
  }

  function resetAutoLock() {
    clearAutoLock();
    if (!cryptoKey || state.locked) return;
    if (accountPersistent && !autoLockExplicit) return;
    if (typeof window.setTimeout !== "function") return;
    var minutes = state.settings ? safeFiniteNumber(state.settings.autoLockMinutes, 10, 1, 30) : 10;
    autoLockTimer = window.setTimeout(function () { lockApp(true); }, Math.max(1, minutes) * 60000);
  }

  function noteActivity() {
    if (cryptoKey && !state.locked) resetAutoLock();
  }

  function showPrivacyCurtain() {
    if (state.settings && state.settings.privacyCurtain === false) return;
    var curtain = document.getElementById("privacy-curtain");
    if (curtain && !curtain.hidden) return;
    lockTitleBackup = document.title;
    document.title = "RentOS";
    if (curtain) curtain.hidden = false;
  }

  function hidePrivacyCurtain() {
    var curtain = document.getElementById("privacy-curtain");
    if (curtain && curtain.hidden) return;
    document.title = lockTitleBackup || "RentOS";
    if (curtain) curtain.hidden = true;
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      flushSettingsSave();
      showPrivacyCurtain();
      if (state.settings && state.settings.lockOnVisibility && cryptoKey) lockApp(true);
    } else {
      hidePrivacyCurtain();
      noteActivity();
      var drive = driveModule();
      if (drive && drive.isLinked() && accountKey) drive.scheduleSync(600);
    }
  }

  function initLockChannel() {
    if (window.BroadcastChannel && typeof window.BroadcastChannel === "function") {
      try {
        lockChannel = new window.BroadcastChannel("rentos_lock");
        lockChannel.addEventListener("message", function (ev) {
          if (ev && ev.data && ev.data.type === "lock") lockApp(true, true);
        });
      } catch (e) {
        lockChannel = null;
      }
    }
    window.addEventListener("storage", function (ev) {
      if (ev && ev.key === "rentos_lock_signal" && ev.newValue) lockApp(true, true);
    });
  }

  function broadcastLock() {
    if (lockChannel) {
      try { lockChannel.postMessage({ type: "lock", t: Date.now() }); } catch (e) {}
      return;
    }
    try { localStorage.setItem("rentos_lock_signal", String(Date.now())); } catch (e) {}
  }

  function updateLockIndicator() {
    var btn = document.getElementById("lock-indicator");
    if (!btn) return;
    if (cryptoKey) btn.removeAttribute("hidden");
    else btn.setAttribute("hidden", "");
  }

  function webauthnAvailable() {
    var loc = window.location || {};
    var host = loc.hostname || "";
    var goodContext = loc.protocol === "https:" || host === "localhost" || host === "127.0.0.1";
    return goodContext && Boolean(window.PublicKeyCredential) && Boolean(navigator.credentials);
  }

  function updateLockScreenExtras() {
    var info = detectStoredEncryption();
    var recBtn = document.getElementById("recovery-unlock-btn");
    if (recBtn) recBtn.hidden = !(info.keyring && info.keyring.recovery);
    var waBtn = document.getElementById("webauthn-unlock-btn");
    if (waBtn) waBtn.hidden = !(webauthnAvailable() && safeGetItem(WEBAUTHN_FLAG_KEY) === "1");
  }

  function registerWebAuthnDevice() {
    if (!webauthnAvailable()) {
      showToast("Solo está disponible por HTTPS o en localhost, con un navegador compatible.", "warn");
      return;
    }
    var challenge = secureRandomBytes(32);
    var userId = secureRandomBytes(16);
    navigator.credentials.create({
      publicKey: {
        challenge: challenge,
        rp: { name: "RentOS", id: window.location.hostname },
        user: { id: userId, name: "rentos-local", displayName: "RentOS" },
        pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "preferred" },
        timeout: 60000,
        attestation: "none"
      }
    }).then(function () {
      safeSetItem(WEBAUTHN_FLAG_KEY, "1");
      updateLockScreenExtras();
      showToast("Dispositivo registrado para verificación local.", "ok");
    }).catch(function () {
      showToast("No se ha podido registrar este dispositivo.", "warn");
    });
  }

  function verifyDeviceWebAuthn() {
    if (!webauthnAvailable()) {
      showToast("Este dispositivo no permite la verificación aquí.", "warn");
      return;
    }
    navigator.credentials.get({
      publicKey: {
        challenge: secureRandomBytes(32),
        timeout: 60000,
        userVerification: "required"
      }
    }).then(function () {
      showUnlockError("");
      showToast("Dispositivo verificado. Escribe tu contraseña.", "ok");
      var inp = document.getElementById("unlock-password");
      if (inp && typeof inp.focus === "function") inp.focus({ preventScroll: true });
    }).catch(function () {
      showToast("No se ha podido verificar el dispositivo.", "warn");
    });
  }

  function activateProtection(password, createRecovery) {
    if (!requireCrypto() || protectionBusy) return;
    if (state.storageBlocked) { warnStorageBlocked(); return; }
    protectionBusy = true;
    createV2Material(password, state.data, state.settings, Boolean(createRecovery)).then(function (material) {
      if (!writeTripleAtomic(JSON.stringify(material.keyring), JSON.stringify(material.envs[0]), JSON.stringify(material.envs[1]))) {
        throw new Error("No se pudo guardar.");
      }
      cryptoKey = material.dek;
      cryptoSalt = null;
      keyMode = "v2";
      keyringCache = material.keyring;
      state.unlockAttempts = 0;
      state.unlockWaitUntil = 0;
      clearUnlockGuard();
      updateLockIndicator();
      resetAutoLock();
      appendAudit("protection_enabled");
      if (material.recoveryCode) {
        openRecoveryCodeModal(material.recoveryCode);
      } else if (!state.locked && state.settingsOpen) {
        renderSettingsKeepingScroll();
      }
      showToast("Contraseña activada. Tus datos quedan cifrados.", "ok");
    }).catch(function () {
      showToast("No se ha podido activar la contraseña. Tus datos siguen como estaban.", "danger");
    }).then(function () { protectionBusy = false; });
  }

  function createV2Material(password, dataValue, settingsValue, withRecovery) {
    var iter = state.settings ? safeChoice(parseInt(state.settings.kdfIterations, 10), [600000, 800000, 1000000], 600000) : 600000;
    var rawDek = secureRandomBytes(CRYPTO_META.dekBytes);
    var pwSalt = secureRandomBytes(CRYPTO_META.kekSaltBytes);
    var passwordWrap = null;
    var recoveryWrap = null;
    var recoveryCode = null;

    return deriveCryptoKey(password, pwSalt, iter).then(function (kek) {
      return wrapDEKRaw(kek, rawDek, "dek-password", iter);
    }).then(function (pwWrap) {
      pwWrap.salt = bytesToBase64(pwSalt);
      passwordWrap = pwWrap;
      if (!withRecovery) return null;
      recoveryCode = generateRecoveryCode();
      var recSalt = secureRandomBytes(CRYPTO_META.kekSaltBytes);
      return deriveCryptoKey(recoveryCode, recSalt, iter).then(function (recKek) {
        return wrapDEKRaw(recKek, rawDek, "dek-recovery", iter).then(function (wrap) {
          wrap.salt = bytesToBase64(recSalt);
          recoveryWrap = wrap;
          return wrap;
        });
      });
    }).then(function () {
      var keyring = {
        __rentosKeyring: KEYRING_VERSION,
        v: KEYRING_VERSION,
        alg: CRYPTO_META.alg,
        iter: iter,
        password: passwordWrap,
        recovery: recoveryWrap
      };
      return importDEKRaw(rawDek).then(function (dek) {
        return Promise.all([
          encryptV2(dek, dataValue, "state", iter),
          encryptV2(dek, settingsValue, "settings", iter)
        ]).then(function (envs) {
          rawDek.fill(0);
          return { keyring: keyring, envs: envs, dek: dek, recoveryCode: recoveryCode };
        });
      });
    }).catch(function (err) {
      rawDek.fill(0);
      throw err;
    });
  }

  function verifyKeyringPassword(password, keyring) {
    var kr = keyring || readStoredKeyring();
    if (!kr) return Promise.reject(new Error("No hay protección activa."));
    var salt = base64ToBytes(kr.password.salt);
    return deriveCryptoKey(password, salt, kr.iter).then(function (kek) {
      return unwrapDEKRaw(kek, kr.password, "dek-password", kr.iter);
    }).then(function (rawDek) {
      rawDek.fill(0);
      return true;
    });
  }

  function migrateLegacyEncryption(password) {
    if (protectionBusy || state.storageBlocked || state.locked || !state.settings || !state.data) return;
    protectionBusy = true;
    createV2Material(password, state.data, state.settings, false).then(function (material) {
      if (!writeTripleAtomic(JSON.stringify(material.keyring), JSON.stringify(material.envs[0]), JSON.stringify(material.envs[1]))) {
        throw new Error("No se pudo guardar.");
      }
      cryptoKey = material.dek;
      cryptoSalt = null;
      keyMode = "v2";
      keyringCache = material.keyring;
      updateLockIndicator();
      if (state.settingsOpen && !state.locked) renderSettingsKeepingScroll();
      showToast("Cifrado actualizado al formato nuevo.", "ok");
    }).catch(function () {
      // Se conserva el formato anterior y la clave de la sesión.
    }).then(function () { protectionBusy = false; });
  }

  function changeProtectionPassword(currentPw, newPw) {
    if (!requireCrypto() || protectionBusy) return;
    protectionBusy = true;
    waitForSaves().then(function () {
      if (keyMode === "v2" && keyringCache) {
        var kr = readStoredKeyring();
        if (!kr) throw new Error("No hay protección activa.");
        var salt = base64ToBytes(kr.password.salt);
        return deriveCryptoKey(currentPw, salt, kr.iter).then(function (kek) {
          return unwrapDEKRaw(kek, kr.password, "dek-password", kr.iter);
        }).then(function (rawDek) {
          var newSalt = secureRandomBytes(CRYPTO_META.kekSaltBytes);
          var newIter = safeChoice(parseInt(state.settings.kdfIterations, 10), [600000, 800000, 1000000], kr.iter);
          return deriveCryptoKey(newPw, newSalt, newIter).then(function (newKek) {
            return wrapDEKRaw(newKek, rawDek, "dek-password", newIter).then(function (newWrap) {
              newWrap.salt = bytesToBase64(newSalt);
              var nextKeyring = Object.assign({}, kr, { iter: newIter, password: newWrap });
              if (!safeSetItem(KEYRING_KEY, JSON.stringify(nextKeyring))) throw new Error("No se pudo guardar.");
              keyringCache = nextKeyring;
              rawDek.fill(0);
            });
          }).catch(function (err) {
            rawDek.fill(0);
            throw err;
          });
        });
      }
      // Formato antiguo: se verifica y se actualiza a v2 con la nueva contraseña.
      var envD = readStoredEnvelope(STORAGE_DATA_KEY);
      var envS = readStoredEnvelope(STORAGE_SETTINGS_KEY);
      var primary = envD || envS;
      if (!primary) throw new Error("No hay protección activa.");
      return decryptEnvelope(primary, currentPw).then(function () {
        return createV2Material(newPw, state.data, state.settings, false);
      }).then(function (material) {
        if (!writeTripleAtomic(JSON.stringify(material.keyring), JSON.stringify(material.envs[0]), JSON.stringify(material.envs[1]))) {
          throw new Error("No se pudo guardar.");
        }
        cryptoKey = material.dek;
        cryptoSalt = null;
        keyMode = "v2";
        keyringCache = material.keyring;
      });
    }).then(function () {
      updateLockIndicator();
      resetAutoLock();
      appendAudit("password_changed");
      if (!state.locked && state.settingsOpen) renderSettingsKeepingScroll();
      showToast("Contraseña cambiada.", "ok");
    }).catch(function () {
      showToast("No se ha podido cambiar: contraseña actual incorrecta o copia dañada.", "danger");
    }).then(function () { protectionBusy = false; });
  }

  function removeProtection(currentPw) {
    if (protectionBusy) return;
    protectionBusy = true;
    waitForSaves().then(function () {
      if (!cryptoKey) throw new Error("No hay protección activa.");
      if (keyMode === "v2" && keyringCache) {
        return verifyKeyringPassword(currentPw, keyringCache).then(function () {
          var prevKeyring = safeGetItem(KEYRING_KEY);
          var prevD = safeGetItem(STORAGE_DATA_KEY);
          var prevS = safeGetItem(STORAGE_SETTINGS_KEY);
          if (!prevKeyring) throw new Error("No hay protección activa.");
          if (!writePairAtomic(JSON.stringify(state.data), JSON.stringify(state.settings))) {
            throw new Error("No se pudo guardar.");
          }
          try {
            localStorage.removeItem(KEYRING_KEY);
          } catch (e) {
            restoreStoredKey(KEYRING_KEY, prevKeyring);
            restoreStoredKey(STORAGE_DATA_KEY, prevD);
            restoreStoredKey(STORAGE_SETTINGS_KEY, prevS);
            throw new Error("No se pudo quitar la clave.");
          }
          cryptoKey = null;
          cryptoSalt = null;
          keyMode = "none";
          keyringCache = null;
        });
      }
      var envD = readStoredEnvelope(STORAGE_DATA_KEY);
      var envS = readStoredEnvelope(STORAGE_SETTINGS_KEY);
      var primary = envD || envS;
      if (!primary) throw new Error("No hay protección activa.");
      return decryptEnvelope(primary, currentPw).then(function () {
        if (!writePairAtomic(JSON.stringify(state.data), JSON.stringify(state.settings))) {
          throw new Error("No se pudo guardar.");
        }
        cryptoKey = null;
        cryptoSalt = null;
        keyMode = "none";
        keyringCache = null;
      });
    }).then(function () {
      clearAutoLock();
      updateLockIndicator();
      appendAudit("protection_removed");
      if (!state.locked && state.settingsOpen) renderSettingsKeepingScroll();
      showToast("Contraseña quitada. Los datos se guardan sin cifrar en este dispositivo.", "info");
    }).catch(function () {
      showToast("No se ha podido quitar: contraseña actual incorrecta o copia dañada.", "danger");
    }).then(function () { protectionBusy = false; });
  }

  function openRecoveryCodeModal(code) {
    var formatted = formatRecoveryCode(code);
    openModal({
      title: "Código de recuperación",
      size: "sm",
      className: "modal-recovery",
      body:
        '<div class="alert-box alert-warn">' + icon("info", 16) + "<span>Guárdalo ahora. No se volverá a mostrar. Si olvidas la contraseña, sin este código no podrás abrir tus datos.</span></div>" +
        '<div class="recovery-code" id="recovery-code-value">' + escapeHTML(formatted) + "</div>" +
        '<div class="toolbar">' +
          '<button type="button" class="btn btn-sm btn-secondary" data-action="copy-recovery-code" data-code="' + escapeAttr(code) + '">Copiar</button>' +
          '<button type="button" class="btn btn-sm btn-secondary" data-action="download-recovery-code" data-code="' + escapeAttr(code) + '">Descargar .txt</button>' +
        "</div>" +
        '<p class="field-hint">Es de un solo uso. Al usarlo, la app pedirá una nueva contraseña.</p>',
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-primary" data-action="recovery-done">' + icon("check", 15) + "<span>Ya lo he guardado</span></button>" +
        "</div>"
    });
  }

  function openRecoveryUnlockModal() {
    var info = detectStoredEncryption();
    if (!info.keyring || !info.keyring.recovery) {
      showToast("No hay código de recuperación guardado.", "warn");
      return;
    }
    openModal({
      title: "Abrir con código de recuperación",
      size: "sm",
      className: "modal-password",
      body:
        '<form id="recovery-unlock-form" data-submit="recovery-unlock" novalidate>' +
          '<div class="field">' +
            '<label class="field-label" for="rec-code">Código de recuperación</label>' +
            '<input id="rec-code" class="input recovery-input" type="text" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX-..." required>' +
          "</div>" +
          '<div class="form-grid">' +
            '<div class="field">' +
              '<label class="field-label" for="rec-new">Nueva contraseña</label>' +
              '<input id="rec-new" class="input" type="password" autocomplete="off" autocorrect="off" spellcheck="false" required>' +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="rec-confirm">Repite la contraseña</label>' +
              '<input id="rec-confirm" class="input" type="password" autocomplete="off" autocorrect="off" spellcheck="false" required>' +
            "</div>" +
          "</div>" +
          '<p class="field-hint">El código es de un solo uso. Al abrirlo se sustituirá por la nueva contraseña.</p>' +
        "</form>",
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>' +
          '<button type="submit" form="recovery-unlock-form" class="btn btn-primary">' + icon("check", 15) + "<span>Abrir datos</span></button>" +
        "</div>"
    });
  }

  function recoveryUnlock(code, newPw) {
    var info = detectStoredEncryption();
    if (!info.keyring || !info.keyring.recovery) {
      showToast("No hay código de recuperación guardado.", "warn");
      return;
    }
    if (!cryptoAvailable()) {
      showToast("Este navegador no permite descifrar aquí.", "danger");
      return;
    }
    var kr = info.keyring;
    var recWrap = kr.recovery;
    var salt = base64ToBytes(recWrap.salt);
    deriveCryptoKey(code, salt, kr.iter).then(function (recKek) {
      return unwrapDEKRaw(recKek, recWrap, "dek-recovery", kr.iter);
    }).then(function (rawDek) {
      return importDEKRaw(rawDek).then(function (dek) {
        var dataPromise = info.dataEnv ? decryptV2(dek, info.dataEnv) : Promise.resolve(null);
        return dataPromise.then(function (dataValue) {
          var newSalt = secureRandomBytes(CRYPTO_META.kekSaltBytes);
          return deriveCryptoKey(newPw, newSalt, kr.iter).then(function (newKek) {
            return wrapDEKRaw(newKek, rawDek, "dek-password", kr.iter).then(function (newWrap) {
              newWrap.salt = bytesToBase64(newSalt);
              rawDek.fill(0);
              var nextKeyring = Object.assign({}, kr, { password: newWrap, recovery: null });
              if (!safeSetItem(KEYRING_KEY, JSON.stringify(nextKeyring))) throw new Error("No se pudo guardar.");
              keyringCache = nextKeyring;
              var settingsPromise = info.settingsEnv ? decryptV2(dek, info.settingsEnv).catch(function () { return null; }) : Promise.resolve(null);
              return settingsPromise.then(function (settingsValue) {
                finishUnlock(dataValue, settingsValue, false, "v2", dek, null, nextKeyring);
                appendAudit("recovery_used");
                showToast("Código usado. Nueva contraseña guardada.", "ok");
              });
            });
          });
        });
      }).catch(function (err) {
        rawDek.fill(0);
        throw err;
      });
    }).catch(function (err) {
      showToast(err && err.message === "No se pudo guardar."
        ? "No se ha podido guardar la nueva contraseña."
        : "Código incorrecto o copia dañada. No se ha cambiado nada.", "danger");
    });
  }

  function buildProtectionBlockHTML() {
    var active = Boolean(cryptoKey);
    var hasRecovery = Boolean(keyringCache && keyringCache.recovery);
    return '<div class="protection-block">' +
      '<div class="protection-head" tabindex="0"' + tipAttr("El cifrado principal protege tus datos y copias con AES-256-GCM. La contraseña no se guarda en ningún sitio: si la olvidas, los datos no se pueden recuperar.") + '>' +
        '<span class="protection-title">' + icon("lock", 15) + "<span>Contraseña de protección</span></span>" +
        '<span class="badge ' + (active ? "badge-ok" : "badge-muted") + '">' + (active ? "Activada" : "Desactivada") + "</span>" +
      "</div>" +
      '<p class="protection-desc">' +
        (active
          ? "Datos y copias cifrados con AES-256-GCM. La contraseña no se guarda en ningún sitio."
          : "Opcional: cifra tus datos y tus copias con una contraseña que solo tú recuerdes.") +
      "</p>" +
      (active
        ? '<p class="protection-meta">' + (hasRecovery ? "Código de recuperación activo." : "Sin código de recuperación.") + " Clave de datos (DEK) protegida por tu contraseña (KEK).</p>"
        : "") +
      '<div class="protection-actions">' +
        (active
          ? '<button type="button" class="btn btn-sm btn-secondary" data-action="lock-now"' + tipAttr("Cierra la sesión ahora mismo y vuelve a pedir la contraseña.") + '>' + icon("lock", 14) + "<span>Bloquear ahora</span></button>" +
            '<button type="button" class="btn btn-sm btn-secondary" data-action="protection-change-start"' + tipAttr("Cambia la contraseña sin perder datos. Necesitas la actual.") + '>Cambiar contraseña</button>' +
            '<button type="button" class="btn btn-sm btn-ghost" data-action="protection-remove-start"' + tipAttr("Descifra los datos y los deja sin contraseña en este dispositivo. Hazlo solo si confías en el equipo.") + '>Quitar contraseña</button>'
          : '<button type="button" class="btn btn-sm btn-secondary" data-action="protection-activate-start"' + tipAttr("Cifra tus datos con una contraseña que solo tú recuerdes. Guarda también el código de recuperación.") + '>' + icon("lock", 14) + "<span>Activar contraseña</span></button>") +
      "</div>" +
    "</div>";
  }

  function openProtectionModal(mode) {
    var isActivate = mode === "activate";
    var isChange = mode === "change";
    var isRemove = mode === "remove";
    var title = isActivate ? "Activar contraseña" : (isChange ? "Cambiar contraseña" : "Quitar contraseña");
    var body = '<form id="protection-form" data-submit="protection-' + mode + '" novalidate>' +
      '<div class="form-grid">' +
        ((isChange || isRemove)
          ? '<div class="field col-span-full">' +
              '<label class="field-label" for="prot-current">Contraseña actual</label>' +
              '<input id="prot-current" class="input" type="password" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" required>' +
            "</div>"
          : "") +
        (!isRemove
          ? '<div class="field col-span-full">' +
              '<label class="field-label" for="prot-new"' + tipAttr("Usa una frase larga que recuerdes. Cuanto más larga, más difícil de adivinar.") + '>Nueva contraseña</label>' +
              '<input id="prot-new" class="input" type="password" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" data-input="protection-password" required>' +
              '<button type="button" class="btn btn-xs btn-ghost pw-toggle" data-action="toggle-password" data-target="prot-new">Ver</button>' +
              '<div id="pw-meter" class="pw-meter" data-level="0" aria-live="polite">' +
                '<span class="pw-meter-bar"><span id="pw-meter-fill" class="pw-meter-fill is-0"></span></span>' +
                '<span id="pw-meter-label" class="pw-meter-label">Usa 12 caracteres o más, mejor una frase larga.</span>' +
              "</div>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="prot-confirm">Repite la contraseña</label>' +
              '<input id="prot-confirm" class="input" type="password" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" required>' +
            "</div>"
          : "") +
      "</div>" +
      (isActivate
        ? '<label class="check-row"' + tipAttr("El código de recuperación sirve una sola vez si olvidas la contraseña. Guárdalo en papel, fuera del dispositivo.") + '><input id="prot-recovery" type="checkbox" checked><span>Crear código de recuperación de un solo uso</span></label>'
        : "") +
      '<p class="field-hint">Mínimo 12 caracteres recomendado. Puedes usar una frase larga que recuerdes bien.</p>' +
      (isRemove ? '<p class="field-hint">Los datos se guardarán sin cifrar en este dispositivo.</p>' : "") +
      (!cryptoAvailable() ? '<div class="alert-box alert-warn">' + icon("info", 15) + "<span>Este navegador o esta dirección no permiten cifrar. Prueba en local o por HTTPS.</span></div>" : "") +
    "</form>";
    openModal({
      title: title,
      size: "sm",
      className: "modal-password",
      body: body,
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="protection-cancel">Cancelar</button>' +
          '<button type="submit" form="protection-form" class="btn btn-primary"' + (!cryptoAvailable() ? " disabled" : "") + ">" + icon("check", 15) + "<span>Guardar</span></button>" +
        "</div>"
    });
  }

  function openImportPasswordModal() {
    openModal({
      title: "Copia protegida",
      size: "sm",
      className: "modal-password",
      body:
        '<form id="import-unlock-form" data-submit="import-unlock" novalidate>' +
          '<div class="field">' +
            '<label class="field-label" for="import-password">Contraseña de la copia</label>' +
            '<input id="import-password" class="input" type="password" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" required>' +
          "</div>" +
          '<p class="field-hint">La copia está cifrada. Escribe la contraseña con la que se guardó.</p>' +
        "</form>",
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>' +
          '<button type="submit" form="import-unlock-form" class="btn btn-primary">' + icon("check", 15) + "<span>Abrir copia</span></button>" +
        "</div>"
    });
  }

  function downloadTextFile(text, filename, mime) {
    var blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function downloadJSONText(text, filename) {
    downloadTextFile(text, filename, "application/json;charset=utf-8");
  }

  function downloadRecoveryText(code) {
    var text = "RentOS - Código de recuperación\n" +
      "Código: " + formatRecoveryCode(code) + "\n\n" +
      "Guárdalo en un lugar seguro. Es de un solo uso.\n" +
      "Sin tu contraseña ni este código no se pueden recuperar los datos cifrados.\n" +
      "Este archivo no contiene tu contraseña.\n" +
      "Fecha: " + new Date().toISOString() + "\n";
    downloadTextFile(text, "rentos-codigo-recuperacion.txt", "text/plain;charset=utf-8");
    showToast("Código descargado.", "ok");
  }

  function exportExpensesCSV() {
    var rows = [["Fecha", "Vivienda", "Categoría", "Concepto", "Importe", "Forma de pago"]];
    getData().expenses.forEach(function (e) {
      var prop = getProperty(e.propertyId);
      rows.push([
        e.date,
        prop ? prop.name : (e.propertyId === "general" ? "General" : ""),
        e.category,
        e.concept,
        String(e.amount).replace(".", ","),
        e.method
      ]);
    });
    downloadTextFile("\uFEFF" + buildCSV(rows), "rentos-gastos-" + todayISO() + ".csv", "text/csv;charset=utf-8");
    appendAudit("export_csv");
    showToast("Gastos exportados en CSV.", "ok");
  }

  function markBackupExported() {
    state.settings.lastBackupAt = Date.now();
    saveSettings();
    appendAudit("export_backup");
  }

  function exportBackupJSON() {
    var payload = {
      app: "RentOS",
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      data: state.data
    };
    var filename = "rentos-backup-" + todayISO() + ".json";

    if (keyMode === "v2" && cryptoKey && keyringCache) {
      encryptV2(cryptoKey, payload, "backup", keyringCache.iter).then(function (env) {
        var out = {
          app: "RentOS",
          version: APP_VERSION,
          exportedAt: payload.exportedAt,
          encrypted: true,
          keyring: keyringCache,
          payload: env
        };
        downloadJSONText(JSON.stringify(out, null, 2), filename);
        markBackupExported();
        if (state.settingsOpen) renderSettingsKeepingScroll();
        showToast("Copia cifrada guardada correctamente.", "ok");
      }).catch(function () {
        showToast("No se ha podido cifrar la copia. No se ha descargado nada.", "danger");
      });
      return;
    }

    if (keyMode === "legacy" && cryptoKey && cryptoSalt) {
      encryptObject(cryptoKey, cryptoSalt, payload).then(function (env) {
        var out = Object.assign({ app: "RentOS", encrypted: true, exportedAt: payload.exportedAt }, env);
        downloadJSONText(JSON.stringify(out, null, 2), filename);
        markBackupExported();
        if (state.settingsOpen) renderSettingsKeepingScroll();
        showToast("Copia cifrada guardada correctamente.", "ok");
      }).catch(function () {
        showToast("No se ha podido cifrar la copia. No se ha descargado nada.", "danger");
      });
      return;
    }

    downloadJSONText(JSON.stringify(payload, null, 2), filename);
    markBackupExported();
    if (state.settingsOpen) renderSettingsKeepingScroll();
    showToast("Copia guardada correctamente.", "ok");
  }

  function applyImportedBackup(parsedValue, keyInfo) {
    if (state.locked) {
      showToast("Desbloquea la app antes de cargar una copia.", "warn");
      return false;
    }
    var payload = extractBackupPayload(parsedValue);
    if (!payload) {
      showToast("El archivo no parece una copia de RentOS. No se ha cambiado nada.", "danger");
      return false;
    }
    var nextSettings = payload.settings || state.settings || createDefaultSettings();

    function finishImport() {
      state.storageBlocked = false;
      state.dataBlocked = false;
      state.settingsBlocked = false;
      state.pendingImport = null;
      applySettingsToDOM();
      closeModal();
      renderActiveView();
      updateLockIndicator();
      resetAutoLock();
      appendAudit("import_backup");
      showToast("Copia cargada correctamente.", "ok");
      return true;
    }

    if (keyInfo && keyInfo.mode === "v2" && keyInfo.keyring && !cryptoKey) {
      var dek = keyInfo.key;
      var kr = keyInfo.keyring;
      return Promise.all([
        encryptV2(dek, payload.data, "state", kr.iter),
        encryptV2(dek, nextSettings, "settings", kr.iter)
      ]).then(function (envs) {
        if (!writeTripleAtomic(JSON.stringify(kr), JSON.stringify(envs[0]), JSON.stringify(envs[1]))) {
          showToast("No se ha podido guardar la copia. Los datos anteriores siguen intactos.", "danger");
          return false;
        }
        cryptoKey = dek;
        keyringCache = kr;
        keyMode = "v2";
        cryptoSalt = null;
        state.data = payload.data;
        state.settings = nextSettings;
        return finishImport();
      });
    }

    state.data = payload.data;
    if (payload.settings) state.settings = payload.settings;
    if (keyInfo && keyInfo.mode !== "v2" && !cryptoKey) {
      cryptoKey = keyInfo.key;
      cryptoSalt = keyInfo.salt;
      keyMode = "legacy";
    }
    saveData();
    saveSettings();
    return finishImport();
  }

  function importBackupJSON(file) {
    if (!file) return;
    if (state.locked) {
      showToast("Desbloquea la app antes de cargar una copia.", "warn");
      return;
    }
    if (file.size && file.size > SECURITY_LIMITS.jsonBytes) {
      showToast("La copia supera el límite de 10 MB. No se ha cambiado nada.", "danger");
      return;
    }
    var reader = new FileReader();
    reader.addEventListener("load", function (ev) {
      var text = String(ev.target.result || "");
      if (text.length > SECURITY_LIMITS.jsonBytes) {
        showToast("La copia supera el límite de 10 MB. No se ha cambiado nada.", "danger");
        return;
      }
      var parsed = safeJsonParse(text);
      if (!parsed.ok) {
        showToast("La copia no es un archivo válido. No se ha cambiado nada.", "danger");
        return;
      }
      if (isPlainObject(parsed.value) && parsed.value.__rentosEnc !== undefined) {
        if (!parseEnvelope(text)) {
          showToast("La copia cifrada está dañada. No se ha cambiado nada.", "danger");
          return;
        }
        state.pendingImport = { kind: "legacy", text: text, envelope: parsed.value };
        openImportPasswordModal();
        return;
      }
      if (isPlainObject(parsed.value) && parsed.value.encrypted && isPlainObject(parsed.value.keyring) && isPlainObject(parsed.value.payload)) {
        var importedKeyring = parseKeyring(JSON.stringify(parsed.value.keyring));
        if (!importedKeyring || !parseEnvelope(JSON.stringify(parsed.value.payload))) {
          showToast("La copia cifrada está dañada. No se ha cambiado nada.", "danger");
          return;
        }
        state.pendingImport = { kind: "v2", text: text, keyring: importedKeyring, payload: parsed.value.payload };
        openImportPasswordModal();
        return;
      }
      applyImportedBackup(parsed.value, null);
    });
    reader.addEventListener("error", function () {
      showToast("No se ha podido leer la copia. No se ha cambiado nada.", "danger");
    });
    reader.readAsText(file);
  }

  function syncPanicFlag() {
    if (!state.settings) return;
    try {
      if (state.settings.panicWipe) localStorage.setItem(PANIC_FLAG_KEY, "1");
      else if (!state.storageBlocked) localStorage.removeItem(PANIC_FLAG_KEY);
    } catch (e) {}
  }

  var lastDomStyle = Object.create(null);
  function writeRootVar(root, key, value) {
    if (lastDomStyle["v:" + key] === value) return;
    lastDomStyle["v:" + key] = value;
    root.style.setProperty(key, value);
  }
  function writeRootAttr(root, key, value) {
    if (lastDomStyle["a:" + key] === value) return;
    lastDomStyle["a:" + key] = value;
    root.setAttribute(key, value);
  }

  function applySettingsToDOM() {
    var s = state.settings;
    if (!s) return;
    var root = document.documentElement;
    var c = applyColorCharacter(s.colors || DEFAULT_COLORS, s);
    var light = isLightTheme(c);

    writeRootAttr(root, "data-color-scheme", light ? "light" : "dark");
    writeRootVar(root, "--bg", c.bg);
    writeRootVar(root, "--panel", c.panel);
    writeRootVar(root, "--surface", c.surface);
    writeRootVar(root, "--border", c.border);
    writeRootVar(root, 
      "--border-strong",
      light
        ? "color-mix(in srgb, " + c.border + " 65%, " + c.text + " 22%)"
        : "color-mix(in srgb, " + c.border + " 58%, " + c.text + " 22%)"
    );
    writeRootVar(root, "--text", c.text);
    writeRootVar(root, 
      "--muted",
      light
        ? "color-mix(in srgb, " + c.text + " 58%, " + c.panel + ")"
        : "color-mix(in srgb, " + c.text + " 56%, " + c.bg + ")"
    );
    writeRootVar(root, "--accent", c.accent);
    writeRootVar(root, "--accent-fg", getContrastText(c.accent));
    writeRootVar(root, "--ok", c.ok);
    writeRootVar(root, "--warn", c.warn);
    writeRootVar(root, "--danger", c.danger);
    writeRootVar(root, "--info", c.info);

    var basePx = s.size === "compact" ? 15 : (s.size === "large" ? 17 : (s.size === "comfortable" ? 16.5 : 16));
    var scaledPx = Math.round(basePx * (safeFiniteNumber(s.fontScale, 100, 85, 115) / 100) * 100) / 100;
    writeRootVar(root, "--font-size-base", scaledPx + "px");

    writeRootAttr(root, "data-radius", String(s.radius || "subtle"));
    writeRootAttr(root, "data-btn-style", s.btnStyle || "solid");
    writeRootAttr(root, "data-font", s.font || "inter");
    writeRootAttr(root, "data-size", s.size || "normal");
    writeRootAttr(root, "data-cal-density", s.calDensity || "normal");
    writeRootAttr(root, "data-scanlines", s.scanlines ? "on" : "off");
    writeRootAttr(root, "data-mobile-full", s.mobileFullSections ? "on" : "off");
    writeRootAttr(root, "data-surface-tint", s.surfaceTint || "neutral");
    writeRootAttr(root, "data-border-intensity", s.borderIntensity || "subtle");
    writeRootAttr(root, "data-cal-label-style", s.calLabelStyle || "pill");
    writeRootAttr(root, "data-heading-weight", s.headingWeight === "bold" ? "bold" : "normal");
    writeRootAttr(root, "data-tabular", s.tabularNums ? "on" : "off");
    writeRootAttr(root, "data-surface-style", s.surfaceStyle || "flat");
    writeRootAttr(root, "data-texture", s.texture || "none");
    writeRootAttr(root, "data-content-width", s.contentWidth || "balanced");
    writeRootAttr(root, "data-density", s.density || "standard");
    writeRootAttr(root, "data-week-start", s.weekStart || "monday");
    writeRootAttr(root, "data-highlight-weekends", s.highlightWeekends ? "on" : "off");
    writeRootAttr(root, "data-week-numbers", s.showWeekNumbers ? "on" : "off");
    writeRootAttr(root, "data-nav-style", s.navStyle || "fixed");
    writeRootAttr(root, "data-mobile-nav", s.mobileNavStyle || "floating");
    writeRootAttr(root, "data-animations", s.animations || "full");
    writeRootAttr(root, "data-effects", s.effects === "lite" ? "lite" : "standard");
    writeRootAttr(root, "data-date-format", s.dateFormat === "iso" ? "iso" : "dmy");
    writeRootAttr(root, "data-time-format", s.timeFormat === "12h" ? "12h" : "24h");
    writeRootAttr(root, "data-easy-read", s.easyRead ? "on" : "off");

    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && metaTheme.getAttribute("content") !== c.bg) metaTheme.setAttribute("content", c.bg);
  }

  /* ========================================================================
     Toasts y Modales
     ======================================================================== */
  function showToast(message, type, action) {
    var container = document.getElementById("toast-container");
    if (!container) return;
    var el = document.createElement("div");
    var safeType = ["ok", "warn", "danger", "info"].indexOf(type) !== -1 ? type : "";
    el.className = "toast" + (safeType ? " is-" + safeType : "");
    var toastFrag = typeof document.createDocumentFragment === "function" ? document.createDocumentFragment() : null;
    var msg = document.createElement("span");
    msg.className = "toast-msg";
    msg.textContent = message;
    (toastFrag || el).appendChild(msg);
    var timer = null;
    function dismiss() {
      if (timer) window.clearTimeout(timer);
      if (!el.parentNode) return;
      if (window.requestAnimationFrame && motionLevel() !== "off") {
        el.classList.add("is-leaving");
        window.setTimeout(function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 150);
      } else {
        el.parentNode.removeChild(el);
      }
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
      (toastFrag || el).appendChild(btn);
    }
    if (toastFrag) el.appendChild(toastFrag);
    container.appendChild(el);
    timer = window.setTimeout(dismiss, action ? 7000 : 3200);
  }

  var modalExitToken = 0;

  function openModal(opts) {
    var root = document.getElementById("modal-root");
    if (!root) return;
    modalExitToken++;
    root.classList.remove("is-closing");
    root.classList.toggle("is-fresh", !root.classList.contains("is-open"));
    var sizeClass = opts.size === "lg" ? " is-lg" : (opts.size === "sm" ? " is-sm" : "");
    var extraClass = opts.className ? " " + opts.className : "";
    root.classList.toggle("is-settings-modal", extraClass.indexOf("modal-settings") !== -1);
    setHTML(root,
      '<div class="modal-backdrop" data-action="close-modal"></div>' +
      '<div class="modal-dialog' + sizeClass + extraClass + '" role="dialog" aria-modal="true" aria-label="' + escapeHTML(opts.title || "Ventana") + '">' +
        '<div class="modal-header">' +
          '<h2 class="modal-title">' + escapeHTML(opts.title || "") + "</h2>" +
          '<button type="button" class="modal-close" data-action="close-modal" aria-label="Cerrar">' + icon("x", 18) + "</button>" +
        "</div>" +
        '<div class="modal-body" id="modal-body">' + (opts.body || "") + "</div>" +
        (opts.footer ? '<div class="modal-footer">' + opts.footer + "</div>" : "") +
      "</div>");
    root.classList.add("is-open");
    root.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (typeof opts.onOpen === "function") opts.onOpen();
    updateNavPills();
    observeNavPills();
    decorateTipTriggers(root);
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
    var dialog = root.querySelector ? root.querySelector(".modal-dialog") : null;
    modalExitToken++;
    var token = modalExitToken;
    function finishClose() {
      if (token !== modalExitToken) return;
      root.classList.remove("is-open", "is-closing");
      root.setAttribute("aria-hidden", "true");
      root.textContent = "";
    }
    if (dialog && typeof dialog.animate === "function" && motionLevel() !== "off") {
      root.classList.add("is-closing");
      try {
        dialog.animate(
          [
            { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
            { opacity: 0, transform: "translate3d(0, 8px, 0) scale(0.985)" }
          ],
          { duration: 140, easing: "cubic-bezier(0.4, 0, 1, 1)" }
        );
      } catch (e) {}
      window.setTimeout(finishClose, 160);
    } else {
      finishClose();
    }
    document.body.style.overflow = "";
    state.resDraft = null;
    state.confirmCallback = null;
    state.pendingImport = null;
    state.settingsOpen = false;
    setSettingsTabActive(false);
    updateNavPills();
    flushSettingsSave();
    if (viewsDirty && !state.locked) renderActiveView();
  }

  function openConfirmModal(title, message, confirmLabel, confirmVariant, onConfirm) {
    state.confirmCallback = onConfirm;
    var variant = ["btn-danger", "btn-warn", "btn-primary", "btn-ok"].indexOf(confirmVariant) !== -1 ? confirmVariant : "btn-danger";
    openModal({
      title: title,
      size: "sm",
      className: "modal-confirm",
      body: '<p class="mb-0 confirm-text">' + escapeHTML(message) + "</p>",
      footer:
        '<div></div><div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>' +
          '<button type="button" class="btn ' + variant + '" data-action="confirm-modal-ok">' +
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
    if (state.locked) return;
    var html = '<option value="all">Todas las viviendas</option>';
    getProperties().forEach(function (p) {
      var lbl = p.name + (p.archived ? " (archivada)" : "");
      html += '<option value="' + escapeHTML(p.id) + '"' +
        (state.globalPropFilter === p.id ? " selected" : "") + ">" +
        escapeHTML(lbl) + "</option>";
    });
    setHTML(sel, html);
    if (sel.options && sel.options.length) {
      sel.setAttribute("title", sel.options[Math.max(0, sel.selectedIndex)].text);
    }
    if (state.globalPropFilter !== "all" && !getProperty(state.globalPropFilter)) {
      state.globalPropFilter = "all";
      sel.value = "all";
    }
  }

  function isMobileView() {
    return window.innerWidth <= 768;
  }

  function isTabHiddenOnMobile(tab) {
    /* Las 5 secciones principales están siempre disponibles en móvil.
       El ajuste "mobileFullSections" solo añade el acceso directo a Ajustes
       en la barra inferior. */
    return false;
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

  /* ========================================================================
     v1.3: movimiento contenido, burbuja deslizante y trabajo por fotograma
     ======================================================================== */
  var TAB_MOTION_ORDER = ["panel", "calendario", "clientes", "propiedades", "finanzas"];
  var pillState = new Map();
  var navPillRaf = 0;
  var navPillResizeObserver = null;
  var hsvPointerRaf = 0;
  var resizeRaf = 0;

  function raf(fn) {
    if (window.requestAnimationFrame) return window.requestAnimationFrame(fn);
    fn();
    return 0;
  }

  function motionLevel() {
    var s = state.settings || {};
    if (s.animations === "off") return "off";
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "off";
    if (s.animations === "reduced") return "reduced";
    return "full";
  }

  function setupAccordionAnimations() {
    document.addEventListener("click", function (ev) {
      var summary = ev.target && ev.target.closest ? ev.target.closest("details.more-data > summary") : null;
      if (!summary) return;
      var details = summary.parentElement;
      var body = details ? details.querySelector(".more-data-body") : null;
      if (!body || motionLevel() === "off") return;
      ev.preventDefault();
      if (details.getAttribute("data-animating") === "1") return;
      details.setAttribute("data-animating", "1");
      if (details.open) {
        body.style.gridTemplateRows = "0fr";
        body.style.gridAutoRows = "0fr";
        body.style.opacity = "0";
        window.setTimeout(function () {
          details.open = false;
          details.removeAttribute("data-animating");
          body.style.gridTemplateRows = "";
          body.style.gridAutoRows = "";
          body.style.opacity = "";
        }, 200);
      } else {
        details.open = true;
        body.style.gridTemplateRows = "0fr";
        body.style.gridAutoRows = "0fr";
        body.style.opacity = "0";
        raf(function () {
          raf(function () {
            body.style.gridTemplateRows = "1fr";
            body.style.gridAutoRows = "1fr";
            body.style.opacity = "1";
            details.removeAttribute("data-animating");
          });
        });
      }
    });
    document.addEventListener("toggle", function () { updateNavPills(); }, true);
  }

  function closeSettingsFold(id, instant) {
    if (!settingsFoldOpen[id]) return;
    settingsFoldOpen[id] = false;
    var body = document.getElementById("fold-body-" + id);
    var head = document.getElementById("fold-head-" + id);
    if (head) head.setAttribute("aria-expanded", "false");
    if (body && body.parentNode && body.parentNode.classList) body.parentNode.classList.remove("is-open");
    if (!body) return;
    function finishClose() {
      body.hidden = true;
      body.style.gridTemplateRows = "";
      body.style.opacity = "";
      body.style.overflow = "";
    }
    if (instant || !window.requestAnimationFrame || motionLevel() === "off") { finishClose(); return; }
    body.style.overflow = "hidden";
    body.style.gridTemplateRows = "0fr";
    body.style.opacity = "0";
    window.setTimeout(finishClose, 190);
  }

  function openSettingsFold(id, instant) {
    if (settingsFoldOpen[id]) return;
    var body = document.getElementById("fold-body-" + id);
    if (!body) return;
    settingsFoldOpen[id] = true;
    if (!body.getAttribute("data-filled")) {
      var builder = settingsFoldBuilders[id];
      if (builder) setHTML(body, '<div class="settings-fold-inner">' + builder() + "</div>");
      body.setAttribute("data-filled", "1");
      decorateTipTriggers(body);
    }
    var head = document.getElementById("fold-head-" + id);
    body.hidden = false;
    if (head) head.setAttribute("aria-expanded", "true");
    if (body.parentNode && body.parentNode.classList) body.parentNode.classList.add("is-open");
    if (instant || !window.requestAnimationFrame || motionLevel() === "off") {
      body.style.gridTemplateRows = "";
      body.style.opacity = "";
      body.style.overflow = "";
      return;
    }
    body.style.overflow = "hidden";
    body.style.gridTemplateRows = "0fr";
    body.style.opacity = "0";
    raf(function () {
      raf(function () {
        body.style.gridTemplateRows = "1fr";
        body.style.opacity = "1";
        window.setTimeout(function () {
          body.style.gridTemplateRows = "";
          body.style.opacity = "";
          body.style.overflow = "";
        }, 190);
      });
    });
  }

  function toggleSettingsFold(id) {
    if (!id) return;
    if (settingsFoldOpen[id]) {
      closeSettingsFold(id);
      return;
    }
    document.querySelectorAll("#settings-content .settings-fold").forEach(function (fold) {
      var other = fold.getAttribute("data-fold");
      if (other && other !== id) closeSettingsFold(other, true);
    });
    openSettingsFold(id);
  }

  function pillContainerKey(container) {
    var explicit = container.getAttribute("data-pill-group");
    if (explicit) return explicit;
    if (container.classList.contains("desktop-nav")) return "desktop-nav";
    if (container.classList.contains("bottom-nav")) return "bottom-nav";
    if (container.classList.contains("settings-tabs")) return "settings-tabs";
    var first = container.querySelector("button");
    if (container.classList.contains("settings-seg")) {
      return "seg:" + (first ? (first.getAttribute("data-key") || "x") : "x");
    }
    return "group:" + (first ? (first.getAttribute("data-action") || first.textContent || "") : "x");
  }

  function getNavPill(container) {
    for (var i = 0; i < container.children.length; i++) {
      var child = container.children[i];
      if (child.classList && child.classList.contains("nav-pill")) return child;
    }
    var pill = document.createElement("span");
    pill.className = "nav-pill";
    pill.setAttribute("aria-hidden", "true");
    container.appendChild(pill);
    return pill;
  }

  function setPillVars(pill, pos) {
    pill.style.setProperty("--pill-x", pos.x + "px");
    pill.style.setProperty("--pill-y", pos.y + "px");
    pill.style.setProperty("--pill-w", pos.w + "px");
    pill.style.setProperty("--pill-h", pos.h + "px");
  }

  function hasNavPill(container) {
    for (var i = 0; i < container.children.length; i++) {
      var child = container.children[i];
      if (child.classList && child.classList.contains("nav-pill")) return true;
    }
    return false;
  }

  function readNavPill(container) {
    if (!container || !container.children) return null;
    var active = null;
    var segMode = container.classList.contains("settings-seg");
    for (var i = 0; i < container.children.length; i++) {
      var child = container.children[i];
      if (!child.classList || child.classList.contains("nav-pill")) continue;
      if (child.classList.contains("is-active") || (segMode && child.classList.contains("btn-primary"))) {
        active = child;
        break;
      }
    }
    if (!active) return { container: container, active: null };
    return {
      container: container,
      active: active,
      x: active.offsetLeft || 0,
      y: active.offsetTop || 0,
      w: active.offsetWidth || 0,
      h: active.offsetHeight || 0
    };
  }

  function writeNavPill(m) {
    var container = m.container;
    var pill = getNavPill(container);
    if (!m.active || !m.w) {
      pill.classList.add("is-hidden");
      return;
    }
    if (typeof container.scrollWidth === "number" && typeof container.clientWidth === "number" &&
        container.scrollWidth > container.clientWidth) {
      container.scrollLeft = Math.max(0, m.x - Math.max(0, (container.clientWidth - m.w) / 2));
    }
    pill.classList.remove("is-hidden");
    var key = pillContainerKey(container);
    var next = { x: m.x, y: m.y, w: m.w, h: m.h };
    var previous = pillState.get(key);
    var pending = key + ":" + m.x + ":" + m.y + ":" + m.w + ":" + m.h;
    if (pill._pending === pending) return;
    pill._pending = pending;
    var isNewPill = !pill._ready;
    if (!isNewPill) {
      /* Pastilla persistente: el cambio de variables dispara la transición
         CSS desde su posición actual, sin reinicios ni clases intermedias. */
      setPillVars(pill, next);
      pill._pending = "";
    } else if (previous && motionLevel() !== "off") {
      /* Pastilla remontada: se coloca en la última posición conocida sin
         transición y se anima al destino en el fotograma siguiente. */
      pill.classList.add("is-init");
      setPillVars(pill, previous);
      raf(function () {
        pill.classList.remove("is-init");
        void pill.offsetWidth;
        setPillVars(pill, next);
        pill._pending = "";
      });
    } else {
      pill.classList.add("is-init");
      setPillVars(pill, next);
      raf(function () {
        raf(function () {
          pill.classList.remove("is-init");
          pill._pending = "";
        });
      });
    }
    pill._ready = true;
    pillState.set(key, next);
  }

  function updateNavPills() {
    if (navPillRaf) return;
    navPillRaf = raf(function () {
      navPillRaf = 0;
      var containers = [];
      document.querySelectorAll(".desktop-nav, .bottom-nav, .settings-tabs, .settings-seg, .fin-subtabs").forEach(function (c) {
        containers.push(c);
      });
      var inactiveGroups = [];
      document.querySelectorAll(".btn-group").forEach(function (g) {
        if (g.querySelector(".seg-btn.is-active")) containers.push(g);
        else if (g.querySelector(".nav-pill")) inactiveGroups.push(g);
      });
      /* Fase 0: crear las pastillas que falten (solo escrituras). */
      containers.forEach(function (c) {
        if (!hasNavPill(c)) getNavPill(c);
      });
      /* Fase 1: todas las lecturas de layout juntas. */
      var measurements = containers.map(readNavPill).filter(Boolean);
      /* Fase 2: todas las escrituras de estilo juntas. */
      measurements.forEach(writeNavPill);
      inactiveGroups.forEach(function (g) {
        var orphan = g.querySelector(".nav-pill");
        if (orphan) orphan.classList.add("is-hidden");
      });
    });
  }

  var observedPillEls = [];
  function observeNavPills() {
    if (typeof ResizeObserver !== "function") return;
    if (!navPillResizeObserver) {
      navPillResizeObserver = new ResizeObserver(function () { updateNavPills(); });
    }
    var current = [];
    document.querySelectorAll(".desktop-nav, .bottom-nav, .settings-tabs, .fin-subtabs").forEach(function (c) {
      if (c.offsetWidth || c.offsetHeight || typeof c.offsetWidth === "undefined") current.push(c);
    });
    observedPillEls.forEach(function (el) {
      if (current.indexOf(el) === -1) navPillResizeObserver.unobserve(el);
    });
    current.forEach(function (el) {
      if (observedPillEls.indexOf(el) === -1) navPillResizeObserver.observe(el);
    });
    observedPillEls = current;
  }

  function animateElementIn(el, keyframes, duration) {
    if (!el || typeof el.animate !== "function") return;
    var level = motionLevel();
    if (level === "off") return;
    try {
      if (level === "reduced") {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
        return;
      }
      el.animate(keyframes, { duration: duration || 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    } catch (e) {}
  }

  function animateViewIn(tab, prevTab) {
    if (!prevTab || prevTab === tab) return;
    var el = document.getElementById("view-" + tab);
    if (!el) return;
    var prevIdx = TAB_MOTION_ORDER.indexOf(prevTab);
    var nextIdx = TAB_MOTION_ORDER.indexOf(tab);
    var dir = (prevIdx === -1 || nextIdx === -1 || nextIdx >= prevIdx) ? 1 : -1;
    animateElementIn(el, [
      { opacity: 0, transform: "translate3d(" + (14 * dir) + "px, 0, 0)" },
      { opacity: 1, transform: "translate3d(0, 0, 0)" }
    ], 220);
  }

  function animatePanelChange(selector, dir) {
    var el = document.querySelector(selector);
    if (!el) return;
    animateElementIn(el, [
      { opacity: 0, transform: "translate3d(" + (10 * dir) + "px, 0, 0)" },
      { opacity: 1, transform: "translate3d(0, 0, 0)" }
    ], 190);
  }

  function animateAgendaShift(dir) {
    var el = document.querySelector("#view-calendario .cal-grid-wrap") || document.querySelector("#view-calendario .m-cal-card");
    if (!el) return;
    animateElementIn(el, [
      { opacity: 0, transform: "translate3d(" + (12 * dir) + "px, 0, 0)" },
      { opacity: 1, transform: "translate3d(0, 0, 0)" }
    ], 210);
  }

  var settingsContentAnim = null;

  function renderSettingsKeepingScroll() {
    var body = document.getElementById("modal-body");
    var prevTop = body && typeof body.scrollTop === "number" ? body.scrollTop : 0;
    renderSettingsModal();
    var nextBody = document.getElementById("modal-body");
    if (!nextBody) return;
    nextBody.scrollTop = prevTop;
    raf(function () {
      if (nextBody) nextBody.scrollTop = prevTop;
    });
  }

  function animateSettingsContent(prevTab, nextTab) {
    if (!prevTab || prevTab === nextTab) return;
    var el = document.getElementById("settings-content");
    if (!el || typeof el.animate !== "function") return;
    if (settingsContentAnim && typeof settingsContentAnim.cancel === "function") {
      try { settingsContentAnim.cancel(); } catch (e) {}
    }
    var level = motionLevel();
    if (level === "off") return;
    var order = ["colors", "ui", "security", "data"];
    var dir = order.indexOf(nextTab) >= order.indexOf(prevTab) ? 1 : -1;
    try {
      settingsContentAnim = el.animate(
        level === "reduced"
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: "translate3d(" + (8 * dir) + "px, 0, 0)" },
              { opacity: 1, transform: "translate3d(0, 0, 0)" }
            ],
        { duration: 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
    } catch (e) {}
  }

  function syncChoiceGroup(target, key, value) {
    var group = target && target.parentElement;
    if (!group || !group.children) return;
    for (var i = 0; i < group.children.length; i++) {
      var btn = group.children[i];
      if (!btn.classList || btn.classList.contains("nav-pill")) continue;
      var btnVal = btn.getAttribute ? btn.getAttribute("data-val") : null;
      if (btnVal === null) continue;
      var on = btnVal === String(value) || (key === "radius" && radiusMatches(value, btnVal));
      btn.classList.toggle("btn-primary", on);
      btn.classList.toggle("btn-secondary", !on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  /* ---------- Tooltip único global ---------- */
  var tipShowTimer = 0;
  var tipCurrent = null;

  function hideGlobalTooltip() {
    if (tipShowTimer) { window.clearTimeout(tipShowTimer); tipShowTimer = 0; }
    var tip = document.getElementById("global-tooltip");
    if (tip) {
      tip.classList.remove("is-visible");
      tip.setAttribute("aria-hidden", "true");
    }
    tipCurrent = null;
  }

  function showGlobalTooltip(target) {
    var tip = document.getElementById("global-tooltip");
    if (!tip || !target || !target.getAttribute) return;
    var text = target.getAttribute("data-tip");
    if (!text) return;
    tip.textContent = text;
    tip.setAttribute("aria-hidden", "false");
    tip.classList.add("is-visible");
    tipCurrent = target;
    var tr = typeof target.getBoundingClientRect === "function"
      ? target.getBoundingClientRect()
      : { left: 0, top: 0, width: 0, height: 0, bottom: 0 };
    var tipRect = typeof tip.getBoundingClientRect === "function"
      ? tip.getBoundingClientRect()
      : { width: 240, height: 60 };
    var vw = window.innerWidth || 360;
    var vh = window.innerHeight || 640;
    var margin = 8;
    var gap = 8;
    var x = tr.left + tr.width / 2 - tipRect.width / 2;
    x = Math.max(margin, Math.min(vw - tipRect.width - margin, x));
    var y = tr.top - tipRect.height - gap;
    if (y < margin) y = tr.bottom + gap;
    if (y + tipRect.height > vh - margin) y = Math.max(margin, vh - tipRect.height - margin);
    tip.style.setProperty("--tip-x", Math.round(x) + "px");
    tip.style.setProperty("--tip-y", Math.round(y) + "px");
  }

  function scheduleGlobalTooltip(target) {
    if (tipShowTimer) window.clearTimeout(tipShowTimer);
    if (!window.requestAnimationFrame) { showGlobalTooltip(target); return; }
    tipShowTimer = window.setTimeout(function () { showGlobalTooltip(target); }, 140);
  }

  function decorateTipTriggers(root) {
    if (!root || !root.querySelectorAll || !window.matchMedia) return;
    if (!window.matchMedia("(hover: none)").matches) return;
    root.querySelectorAll("[data-tip]").forEach(function (el) {
      var next = el.nextElementSibling;
      if (next && next.classList && next.classList.contains("tip-trigger")) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tip-trigger";
      btn.setAttribute("data-tip", el.getAttribute("data-tip"));
      btn.setAttribute("aria-label", "Más información");
      btn.textContent = "?";
      if (el.parentNode && el.parentNode.insertBefore) el.parentNode.insertBefore(btn, el.nextSibling);
    });
  }

  function initGlobalTooltip() {
    function targetFrom(node) {
      return node && node.closest ? node.closest("[data-tip]") : null;
    }
    document.addEventListener("pointerover", function (ev) {
      var t = targetFrom(ev.target);
      if (!t || t === tipCurrent) return;
      scheduleGlobalTooltip(t);
    }, { passive: true });
    document.addEventListener("pointerout", function (ev) {
      var t = targetFrom(ev.target);
      if (!t) return;
      var to = ev.relatedTarget;
      if (to && t.contains && t.contains(to)) return;
      hideGlobalTooltip();
    }, { passive: true });
    document.addEventListener("focusin", function (ev) {
      var t = targetFrom(ev.target);
      if (t) scheduleGlobalTooltip(t);
    });
    document.addEventListener("focusout", hideGlobalTooltip);
    document.addEventListener("scroll", hideGlobalTooltip, { capture: true, passive: true });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") hideGlobalTooltip();
    });
    window.addEventListener("pointerleave", hideGlobalTooltip, { passive: true });
  }

  /* ---------- Luz sutil que sigue al puntero ---------- */


  function initTopbarSentinel() {
    var sentinel = document.getElementById("topbar-sentinel");
    var topbar = document.querySelector(".topbar");
    if (!sentinel || !topbar) return;
    if (typeof IntersectionObserver === "function") {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          topbar.classList.toggle("is-scrolled", !entry.isIntersecting);
        });
      }, { threshold: 0 });
      observer.observe(sentinel);
    } else {
      window.addEventListener("scroll", function () {
        topbar.classList.toggle("is-scrolled", (window.scrollY || 0) >= 8);
      }, { passive: true });
    }
  }

  function renderViewError(tab, err) {
    var safeTab = (tab === "panel" || tab === "calendario" || tab === "clientes" || tab === "propiedades" || tab === "finanzas") ? tab : "panel";
    var container = document.getElementById("view-" + safeTab);
    if (!container) return;
    var msg = err && err.message ? err.message : String(err || "Error inesperado");
    try {
      var sections = document.querySelectorAll(".view-section");
      Array.prototype.forEach.call(sections, function (sec) {
        if (sec && sec.classList) sec.classList.toggle("is-active", sec.id === "view-" + safeTab);
      });
    } catch (e) {}
    try {
      setHTML(container,
        '<div class="render-error" role="alert">' +
          "<h3>No se ha podido mostrar esta sección</h3>" +
          "<p>" + escapeHTML(msg) + "</p>" +
          '<button type="button" class="btn btn-primary" data-action="go-tab" data-tab="panel">Volver a Inicio</button>' +
        "</div>");
    } catch (e) {}
  }

  function showLockScreenIfHidden() {
    var lockScreen = document.getElementById("lock-screen");
    if (lockScreen && lockScreen.hidden) showLockScreen("");
  }

  function switchTab(tab) {
    if (state.locked) {
      showLockScreenIfHidden();
      return;
    }
    try {
      if (!tab || ["panel", "calendario", "clientes", "propiedades", "finanzas"].indexOf(tab) === -1) tab = "panel";
      if (state.staffMode && (tab === "clientes" || tab === "finanzas")) {
        showToast("Esa sección está oculta en modo Staff.", "warn");
        tab = "panel";
      }
      if (isMobileView() && isTabHiddenOnMobile(tab) && !mobileFullSectionsEnabled()) {
        tab = "panel";
      }
      var prevTab = state.activeTab;
      state.activeTab = tab;
      state.quickPayId = null;
      syncTabUI();
      if (typeof window.scrollTo === "function") window.scrollTo(0, 0);
      renderActiveView();
      animateViewIn(tab, prevTab);
      updateNavPills();
    } catch (err) {
      renderViewError(tab, err);
    }
  }

  function renderActiveView() {
    if (state.locked) {
      showLockScreenIfHidden();
      return;
    }
    if (!isPlainObject(state.data)) {
      /* v1.14: si el estado llegara nulo estando desbloqueado, se repara con
         estructuras vacías seguras en lugar de romper la vista o las pestañas. */
      if (!ensureState()) {
        showLockScreenIfHidden();
        return;
      }
    }
    if (isMobileView() && isTabHiddenOnMobile(state.activeTab) && !mobileFullSectionsEnabled()) {
      state.activeTab = "panel";
      syncTabUI();
    }
    var container = document.getElementById("view-" + state.activeTab);
    if (!container) return;
    try {
      syncGlobalPropSelect();
      var mobile = isMobileView();
      if (state.activeTab === "panel") setHTML(container, mobile ? buildMobilePanelHTML() : buildPanelHTML());
      else if (state.activeTab === "calendario") setHTML(container, mobile ? buildMobileFechasHTML() : buildCalendarHTML());
      else if (state.activeTab === "clientes") setHTML(container, mobile ? buildMobileClientsHTML() : buildClientsHTML());
      else if (state.activeTab === "propiedades") setHTML(container, buildPropertiesHTML());
      else if (state.activeTab === "finanzas") setHTML(container, buildFinancesHTML());
    } catch (err) {
      renderViewError(state.activeTab, err);
    }
    updateNavPills();
    viewsDirty = false;
  }

  function buildPropOptionsHTML(selectedId, includeGeneral, includeArchived) {
    var html = "";
    if (includeGeneral) {
      html += '<option value="general"' + (selectedId === "general" ? " selected" : "") + ">General (sin vivienda)</option>";
    }
    getData().properties.forEach(function (p) {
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

    getData().reservations.forEach(function (r) {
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

    getData().expenses.forEach(function (e) {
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
      var busy = getData().reservations.some(function (r) {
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
        var hasBooking = getData().reservations.some(function (r) {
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
      '<div class="progress-fill" data-fill-width="' + clamped + '"></div>' +
    "</div>";
  }

  /* ========================================================================
     RENT//OS v1.1 — Cobro rápido, fianzas en un toque, resumen de clientes
     y protección opcional con contraseña.
     ======================================================================== */
  function getNextDepositStatus(current) {
    if (current === "pendiente") return "retenida";
    if (current === "retenida") return "devuelta";
    if (current === "parcial") return "devuelta";
    return "pendiente";
  }

  function getDepositChipLabel(status) {
    if (status === "pendiente") return "Fianza: Pendiente";
    if (status === "retenida") return "Fianza: Pagada";
    if (status === "devuelta") return "Fianza: Devuelta";
    if (status === "parcial") return "Fianza: Devuelta en parte";
    return "Sin fianza";
  }

  function buildQuickPayPopHTML(r) {
    var pend = getPendingAmount(r);
    var cur = state.settings ? state.settings.currency : "€";
    return '<div class="quick-pay-pop" role="group" aria-label="Cobro rápido">' +
      '<div class="quick-pay-pop-row">' +
        '<label class="sr-only" for="quick-pay-amount">Cantidad a cuenta</label>' +
        '<input id="quick-pay-amount" class="input tabular quick-pay-input" type="text" inputmode="decimal" placeholder="' + escapeHTML(formatNumInput(pend)) + '" aria-label="Cantidad a cuenta (' + escapeHTML(cur) + ')">' +
        '<button type="button" class="btn btn-sm btn-secondary" data-action="quick-pay-partial" data-id="' + escapeHTML(r.id) + '">Apuntar cantidad a cuenta</button>' +
      "</div>" +
      '<div class="quick-pay-pop-row">' +
        '<button type="button" class="btn btn-sm btn-ok" data-action="quick-pay" data-id="' + escapeHTML(r.id) + '">' + icon("check", 14) + "<span>Marcar pagado total</span></button>" +
        '<button type="button" class="btn btn-sm btn-ghost" data-action="quick-pay-close">Cerrar</button>' +
      "</div>" +
    "</div>";
  }

  function buildPayChipHTML(r) {
    if (!r || r.type === "block") return '<span class="badge badge-muted">Bloqueo</span>';
    var ps = getPaymentStatus(r);
    if (ps === "pagado") {
      return '<span class="chip chip-pay is-ok">Pagado ✓</span>';
    }
    var label = ps === "parcial" ? "Parcial" : "Sin pagar";
    var cls = ps === "parcial" ? "is-warn" : "is-danger";
    return '<button type="button" class="chip chip-pay ' + cls + '" data-action="quick-pay-toggle" data-id="' + escapeHTML(r.id) + '" aria-expanded="' + (state.quickPayId === r.id ? "true" : "false") + '">' + label + "</button>";
  }

  function buildDepositChipHTML(r) {
    if (!r || r.type === "block") return '<span class="text-muted">—</span>';
    var st = r.depositStatus || "no_aplica";
    if (st === "no_aplica" || toCents(r.depositAmount) <= 0) {
      return '<span class="chip chip-deposit is-muted">Sin fianza</span>';
    }
    var cls = st === "pendiente" || st === "parcial" ? "is-warn" : (st === "retenida" ? "is-info" : "is-muted");
    var label = getDepositChipLabel(st);
    return '<button type="button" class="chip chip-deposit ' + cls + '" data-action="quick-deposit-cycle" data-id="' + escapeHTML(r.id) + '" title="Tocar para cambiar la fianza" aria-label="' + escapeHTML(label + ". Tocar para cambiar") + '">' + escapeHTML(label) + "</button>";
  }

  function getClientDisplayTag(tag) {
    if (tag === "Habitual / VIP") return "Habitual";
    if (tag === "Conocido") return "Conocido";
    return "Nuevo";
  }

  function getClientTagBadgeClass(tag) {
    if (tag === "Habitual / VIP") return "badge-ok";
    if (tag === "Conocido") return "badge-info";
    return "badge-muted";
  }

  function buildTelHref(phone) {
    if (!phone) return "";
    var clean = String(phone).replace(/[^0-9+]/g, "");
    return clean ? sanitizeUrl("tel:" + clean) : "";
  }

  function getClientStats(c) {
    var stays = getData().reservations.filter(function (r) {
      return r.type !== "block" && (r.clientId === c.id || (r.clientName || "").trim().toLowerCase() === (c.name || "").trim().toLowerCase());
    });
    stays.sort(function (a, b) { return b.checkIn.localeCompare(a.checkIn); });
    var counts = Object.create(null);
    stays.forEach(function (r) { counts[r.propertyId] = (counts[r.propertyId] || 0) + 1; });
    var topPropId = null;
    var topCount = 0;
    stays.forEach(function (r) {
      var n = counts[r.propertyId] || 0;
      if (n > topCount) { topCount = n; topPropId = r.propertyId; }
    });
    var topProp = topPropId ? getProperty(topPropId) : (stays.length ? getProperty(stays[0].propertyId) : null);
    var today = todayISO();
    var upcoming = stays.filter(function (r) { return r.checkIn >= today; }).sort(function (a, b) {
      return a.checkIn.localeCompare(b.checkIn);
    });
    var nextStay = upcoming.length ? upcoming[0] : null;
    var lastStay = stays.length ? stays[0] : null;
    var pendingC = 0;
    var hasDepositPending = false;
    stays.forEach(function (r) {
      pendingC += toCents(getPendingAmount(r));
      if (r.depositStatus === "pendiente") hasDepositPending = true;
    });
    return {
      stays: stays,
      propertyName: topProp ? topProp.name : "",
      nextStay: nextStay,
      lastStay: lastStay,
      pending: fromCents(pendingC),
      hasDepositPending: hasDepositPending
    };
  }

  function buildClientSummaryTextHTML(stats) {
    if (stats.stays.length === 0) return '<span class="client-summary-text">Sin estancias todavía</span>';
    var parts = [];
    if (stats.propertyName) parts.push(stats.propertyName);
    parts.push(stats.stays.length + (stats.stays.length === 1 ? " estancia" : " estancias"));
    if (stats.nextStay) parts.push("Próxima: " + formatDateES(stats.nextStay.checkIn));
    var today = todayISO();
    var done = stats.stays.filter(function (r) { return r.checkOut <= today; }).sort(function (a, b) {
      return b.checkOut.localeCompare(a.checkOut);
    });
    if (done.length) parts.push("Última: " + formatDateES(done[0].checkOut));
    else if (!stats.nextStay && stats.lastStay) parts.push("Última: " + formatDateES(stats.lastStay.checkOut || stats.lastStay.checkIn));
    return '<span class="client-summary-text">' + escapeHTML(parts.join(" · ")) + "</span>";
  }

  function buildClientBadgesHTML(stats) {
    var html = "";
    if (stats.pending > 0) {
      html += '<span class="badge badge-danger">Debe ' + escapeHTML(formatMoney(stats.pending)) + "</span>";
    }
    if (stats.hasDepositPending) {
      html += '<span class="badge badge-warn">Fianza pendiente</span>';
    }
    return html ? '<span class="client-badges">' + html + "</span>" : "";
  }

  var sensitiveTimers = Object.create(null);

  function maskValue(value, kind) {
    var raw = String(value || "");
    if (!raw) return "";
    if (kind === "dni") return "****" + raw.slice(-3);
    if (kind === "phone") {
      var digits = raw.replace(/\D/g, "");
      return "*** ** " + digits.slice(-3);
    }
    if (kind === "iban") return "**** " + raw.replace(/\s/g, "").slice(-4);
    if (kind === "email") {
      var at = raw.indexOf("@");
      return at > 0 ? raw.charAt(0) + "***" + raw.slice(at) : "****";
    }
    return raw.length <= 4 ? "****" : raw.slice(0, 2) + "••••" + raw.slice(-2);
  }

  function isSensitiveRevealed(key) {
    return Boolean(state.revealedSensitive[key]);
  }

  function revealSensitive(key) {
    if (!key || state.staffMode) return;
    state.revealedSensitive[key] = true;
    if (sensitiveTimers[key]) window.clearTimeout(sensitiveTimers[key]);
    sensitiveTimers[key] = window.setTimeout(function () {
      delete state.revealedSensitive[key];
      delete sensitiveTimers[key];
      renderActiveView();
      if (state.settingsOpen) renderSettingsKeepingScroll();
    }, 10000);
    renderActiveView();
  }

  function buildSensitiveValueHTML(value, kind, key) {
    if (!value) return "";
    var masked = (state.staffMode || (state.settings && state.settings.maskSensitive)) && !isSensitiveRevealed(key);
    if (!masked) return "<strong>" + escapeHTML(value) + "</strong>";
    return '<strong class="masked-value">' + escapeHTML(maskValue(value, kind)) + "</strong>" +
      (!state.staffMode
        ? '<button type="button" class="btn btn-xs btn-ghost mask-reveal-btn" data-action="reveal-sensitive" data-key="' + escapeAttr(key) + '">Ver</button>'
        : "");
  }

  function buildClientContactHTML(c, mobile) {
    if (!c.phone) return "";
    var phoneKey = "phone_" + c.id;
    var masked = (state.staffMode || (state.settings && state.settings.maskSensitive)) && !isSensitiveRevealed(phoneKey);
    var telHref = buildTelHref(c.phone);
    var waUrl = buildWhatsAppUrl(c.phone);
    return '<div class="client-contact' + (mobile ? " is-mobile" : "") + '">' +
      '<span class="client-phone-num" data-sensitive>' + icon("phone", 15) + "<span>" + escapeHTML(masked ? maskValue(c.phone, "phone") : c.phone) + "</span></span>" +
      '<div class="client-contact-actions">' +
        (masked
          ? (!state.staffMode
              ? '<button type="button" class="btn btn-xs btn-secondary" data-action="reveal-sensitive" data-key="' + escapeAttr(phoneKey) + '">Ver teléfono</button>'
              : '<span class="field-hint">Oculto en modo Staff</span>')
          : (telHref ? '<a class="btn btn-xs btn-secondary" href="' + escapeAttr(telHref) + '" aria-label="Llamar a ' + escapeAttr(c.name) + '">' + icon("phone", 13) + "<span>Llamar</span></a>" : "") +
            (waUrl ? '<button type="button" class="btn btn-xs btn-secondary" data-action="wa-client" data-id="' + escapeHTML(c.id) + '" aria-label="Abrir WhatsApp con ' + escapeAttr(c.name) + '"><span>WhatsApp</span></button>' : "")) +
      "</div>" +
    "</div>";
  }

  function copyTextToClipboard(text, sensitive) {
    var value = String(text || "");
    function afterCopy() {
      showToast("Copiado.", "ok");
      if (sensitive && state.settings && state.settings.clipboardClear && document.hasFocus()) {
        window.setTimeout(function () {
          if (!document.hasFocus()) return;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("").catch(function () {});
          }
        }, 30000);
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(afterCopy, function () {
        fallbackCopy(value);
        afterCopy();
      });
    } else {
      fallbackCopy(value);
      afterCopy();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = String(text);
    ta.setAttribute("readonly", "");
    ta.className = "clipboard-fallback";
    document.body.appendChild(ta);
    if (typeof ta.select === "function") ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  function setPrivacyMode(on) {
    state.privacyMode = Boolean(on);
    document.body.classList.toggle("is-privacy-mode", state.privacyMode);
    var banner = document.getElementById("privacy-banner");
    if (banner) banner.hidden = !state.privacyMode;
  }

  function buildStaffBannerHTML() {
    if (!state.staffMode) return "";
    return '<div class="staff-banner" role="status">' +
      icon("lock", 16) +
      "<span>Modo Staff activo: Clientes, Cuentas, Ajustes y los importes están ocultos.</span>" +
      '<button type="button" class="btn btn-sm btn-secondary" data-action="staff-exit">Salir con PIN</button>' +
    "</div>";
  }

  /* ========================================================================
     MODO RÁPIDO MÓVIL (< 768px): Inicio, Fechas y Clientes sencillos
     ======================================================================== */
  function buildMobilePanelHTML() {
    var today = todayISO();
    var end7 = addDaysISO(today, 7);

    var pendingCount = 0;
    getData().reservations.forEach(function (r) {
      if (r.type === "block") return;
      if (getPaymentStatus(r) !== "pagado" || r.depositStatus === "pendiente") pendingCount++;
    });

    var upcoming = getData().reservations.filter(function (r) {
      return r.type !== "block" && r.checkIn >= today && r.checkIn <= end7;
    }).sort(function (a, b) {
      return a.checkIn.localeCompare(b.checkIn) || (a.checkOut || "").localeCompare(b.checkOut || "");
    }).slice(0, 4);

    var upcomingHTML = upcoming.length === 0
      ? '<div class="quick-empty">No hay entradas en los próximos 7 días.</div>'
      : upcoming.map(function (r) {
          var prop = getProperty(r.propertyId);
          var units = getBookingUnits(r.checkIn, r.checkOut);
          return '<div class="quick-arrival-card">' +
            '<span class="color-dot" data-dot-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
            '<div class="quick-arrival-main">' +
              '<div class="quick-arrival-name">' + escapeHTML(r.clientName) + "</div>" +
              '<div class="quick-arrival-meta">' + escapeHTML(formatDateES(r.checkIn)) + " → " + escapeHTML(formatDateES(r.checkOut)) + " · " + r.guests + " " + (r.guests === 1 ? "huésped" : "huéspedes") + "</div>" +
              '<div class="quick-arrival-prop">' + escapeHTML(prop ? prop.name : "Vivienda") + " · " + units + " " + getUnitWord(prop, units) + "</div>" +
            "</div>" +
            '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '" aria-label="Editar">' + icon("edit", 14) + "</button>" +
          "</div>";
        }).join("");

    var exits = getData().reservations.filter(function (r) {
      return r.type !== "block" && r.checkOut >= today && r.checkOut <= end7;
    }).sort(function (a, b) { return a.checkOut.localeCompare(b.checkOut); }).slice(0, 4);
    var exitsHTML = exits.length === 0
      ? '<div class="quick-empty">No hay salidas ni limpiezas en los próximos 7 días.</div>'
      : exits.map(function (r) {
          var prop = getProperty(r.propertyId);
          var done = isCleaningDone(r.propertyId, r.checkOut);
          var sameDayIn = getData().reservations.find(function (other) {
            return other.id !== r.id && other.type !== "block" && other.propertyId === r.propertyId && other.checkIn === r.checkOut;
          });
          return '<div class="quick-arrival-card quick-exit-card' + (done ? " is-done" : "") + '">' +
            '<span class="color-dot" data-dot-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
            '<div class="quick-arrival-main">' +
              '<div class="quick-arrival-name">' + escapeHTML(prop ? prop.name : "Vivienda") + (sameDayIn ? " · Cambio rápido" : " · Limpieza") + "</div>" +
              '<div class="quick-arrival-meta">' + escapeHTML(formatDateES(r.checkOut)) + " · Sale: " + escapeHTML(r.clientName) + (sameDayIn ? " · Entra: " + escapeHTML(sameDayIn.clientName) : "") + "</div>" +
            "</div>" +
            (done
              ? '<button type="button" class="btn btn-xs btn-ghost" data-action="toggle-cleaning" data-prop="' + escapeHTML(r.propertyId) + '" data-date="' + escapeHTML(r.checkOut) + '" data-done="0">' + icon("undo", 14) + "<span>Deshacer</span></button>"
              : '<button type="button" class="btn btn-xs btn-secondary" data-action="toggle-cleaning" data-prop="' + escapeHTML(r.propertyId) + '" data-date="' + escapeHTML(r.checkOut) + '" data-done="1">' + icon("check", 14) + "<span>Hecho</span></button>") +
          "</div>";
        }).join("");

    var pendingNoticeHTML = pendingCount > 0
      ? '<button type="button" class="pending-notice" data-action="go-fin-subtab" data-subtab="por_cobrar">' +
          '<span class="pending-dot is-warn"></span>' +
          "<span>" + pendingCount + (pendingCount === 1 ? " reserva con pagos o fianza pendientes" : " reservas con pagos o fianza pendientes") + "</span>" +
          '<span class="pending-notice-link">Ver en Cuentas →</span>' +
        "</button>"
      : "";

    return (
      '<div class="quick-panel">' +
        buildStaffBannerHTML() +
        buildStorageAlertHTML() +
        '<div class="quick-panel-head">' +
          '<span class="section-kicker">Lo importante de hoy</span>' +
          '<h1 class="section-title">Inicio</h1>' +
        "</div>" +
        '<div class="quick-actions">' +
          '<button type="button" class="btn btn-primary quick-action-btn" data-action="new-res">' + icon("plus", 20) + "<span>Añadir fechas</span></button>" +
          '<button type="button" class="btn btn-secondary quick-action-btn" data-action="new-client">' + icon("plus", 20) + "<span>Añadir cliente</span></button>" +
          '<button type="button" class="btn btn-secondary quick-action-btn" data-action="open-search">' + icon("search", 20) + "<span>Buscar</span></button>" +
        "</div>" +
        pendingNoticeHTML +
        '<div class="quick-arrivals">' +
          '<h2 class="quick-section-title">Próximos 7 días · Entradas</h2>' +
          upcomingHTML +
          '<h2 class="quick-section-title quick-section-title-gap">Salidas y limpiezas</h2>' +
          exitsHTML +
        "</div>" +
      "</div>"
    );
  }

  function buildMobileFechasHTML() {
    var cursorP = parseISODate(state.calCursor) || parseISODate(todayISO());
    var today = todayISO();
    var firstISO = toISODate(cursorP.y, cursorP.m, 1);
    var startOffset = getWeekdayOffset(firstISO);
    var daysInMonth = getDaysInMonth(cursorP.y, cursorP.m);
    var totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    var reservations = getFilteredReservationsForCalendar();
    var selISO = state.calSelectedDay || today;
    var viewMode = ["month", "week", "agenda"].indexOf(state.calView) !== -1 ? state.calView : "month";
    var viewSelectorHTML = '<div class="btn-group m-cal-view-group" data-pill-group="cal-view" role="group" aria-label="Vista de calendario">' +
      [["month", "Mes"], ["week", "Semana"], ["agenda", "Agenda"]].map(function (opt) {
        return '<button type="button" class="btn seg-btn' + (viewMode === opt[0] ? " is-active" : "") + '" data-action="cal-view" data-view="' + opt[0] + '">' + opt[1] + "</button>";
      }).join("") +
    "</div>";

    var weekdaysHTML = getWeekdayLabels().map(function (w) {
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
        return '<span class="m-cal-dot" data-dot-color="' + escapeHTML(col) + '"></span>';
      }).join("");
      cellsHTML +=
        '<button type="button" class="m-cal-day' +
          (isOther ? " is-other" : "") +
          (isToday ? " is-today" : "") +
          (isSelected ? " is-selected" : "") +
          (isWeekendISO(iso) ? " is-weekend" : "") +
          '" data-action="cal-cell-click" data-date="' + iso + '" aria-label="' + escapeHTML(formatDateES(iso)) + '">' +
          ((state.settings.showWeekNumbers && i % 7 === 0) ? '<span class="m-cal-weeknum">' + getISOWeekNumber(iso) + "</span>" : "") +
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
            return '<div class="m-day-card" data-edge-color="#8A909E">' +
              '<div class="m-day-card-top"><span class="m-day-name">Bloqueo</span><span class="badge badge-muted">Ocupado</span></div>' +
              '<div class="m-day-prop"><span class="color-dot" data-dot-color="' + escapeHTML(propColor) + '"></span><span>' + escapeHTML(propName) + "</span></div>" +
              '<div class="m-day-dates">' + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + "</div>" +
              (r.notes ? '<div class="m-day-dates">' + escapeHTML(r.notes) + "</div>" : "") +
              '<button type="button" class="btn btn-secondary m-day-edit" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 15) + "<span>Editar</span></button>" +
            "</div>";
          }
          var pm = getPaymentMeta(getPaymentStatus(r));
          var dm = getDepositMeta(r.depositStatus);
          return '<div class="m-day-card" data-edge-color="' + escapeHTML(propColor) + '">' +
            '<div class="m-day-card-top">' +
              '<span class="m-day-name">' + escapeHTML(r.clientName) + "</span>" +
            "</div>" +
            '<div class="m-day-prop"><span class="color-dot" data-dot-color="' + escapeHTML(propColor) + '"></span><span>' + escapeHTML(propName) + "</span></div>" +
            '<div class="m-day-dates">' + escapeHTML(formatDateES(r.checkIn)) + " – " + escapeHTML(formatDateES(r.checkOut)) + "</div>" +
            '<div class="m-day-badges">' +
              '<span class="badge ' + pm.badge + '">' + escapeHTML(pm.label) + "</span>" +
              '<span class="badge ' + dm.badge + '">' + escapeHTML(getDepositLongLabel(r.depositStatus)) + "</span>" +
            "</div>" +
            '<div class="m-day-actions">' +
              '<button type="button" class="btn btn-secondary m-day-edit" data-action="print-receipt" data-id="' + escapeHTML(r.id) + '">' + icon("download", 15) + "<span>Recibo</span></button>" +
              '<button type="button" class="btn btn-secondary m-day-edit" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 15) + "<span>Editar</span></button>" +
            "</div>" +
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
        viewSelectorHTML +
        '<div class="m-fechas-tools">' +
          '<button type="button" class="btn btn-sm btn-secondary" data-action="new-block" data-date="' + escapeHTML(selISO) + '">' + icon("archive", 14) + "<span>Bloquear días</span></button>" +
          '<button type="button" class="btn btn-sm btn-secondary" data-action="print-month">' + icon("download", 14) + "<span>Imprimir mes</span></button>" +
        "</div>" +
        buildLegendStripHTML() +
        '<button type="button" class="btn btn-primary m-add-dates-btn" data-action="new-res" data-date="' + escapeHTML(selISO) + '">' + icon("plus", 20) + "<span>Añadir fechas</span></button>" +
        (viewMode === "month"
          ? '<div class="m-cal-card">' +
              '<div class="m-cal-weekdays">' + weekdaysHTML + "</div>" +
              '<div class="m-cal-days">' + cellsHTML + "</div>" +
            "</div>" +
            '<div class="m-day-detail">' +
              '<div class="m-day-detail-head">' +
                '<h2 class="m-day-title">' + (selISO === today ? "Hoy · " : "") + escapeHTML(formatDateES(selISO)) + "</h2>" +
                '<button type="button" class="btn btn-sm btn-primary" data-action="new-res" data-date="' + escapeHTML(selISO) + '">' + icon("plus", 15) + "<span>Añadir</span></button>" +
              "</div>" +
              selCardsHTML +
            "</div>"
          : (viewMode === "week"
              ? buildMobileWeekListHTML()
              : '<div class="m-agenda-wrap">' + buildCalendarAgendaHTML(cursorP) + "</div>")) +
      "</div>"
    );
  }

  function buildMobileWeekListHTML() {
    var today = todayISO();
    var offset = getWeekdayOffset(state.calCursor);
    var monday = addDaysISO(state.calCursor, -offset);
    var reservations = getFilteredReservationsForCalendar();
    var labels = getWeekdayLabels();
    var daysHTML = "";
    for (var i = 0; i < 7; i++) {
      var iso = addDaysISO(monday, i);
      var p = parseISODate(iso);
      var dayEvents = reservations.filter(function (r) { return isDateInBooking(iso, r); });
      daysHTML += '<div class="m-week-day' + (iso === today ? " is-today" : "") + '">' +
        '<div class="m-week-day-head">' +
          '<span class="m-week-day-name">' + labels[i] + "</span>" +
          '<span class="m-week-day-num tabular">' + p.d + " " + MONTHS_SHORT_ES[p.m] + "</span>" +
          '<button type="button" class="btn btn-xs btn-ghost m-week-add" data-action="new-res" data-date="' + iso + '" aria-label="Añadir reserva el ' + escapeHTML(formatDateES(iso)) + '">' + icon("plus", 13) + "</button>" +
        "</div>" +
        (dayEvents.length === 0
          ? '<div class="m-week-empty">Libre</div>'
          : dayEvents.map(function (r) {
              var prop = getProperty(r.propertyId);
              return '<button type="button" class="m-week-ev" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' +
                '<span class="color-dot" data-dot-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
                '<span class="m-week-ev-name">' + escapeHTML(r.type === "block" ? "Bloqueo · " + (r.notes || prop && prop.name || "") : r.clientName) + "</span>" +
                '<span class="m-week-ev-prop">' + escapeHTML(prop ? prop.name : "Vivienda") + "</span>" +
              "</button>";
            }).join("")) +
      "</div>";
    }
    return '<div class="m-week-list">' + daysHTML + "</div>";
  }

  function buildMobileClientsHTML() {
    var search = state.clientsSearch.trim().toLowerCase();
    var filtered = getData().clients.filter(function (c) {
      if (!search) return true;
      return (c.name || "").toLowerCase().indexOf(search) !== -1 ||
        (c.phone || "").toLowerCase().indexOf(search) !== -1 ||
        (c.email || "").toLowerCase().indexOf(search) !== -1 ||
        (c.dni || "").toLowerCase().indexOf(search) !== -1;
    });
    filtered.sort(function (a, b) { return (a.name || "").localeCompare(b.name || ""); });

    var cardsHTML = filtered.length === 0
      ? '<div class="quick-empty">' + (getData().clients.length === 0
          ? "Todavía no hay clientes. Pulsa «Añadir cliente» para apuntar el primero."
          : "No hay clientes que coincidan con la búsqueda.") + "</div>"
      : filtered.map(function (c) {
          var stats = getClientStats(c);
          var contactHTML = buildClientContactHTML(c, true);
          return (
            '<article class="m-client-card">' +
              '<div class="m-client-head">' +
                '<h3 class="m-client-name">' + escapeHTML(c.name) + "</h3>" +
                '<span class="badge ' + getClientTagBadgeClass(c.tag) + '">' + escapeHTML(getClientDisplayTag(c.tag)) + "</span>" +
              "</div>" +
              contactHTML +
              (c.dni ? '<div class="client-doc" data-sensitive>DNI / Pasaporte: ' + buildSensitiveValueHTML(c.dni, "dni", "dni_" + c.id) + "</div>" : "") +
              '<div class="client-summary">' + buildClientSummaryTextHTML(stats) + buildClientBadgesHTML(stats) + "</div>" +
              (c.notes ? '<p class="m-client-note">' + escapeHTML(c.notes) + "</p>" : "") +
              '<div class="m-client-actions">' +
                '<button type="button" class="btn btn-primary" data-action="new-res-client" data-id="' + escapeHTML(c.id) + '">' + icon("plus", 18) + "<span>Reservar</span></button>" +
                (c.phone ? '<button type="button" class="btn btn-secondary" data-action="wa-client" data-id="' + escapeHTML(c.id) + '">WhatsApp</button>' : "") +
                '<button type="button" class="btn btn-secondary" data-action="edit-client" data-id="' + escapeHTML(c.id) + '">' + icon("edit", 16) + "<span>Ver / Editar</span></button>" +
              "</div>" +
              '<div class="m-client-actions-secondary">' +
                (c.phone ? '<button type="button" class="btn btn-sm btn-ghost" data-action="copy-client-phone" data-id="' + escapeHTML(c.id) + '">Copiar teléfono</button>' : "") +
                '<button type="button" class="btn btn-sm btn-ghost" data-action="print-client" data-id="' + escapeHTML(c.id) + '">' + icon("download", 14) + "<span>Imprimir ficha</span></button>" +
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
    var today = todayISO();
    var end7 = addDaysISO(today, 7);

    var checkIns = [];
    var checkOuts = [];
    var pendingCount = 0;

    var filteredRes = getData().reservations.filter(function (r) {
      return state.globalPropFilter === "all" || r.propertyId === state.globalPropFilter;
    });

    filteredRes.forEach(function (r) {
      if (r.type === "block") return;
      if (r.checkIn >= today && r.checkIn <= end7) checkIns.push(r);
      if (r.checkOut >= today && r.checkOut <= end7) checkOuts.push(r);
      if (getPaymentStatus(r) !== "pagado" || r.depositStatus === "pendiente") pendingCount++;
    });

    checkIns.sort(function (a, b) { return a.checkIn.localeCompare(b.checkIn); });
    checkOuts.sort(function (a, b) { return a.checkOut.localeCompare(b.checkOut); });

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
                '<span class="color-dot" data-dot-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
                escapeHTML(r.clientName) +
                '<span class="badge ' + pm.badge + '">' + pm.label + "</span>" +
                '<span class="badge ' + dm.badge + '">' + dm.short + "</span>" +
              "</div>" +
              '<div class="radar-item-meta">' +
                "<span>" + escapeHTML(prop ? prop.name : "Vivienda") + "</span>" +
                "<span>" + escapeHTML(formatShortDateES(r.checkIn)) + " – " + escapeHTML(formatShortDateES(r.checkOut)) + " · " + units + " " + getUnitWord(prop, units) + "</span>" +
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
                '<span class="color-dot" data-dot-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
                escapeHTML(r.clientName) +
                '<span class="badge ' + pm.badge + '">' + pm.label + "</span>" +
                '<span class="badge ' + dm.badge + '">' + dm.short + "</span>" +
              "</div>" +
              '<div class="radar-item-meta">' +
                "<span>" + escapeHTML(prop ? prop.name : "Vivienda") + "</span>" +
                "<span>Salida: " + escapeHTML(formatShortDateES(r.checkOut)) + " · " + escapeHTML(formatTimeLabel(state.settings.checkOutTime)) + "</span>" +
              "</div>" +
            "</div>" +
            '<div class="radar-item-actions">' +
              '<button type="button" class="btn btn-xs btn-ghost" data-action="print-receipt" data-id="' + escapeHTML(r.id) + '">' + icon("download", 13) + "<span>Recibo</span></button>" +
              '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
            "</div>" +
          "</div>";
        }).join("");

    var cleaningsHTML = checkOuts.length === 0
      ? '<div class="empty-state">No hay salidas ni limpiezas en los próximos 7 días.</div>'
      : checkOuts.map(function (r) {
          var prop = getProperty(r.propertyId);
          var sameDayIn = filteredRes.find(function (other) {
            return other.id !== r.id && other.type !== "block" &&
              other.propertyId === r.propertyId && other.checkIn === r.checkOut;
          });
          var done = isCleaningDone(r.propertyId, r.checkOut);
          return '<div class="radar-item cleaning-item' + (done ? " is-done" : "") + (sameDayIn ? " is-turnover" : "") + '">' +
            '<div class="radar-item-main">' +
              '<div class="radar-item-title">' +
                '<span class="color-dot" data-dot-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
                escapeHTML(prop ? prop.name : "Vivienda") +
                (sameDayIn
                  ? '<span class="badge badge-warn">Cambio rápido</span>'
                  : '<span class="badge badge-neutral">Limpieza</span>') +
                (done ? '<span class="badge badge-ok">Hecho</span>' : "") +
              "</div>" +
              '<div class="radar-item-meta">' +
                "<span>" + escapeHTML(formatShortDateES(r.checkOut)) + " · " + escapeHTML(formatTimeLabel(state.settings.checkOutTime)) + "</span>" +
                "<span>Sale: " + escapeHTML(r.clientName) + "</span>" +
                (sameDayIn ? "<span>Entra: " + escapeHTML(sameDayIn.clientName) + " · " + escapeHTML(formatTimeLabel(state.settings.checkInTime)) + "</span>" : "") +
              "</div>" +
            "</div>" +
            '<div class="radar-item-actions">' +
              (sameDayIn ? '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(sameDayIn.id) + '">' + icon("edit", 13) + "<span>Cambio rápido</span></button>" : "") +
              (done
                ? '<button type="button" class="btn btn-xs btn-ghost" data-action="toggle-cleaning" data-prop="' + escapeHTML(r.propertyId) + '" data-date="' + escapeHTML(r.checkOut) + '" data-done="0">' + icon("undo", 13) + "<span>Deshacer</span></button>"
                : '<button type="button" class="btn btn-xs btn-secondary" data-action="toggle-cleaning" data-prop="' + escapeHTML(r.propertyId) + '" data-date="' + escapeHTML(r.checkOut) + '" data-done="1">' + icon("check", 13) + "<span>Hecho</span></button>") +
            "</div>" +
          "</div>";
        }).join("");

    var pendingNoticeHTML = pendingCount > 0
      ? '<button type="button" class="pending-notice" data-action="go-fin-subtab" data-subtab="por_cobrar">' +
          '<span class="pending-dot is-warn"></span>' +
          "<span>" + pendingCount + (pendingCount === 1 ? " reserva con pagos o fianza pendientes" : " reservas con pagos o fianza pendientes") + "</span>" +
          '<span class="pending-notice-link">Ver en Cuentas →</span>' +
        "</button>"
      : "";

    return (
      '<div class="section-header">' +
        '<div class="section-title-group">' +
          '<span class="section-kicker">Lo importante de hoy</span>' +
          '<h1 class="section-title">Inicio</h1>' +
        "</div>" +
      "</div>" +

      buildStaffBannerHTML() +
      buildStorageAlertHTML() +

      '<div class="home-actions">' +
        '<button type="button" class="btn btn-primary home-action-btn" data-action="new-res">' + icon("plus", 18) + "<span>Añadir fechas</span></button>" +
        '<button type="button" class="btn btn-secondary home-action-btn" data-action="new-client">' + icon("plus", 18) + "<span>Añadir cliente</span></button>" +
        '<button type="button" class="btn btn-secondary home-action-btn" data-action="open-search">' + icon("search", 18) + "<span>Buscar</span></button>" +
      "</div>" +

      pendingNoticeHTML +

      '<div class="panel">' +
        '<div class="panel-header">' +
          '<h2 class="panel-title">Próximos 7 días</h2>' +
          '<span class="panel-meta"><span class="kpi-dot is-ok"></span>' + escapeHTML(formatShortDateES(today)) + " – " + escapeHTML(formatShortDateES(end7)) + "</span>" +
        "</div>" +
        '<div class="radar-grid radar-grid-3">' +
          '<div class="radar-subpanel">' +
            '<div class="radar-subpanel-header"><h3 class="radar-subpanel-title">Entradas</h3><span class="badge badge-neutral">' + checkIns.length + "</span></div>" +
            '<div class="radar-list">' + checkInsHTML + "</div>" +
          "</div>" +
          '<div class="radar-subpanel">' +
            '<div class="radar-subpanel-header"><h3 class="radar-subpanel-title">Salidas</h3><span class="badge badge-neutral">' + checkOuts.length + "</span></div>" +
            '<div class="radar-list">' + checkOutsHTML + "</div>" +
          "</div>" +
          '<div class="radar-subpanel">' +
            '<div class="radar-subpanel-header"><h3 class="radar-subpanel-title">Limpiezas</h3><span class="badge badge-neutral">' + checkOuts.length + "</span></div>" +
            '<div class="radar-list">' + cleaningsHTML + "</div>" +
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
          '<span class="color-dot" data-dot-color="' + escapeHTML(p.color) + '"></span>' +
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
          '<div class="btn-group" data-pill-group="cal-view" role="group" aria-label="Vista de calendario">' +
            '<button type="button" class="btn seg-btn' + (state.calView === "month" ? " is-active" : "") + '" data-action="cal-view" data-view="month">Mes</button>' +
            '<button type="button" class="btn seg-btn' + (state.calView === "week" ? " is-active" : "") + '" data-action="cal-view" data-view="week">Semana</button>' +
            '<button type="button" class="btn seg-btn' + (state.calView === "agenda" ? " is-active" : "") + '" data-action="cal-view" data-view="agenda">Agenda</button>' +
          "</div>" +
          '<button type="button" class="btn btn-secondary" data-action="new-block">' + icon("archive", 15) + "<span>Bloquear días</span></button>" +
          '<button type="button" class="btn btn-secondary" data-action="print-month">' + icon("download", 15) + "<span>Imprimir mes</span></button>" +
          '<button type="button" class="btn btn-primary" data-action="new-res">' + icon("plus", 16) + "<span>Nueva reserva</span></button>" +
        "</div>" +
      "</div>" +

      '<div class="cal-sub-bar">' +
        '<div class="chip-bar">' + chipsHTML + "</div>" +
        buildLegendStripHTML() +
      "</div>" +

      bodyHTML
    );
  }

  function getFilteredReservationsForCalendar() {
    return getData().reservations.filter(function (r) {
      if (state.globalPropFilter !== "all" && r.propertyId !== state.globalPropFilter) return false;
      return reservationMatchesLegend(r, state.calLegendFilter);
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

    return '<button type="button" class="cal-event-bar" data-edge-color="' + escapeHTML(color) + '" data-action="edit-res" data-id="' + escapeHTML(r.id) + '" title="' + escapeHTML(r.clientName + " — " + (prop ? prop.name : "")) + '">' +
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
    var startOffset = getWeekdayOffset(firstISO);
    var daysInMonth = getDaysInMonth(cursorP.y, cursorP.m);
    var totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    var reservations = getFilteredReservationsForCalendar();

    var weekdaysHTML = getWeekdayLabels().map(function (w) {
      return '<div class="cal-weekday">' + w + "</div>";
    }).join("");

    var weeksHTML = "";
    var numWeeks = totalCells / 7;
    for (var w = 0; w < numWeeks; w++) {
      var weekStartISO = toISODate(cursorP.y, cursorP.m, w * 7 - startOffset + 1);
      var weekEndISO = addDaysISO(weekStartISO, 7);
      var cells = "";
      for (var c = 0; c < 7; c++) {
        var i = w * 7 + c;
        var dayNum = i - startOffset + 1;
        var iso = toISODate(cursorP.y, cursorP.m, dayNum);
        var p = parseISODate(iso);
        var isOther = p.m !== cursorP.m;
        var isToday = iso === today;
        var isSelected = iso === state.calSelectedDay;
        cells +=
          '<div class="cal-cell' +
            (isOther ? " is-other-month" : "") +
            (isToday ? " is-today" : "") +
            (isSelected ? " is-selected" : "") +
            (isWeekendISO(iso) ? " is-weekend" : "") +
            '" data-action="cal-cell-click" data-date="' + iso + '">' +
            '<div class="cal-cell-top">' +
              ((state.settings.showWeekNumbers && c === 0) ? '<span class="cal-week-num">' + getISOWeekNumber(iso) + "</span>" : "") +
              '<span class="cal-day-num">' + p.d + "</span>" +
              '<span class="cal-add-hint">' + icon("plus", 12) + "</span>" +
            "</div>" +
          "</div>";
      }

      var segs = [];
      reservations.forEach(function (r) {
        var effEnd = getEffectiveEnd(r.checkIn, r.checkOut);
        var sStart = r.checkIn > weekStartISO ? r.checkIn : weekStartISO;
        var sEnd = effEnd < weekEndISO ? effEnd : weekEndISO;
        if (sStart >= sEnd) return;
        var startCol = diffDaysUTC(weekStartISO, sStart);
        var span = diffDaysUTC(sStart, sEnd);
        if (startCol < 0 || span <= 0) return;
        segs.push({
          r: r,
          startCol: startCol,
          span: Math.min(span, 7 - startCol),
          fullStart: r.checkIn >= weekStartISO,
          fullEnd: effEnd <= weekEndISO
        });
      });
      segs.sort(function (a, b) {
        return a.startCol - b.startCol || b.span - a.span || a.r.checkIn.localeCompare(b.r.checkIn);
      });
      var laneEnds = [];
      segs.forEach(function (seg) {
        var lane = -1;
        for (var l = 0; l < 6; l++) {
          if (laneEnds[l] === undefined || laneEnds[l] <= seg.startCol) {
            lane = l;
            laneEnds[l] = seg.startCol + seg.span;
            break;
          }
        }
        if (lane === -1) lane = 5;
        seg.lane = lane;
      });

      var barsHTML = segs.map(function (seg) {
        var r = seg.r;
        var prop = getProperty(r.propertyId);
        var isBlock = r.type === "block";
        var label = isBlock ? ("Bloqueo · " + (r.notes || "Ocupado")) : r.clientName;
        var pm = isBlock ? null : getPaymentMeta(getPaymentStatus(r));
        var title = isBlock
          ? ((prop ? prop.name + ": " : "") + "Bloqueo — " + (r.notes || ""))
          : (r.clientName + " — " + (prop ? prop.name : "Vivienda") + " · " + formatDateES(r.checkIn) + " – " + formatDateES(r.checkOut));
        return '<button type="button" class="cal-bar cal-col-' + (seg.startCol + 1) + " cal-span-" + seg.span + " cal-lane-" + seg.lane +
          (seg.fullStart ? " is-start" : "") + (seg.fullEnd ? " is-end" : "") +
          (isBlock ? " is-block" : " " + (pm ? pm.mini : "")) + '"' +
          (isBlock ? "" : ' data-edge-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '"') +
          ' data-action="edit-res" data-id="' + escapeHTML(r.id) + '" title="' + escapeHTML(title) + '">' +
          '<span class="cal-bar-label">' + escapeHTML(label) + "</span>" +
        "</button>";
      }).join("");

      var lanesUsed = Math.max(0, laneEnds.length);
      weeksHTML +=
        '<div class="cal-week" data-lanes="' + Math.min(lanesUsed, 6) + '">' +
          cells +
          '<div class="cal-bars-layer">' + barsHTML + "</div>" +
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
        '<div class="cal-days">' + weeksHTML + "</div>" +
      "</div>" +
      '<div class="cal-mobile-detail panel">' +
        '<div class="panel-header">' +
          '<h3 class="panel-title">Día ' + escapeHTML(formatDateES(selISO)) + "</h3>" +
          '<div class="toolbar">' +
            '<button type="button" class="btn btn-xs btn-secondary" data-action="new-block" data-date="' + escapeHTML(selISO) + '">' + icon("archive", 13) + "<span>Bloquear</span></button>" +
            '<button type="button" class="btn btn-xs btn-primary" data-action="new-res" data-date="' + escapeHTML(selISO) + '">' + icon("plus", 14) + "<span>Reservar</span></button>" +
          "</div>" +
        "</div>" +
        '<div class="radar-list">' + selListHTML + "</div>" +
      "</div>"
    );
  }

  function buildCalendarWeekHTML() {
    var today = todayISO();
    var offset = getWeekdayOffset(state.calCursor);
    var monday = addDaysISO(state.calCursor, -offset);
    var reservations = getFilteredReservationsForCalendar();

    var colsHTML = "";
    for (var i = 0; i < 7; i++) {
      var iso = addDaysISO(monday, i);
      var p = parseISODate(iso);
      var isToday = iso === today;
      var dayEvents = reservations.filter(function (r) { return isDateInBooking(iso, r); });

      colsHTML +=
        '<div class="week-col' + (isToday ? " is-today" : "") + (isWeekendISO(iso) ? " is-weekend" : "") + '">' +
          '<div class="week-col-header">' +
            '<div>' +
              ((state.settings.showWeekNumbers && i === 0) ? '<span class="cal-week-num">S' + getISOWeekNumber(iso) + "</span>" : "") +
              '<div class="text-muted cal-weekday-label">' + getWeekdayLabels()[i] + "</div>" +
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
              '<span class="color-dot" data-dot-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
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
      return '<div class="agenda-row" data-edge-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '">' +
        '<div class="radar-item-main">' +
          '<div class="radar-item-title">' +
            '<span class="color-dot" data-dot-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' +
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
          '<button type="button" class="btn btn-sm btn-ghost" data-action="print-receipt" data-id="' + escapeHTML(r.id) + '" title="Imprimir recibo">' + icon("download", 13) + "<span>Recibo</span></button>" +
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
        '<button type="button" class="btn btn-secondary" data-action="new-block" data-date="' + escapeHTML(iso) + '">' + icon("archive", 15) + "<span>Bloquear días</span></button>" +
        '<div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>' +
          '<button type="button" class="btn btn-primary" data-action="new-res" data-date="' + escapeHTML(iso) + '">' + icon("plus", 15) + "<span>Reservar</span></button>" +
        "</div>"
    });
  }

  /* ========================================================================
     MODAL CREAR / EDITAR RESERVA O BLOQUEO
     ======================================================================== */
  function openReservationModal(opts) {
    if (state.staffMode) {
      showToast("Modo Staff: solo consulta.", "warn");
      return;
    }
    opts = opts || {};
    var existing = opts.id ? getReservation(opts.id) : null;
    var activeProps = getActiveProperties();
    var defaultPropId = opts.propertyId ||
      (state.globalPropFilter !== "all" ? state.globalPropFilter : (activeProps[0] ? activeProps[0].id : (getData().properties[0] ? getData().properties[0].id : "")));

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
    var offset = getWeekdayOffset(firstISO);
    var daysInMonth = getDaysInMonth(ym.y, ym.m);
    var totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;

    var occRes = getData().reservations.filter(function (r) {
      return r.propertyId === draft.propertyId && r.id !== draft.id;
    });

    var effEnd = getEffectiveEnd(draft.checkIn, draft.checkOut);
    var wdHTML = getWeekdayLabels().map(function (w) {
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
      getData().clients.map(function (c) {
        return '<option value="' + escapeHTML(c.id) + '"' + (d.clientId === c.id ? " selected" : "") + ">" +
          escapeHTML(c.name + (c.phone ? " (" + c.phone + ")" : "")) + "</option>";
      }).join("");

    var overlapHTML = overlap
      ? '<div class="alert-box alert-danger" id="res-overlap-box"><span><strong>Esas fechas ya están ocupadas</strong> por ' +
        escapeHTML(overlap.type === "block" ? ("un bloqueo" + (overlap.notes ? " (" + overlap.notes + ")" : "")) : overlap.clientName) +
        " del " + escapeHTML(formatDateES(overlap.checkIn)) + " al " + escapeHTML(formatDateES(overlap.checkOut)) +
        ". Elige otras fechas; no se ha perdido nada.</span></div>"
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
                '<label class="field-label" for="res-block-reason">Motivo del bloqueo</label>' +
                '<select id="res-block-reason" class="select" data-change="res-block-reason">' +
                  '<option value="">Elige un motivo...</option>' +
                  BLOCK_REASONS.map(function (r) {
                    return '<option value="' + escapeHTML(r) + '"' + (d.notes.indexOf(r) === 0 ? " selected" : "") + ">" + escapeHTML(r) + "</option>";
                  }).join("") +
                "</select>" +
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
              buildSameDayNoticeHTML(d) +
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
              "</div>" +
            "</div>" +

            '<div class="modal-section">' +
              '<h3 class="modal-section-title">Pago</h3>' +
              '<div class="form-grid">' +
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

        (isBlock ? "" :
          '<div class="modal-section">' +
            '<div class="field">' +
              '<label class="field-label" for="res-notes">Notas (opcional)</label>' +
              '<textarea id="res-notes" class="textarea" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Ej. Llega a las 16:00, viaja con mascota..." data-input="res-field" data-field="notes">' + escapeHTML(d.notes) + "</textarea>" +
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
        (d.id && !isBlock ? '<button type="button" class="btn btn-ghost" data-action="print-receipt" data-id="' + escapeHTML(d.id) + '">' + icon("download", 15) + "<span>Recibo</span></button>" : "") +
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

  function buildSameDayNoticeHTML(d) {
    if (d.type === "block") return "";
    var leaving = getData().reservations.filter(function (r) {
      return r.id !== d.id && r.type !== "block" && r.propertyId === d.propertyId && r.checkOut === d.checkIn;
    });
    var arriving = getData().reservations.filter(function (r) {
      return r.id !== d.id && r.type !== "block" && r.propertyId === d.propertyId && r.checkIn === d.checkOut;
    });
    if (!leaving.length && !arriving.length) return "";
    var parts = [];
    if (leaving.length) {
      parts.push("Entra el mismo día que sale " + leaving.map(function (r) { return r.clientName; }).join(", ") + " (Cambio rápido)");
    }
    if (arriving.length) {
      parts.push("Sale el mismo día que entra " + arriving.map(function (r) { return r.clientName; }).join(", ") + " (Cambio rápido)");
    }
    return '<div class="alert-box alert-neutral same-day-note"><span>' + escapeHTML(parts.join(" · ")) + "</span></div>";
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
      getData().clients.map(function (c) {
        return '<option value="' + escapeHTML(c.id) + '"' + (d.clientId === c.id ? " selected" : "") + ">" +
          escapeHTML(c.name + (c.phone ? " (" + c.phone + ")" : "")) + "</option>";
      }).join("");

    var overlapHTML = overlap
      ? '<div class="alert-box alert-danger" id="res-overlap-box"><span><strong>Esas fechas ya están ocupadas</strong> por ' +
        escapeHTML(overlap.type === "block" ? ("un bloqueo" + (overlap.notes ? " (" + overlap.notes + ")" : "")) : overlap.clientName) +
        " del " + escapeHTML(formatDateES(overlap.checkIn)) + " al " + escapeHTML(formatDateES(overlap.checkOut)) +
        ". Elige otras fechas; no se ha perdido nada de lo que has escrito.</span></div>"
      : '<div id="res-overlap-box"></div>';

    var isBlock = d.type === "block";

    var clientSectionHTML = isBlock
      ? ""
      : '<div class="form-grid">' +
          '<div class="field col-span-2">' +
            '<label class="field-label" for="res-client-select">Cliente guardado</label>' +
            '<select id="res-client-select" class="select" data-change="res-client-pick">' + clientOpts + "</select>" +
            '<span class="field-hint">Si escribes uno nuevo abajo, se guardará solo en Clientes.</span>' +
          "</div>" +
          '<div class="field">' +
            '<label class="field-label" for="res-client-name">Nombre y apellidos</label>' +
            '<input id="res-client-name" class="input" type="text" placeholder="Ej. Ana García López" value="' + escapeHTML(d.clientName) + '" data-input="res-field" data-field="clientName">' +
          "</div>" +
          '<div class="field">' +
            '<label class="field-label" for="res-client-phone">Teléfono</label>' +
            '<input id="res-client-phone" class="input tabular" type="tel" placeholder="600123456" value="' + escapeHTML(d.clientPhone) + '" data-input="res-field" data-field="clientPhone">' +
          "</div>" +
          '<div class="field">' +
            '<label class="field-label" for="res-client-dni">DNI / NIE / Pasaporte</label>' +
            '<input id="res-client-dni" class="input tabular" type="text" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="12345678A" value="' + escapeHTML(d.clientDni) + '" data-input="res-field" data-field="clientDni">' +
          "</div>" +
          '<div class="field">' +
            '<label class="field-label" for="res-client-email">Email</label>' +
            '<input id="res-client-email" class="input" type="email" placeholder="cliente@correo.es" value="' + escapeHTML(d.clientEmail) + '" data-input="res-field" data-field="clientEmail">' +
          "</div>" +
          '<div class="field">' +
            '<span class="field-label">Huéspedes</span>' +
            '<div class="stepper">' +
              '<button type="button" class="stepper-btn" data-action="res-guests" data-delta="-1" aria-label="Un huésped menos">−</button>' +
              '<span class="stepper-val" id="res-guests-val">' + d.guests + "</span>" +
              '<button type="button" class="stepper-btn" data-action="res-guests" data-delta="1" aria-label="Un huésped más">+</button>' +
            "</div>" +
          "</div>" +
        "</div>";

    var blockReasonHTML = isBlock
      ? '<div class="field">' +
          '<label class="field-label" for="res-block-reason">Motivo del bloqueo</label>' +
          '<select id="res-block-reason" class="select" data-change="res-block-reason">' +
            '<option value="">Elige un motivo...</option>' +
            BLOCK_REASONS.map(function (r) {
              return '<option value="' + escapeHTML(r) + '"' + (d.notes.indexOf(r) === 0 ? " selected" : "") + ">" + escapeHTML(r) + "</option>";
            }).join("") +
          "</select>" +
        "</div>"
      : "";

    var bodyHTML =
      '<div class="res-flow">' +
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">1 · Vivienda y cliente</h3>' +
          '<div class="form-grid">' +
            '<div class="field">' +
              '<span class="field-label">¿Qué quieres apuntar?</span>' +
              '<div class="btn-group">' +
                '<button type="button" class="btn seg-btn' + (!isBlock ? " is-active" : "") + '" data-action="res-type" data-type="booking">Reserva de cliente</button>' +
                '<button type="button" class="btn seg-btn' + (isBlock ? " is-active" : "") + '" data-action="res-type" data-type="block">Bloqueo</button>' +
              "</div>" +
            "</div>" +
            '<div class="field">' +
              '<label class="field-label" for="res-prop">Vivienda</label>' +
              '<select id="res-prop" class="select" data-change="res-prop">' +
                buildPropOptionsHTML(d.propertyId, false, true) +
              "</select>" +
            "</div>" +
          "</div>" +
          clientSectionHTML +
          (isBlock ? '<div class="form-grid">' + blockReasonHTML + "</div>" : "") +
        "</div>" +

        '<div class="modal-section">' +
          '<h3 class="modal-section-title">2 · Fechas · ' + units + " " + unitWord + "</h3>" +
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
          buildSameDayNoticeHTML(d) +
        "</div>" +

        (isBlock ? "" :
          '<div class="modal-section">' +
            '<h3 class="modal-section-title">3 · Precio, pago y fianza</h3>' +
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
            '<div class="toolbar">' +
              '<span class="field-hint">Tarifa: ' + escapeHTML(formatMoney(prop ? prop.rate : 0)) + getRateUnit(prop) + " · " + units + " " + unitWord + "</span>" +
              '<button type="button" class="btn btn-sm btn-secondary" data-action="res-recalc-price">' + icon("wallet", 14) + "<span>Calcular automático</span></button>" +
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
              '<div class="field">' +
                '<label class="field-label" for="res-dep-amt">Fianza (' + escapeHTML(state.settings.currency) + ")</label>" +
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
            '<div class="toolbar">' +
              '<button type="button" class="btn btn-sm btn-ok" data-action="res-mark-all-paid">' + icon("check", 14) + "<span>Marcar todo pagado</span></button>" +
            "</div>" +
          "</div>") +

        '<div class="modal-section">' +
          '<div class="field">' +
            '<label class="field-label" for="res-notes">' + (isBlock ? "Detalle del bloqueo (opcional)" : "Notas (opcional)") + "</label>" +
            '<textarea id="res-notes" class="textarea" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="' + (isBlock ? "Ej. Pintura del baño, revisión de caldera..." : "Ej. Llega a las 16:00, viaja con mascota...") + '" data-input="res-field" data-field="notes">' + escapeHTML(d.notes) + "</textarea>" +
          "</div>" +
        "</div>" +
      "</div>";

    var footerHTML =
      "<div>" +
        (d.id && !isBlock ? '<button type="button" class="btn btn-ghost" data-action="print-receipt" data-id="' + escapeHTML(d.id) + '">' + icon("download", 15) + "<span>Recibo</span></button>" : "") +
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
    setHTML(el,
      '<div class="summary-item"><span class="summary-k">Total</span><span class="summary-v">' + escapeHTML(formatMoney(d.totalPrice)) + "</span></div>" +
      '<div class="summary-item"><span class="summary-k">Por cobrar</span><span class="summary-v ' + (pendingAmt > 0 ? "text-danger" : "text-ok") + '">' + escapeHTML(formatMoney(pendingAmt)) + "</span></div>" +
      '<div class="summary-item"><span class="summary-k">Estado</span><span class="summary-v"><span class="badge ' + payMeta.badge + '">' + payMeta.label + "</span></span></div>");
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
    var totalCents = d.type === "block" ? 0 : toCents(d.totalPrice);
    var paidCents = d.type === "block" ? 0 : Math.max(0, toCents(d.paidAmount));
    var record = {
      id: d.id || uid("res"),
      type: d.type === "block" ? "block" : "booking",
      propertyId: d.propertyId,
      clientId: d.type === "block" ? null : finalClientId,
      clientName: d.type === "block" ? "" : cleanTrim(d.clientName, SECURITY_LIMITS.stringShort),
      clientPhone: d.type === "block" ? "" : cleanTrim(d.clientPhone, 40).replace(/[^0-9+().\-\s]/g, ""),
      clientEmail: d.type === "block" ? "" : cleanTrim(d.clientEmail, 200),
      clientDni: d.type === "block" ? "" : cleanTrim(d.clientDni, 40),
      checkIn: d.checkIn,
      checkOut: d.checkOut,
      guests: Math.max(1, Math.min(50, parseInt(d.guests, 10) || 1)),
      discountType: d.discountType === "pct" ? "pct" : "eur",
      discountValue: d.type === "block" ? 0 : safeFiniteNumber(d.discountValue, 0, 0, 1e9),
      totalPrice: fromCents(totalCents),
      paidAmount: fromCents(paidCents),
      paymentMethod: safeChoice(cleanText(d.paymentMethod, 40), PAYMENT_METHODS, "Transferencia"),
      depositAmount: d.type === "block" ? 0 : safeFiniteNumber(d.depositAmount, 0, 0, 1e9),
      depositStatus: d.type === "block" ? "no_aplica" : safeChoice(cleanText(d.depositStatus, 30), DEPOSIT_STATUSES, "no_aplica"),
      notes: cleanText(d.notes, SECURITY_LIMITS.stringLong).trim()
    };
    if (toCents(record.depositAmount) <= 0) record.depositStatus = "no_aplica";

    if (d.id) {
      var idx = getData().reservations.findIndex(function (r) { return r.id === d.id; });
      if (idx !== -1) getData().reservations[idx] = record;
    } else {
      getData().reservations.push(record);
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
    var filtered = getData().clients.filter(function (c) {
      if (state.clientsTag !== "all" && c.tag !== state.clientsTag) return false;
      if (!search) return true;
      return (c.name || "").toLowerCase().indexOf(search) !== -1 ||
        (c.phone || "").toLowerCase().indexOf(search) !== -1 ||
        (c.email || "").toLowerCase().indexOf(search) !== -1 ||
        (c.dni || "").toLowerCase().indexOf(search) !== -1;
    });

    filtered.sort(function (a, b) { return (a.name || "").localeCompare(b.name || ""); });

    var cardsHTML = filtered.length === 0
      ? '<div class="empty-state col-span-full">' + (getData().clients.length === 0
          ? "Todavía no hay clientes. Pulsa «Añadir cliente» para apuntar el primero."
          : "No hay clientes que coincidan con la búsqueda.") + "</div>"
      : filtered.map(function (c) {
          var stats = getClientStats(c);
          var contactHTML = buildClientContactHTML(c, false);
          return (
            '<article class="entity-card client-card">' +
              '<div class="entity-card-header">' +
                '<div class="entity-title-row">' +
                  '<h3 class="entity-name">' + escapeHTML(c.name) + "</h3>" +
                "</div>" +
                '<span class="badge ' + getClientTagBadgeClass(c.tag) + '">' + escapeHTML(getClientDisplayTag(c.tag)) + "</span>" +
              "</div>" +
              contactHTML +
              (c.dni ? '<div class="client-doc" data-sensitive>DNI / Pasaporte: ' + buildSensitiveValueHTML(c.dni, "dni", "dni_" + c.id) + "</div>" : "") +
              '<div class="client-summary">' + buildClientSummaryTextHTML(stats) + buildClientBadgesHTML(stats) + "</div>" +
              (c.notes ? '<div class="entity-notes">' + escapeHTML(c.notes) + "</div>" : "") +
              '<div class="client-card-actions">' +
                '<button type="button" class="btn btn-sm btn-primary" data-action="new-res-client" data-id="' + escapeHTML(c.id) + '">' + icon("plus", 14) + "<span>Reservar</span></button>" +
                (c.phone ? '<button type="button" class="btn btn-sm btn-secondary" data-action="wa-client" data-id="' + escapeHTML(c.id) + '">WhatsApp</button>' : "") +
                '<button type="button" class="btn btn-sm btn-secondary" data-action="edit-client" data-id="' + escapeHTML(c.id) + '">' + icon("edit", 14) + "<span>Ver / Editar</span></button>" +
                (c.phone ? '<button type="button" class="btn btn-xs btn-ghost" data-action="copy-client-phone" data-id="' + escapeHTML(c.id) + '">Copiar teléfono</button>' : "") +
                '<button type="button" class="btn btn-xs btn-ghost" data-action="print-client" data-id="' + escapeHTML(c.id) + '">' + icon("download", 13) + "<span>Imprimir ficha</span></button>" +
              "</div>" +
            "</article>"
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
        '<div class="btn-group" data-pill-group="clients-tag" role="group" aria-label="Filtrar por etiqueta">' +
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
    if (state.staffMode) {
      showToast("Modo Staff: solo consulta.", "warn");
      return;
    }
    var existing = clientId ? getClient(clientId) : null;
    var stats = existing ? getClientStats(existing) : null;

    var historyHTML = "";
    if (existing && stats) {
      var historyRows = stats.stays.length === 0
        ? '<div class="empty-state">Sin estancias apuntadas todavía.</div>'
        : stats.stays.map(function (r) {
            var prop = getProperty(r.propertyId);
            var pm = getPaymentMeta(getPaymentStatus(r));
            var pend = getPendingAmount(r);
            var depLabel = getDepositChipLabel(r.depositStatus);
            return '<div class="client-history-row">' +
              '<div class="client-history-main">' +
                "<strong>" + escapeHTML(prop ? prop.name : "Vivienda") + "</strong>" +
                '<span class="text-muted">' + escapeHTML(formatDateES(r.checkIn)) + " → " + escapeHTML(formatDateES(r.checkOut)) + "</span>" +
                '<span class="client-history-tags">' +
                  '<span class="badge ' + pm.badge + '">' + pm.label + "</span>" +
                  (r.depositStatus !== "no_aplica" && toCents(r.depositAmount) > 0 ? '<span class="badge badge-neutral">' + escapeHTML(depLabel) + "</span>" : "") +
                  (pend > 0 ? '<span class="badge badge-danger">Falta ' + escapeHTML(formatMoney(pend)) + "</span>" : "") +
                "</span>" +
              "</div>" +
              '<div class="client-history-actions">' +
                '<span class="tabular fw-bold">' + escapeHTML(formatMoney(r.totalPrice)) + "</span>" +
                '<button type="button" class="btn btn-xs btn-ghost" data-action="print-receipt" data-id="' + escapeHTML(r.id) + '">' + icon("download", 13) + "<span>Recibo</span></button>" +
                '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-res" data-id="' + escapeHTML(r.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
              "</div>" +
            "</div>";
          }).join("");
      historyHTML =
        '<div class="modal-section client-modal-history">' +
          '<h3 class="modal-section-title">Historial de estancias (' + stats.stays.length + ")</h3>" +
          '<div class="client-history-list">' + historyRows + "</div>" +
        "</div>";
    }

    var quickClientActions = existing
      ? '<div class="client-modal-actions">' +
          (existing.phone ? '<button type="button" class="btn btn-sm btn-secondary" data-action="wa-client" data-id="' + escapeHTML(existing.id) + '">WhatsApp</button>' : "") +
          (existing.phone ? '<button type="button" class="btn btn-sm btn-ghost" data-action="copy-client-phone" data-id="' + escapeHTML(existing.id) + '">Copiar teléfono</button>' : "") +
          '<button type="button" class="btn btn-sm btn-ghost" data-action="print-client" data-id="' + escapeHTML(existing.id) + '">' + icon("download", 14) + "<span>Imprimir ficha</span></button>" +
        "</div>"
      : "";

    openModal({
      title: existing ? "Ver / Editar cliente" : "Nuevo cliente",
      body:
        quickClientActions +
        '<form id="client-form" data-submit="save-client">' +
          '<input type="hidden" name="id" value="' + escapeHTML(existing ? existing.id : "") + '">' +
          '<div class="modal-section">' +
            '<div class="form-grid">' +
              '<div class="field">' +
                '<label class="field-label" for="cli-name">Nombre y apellidos</label>' +
                '<input id="cli-name" class="input" name="name" type="text" required autocomplete="off" placeholder="Ej. Ana García López" value="' + escapeHTML(existing ? existing.name : "") + '">' +
              "</div>" +
              '<div class="field">' +
                '<label class="field-label" for="cli-phone">Teléfono</label>' +
                '<input id="cli-phone" class="input tabular" name="phone" type="tel" inputmode="tel" autocomplete="off" placeholder="600123456" value="' + escapeHTML(existing ? existing.phone : "") + '">' +
              "</div>" +
            "</div>" +
          "</div>" +
          '<details class="more-data"' + (existing ? " open" : "") + '>' +
            '<summary>Más datos (opcional)</summary>' +
            '<div class="more-data-body modal-section">' +
              '<div class="form-grid">' +
                '<div class="field">' +
                  '<label class="field-label" for="cli-tag">Tipo de cliente</label>' +
                  '<select id="cli-tag" class="select" name="tag">' +
                    CLIENT_TAGS.map(function (t) {
                      return '<option value="' + escapeHTML(t) + '"' + (existing && existing.tag === t ? " selected" : "") + ">" + escapeHTML(t) + "</option>";
                    }).join("") +
                  "</select>" +
                "</div>" +
                '<div class="field">' +
                  '<label class="field-label" for="cli-dni">DNI / NIE / Pasaporte</label>' +
                  '<input id="cli-dni" class="input tabular" name="dni" type="text" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="12345678A" value="' + escapeHTML(existing ? existing.dni : "") + '">' +
                "</div>" +
                '<div class="field">' +
                  '<label class="field-label" for="cli-birthdate">Fecha de nacimiento</label>' +
                  '<input id="cli-birthdate" class="input tabular" name="birthdate" type="date" value="' + escapeHTML(existing && existing.birthdate ? existing.birthdate : "") + '">' +
                "</div>" +
                '<div class="field">' +
                  '<label class="field-label" for="cli-email">Email</label>' +
                  '<input id="cli-email" class="input" name="email" type="email" autocomplete="off" placeholder="cliente@correo.es" value="' + escapeHTML(existing ? existing.email : "") + '">' +
                "</div>" +
                '<div class="field col-span-2">' +
                  '<label class="field-label" for="cli-address">Dirección</label>' +
                  '<input id="cli-address" class="input" name="address" type="text" autocomplete="off" placeholder="Calle, número, ciudad" value="' + escapeHTML(existing ? existing.address : "") + '">' +
                "</div>" +
                '<div class="field col-span-2">' +
                  '<label class="field-label" for="cli-notes">Notas</label>' +
                  '<textarea id="cli-notes" class="textarea" name="notes" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Ej. Viaja con mascota, pide factura...">' + escapeHTML(existing ? existing.notes : "") + "</textarea>" +
                "</div>" +
              "</div>" +
              (existing && existing.createdAt ? '<span class="field-hint">Cliente apuntado el ' + escapeHTML(formatDateES(existing.createdAt)) + "</span>" : "") +
            "</div>" +
          "</details>" +
        "</form>" +
        historyHTML,
      footer:
        '<div>' +
          (existing ? '<button type="button" class="btn btn-ghost btn-ghost-danger" data-action="delete-client" data-id="' + escapeHTML(existing.id) + '">' + icon("trash", 15) + "<span>Borrar</span></button>" : "") +
        "</div>" +
        '<div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cerrar</button>' +
          '<button type="submit" form="client-form" class="btn btn-primary">' + icon("check", 15) + "<span>Guardar</span></button>" +
        "</div>"
    });
  }

  function finalizeClientSave(rec) {
    if (!rec || !rec.id) return;
    var idx = getData().clients.findIndex(function (x) { return x.id === rec.id; });
    if (idx !== -1) getData().clients[idx] = rec;
    else getData().clients.push(rec);
    saveData();
    closeModal();
    renderActiveView();
    showToast("Guardado correctamente", "ok");
  }

  function openDuplicateClientModal(dup, pendingRecord) {
    state.pendingClientSave = pendingRecord;
    openModal({
      title: "Posible cliente repetido",
      size: "sm",
      className: "modal-confirm",
      body:
        '<p class="mb-0 confirm-text">Ya existe una ficha muy parecida:</p>' +
        '<div class="dup-card">' +
          '<strong>' + escapeHTML(dup.name) + "</strong>" +
          '<span>' + escapeHTML([dup.phone, dup.dni, dup.email].filter(Boolean).join(" · ") || "Sin más datos") + "</span>" +
        "</div>" +
        '<p class="field-hint">Puedes usar la ficha que ya tienes o guardar una nueva de todos modos.</p>',
      footer:
        '<button type="button" class="btn btn-ghost" data-action="force-save-client">Guardar de todos modos</button>' +
        '<div class="modal-footer-right">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>' +
          '<button type="button" class="btn btn-primary" data-action="use-duplicate-client" data-id="' + escapeHTML(dup.id) + '">Usar esta ficha</button>' +
        "</div>"
    });
  }

  /* ========================================================================
     VISTA: PROPIEDADES + TABLA TODAS LAS RESERVAS
     ======================================================================== */
  function buildPropertiesHTML() {
    var cardsHTML = getData().properties.length === 0
      ? '<div class="empty-state col-span-full">Aún no tienes viviendas. Añade tu primera casa, piso, local o garaje.</div>'
      : getData().properties.map(function (p) {
          var pRes = getData().reservations.filter(function (r) { return r.propertyId === p.id && r.type !== "block"; });
          var pExp = getData().expenses.filter(function (e) { return e.propertyId === p.id; });
          var incomeC = pRes.reduce(function (a, r) { return a + toCents(r.paidAmount); }, 0);
          var expC = pExp.reduce(function (a, e) { return a + toCents(e.amount); }, 0);
          var netC = incomeC - expC;

          return (
            '<div class="entity-card' + (p.archived ? " is-archived" : "") + '">' +
              '<div class="entity-card-header">' +
                '<div class="entity-title-row">' +
                  '<span class="color-dot" data-dot-color="' + escapeHTML(p.color) + '"></span>' +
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
                    '<button type="button" class="btn btn-xs btn-ghost" data-action="new-block" data-prop="' + escapeHTML(p.id) + '">' + icon("archive", 13) + "<span>Bloquear días</span></button>" +
                    '<button type="button" class="btn btn-xs btn-ghost" data-action="export-ics" data-id="' + escapeHTML(p.id) + '">' + icon("download", 13) + "<span>Exportar .ics</span></button>" +
                    '<button type="button" class="btn btn-xs btn-ghost" data-action="import-ics" data-id="' + escapeHTML(p.id) + '">' + icon("upload", 13) + "<span>Importar .ics</span></button>" +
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
    var allRes = getData().reservations.filter(function (r) {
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
          var pend = getPendingAmount(r);
          var isBlock = r.type === "block";
          var guests = r.guests || 1;
          return (
            "<tr" + (state.quickPayId === r.id ? ' class="is-pay-open"' : "") + ">" +
              '<td data-label="Vivienda"><span class="cell-main"><span class="color-dot" data-dot-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span><span>' + escapeHTML(prop ? prop.name : "—") + "</span></span></td>" +
              '<td data-label="Cliente"><span class="cell-main">' + (isBlock ? '<span class="text-muted">Bloqueo</span>' : "<strong>" + escapeHTML(r.clientName) + "</strong>") + "</span></td>" +
              '<td data-label="Fechas"><span class="cell-stack"><span class="nowrap tabular">' + escapeHTML(formatDateES(r.checkIn)) + " → " + escapeHTML(formatDateES(r.checkOut)) + '</span><span class="cell-sub">' + (isBlock ? "Bloqueo" : guests + (guests === 1 ? " huésped" : " huéspedes")) + " · " + units + " " + getUnitWord(prop, units) + "</span></span></td>" +
              '<td data-label="Total" class="nowrap tabular fw-bold text-right"><span class="cell-stack is-end"><span>' + (isBlock ? "—" : escapeHTML(formatMoney(r.totalPrice))) + "</span>" + (!isBlock && pend > 0 ? '<span class="cell-sub cell-pending">Falta ' + escapeHTML(formatMoney(pend)) + "</span>" : "") + "</span></td>" +
              '<td data-label="Pago"><div class="cell-stack pay-cell">' + (isBlock ? '<span class="badge badge-muted">Bloqueo</span>' : buildPayChipHTML(r)) + (state.quickPayId === r.id && !isBlock ? buildQuickPayPopHTML(r) : "") + "</div></td>" +
              '<td data-label="Fianza"><span class="cell-main">' + buildDepositChipHTML(r) + "</span></td>" +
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
          '<select class="select res-filter-prop" aria-label="Filtrar por vivienda" data-change="res-table-prop">' +
            '<option value="all">Todas las viviendas</option>' +
            buildPropOptionsHTML(state.resTableProp, false, true) +
          "</select>" +
          '<select class="select res-filter-pay" aria-label="Filtrar por pago" data-change="res-table-pay">' +
            '<option value="all"' + (state.resTablePay === "all" ? " selected" : "") + ">Cualquier pago</option>" +
            '<option value="pagado"' + (state.resTablePay === "pagado" ? " selected" : "") + ">Pagado</option>" +
            '<option value="parcial"' + (state.resTablePay === "parcial" ? " selected" : "") + ">Pago parcial</option>" +
            '<option value="sin_pagar"' + (state.resTablePay === "sin_pagar" ? " selected" : "") + ">Sin pagar</option>" +
            '<option value="bloqueo"' + (state.resTablePay === "bloqueo" ? " selected" : "") + ">Bloqueos</option>" +
          "</select>" +
          '<select class="select res-filter-dep" aria-label="Filtrar por fianza" data-change="res-table-dep">' +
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
    if (state.staffMode) {
      showToast("Modo Staff: solo consulta.", "warn");
      return;
    }
    var existing = propId ? getProperty(propId) : null;
    var defaultColor = existing ? existing.color : PROP_COLORS[getData().properties.length % PROP_COLORS.length];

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
              '<input id="prop-color" class="color-input prop-color-input" name="color" type="color" value="' + escapeHTML(defaultColor) + '">' +
            "</div>" +
            '<div class="field col-span-2">' +
              '<label class="field-label" for="prop-notes">Notas (opcional)</label>' +
              '<textarea id="prop-notes" class="textarea" name="notes" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Normas, llaves, limpieza...">' + escapeHTML(existing ? existing.notes : "") + "</textarea>" +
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
    var resCount = getData().reservations.filter(function (r) { return r.propertyId === p.id; }).length;
    var expCount = getData().expenses.filter(function (e) { return e.propertyId === p.id; }).length;

    if (resCount === 0 && expCount === 0) {
      openConfirmModal(
        "¿Borrar «" + p.name + "»?",
        "¿Seguro que quieres borrar esto? Esta vivienda no tiene reservas ni gastos.",
        "Sí, borrar",
        "btn-danger",
        function () {
          var removedProp = getProperty(p.id);
          getData().properties = getData().properties.filter(function (x) { return x.id !== p.id; });
          saveData();
          closeModal();
          renderActiveView();
          showToast("Vivienda borrada.", "info", {
            label: "Deshacer",
            onClick: function () {
              if (removedProp && !getProperty(removedProp.id)) {
                getData().properties.push(removedProp);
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
  function getPendingReservations(propFilter) {
    return getData().reservations.filter(function (r) {
      if (r.type === "block") return false;
      if (propFilter !== "all" && r.propertyId !== propFilter) return false;
      return toCents(getPendingAmount(r)) > 0;
    }).sort(function (a, b) {
      return a.checkIn.localeCompare(b.checkIn) || (a.checkOut || "").localeCompare(b.checkOut || "");
    });
  }

  function getDepositReservations(propFilter) {
    return getData().reservations.filter(function (r) {
      if (r.type === "block") return false;
      if (propFilter !== "all" && r.propertyId !== propFilter) return false;
      if (toCents(r.depositAmount) <= 0) return false;
      return (r.depositStatus || "no_aplica") !== "no_aplica";
    }).sort(function (a, b) {
      return b.checkIn.localeCompare(a.checkIn) || (b.checkOut || "").localeCompare(a.checkOut || "");
    });
  }

  function buildResLineHTML(r, prop) {
    return '<div class="receivable-line">' +
      "<strong>" + escapeHTML(r.clientName) + "</strong>" +
      '<span class="receivable-sep">·</span>' +
      '<span><span class="color-dot" data-dot-color="' + escapeHTML(prop ? prop.color : "#8A909E") + '"></span>' + escapeHTML(prop ? prop.name : "Vivienda") + "</span>" +
      '<span class="receivable-sep">·</span>' +
      '<span class="tabular text-muted">' + escapeHTML(formatDateES(r.checkIn)) + " → " + escapeHTML(formatDateES(r.checkOut)) + "</span>" +
    "</div>";
  }

  function buildReceivableRowHTML(r) {
    var prop = getProperty(r.propertyId);
    var pend = getPendingAmount(r);
    var isOpen = state.quickPayId === r.id;
    return '<div class="receivable-row' + (isOpen ? " is-pay-open" : "") + '">' +
      '<div class="receivable-main">' +
        buildResLineHTML(r, prop) +
        '<div class="receivable-sub">Total ' + escapeHTML(formatMoney(r.totalPrice)) + " · Pagado " + escapeHTML(formatMoney(r.paidAmount)) + "</div>" +
      "</div>" +
      '<div class="receivable-side">' +
        '<span class="receivable-missing">Falta ' + escapeHTML(formatMoney(pend)) + "</span>" +
        '<div class="receivable-actions">' +
          '<button type="button" class="btn btn-sm btn-ok" data-action="quick-pay" data-id="' + escapeHTML(r.id) + '">' + icon("check", 14) + "<span>Marcar pagado</span></button>" +
          '<button type="button" class="btn btn-sm btn-secondary" data-action="quick-pay-toggle" data-id="' + escapeHTML(r.id) + '" aria-expanded="' + (isOpen ? "true" : "false") + '">Apuntar cantidad</button>' +
          '<button type="button" class="btn btn-sm btn-ghost" data-action="print-receipt" data-id="' + escapeHTML(r.id) + '">' + icon("download", 13) + "<span>Recibo</span></button>" +
        "</div>" +
      "</div>" +
      (isOpen ? '<div class="receivable-pop">' + buildQuickPayPopHTML(r) + "</div>" : "") +
    "</div>";
  }

  function buildDepositRowHTML(r) {
    var prop = getProperty(r.propertyId);
    var st = r.depositStatus || "pendiente";
    var opts = [
      { value: "retenida", label: "Pagada" },
      { value: "pendiente", label: "Pendiente" },
      { value: "devuelta", label: "Devuelta" }
    ];
    return '<div class="deposit-row">' +
      '<div class="deposit-main">' +
        buildResLineHTML(r, prop) +
        '<div class="receivable-sub">Fianza: <strong>' + escapeHTML(formatMoney(r.depositAmount)) + "</strong>" +
          (st === "retenida" || st === "parcial" ? " · En custodia" : "") +
        "</div>" +
      "</div>" +
      '<div class="deposit-options" role="group" aria-label="Estado de la fianza de ' + escapeHTML(r.clientName) + '">' +
        opts.map(function (o) {
          var active = st === o.value;
          return '<button type="button" class="deposit-opt' + (active ? " is-active" : "") + '" data-action="set-deposit-status" data-id="' + escapeHTML(r.id) + '" data-status="' + o.value + '" aria-pressed="' + (active ? "true" : "false") + '">' + o.label + "</button>";
        }).join("") +
      "</div>" +
    "</div>";
  }

  function buildFinancesHTML() {
    var m = computeMetrics(state.finPeriodMode, state.finCursor, state.finPropFilter, state.finIncludeGeneral);
    var subtab = state.finSubtab || "resumen";
    if (subtab !== "resumen" && subtab !== "por_cobrar" && subtab !== "fianzas" && subtab !== "gastos") subtab = "resumen";
    state.finSubtab = subtab;

    var showPeriod = subtab === "resumen" || subtab === "gastos";

    var filteredExp = getData().expenses.filter(function (e) {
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

    var pendingRes = getPendingReservations(state.finPropFilter);
    var pendingTotal = fromCents(pendingRes.reduce(function (acc, r) { return acc + toCents(getPendingAmount(r)); }, 0));

    var depositRes = getDepositReservations(state.finPropFilter);
    var depositTotal = fromCents(depositRes.reduce(function (acc, r) { return acc + toCents(getDepositInCustody(r)); }, 0));
    var depositPendingCount = depositRes.filter(function (r) { return r.depositStatus === "pendiente"; }).length;

    var subtabs = [
      { id: "resumen", label: "Resumen", count: 0 },
      { id: "por_cobrar", label: "Por cobrar", count: pendingRes.length },
      { id: "fianzas", label: "Fianzas", count: depositPendingCount },
      { id: "gastos", label: "Gastos", count: filteredExp.length }
    ];

    var subtabsHTML = '<div class="fin-subtabs" data-pill-group="fin-subtabs" role="tablist" aria-label="Secciones de Cuentas">' +
      subtabs.map(function (st) {
        var active = subtab === st.id;
        return '<button type="button" role="tab" class="fin-subtab-btn' + (active ? " is-active" : "") + '" data-action="fin-subtab" data-subtab="' + st.id + '" aria-selected="' + (active ? "true" : "false") + '">' +
          "<span>" + st.label + "</span>" +
          (st.count > 0 ? '<span class="fin-subtab-count">' + st.count + "</span>" : "") +
        "</button>";
      }).join("") +
    "</div>";

    var periodToolbarHTML = showPeriod
      ? '<div class="toolbar">' +
          '<div class="btn-group" data-pill-group="fin-period" role="group" aria-label="Periodo">' +
            '<button type="button" class="btn seg-btn' + (state.finPeriodMode === "month" ? " is-active" : "") + '" data-action="fin-mode" data-mode="month">Mes</button>' +
            '<button type="button" class="btn seg-btn' + (state.finPeriodMode === "year" ? " is-active" : "") + '" data-action="fin-mode" data-mode="year">Año</button>' +
            '<button type="button" class="btn seg-btn' + (state.finPeriodMode === "all" ? " is-active" : "") + '" data-action="fin-mode" data-mode="all">Todo</button>' +
          "</div>" +
          '<div class="period-nav">' +
            '<button type="button" class="btn btn-icon" data-action="fin-nav" data-dir="-1"' + (state.finPeriodMode === "all" ? " disabled" : "") + " aria-label=\"Anterior\">" + icon("chevLeft", 15) + "</button>" +
            '<span class="period-label">' + escapeHTML(getPeriodLabel(state.finPeriodMode, state.finCursor)) + "</span>" +
            '<button type="button" class="btn btn-icon" data-action="fin-nav" data-dir="1"' + (state.finPeriodMode === "all" ? " disabled" : "") + " aria-label=\"Siguiente\">" + icon("chevRight", 15) + "</button>" +
          "</div>" +
        "</div>"
      : "";

    var filterBarHTML =
      '<div class="filter-bar fin-filter-bar">' +
        '<select class="select fin-filter-prop" aria-label="Filtrar cuentas por vivienda" data-change="fin-prop">' +
          '<option value="all"' + (state.finPropFilter === "all" ? " selected" : "") + ">Todas las viviendas</option>" +
          buildPropOptionsHTML(state.finPropFilter, false, true) +
        "</select>" +
        (showPeriod
          ? '<label class="check-row">' +
              '<input type="checkbox" data-change="fin-inc-general"' + (state.finIncludeGeneral ? " checked" : "") + ">" +
              "Incluir gastos generales" +
            "</label>"
          : "") +
      "</div>";

    var expRowsHTML = filteredExp.length === 0
      ? '<tr><td colspan="6"><div class="empty-state">No hay gastos apuntados en este periodo.</div></td></tr>'
      : filteredExp.map(function (e) {
          var prop = e.propertyId === "general" ? null : getProperty(e.propertyId);
          var dotColor = CATEGORY_DOT_COLORS[e.category] || "#8A909E";
          return (
            "<tr>" +
              '<td data-label="Fecha" class="nowrap tabular text-muted"><span class="cell-main">' + escapeHTML(formatDateES(e.date)) + "</span></td>" +
              '<td data-label="Vivienda"><span class="cell-main">' + (e.propertyId === "general" ? '<span class="badge badge-muted">General</span>' : escapeHTML(prop ? prop.name : "—")) + "</span></td>" +
              '<td data-label="Categoría"><span class="cell-main"><span class="badge badge-neutral"><span class="badge-dot" data-dot-color="' + escapeHTML(dotColor) + '"></span>' + escapeHTML(e.category) + "</span></span></td>" +
              '<td data-label="Concepto"><span class="cell-main">' + escapeHTML(e.concept) + "</span></td>" +
              '<td data-label="Importe" class="nowrap tabular fw-bold text-right"><span class="cell-main">−' + escapeHTML(formatMoney(e.amount)) + "</span></td>" +
              '<td><div class="table-actions is-right">' +
                '<button type="button" class="btn btn-xs btn-ghost" data-action="edit-expense" data-id="' + escapeHTML(e.id) + '">' + icon("edit", 13) + "<span>Editar</span></button>" +
                '<button type="button" class="btn btn-xs btn-ghost btn-ghost-danger" data-action="delete-expense" data-id="' + escapeHTML(e.id) + '">' + icon("trash", 13) + "<span>Borrar</span></button>" +
              "</div></td>" +
            "</tr>"
          );
        }).join("");

    var resumenHTML =
      '<div class="kpi-grid fin-kpi-grid">' +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-ok"></span>Cobrado</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.collected) + "</span>" +
          '<span class="kpi-sub">Total acordado: ' + escapeHTML(formatMoney(m.contracted)) + " · sin fianzas</span>" +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-warn"></span>Por cobrar</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.pending) + "</span>" +
          '<button type="button" class="kpi-link" data-action="fin-subtab" data-subtab="por_cobrar">Ver reservas pendientes →</button>' +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-danger"></span>Gastos</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.expenses) + "</span>" +
          '<span class="kpi-sub">' + filteredExp.length + (filteredExp.length === 1 ? " gasto apuntado" : " gastos apuntados") + "</span>" +
        "</div>" +
        '<div class="kpi-card">' +
          '<span class="kpi-label"><span class="kpi-dot is-accent"></span>Ganancias</span>' +
          '<span class="kpi-value">' + formatMoneyHTML(m.net) + "</span>" +
          '<span class="kpi-sub">Lo cobrado menos los gastos</span>' +
        "</div>" +
      "</div>" +
      '<div class="fin-period-note">Mostrando: <strong>' + escapeHTML(getPeriodLabel(state.finPeriodMode, state.finCursor)) + "</strong>" +
        (state.finPropFilter !== "all" && getProperty(state.finPropFilter) ? " · " + escapeHTML(getProperty(state.finPropFilter).name) : "") +
        (state.finPropFilter !== "all" && state.finIncludeGeneral ? " · con gastos generales" : "") +
      "</div>";

    var porCobrarHTML =
      '<div class="fin-total-card">' +
        '<div class="fin-total-main">' +
          '<span class="fin-total-label">Total pendiente por cobrar</span>' +
          '<span class="fin-total-value">' + formatMoneyHTML(pendingTotal) + "</span>" +
        "</div>" +
        '<span class="fin-total-meta">' + pendingRes.length + (pendingRes.length === 1 ? " reserva con saldo pendiente" : " reservas con saldo pendiente") +
          (state.finPropFilter !== "all" && getProperty(state.finPropFilter) ? " · " + escapeHTML(getProperty(state.finPropFilter).name) : "") +
        "</span>" +
      "</div>" +
      (pendingRes.length === 0
        ? '<div class="panel"><div class="empty-state">Todo cobrado. No hay reservas con dinero pendiente.</div></div>'
        : '<div class="panel fin-list-panel"><div class="receivable-list">' + pendingRes.map(buildReceivableRowHTML).join("") + "</div></div>");

    var fianzasHTML =
      '<div class="fin-total-card is-info">' +
        '<div class="fin-total-main">' +
          '<span class="fin-total-label">Fianzas guardadas (en custodia)</span>' +
          '<span class="fin-total-value">' + formatMoneyHTML(depositTotal) + "</span>" +
        "</div>" +
        '<span class="fin-total-meta">' + depositRes.length + (depositRes.length === 1 ? " reserva con fianza" : " reservas con fianza") +
          (depositPendingCount > 0 ? " · " + depositPendingCount + " pendiente" + (depositPendingCount === 1 ? "" : "s") + " de cobrar" : "") +
        "</span>" +
      "</div>" +
      (depositRes.length === 0
        ? '<div class="panel"><div class="empty-state">No hay fianzas apuntadas con este filtro.</div></div>'
        : '<div class="panel fin-list-panel"><div class="deposit-list">' + depositRes.map(buildDepositRowHTML).join("") + "</div></div>");

    return (
      '<div class="section-header">' +
        '<div class="section-title-group">' +
          '<span class="section-kicker">Lo que entra y lo que sale</span>' +
          '<h1 class="section-title">Cuentas</h1>' +
        "</div>" +
        '<div class="section-header-actions">' +
          (periodToolbarHTML || "") +
          '<button type="button" class="btn btn-secondary" data-action="print-finances">' + icon("download", 15) + "<span>Imprimir resumen</span></button>" +
        "</div>" +
      "</div>" +

      subtabsHTML +
      filterBarHTML +

      '<div class="fin-content" data-subtab="' + subtab + '">' +
      (subtab === "resumen" ? resumenHTML : "") +
      (subtab === "por_cobrar" ? porCobrarHTML : "") +
      (subtab === "fianzas" ? fianzasHTML : "") +
      (subtab === "gastos"
        ? '<div class="panel mb-lg">' +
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
              '<button type="submit" class="btn btn-primary btn-save-expense">' + icon("check", 15) + "<span>" + (editingExp ? "Guardar cambios" : "Guardar gasto") + "</span></button>" +
            "</div>" +
          "</div>" +
        "</form>" +
      "</div>" +

      '<div class="panel">' +
        '<div class="panel-header"><h2 class="panel-title">Gastos apuntados (' + filteredExp.length + ")</h2></div>" +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th>Fecha</th><th>Vivienda</th><th>Categoría</th><th>Concepto</th><th class="text-right">Importe</th><th class="text-right">Acciones</th></tr></thead>' +
            "<tbody>" + expRowsHTML + "</tbody>" +
          "</table>" +
        "</div>" +
      "</div>"
        : "") +
      "</div>"
    );
  }

  function openQuickExpenseModal(propId) {
    if (state.staffMode) {
      showToast("Modo Staff: solo consulta.", "warn");
      return;
    }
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
    if (state.locked) return;
    if (state.staffMode) {
      showToast("Sal del modo Staff con tu PIN para abrir Ajustes.", "warn");
      return;
    }
    if (tab) state.settingsTab = tab;
    if (!state.settingsOpen) pillState.delete("settings-tabs");
    state.settingsOpen = true;
    setSettingsTabActive(true);
    renderSettingsModal();
  }

  function buildSettingsBrandHTML() {
    return '<div class="settings-brand">' +
      '<img class="settings-brand-logo" src="imagenes/logo-rentos.png" alt="RentOS" width="28" height="28" decoding="async">' +
      '<div class="settings-brand-text">' +
        '<div class="settings-brand-name">RentOS <span class="brand-version">' + escapeHTML(APP_VERSION) + "</span></div>" +
        '<div class="settings-brand-sub">Tus alquileres, en orden y sin líos.</div>' +
      "</div>" +
    "</div>";
  }

  function tipAttr(text) {
    if (!text) return "";
    return ' data-tip="' + escapeAttr(text) + '" aria-describedby="global-tooltip"';
  }

  function buildSettingsSection(title, bodyHTML, extraClass) {
    return '<section class="modal-section settings-block' + (extraClass ? " " + extraClass : "") + '">' +
      '<div class="settings-block-head"><h3 class="modal-section-title">' + escapeHTML(title) + "</h3></div>" +
      bodyHTML +
    "</section>";
  }

  /* ---------- Desplegables ligeros de Ajustes (carga perezosa) ---------- */
  var settingsFoldBuilders = Object.create(null);
  var settingsFoldOpen = Object.create(null);
  var lastSettingsTabRendered = null;

  function settingsFold(id, title, briefHTML, builder) {
    settingsFoldBuilders[id] = builder;
    return '<div class="settings-fold" data-fold="' + escapeAttr(id) + '">' +
      '<button type="button" class="settings-fold-head" id="fold-head-' + escapeAttr(id) + '" data-action="settings-fold" data-fold="' + escapeAttr(id) + '" aria-expanded="false" aria-controls="fold-body-' + escapeAttr(id) + '">' +
        '<span class="settings-fold-title">' + escapeHTML(title) + "</span>" +
        '<span class="settings-fold-brief" id="fold-brief-' + escapeAttr(id) + '">' + briefHTML + "</span>" +
        '<span class="settings-fold-chevron" aria-hidden="true">' + icon("chevRight", 14) + "</span>" +
      "</button>" +
      '<div class="settings-fold-body" id="fold-body-' + escapeAttr(id) + '" role="region" aria-labelledby="fold-head-' + escapeAttr(id) + '" hidden></div>' +
    "</div>";
  }

  function foldDots(colors) {
    return '<span class="fold-dots" aria-hidden="true">' +
      '<span class="fold-dot" data-dot-color="' + escapeHTML(colors.bg) + '"></span>' +
      '<span class="fold-dot" data-dot-color="' + escapeHTML(colors.panel) + '"></span>' +
      '<span class="fold-dot" data-dot-color="' + escapeHTML(colors.accent) + '"></span>' +
    "</span>";
  }

  function colorsMatchPreset(presetColors) {
    return Object.keys(DEFAULT_COLORS).every(function (k) {
      return String(state.settings.colors[k] || "").toUpperCase() === String(presetColors[k] || "").toUpperCase();
    });
  }

  function activeStudioPreset() {
    return STUDIO_PRESETS.find(function (sp) {
      return sp.radius === state.settings.radius && sp.font === state.settings.font && colorsMatchPreset(sp.colors);
    }) || null;
  }

  function activeThemePreset() {
    return THEME_PRESETS.find(function (tp) { return colorsMatchPreset(tp.colors); }) || null;
  }

  function briefText(text) { return '<span class="fold-brief-text">' + escapeHTML(text) + "</span>"; }

  function studioPresetBriefHTML() {
    var active = activeStudioPreset();
    return foldDots(active ? active.colors : state.settings.colors) + briefText(active ? active.name : "A medida");
  }
  function themePresetBriefHTML() {
    var studio = activeStudioPreset();
    if (studio) return foldDots(studio.colors) + briefText(studio.name);
    var active = activeThemePreset();
    return active ? briefText(active.name) : briefText("Pulsa para desplegar");
  }
  function colorsPreviewBriefHTML() { return briefText("Cobrado 1.240 € · Lucía S."); }
  function accentBriefHTML() {
    var hex = state.settings.colors.accent;
    var preset = ACCENT_PRESETS.find(function (a) { return a.hex.toUpperCase() === String(hex).toUpperCase(); });
    return '<span class="fold-dot" data-dot-color="' + escapeHTML(hex) + '"></span>' + briefText(preset ? preset.name : String(hex).toUpperCase());
  }
  function colorPickerBriefHTML() {
    var def = COLOR_FIELD_DEFS.find(function (cf) { return cf.key === colorPickerKey; });
    return briefText(def ? def.name : "Acento");
  }
  function colorFieldsBriefHTML() { return briefText(COLOR_FIELD_DEFS.length + " colores"); }
  function characterBriefHTML() {
    var tints = { neutral: "Neutro", cool: "Frío", warm: "Cálido", sage: "Salvia" };
    var borders = { subtle: "Sutil", marked: "Marcado", flat: "Plano" };
    return briefText((tints[state.settings.surfaceTint] || "Neutro") + " · " + (borders[state.settings.borderIntensity] || "Sutil"));
  }
  function customThemesBriefHTML() {
    var n = (state.settings.customThemes || []).length;
    return briefText(n ? n + (n === 1 ? " guardada" : " guardadas") : "Ninguna guardada");
  }
  function securityAccessBriefHTML() {
    return briefText(state.settings.autoLockMinutes + " min" + (state.settings.lockOnVisibility ? " · al cambiar" : ""));
  }
  function securityPrivacyBriefHTML() {
    return briefText(state.settings.maskSensitive ? "Datos enmascarados" : "Protección básica");
  }
  function securityStaffBriefHTML() {
    var hasPin = Boolean(state.settings.staffPin);
    return briefText(state.staffMode ? "Activo" : (hasPin ? "PIN creado" : "Sin PIN"));
  }
  function securityAuditBriefHTML() {
    return briefText(((state.settings.auditLog || []).length) + " eventos");
  }
  function securityDiagBriefHTML() {
    return briefText(isSecureAppContext() ? "Contexto seguro" : "Revisar contexto");
  }
  function securityDeviceBriefHTML() {
    return briefText(webauthnAvailable() ? "Disponible" : "No disponible");
  }

  var SETTINGS_FOLD_BRIEFS = {
    "colors-preview": colorsPreviewBriefHTML,
    "colors-themes": themePresetBriefHTML,
    "colors-accent": accentBriefHTML,
    "colors-fine": colorFieldsBriefHTML,
    "colors-character": characterBriefHTML,
    "colors-saved": customThemesBriefHTML,
    "sec-access": securityAccessBriefHTML,
    "sec-privacy": securityPrivacyBriefHTML,
    "sec-staff": securityStaffBriefHTML,
    "sec-audit": securityAuditBriefHTML,
    "sec-diag": securityDiagBriefHTML,
    "sec-device": securityDeviceBriefHTML,
    "drive-account": driveAccountBriefHTML
  };

  function refreshFoldBriefs() {
    Object.keys(SETTINGS_FOLD_BRIEFS).forEach(function (id) {
      var el = document.getElementById("fold-brief-" + id);
      if (el) setHTML(el, SETTINGS_FOLD_BRIEFS[id]());
    });
  }

  function buildStudioPresetButtonsHTML() {
    return '<div class="settings-choice-grid studio-presets">' + STUDIO_PRESETS.map(function (sp) {
      var active = sp.radius === state.settings.radius && sp.font === state.settings.font &&
        Object.keys(DEFAULT_COLORS).every(function (k) {
          return String(state.settings.colors[k] || "").toUpperCase() === String(sp.colors[k] || "").toUpperCase();
        });
      return '<button type="button" class="theme-preset-btn studio-preset-btn' + (active ? " is-active" : "") + '" data-action="apply-studio-preset" data-id="' + escapeAttr(sp.id) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        '<span class="theme-preview" data-dot-color="' + sp.colors.bg + '">' +
          '<span class="theme-preview-panel" data-dot-color="' + sp.colors.panel + '"></span>' +
          '<span class="theme-preview-accent" data-dot-color="' + sp.colors.accent + '"></span>' +
          '<span class="theme-preview-badge" data-dot-color="' + sp.colors.ok + '"></span>' +
          '<span class="theme-preview-badge" data-dot-color="' + sp.colors.warn + '"></span>' +
        "</span>" +
        '<span class="preset-name">' + escapeHTML(sp.name) + "</span>" +
      "</button>";
    }).join("") + "</div>";
  }

  function buildThemePresetButtonsHTML() {
    return '<div class="settings-choice-grid">' + THEME_PRESETS.map(function (tp) {
      var active = Object.keys(DEFAULT_COLORS).every(function (k) {
        return String(state.settings.colors[k] || "").toUpperCase() === String(tp.colors[k] || "").toUpperCase();
      });
      return '<button type="button" class="theme-preset-btn' + (active ? " is-active" : "") + '" data-action="apply-theme-preset" data-id="' + tp.id + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        '<span class="theme-preview" data-dot-color="' + tp.colors.bg + '">' +
          '<span class="theme-preview-panel" data-dot-color="' + tp.colors.panel + '"></span>' +
          '<span class="theme-preview-accent" data-dot-color="' + tp.colors.accent + '"></span>' +
          '<span class="theme-preview-badge" data-dot-color="' + tp.colors.ok + '"></span>' +
          '<span class="theme-preview-badge" data-dot-color="' + tp.colors.warn + '"></span>' +
        "</span>" +
        '<span class="preset-name">' + escapeHTML(tp.name) + "</span>" +
      "</button>";
    }).join("") + "</div>";
  }

  function buildAccentButtonsHTML() {
    return '<div class="settings-chip-grid">' + ACCENT_PRESETS.map(function (a) {
      var active = String(state.settings.colors.accent || "").toUpperCase() === a.hex.toUpperCase();
      return '<button type="button" class="accent-btn' + (active ? " is-active" : "") + '" data-action="apply-accent" data-color="' + a.hex + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        '<span class="color-dot is-bordered" data-dot-color="' + a.hex + '"></span>' +
        "<span>" + escapeHTML(a.name) + "</span>" +
      "</button>";
    }).join("") + "</div>";
  }

  var COLOR_FIELD_DEFS = Object.freeze([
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
  ]);

  function buildColorFieldsHTML() {
    return '<div class="settings-color-list">' + COLOR_FIELD_DEFS.map(function (cf) {
      var val = safeHexColor(state.settings.colors[cf.key], DEFAULT_COLORS[cf.key]);
      return '<button type="button" class="settings-color-row' + (colorPickerKey === cf.key ? " is-active" : "") + '" data-action="select-color-key" data-key="' + cf.key + '">' +
        '<span class="settings-row-label">' + escapeHTML(cf.name) + "</span>" +
        '<span class="settings-color-control">' +
          '<span class="color-hex" id="hex-' + cf.key + '">' + escapeHTML(val.toUpperCase()) + "</span>" +
          '<span class="color-swatch" data-color-swatch="' + cf.key + '" data-dot-color="' + val + '"></span>' +
        "</span>" +
      "</button>";
    }).join("") + "</div>";
  }

  function getAccentContrastInfo(accent) {
    var bg = (state.settings.colors.bg) || DEFAULT_COLORS.bg;
    var fg = getContrastText(accent);
    var ratio = Math.min(getContrastRatio(accent, bg), getContrastRatio(accent, fg));
    return { ratio: ratio, ok: ratio >= 4.5 };
  }

  function getContrastHintHTML(accent) {
    var info = getAccentContrastInfo(accent);
    return '<span class="badge ' + (info.ok ? "badge-ok" : "badge-warn") + '">' +
      (info.ok ? "Contraste AA correcto" : "Contraste AA insuficiente") + " · " + info.ratio.toFixed(2) + ":1</span>";
  }

  function buildColorPickerHTML() {
    var hex = safeHexColor(state.settings.colors[colorPickerKey], DEFAULT_COLORS[colorPickerKey]);
    var hsv = rgbToHsv(hex);
    colorPickerH = hsv.h;
    colorPickerS = hsv.s;
    colorPickerV = hsv.v;
    var keyOptions = COLOR_FIELD_DEFS.map(function (cf) {
      return '<option value="' + cf.key + '"' + (cf.key === colorPickerKey ? " selected" : "") + ">" + escapeHTML(cf.name) + "</option>";
    }).join("");
    return '<div class="color-editor">' +
      '<div class="color-editor-head">' +
        '<span class="settings-group-label">Selector de color</span>' +
        '<select class="select color-key-select" data-change="color-picker-key" aria-label="Color que estás editando">' + keyOptions + "</select>" +
      "</div>" +
      '<div class="hsv-square" data-hsv-square="1" data-hue="' + hsv.h + '" data-sat="' + hsv.s + '" data-val="' + hsv.v + '">' +
        '<span class="hsv-cursor"></span>' +
      "</div>" +
      '<input id="hue-range" class="hue-range" type="range" min="0" max="360" step="1" value="' + hsv.h + '" data-input="hue-range" aria-label="Tono del color">' +
      '<div class="hsv-meta">' +
        '<span id="hsv-preview" class="hsv-preview" data-dot-color="' + hex + '"></span>' +
        '<span id="hsv-hex" class="color-hex">' + escapeHTML(hex.toUpperCase()) + "</span>" +
        '<span id="hsv-contrast" class="hsv-contrast">' + getContrastHintHTML(hex) + "</span>" +
      "</div>" +
    "</div>";
  }

  function buildColorsPreviewHTML() {
    var c = state.settings.colors;
    return '<div class="settings-preview" aria-hidden="true">' +
      '<div class="preview-kpi">' +
        '<span class="preview-kpi-label">Cobrado</span>' +
        '<span class="preview-kpi-value">1.240 €</span>' +
        '<span class="preview-kpi-sub">Este mes</span>' +
      "</div>" +
      '<div class="preview-res" data-edge-color="' + escapeHTML(c.accent) + '">' +
        '<div class="preview-res-main">' +
          "<strong>Lucía S.</strong>" +
          "<span>12 – 15 dic · 3 noches</span>" +
        "</div>" +
        '<span class="badge badge-ok">Pagado</span>' +
      "</div>" +
      '<div class="preview-row">' +
        '<button type="button" class="btn btn-primary btn-sm" disabled>Guardar</button>' +
        '<span class="badge badge-warn">Pendiente</span>' +
        '<span class="badge badge-info">Fianza</span>' +
        '<span class="badge badge-danger">Debe</span>' +
      "</div>" +
    "</div>";
  }

  function buildCustomThemesHTML() {
    var themes = state.settings.customThemes || [];
    return '<div class="custom-themes">' +
      '<div class="custom-theme-save">' +
        '<label class="sr-only" for="custom-theme-name">Nombre de la combinación</label>' +
        '<input id="custom-theme-name" class="input" type="text" maxlength="30" placeholder="Nombre de mi combinación" autocomplete="off" autocorrect="off" spellcheck="false">' +
        '<button type="button" class="btn btn-sm btn-secondary" data-action="save-custom-theme">Guardar</button>' +
      "</div>" +
      (themes.length
        ? '<div class="custom-theme-list">' + themes.map(function (t) {
            return '<div class="custom-theme-row">' +
              '<span class="custom-theme-swatches">' +
                '<span class="preset-swatch" data-dot-color="' + escapeHTML(t.colors.bg) + '"></span>' +
                '<span class="preset-swatch" data-dot-color="' + escapeHTML(t.colors.panel) + '"></span>' +
                '<span class="preset-swatch" data-dot-color="' + escapeHTML(t.colors.accent) + '"></span>' +
              "</span>" +
              '<span class="custom-theme-name">' + escapeHTML(t.name) + "</span>" +
              '<div class="custom-theme-actions">' +
                '<button type="button" class="btn btn-xs btn-secondary" data-action="apply-custom-theme" data-id="' + escapeAttr(t.id) + '">Aplicar</button>' +
                '<button type="button" class="btn btn-xs btn-ghost" data-action="duplicate-custom-theme" data-id="' + escapeAttr(t.id) + '">Duplicar</button>' +
                '<button type="button" class="btn btn-xs btn-ghost btn-ghost-danger" data-action="delete-custom-theme" data-id="' + escapeAttr(t.id) + '">Borrar</button>' +
              "</div>" +
            "</div>";
          }).join("") + "</div>"
        : '<p class="field-hint">Todavía no has guardado ninguna combinación.</p>') +
      '<div class="toolbar custom-theme-tools">' +
        '<button type="button" class="btn btn-sm btn-secondary" data-action="suggest-theme">Combinación sugerida</button>' +
        '<label class="check-row">' +
          '<input type="checkbox" data-change="setting-bool" data-key="followSystemTheme"' + (state.settings.followSystemTheme ? " checked" : "") + ">" +
          "<span>Seguir tema del sistema</span>" +
        "</label>" +
      "</div>" +
    "</div>";
  }

  function updateColorPickerUI() {
    if (!state.settings) return;
    var hex = hsvToHex(colorPickerH, colorPickerS, colorPickerV);
    state.settings.colors[colorPickerKey] = hex;
    var square = document.querySelector("[data-hsv-square]");
    if (square) {
      square.setAttribute("data-hue", String(colorPickerH));
      square.setAttribute("data-sat", String(colorPickerS));
      square.setAttribute("data-val", String(colorPickerV));
    }
    var hue = document.getElementById("hue-range");
    if (hue) hue.value = String(colorPickerH);
    var hexEl = document.getElementById("hsv-hex");
    if (hexEl) hexEl.textContent = hex.toUpperCase();
    var preview = document.getElementById("hsv-preview");
    if (preview) preview.setAttribute("data-dot-color", hex);
    var contrastEl = document.getElementById("hsv-contrast");
    if (contrastEl) {
      var info = getAccentContrastInfo(hex);
      contrastEl.textContent = (info.ok ? "Contraste AA correcto" : "Contraste AA insuficiente") + " · " + info.ratio.toFixed(2) + ":1";
      contrastEl.className = "hsv-contrast " + (info.ok ? "is-ok" : "is-warn");
    }
    var rowHex = document.getElementById("hex-" + colorPickerKey);
    if (rowHex) rowHex.textContent = hex.toUpperCase();
    var swatch = document.querySelector('[data-color-swatch="' + colorPickerKey + '"]');
    if (swatch) swatch.setAttribute("data-dot-color", hex);
    var previewRes = document.querySelector(".preview-res");
    if (previewRes) previewRes.setAttribute("data-edge-color", state.settings.colors.accent);
    applySettingsToDOM();
    if (colorSaveTimer) window.clearTimeout(colorSaveTimer);
    colorSaveTimer = window.setTimeout(saveSettings, 350);
  }

  function updateHSVFromPointer(ev, box) {
    if (!box || typeof box.getBoundingClientRect !== "function") return;
    var rect = box.getBoundingClientRect();
    var x = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
    var y = Math.max(0, Math.min(1, (ev.clientY - rect.top) / Math.max(1, rect.height)));
    colorPickerS = x;
    colorPickerV = 1 - y;
    if (hsvPointerRaf) return;
    hsvPointerRaf = raf(function () {
      hsvPointerRaf = 0;
      updateColorPickerUI();
    });
  }

  var SETTING_CHOICE_VALUES = {
    radius: ["sharp", "technical", "subtle", "soft", "round"],
    btnStyle: ["solid", "outline"],
    surfaceTint: ["neutral", "cool", "warm", "sage"],
    borderIntensity: ["subtle", "marked", "flat"],
    calLabelStyle: ["pill", "outline", "solid", "dot"],
    headingWeight: ["normal", "bold"],
    surfaceStyle: ["flat", "elevated", "glass"],
    texture: ["none", "linen", "grid", "dots", "grain"],
    contentWidth: ["balanced", "wide", "full"],
    density: ["compact", "standard", "airy"],
    weekStart: ["monday", "sunday"],
    navStyle: ["fixed", "compact"],
    mobileNavStyle: ["floating", "bar"],
    animations: ["full", "reduced", "off"],
    effects: ["standard", "lite"],
    timeFormat: ["24h", "12h"],
    dateFormat: ["dmy", "iso"],
    calDensity: ["compact", "normal", "wide"],
    size: ["compact", "normal", "comfortable", "large"]
  };
  deepFreeze(SETTING_CHOICE_VALUES);

  function radiusMatches(current, val) {
    var c = String(current);
    if (c === val) return true;
    if (c === "0" && val === "sharp") return true;
    if (c === "4" && val === "technical") return true;
    if (c === "8" && val === "subtle") return true;
    if (c === "12" && val === "soft") return true;
    return false;
  }

  function buildSettingsChoiceButtons(key, options, current, aliasFn) {
    return '<div class="settings-seg" data-pill-group="seg-' + escapeAttr(key) + '">' + options.map(function (opt) {
      var active = aliasFn ? aliasFn(current, opt[0]) : String(current) === opt[0];
      return '<button type="button" class="btn btn-sm' + (active ? " btn-primary" : " btn-secondary") + '" data-action="setting-set" data-key="' + key + '" data-val="' + opt[0] + '" aria-pressed="' + (active ? "true" : "false") + '">' + escapeHTML(opt[1]) + "</button>";
    }).join("") + "</div>";
  }

  function buildSettingsSelect(id, label, key, options, value, tip) {
    return '<div class="field"' + tipAttr(tip) + '>' +
      '<label class="field-label" for="' + id + '">' + escapeHTML(label) + "</label>" +
      '<select id="' + id + '" class="select" data-change="setting-select" data-key="' + key + '">' +
        options.map(function (opt) {
          return '<option value="' + escapeHTML(opt[0]) + '"' + (String(value) === opt[0] ? " selected" : "") + ">" + escapeHTML(opt[1]) + "</option>";
        }).join("") +
      "</select>" +
    "</div>";
  }

  function buildSettingsTime(id, label, key, value) {
    return '<div class="field">' +
      '<label class="field-label" for="' + id + '">' + escapeHTML(label) + "</label>" +
      '<input id="' + id + '" class="input tabular" type="time" value="' + escapeHTML(value) + '" data-change="setting-select" data-key="' + key + '">' +
    "</div>";
  }

  function buildSettingsNumber(id, label, key, value) {
    return '<div class="field">' +
      '<label class="field-label" for="' + id + '">' + escapeHTML(label) + "</label>" +
      '<input id="' + id + '" class="input tabular" type="text" inputmode="decimal" value="' + escapeHTML(value) + '" data-change="setting-num" data-key="' + key + '">' +
    "</div>";
  }

  function buildSavedSummaryHTML() {
    return '<div class="entity-stats cols-4 settings-stats">' +
      '<div class="stat-mini"><span class="stat-mini-k">Viviendas</span><span class="stat-mini-v">' + getData().properties.length + "</span></div>" +
      '<div class="stat-mini"><span class="stat-mini-k">Clientes</span><span class="stat-mini-v">' + getData().clients.length + "</span></div>" +
      '<div class="stat-mini"><span class="stat-mini-k">Reservas</span><span class="stat-mini-v">' + getData().reservations.length + "</span></div>" +
      '<div class="stat-mini"><span class="stat-mini-k">Gastos</span><span class="stat-mini-v">' + getData().expenses.length + "</span></div>" +
    "</div>" +
    (getData().sampleFlag
      ? '<div class="alert-box alert-neutral mt-sm">' + icon("info", 16) + "<span>Estás viendo datos de ejemplo. Puedes quitarlos cuando empieces a apuntar los tuyos.</span></div>"
      : "");
  }

  function buildSettingsToggle(key, label, hint, checked, tip) {
    return '<label class="check-row settings-check"' + tipAttr(tip) + '>' +
      '<input type="checkbox" data-change="setting-bool" data-key="' + key + '"' + (checked ? " checked" : "") + ">" +
      '<span class="check-row-text"><span>' + escapeHTML(label) + "</span>" +
        (hint ? '<span class="check-hint">' + escapeHTML(hint) + "</span>" : "") +
      "</span>" +
    "</label>";
  }

  function isSecureAppContext() {
    if (typeof window.isSecureContext === "boolean") return window.isSecureContext;
    var loc = window.location || {};
    return loc.protocol === "https:" || loc.hostname === "localhost" || loc.hostname === "127.0.0.1" || loc.protocol === "file:";
  }

  function contextLabel() {
    var loc = window.location || {};
    if (loc.protocol === "file:") return "Archivo local (file://)";
    if (loc.protocol === "https:") return "HTTPS · " + (loc.hostname || "");
    if (loc.hostname === "localhost" || loc.hostname === "127.0.0.1") return "Localhost";
    return "Contexto no seguro";
  }

  function hasPlaintextResidual() {
    if (!cryptoKey) return false;
    var rawD = safeGetItem(STORAGE_DATA_KEY);
    var rawS = safeGetItem(STORAGE_SETTINGS_KEY);
    return Boolean((rawD && !parseEnvelope(rawD)) || (rawS && !parseEnvelope(rawS)));
  }

  function hasCSPMeta() {
    return Boolean(document.querySelector && document.querySelector('meta[http-equiv="Content-Security-Policy"]'));
  }

  function buildSecurityStatusHTML() {
    var info = detectStoredEncryption();
    var active = Boolean(cryptoKey);
    return '<div class="security-status">' +
      '<div class="security-status-row" tabindex="0"' + tipAttr("Estado de la contraseña que cifra tus datos. Sin ella, quien tenga el dispositivo puede leerlos.") + '><span class="settings-row-label">Protección</span><span class="badge ' + (active ? "badge-ok" : "badge-muted") + '">' + (active ? "Activada" : (info.enabled ? "Bloqueada" : "Desactivada")) + "</span></div>" +
      '<div class="security-status-row" tabindex="0"' + tipAttr("Web Crypto es la API del navegador que cifra y descifra. Si no está disponible, abre la app en local o por HTTPS.") + '><span class="settings-row-label">Web Crypto</span><span class="badge ' + (cryptoAvailable() ? "badge-ok" : "badge-warn") + '">' + (cryptoAvailable() ? "Disponible" : "No disponible") + "</span></div>" +
      '<div class="security-status-row" tabindex="0"' + tipAttr("DEK + KEK es el formato moderno: una clave de datos envuelta por la clave que sale de tu contraseña.") + '><span class="settings-row-label">Formato de clave</span><span class="badge badge-neutral">' + (keyMode === "v2" ? "DEK + KEK" : (keyMode === "legacy" ? "Anterior" : "Sin cifrar")) + "</span></div>" +
    "</div>";
  }

  function buildAuditHTML() {
    var log = state.settings.auditLog || [];
    return '<div class="toolbar">' +
      '<button type="button" class="btn btn-sm btn-secondary" data-action="verify-audit"' + tipAttr("Comprueba que el registro encadenado SHA-256 no se ha modificado ni tiene líneas borradas.") + '>' + icon("check", 14) + "<span>Verificar integridad</span></button>" +
      '<span id="audit-status" class="field-hint">' + log.length + " eventos guardados.</span>" +
    "</div>" +
    (log.length
      ? '<div class="audit-list">' + log.slice(-12).reverse().map(function (entry) {
          return '<div class="audit-row">' +
            '<span class="badge badge-muted">' + escapeHTML(entry.type) + "</span>" +
            '<span class="audit-time">' + escapeHTML(new Date(entry.t).toLocaleString()) + "</span>" +
            '<span class="audit-hash">' + escapeHTML(entry.hash.slice(0, 10)) + "…</span>" +
          "</div>";
        }).join("") + "</div>"
      : '<p class="field-hint">Sin eventos todavía. Se apuntan desbloqueos, fallos, bloqueos, cambios de contraseña, copias y borrados.</p>');
  }

  function buildDiagnosticsHTML() {
    var secure = isSecureAppContext();
    var sameWindow = typeof window.self === "undefined" || typeof window.top === "undefined" || window.self === window.top;
    var diagTips = {
      "Contexto": "Indica si la app se abre en local, por HTTPS o en un contexto donde el cifrado no está disponible.",
      "Web Crypto": "Es la API del navegador que cifra y descifra. Si falta, abre la app en local o por HTTPS.",
      "Cifrado": "Muestra si la sesión está protegida con contraseña y qué formato de clave se usa.",
      "Texto plano residual": "Busca datos guardados sin la envoltura cifrada. Si sale un aviso, revisa la copia de seguridad.",
      "CSP": "La política de seguridad que impide cargar código de terceros o inyectar scripts.",
      "Trusted Types": "Bloquea la inserción de HTML peligroso. La app usa la política rentos-ui.",
      "Anti-iframe": "Impide que la app se muestre dentro de otra página para evitar engaños.",
      "Auditoría": "Registro encadenado de eventos importantes. Pulsa Verificar integridad para revisarlo."
    };
    function row(label, ok, detail, neutral) {
      return '<div class="diag-row" tabindex="0"' + tipAttr(diagTips[label] || "") + '>' +
        '<span class="settings-row-label">' + escapeHTML(label) + "</span>" +
        '<span class="diag-detail">' + escapeHTML(detail) + "</span>" +
        '<span class="badge ' + (neutral ? "badge-muted" : (ok ? "badge-ok" : "badge-warn")) + '">' + (neutral ? "No aplica" : (ok ? "OK" : "Aviso")) + "</span>" +
      "</div>";
    }
    return '<div class="diag-list">' +
      row("Contexto", secure, contextLabel()) +
      row("Web Crypto", cryptoAvailable(), cryptoAvailable() ? "crypto.subtle disponible" : "No disponible aquí") +
      row("Cifrado", Boolean(cryptoKey), keyMode === "v2" ? "Envoltorio DEK + KEK" : (keyMode === "legacy" ? "Formato anterior" : "Desactivado"), !cryptoKey) +
      row("Texto plano residual", !hasPlaintextResidual(), hasPlaintextResidual() ? "Hay datos sin envolver" : "Sin restos detectados", !cryptoKey) +
      row("CSP", hasCSPMeta(), hasCSPMeta() ? "Meta CSP presente" : "No detectada") +
      row("Trusted Types", Boolean(htmlPolicy), htmlPolicy ? "Política rentos-ui activa" : "Tinyfill/no activo") +
      row("Anti-iframe", sameWindow, sameWindow ? "Misma ventana" : "La app está dentro de un marco") +
      '<div class="diag-row">' +
        '<span class="settings-row-label">Auditoría</span>' +
        '<span id="diag-audit" class="diag-detail">Pulsa Verificar integridad.</span>' +
        '<span id="diag-audit-badge" class="badge badge-muted">Pendiente</span>' +
      "</div>" +
    "</div>";
  }

  function buildStaffBlockHTML() {
    var hasPin = Boolean(state.settings.staffPin);
    return '<div class="staff-block">' +
      '<div class="protection-head" tabindex="0"' + tipAttr("El modo Staff oculta clientes, cuentas e importes para que otra persona use la app sin ver datos privados. Se entra y se sale con un PIN.") + '>' +
        '<span class="protection-title">' + icon("lock", 15) + "<span>Modo Staff / Limpieza</span></span>" +
        '<span class="badge ' + (state.staffMode ? "badge-warn" : (hasPin ? "badge-ok" : "badge-muted")) + '">' + (state.staffMode ? "Activo" : (hasPin ? "PIN creado" : "Sin PIN")) + "</span>" +
      "</div>" +
      '<p class="protection-desc">Oculta Clientes, Cuentas, Ajustes, identificadores y todos los importes.</p>' +
      '<div class="protection-actions">' +
        (!hasPin
          ? '<button type="button" class="btn btn-sm btn-secondary" data-action="staff-pin-create"' + tipAttr("Crea un PIN corto para entrar y salir del modo Staff. No protege los datos cifrados: solo limita lo que se ve.") + '>Crear PIN de Staff</button>'
          : (state.staffMode
              ? '<button type="button" class="btn btn-sm btn-secondary" data-action="staff-exit"' + tipAttr("Pide el PIN para volver a la vista completa.") + '>Salir de modo Staff</button>'
              : '<button type="button" class="btn btn-sm btn-secondary" data-action="staff-enter"' + tipAttr("Pide el PIN para ocultar clientes, cuentas e importes.") + '>Entrar en modo Staff</button>') +
            '<button type="button" class="btn btn-sm btn-ghost" data-action="staff-pin-change"' + tipAttr("Cambia el PIN del modo Staff. Se pide el actual.") + '>Cambiar PIN</button>' +
            '<button type="button" class="btn btn-sm btn-ghost btn-ghost-danger" data-action="staff-pin-remove"' + tipAttr("Elimina el PIN y desactiva el modo Staff.") + '>Quitar PIN</button>') +
      "</div>" +
    "</div>";
  }

  function buildBackupControlsHTML(inputId) {
    return '<div class="toolbar settings-toolbar">' +
      '<button type="button" class="btn btn-primary" data-action="export-json">' + icon("download", 15) + "<span>Guardar copia</span></button>" +
      '<button type="button" class="btn btn-secondary" data-action="export-csv">' + icon("download", 15) + "<span>Gastos (CSV)</span></button>" +
      '<label class="btn btn-secondary" for="' + inputId + '">' + icon("upload", 15) + "<span>Cargar copia</span></label>" +
      '<input id="' + inputId + '" class="file-input-hidden" type="file" accept=".json,application/json" data-change="import-json">' +
    "</div>" +
    '<span class="field-hint">La copia se descarga en tu dispositivo. Guárdala por si cambias de móvil u ordenador.</span>';
  }

  function buildBackupReminderHTML() {
    var last = Number(state.settings.lastBackupAt) || 0;
    var ageDays = last ? Math.floor((Date.now() - last) / 86400000) : null;
    var stale = !last || (Date.now() - last) > 7 * 86400000;
    if (!stale) {
      return '<div class="backup-reminder is-ok">' + icon("check", 15) +
        "<span>Última copia guardada " + (ageDays === 0 ? "hoy" : (ageDays === 1 ? "ayer" : "hace " + ageDays + " días")) + ".</span>" +
      "</div>";
    }
    return '<div class="backup-reminder is-stale">' + icon("info", 16) +
      "<span>" + (last ? "Hace " + ageDays + " días que no guardas una copia. Descarga un .json para no perder tus datos." : "Todavía no has guardado ninguna copia .json de tus datos.") + "</span>" +
      '<button type="button" class="btn btn-sm btn-primary" data-action="export-json">' + icon("download", 14) + "<span>Guardar copia ahora</span></button>" +
    "</div>";
  }

  function buildOwnerSettingsHTML() {
    var o = sanitizeOwner(state.settings.owner);
    return '<form id="owner-form" data-submit="save-owner">' +
      '<div class="form-grid settings-form">' +
        '<div class="field">' +
          '<label class="field-label" for="owner-name">Nombre completo o razón social</label>' +
          '<input id="owner-name" class="input" name="name" type="text" autocomplete="off" placeholder="Ej. María López García" value="' + escapeHTML(o.name) + '">' +
        "</div>" +
        '<div class="field">' +
          '<label class="field-label" for="owner-dni">DNI / NIF</label>' +
          '<input id="owner-dni" class="input tabular" name="dni" type="text" autocomplete="off" placeholder="12345678A" value="' + escapeHTML(o.dni) + '">' +
        "</div>" +
        '<div class="field">' +
          '<label class="field-label" for="owner-phone">Teléfono</label>' +
          '<input id="owner-phone" class="input tabular" name="phone" type="tel" autocomplete="off" placeholder="600123456" value="' + escapeHTML(o.phone) + '">' +
        "</div>" +
        '<div class="field">' +
          '<label class="field-label" for="owner-address">Dirección</label>' +
          '<input id="owner-address" class="input" name="address" type="text" autocomplete="off" placeholder="Calle, número, ciudad" value="' + escapeHTML(o.address) + '">' +
        "</div>" +
        '<div class="field col-span-full">' +
          '<label class="field-label" for="owner-footer">Texto al pie de los recibos</label>' +
          '<input id="owner-footer" class="input" name="footer" type="text" maxlength="240" autocomplete="off" value="' + escapeHTML(o.footer) + '">' +
        "</div>" +
      "</div>" +
      '<div class="toolbar"><button type="submit" class="btn btn-sm btn-primary">' + icon("check", 14) + "<span>Guardar datos del propietario</span></button></div>" +
    "</form>";
  }

  function buildWaTemplatesHTML() {
    var tpls = sanitizeWaTemplates(state.settings.waTemplates);
    return '<p class="field-hint">Estos mensajes se usan al pulsar WhatsApp en una ficha de cliente. Toca un marcador para insertarlo al final del mensaje seleccionado.</p>' +
      '<div class="wa-editor">' +
        WA_TEMPLATE_DEFS.map(function (def) {
          return '<div class="wa-editor-row">' +
            '<div class="wa-editor-head"><strong>' + escapeHTML(def.label) + "</strong><span>" + escapeHTML(def.hint) + "</span></div>" +
            '<textarea id="wa-tpl-' + def.key + '" class="textarea" rows="2" maxlength="600" data-input="wa-template" data-key="' + def.key + '" aria-label="' + escapeAttr(def.label) + '">' + escapeHTML(tpls[def.key]) + "</textarea>" +
            '<div class="wa-token-row">' +
              WA_TOKENS.map(function (tk) {
                return '<button type="button" class="wa-token" data-action="insert-token" data-key="' + def.key + '" data-token="' + escapeHTML(tk) + '">' + escapeHTML(tk) + "</button>";
              }).join("") +
            "</div>" +
          "</div>";
        }).join("") +
      "</div>" +
      '<div class="toolbar">' +
        '<button type="button" class="btn btn-sm btn-primary" data-action="save-wa-templates">' + icon("check", 14) + "<span>Guardar mensajes</span></button>" +
        '<button type="button" class="btn btn-sm btn-ghost" data-action="reset-wa-templates">' + icon("undo", 14) + "<span>Restablecer mensajes</span></button>" +
      "</div>";
  }

  function buildStartOverControlsHTML() {
    return '<div class="toolbar settings-toolbar">' +
      '<button type="button" class="btn btn-ghost btn-ghost-warn" data-action="clear-sample-data">' + icon("trash", 14) + "<span>Quitar datos de ejemplo</span></button>" +
      '<button type="button" class="btn btn-ghost btn-ghost-danger" data-action="reset-all">' + icon("undo", 14) + "<span>Restablecer la app</span></button>" +
    "</div>";
  }

  function renderMobileSettingsModal() {
    if (!state.settings || !state.data) return;
    var s = state.settings;

    var brandHTML = buildSettingsBrandHTML();

    openModal({
      title: "Ajustes",
      size: "lg",
      className: "modal-settings modal-quick-settings",
      body:
        brandHTML +
        buildSettingsSection("Color y tema",
          buildStudioPresetButtonsHTML() +
          buildColorsPreviewHTML() +
          buildThemePresetButtonsHTML() +
          buildAccentButtonsHTML() +
          buildColorPickerHTML() +
          '<details class="m-settings-details">' +
            "<summary>Ajustar colores a medida</summary>" +
            buildColorFieldsHTML() +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="restore-colors">' + icon("undo", 14) + "<span>Restaurar colores</span></button>" +
          "</details>" +
          '<details class="m-settings-details">' +
            "<summary>Carácter cromático</summary>" +
            '<div class="settings-option-group"><span class="settings-group-label">Temperatura</span>' + buildSettingsChoiceButtons("surfaceTint", [["neutral", "Neutro"], ["cool", "Frío"], ["warm", "Cálido"], ["sage", "Salvia"]], s.surfaceTint) + "</div>" +
            '<div class="settings-option-group"><span class="settings-group-label">Bordes</span>' + buildSettingsChoiceButtons("borderIntensity", [["subtle", "Sutil"], ["marked", "Marcado"], ["flat", "Plano"]], s.borderIntensity) + "</div>" +
            '<div class="settings-option-group"><span class="settings-group-label">Etiquetas</span>' + buildSettingsChoiceButtons("calLabelStyle", [["pill", "Pastilla"], ["outline", "Borde"], ["solid", "Barra"], ["dot", "Punto"]], s.calLabelStyle) + "</div>" +
          "</details>"
        ) +
        buildSettingsSection("Copia de seguridad",
          buildBackupReminderHTML() +
          '<div class="m-settings-actions">' +
            '<button type="button" class="btn btn-primary" data-action="export-json">' + icon("download", 18) + "<span>Guardar copia</span></button>" +
            '<button type="button" class="btn btn-secondary" data-action="export-csv">' + icon("download", 18) + "<span>Gastos (CSV)</span></button>" +
            '<label class="btn btn-secondary" for="import-json-input">' + icon("upload", 18) + "<span>Cargar copia</span></label>" +
            '<input id="import-json-input" class="file-input-hidden" type="file" accept=".json,application/json" data-change="import-json">' +
          "</div>" +
          '<span class="field-hint">Guarda la copia en tu dispositivo para pasarla a otro móvil u ordenador.</span>'
        ) +
        buildSettingsSection("Seguridad",
          buildSecurityStatusHTML() +
          buildProtectionBlockHTML() +
          '<div class="form-grid settings-form">' +
            buildSettingsSelect("mset-autolock", "Bloquear por inactividad", "autoLockMinutes", [["1", "1 minuto"], ["3", "3 minutos"], ["5", "5 minutos"], ["10", "10 minutos"], ["30", "30 minutos"]], s.autoLockMinutes) +
            buildSettingsSelect("mset-kdf", "Iteraciones PBKDF2", "kdfIterations", [["600000", "600.000"], ["800000", "800.000"], ["1000000", "1.000.000"]], s.kdfIterations) +
          "</div>" +
          buildSettingsToggle("lockOnVisibility", "Bloquear al cambiar de pestaña", "", s.lockOnVisibility) +
          buildSettingsToggle("lockOnBlur", "Bloquear al perder foco", "", s.lockOnBlur) +
          buildSettingsToggle("privacyCurtain", "Cortina de privacidad", "", s.privacyCurtain) +
          buildSettingsToggle("maskSensitive", "Enmascarar datos sensibles", "", s.maskSensitive) +
          buildSettingsToggle("clipboardClear", "Limpiar portapapeles", "", s.clipboardClear) +
          buildSettingsToggle("panicWipe", "Borrado de emergencia", "", s.panicWipe) +
          '<div class="toolbar"><button type="button" class="btn btn-sm btn-danger" data-action="panic-wipe-now">' + icon("trash", 14) + "<span>Borrar todos los datos</span></button></div>" +
          '<details class="m-settings-details">' +
            "<summary>Modo Staff, auditoría y diagnóstico</summary>" +
            buildStaffBlockHTML() +
            buildAuditHTML() +
            buildDiagnosticsHTML() +
          "</details>"
        ) +
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Lectura fácil</h3>' +
          buildSettingsToggle("easyRead", "Modo lectura fácil (letra y botones grandes)", "Aumenta el tamaño del texto, el espaciado y los botones.", s.easyRead) +
        "</div>" +
        '<div class="modal-section">' +
          '<h3 class="modal-section-title">Secciones en el móvil</h3>' +
          '<label class="check-row m-setting-switch">' +
            '<input type="checkbox" data-change="setting-bool" data-key="mobileFullSections"' + (s.mobileFullSections ? " checked" : "") + ">" +
            '<span class="m-setting-switch-text">' +
              '<span class="m-setting-switch-title">Añadir Ajustes a la barra inferior</span>' +
              '<span class="m-setting-switch-hint">Las 5 secciones ya están siempre; esto añade un acceso directo a Ajustes abajo.</span>' +
            "</span>" +
          "</label>" +
        "</div>" +
        '<details class="modal-section m-settings-details-panel">' +
          "<summary>Más opciones</summary>" +
          '<div class="m-settings-group">' +
            '<h4 class="m-settings-subtitle">Bordes</h4>' +
            buildSettingsChoiceButtons("radius", [["sharp", "Afilado 0px"], ["technical", "Técnico 4px"], ["subtle", "Sutil 8px"], ["soft", "Suave 12px"], ["round", "Redondeado"]], s.radius, radiusMatches) +
          "</div>" +
          '<div class="m-settings-group">' +
            '<h4 class="m-settings-subtitle">Botones</h4>' +
            buildSettingsChoiceButtons("btnStyle", [["solid", "Rellenos"], ["outline", "Con contorno"]], s.btnStyle) +
          "</div>" +
          '<div class="m-settings-group">' +
            '<h4 class="m-settings-subtitle">Texto y agenda</h4>' +
            '<div class="form-grid">' +
              buildSettingsSelect("mset-font", "Tipo de letra", "font", [["inter", "Inter Editorial"], ["jakarta", "Plus Jakarta Sans"], ["jetbrains", "JetBrains Mono"]], s.font) +
              buildSettingsSelect("mset-size", "Escala base", "size", [["compact", "Compacta"], ["normal", "Normal"], ["comfortable", "Cómoda"], ["large", "Grande"]], s.size) +
              buildSettingsSelect("mset-cal-density", "Altura del calendario", "calDensity", [["compact", "Compacta"], ["normal", "Estándar"], ["wide", "Ejecutiva"]], s.calDensity) +
              '<label class="check-row m-check-row">' +
                '<input type="checkbox" data-change="setting-bool" data-key="scanlines"' + (s.scanlines ? " checked" : "") + ">" +
                "<span>Textura de líneas (opcional)</span>" +
              "</label>" +
            "</div>" +
          "</div>" +
          '<div class="m-settings-group">' +
            '<h4 class="m-settings-subtitle">Apariencia</h4>' +
            '<div class="settings-option-group"><span class="settings-group-label">Textura</span>' + buildSettingsChoiceButtons("texture", [["none", "Lisa"], ["grid", "Cuadrícula"], ["dots", "Puntos"], ["linen", "Lino"], ["grain", "Grano"]], s.texture) + "</div>" +
            '<div class="settings-option-group"><span class="settings-group-label">Ancho</span>' + buildSettingsChoiceButtons("contentWidth", [["balanced", "Equilibrado"], ["wide", "Amplio"], ["full", "Completo"]], s.contentWidth) + "</div>" +
            '<div class="settings-option-group"><span class="settings-group-label">Densidad</span>' + buildSettingsChoiceButtons("density", [["compact", "Compacta"], ["standard", "Estándar"], ["airy", "Aireada"]], s.density) + "</div>" +
            '<div class="settings-option-group"><span class="settings-group-label">Animaciones</span>' + buildSettingsChoiceButtons("animations", [["full", "Fluidas (completas)"], ["reduced", "Sutiles (reducidas)"], ["off", "Desactivadas"]], s.animations) + "</div>" +
            '<div class="settings-option-group"><span class="settings-group-label">Efectos y transparencias</span>' + buildSettingsChoiceButtons("effects", [["standard", "Estándar"], ["lite", "Ultra ligero (máxima fluidez)"]], s.effects) + "</div>" +
            '<div class="settings-option-group"><span class="settings-group-label">Semana empieza</span>' + buildSettingsChoiceButtons("weekStart", [["monday", "Lunes"], ["sunday", "Domingo"]], s.weekStart) + "</div>" +
            '<div class="settings-option-group"><span class="settings-group-label">Barra inferior</span>' + buildSettingsChoiceButtons("mobileNavStyle", [["floating", "Flotante"], ["bar", "Fija"]], s.mobileNavStyle) + "</div>" +
            '<div class="settings-option-group"><span class="settings-group-label">Hora</span>' + buildSettingsChoiceButtons("timeFormat", [["24h", "24 horas"], ["12h", "12 horas"]], s.timeFormat) + "</div>" +
            '<div class="settings-option-group"><span class="settings-group-label">Fecha</span>' + buildSettingsChoiceButtons("dateFormat", [["dmy", "DD/MM/YYYY"], ["iso", "YYYY-MM-DD"]], s.dateFormat) + "</div>" +
          "</div>" +
          '<div class="m-settings-group">' +
            '<h4 class="m-settings-subtitle">Datos por defecto</h4>' +
            '<div class="form-grid">' +
              buildSettingsSelect("mset-currency", "Moneda", "currency", [["€", "€"], ["$", "$"], ["£", "£"]], s.currency) +
              buildSettingsSelect("mset-decimals", "Decimales", "decimals", [["2", "2 decimales"], ["0", "Sin decimales"]], s.decimals) +
              buildSettingsTime("mset-in", "Hora de entrada", "checkInTime", s.checkInTime) +
              buildSettingsTime("mset-out", "Hora de salida", "checkOutTime", s.checkOutTime) +
              buildSettingsNumber("mset-def-dep", "Fianza habitual (" + s.currency + ")", "defaultDeposit", formatNumInput(s.defaultDeposit)) +
            "</div>" +
          "</div>" +
          '<div class="m-settings-group">' +
            '<h4 class="m-settings-subtitle">Datos del propietario / arrendador</h4>' +
            buildOwnerSettingsHTML() +
          "</div>" +
          '<div class="m-settings-group">' +
            '<h4 class="m-settings-subtitle">Mensajes rápidos de WhatsApp</h4>' +
            buildWaTemplatesHTML() +
          "</div>" +
          '<div class="m-settings-actions">' +
            '<button type="button" class="btn btn-ghost btn-ghost-warn" data-action="reset-appearance">' + icon("undo", 16) + "<span>Restablecer apariencia</span></button>" +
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
    if (!state.settings || !state.data) return;
    if (isMobileView()) {
      renderMobileSettingsModal();
      return;
    }
    var s = state.settings;

    var brandHTML = buildSettingsBrandHTML();

    var tabBtns =
      '<div class="settings-tabs" data-pill-group="settings-tabs" role="tablist" aria-label="Secciones de Ajustes">' +
        '<button type="button" role="tab" aria-selected="' + (state.settingsTab === "colors" ? "true" : "false") + '" class="btn seg-btn' + (state.settingsTab === "colors" ? " is-active" : "") + '" data-action="settings-tab" data-tab="colors">' + icon("palette", 14) + "<span>Colores</span></button>" +
        '<button type="button" role="tab" aria-selected="' + (state.settingsTab === "ui" ? "true" : "false") + '" class="btn seg-btn' + (state.settingsTab === "ui" ? " is-active" : "") + '" data-action="settings-tab" data-tab="ui">' + icon("sliders", 14) + "<span>Pantalla</span></button>" +
        '<button type="button" role="tab" aria-selected="' + (state.settingsTab === "security" ? "true" : "false") + '" class="btn seg-btn' + (state.settingsTab === "security" ? " is-active" : "") + '" data-action="settings-tab" data-tab="security">' + icon("lock", 14) + "<span>Seguridad</span></button>" +
        '<button type="button" role="tab" aria-selected="' + (state.settingsTab === "data" ? "true" : "false") + '" class="btn seg-btn' + (state.settingsTab === "data" ? " is-active" : "") + '" data-action="settings-tab" data-tab="data">' + icon("download", 14) + "<span>Copias</span></button>" +
      "</div>";

    var contentHTML = "";
    settingsFoldBuilders = Object.create(null);

    if (state.settingsTab === "colors") {
      contentHTML =
        settingsFold("colors-themes", "Temas y estilos", themePresetBriefHTML(), function () {
          return '<div class="settings-option-group">' +
              '<span class="settings-group-label">Estilos completos (paleta + forma + letra)</span>' +
              buildStudioPresetButtonsHTML() +
            "</div>" +
            '<div class="settings-option-group">' +
              '<span class="settings-group-label">Solo paleta de color</span>' +
              buildThemePresetButtonsHTML() +
            "</div>";
        }) +
        settingsFold("colors-preview", "Vista previa en vivo", colorsPreviewBriefHTML(), function () {
          return buildColorsPreviewHTML();
        }) +
        settingsFold("colors-accent", "Acento y selector", accentBriefHTML(), function () {
          return '<div class="settings-option-group">' +
              '<span class="settings-group-label">Acentos rápidos</span>' +
              buildAccentButtonsHTML() +
            "</div>" +
            buildColorPickerHTML();
        }) +
        settingsFold("colors-fine", "Colores a medida", colorFieldsBriefHTML(), function () {
          return '<div class="settings-inline-tools">' +
              '<span class="settings-block-hint">Toca un color y ajústalo arriba.</span>' +
              '<button type="button" class="btn btn-xs btn-secondary" data-action="restore-colors">Restaurar</button>' +
            "</div>" +
            buildColorFieldsHTML();
        }) +
        settingsFold("colors-character", "Carácter cromático", characterBriefHTML(), function () {
          return '<div class="settings-option-group">' +
              '<span class="settings-group-label">Temperatura de superficie</span>' +
              buildSettingsChoiceButtons("surfaceTint", [["neutral", "Neutro"], ["cool", "Frío azulado"], ["warm", "Cálido arena"], ["sage", "Salvia"]], s.surfaceTint) +
            "</div>" +
            '<div class="settings-option-group">' +
              '<span class="settings-group-label">Bordes y contraste</span>' +
              buildSettingsChoiceButtons("borderIntensity", [["subtle", "Sutil"], ["marked", "Marcado"], ["flat", "Plano"]], s.borderIntensity) +
            "</div>" +
            '<div class="settings-option-group">' +
              '<span class="settings-group-label">Etiquetas del calendario</span>' +
              buildSettingsChoiceButtons("calLabelStyle", [["pill", "Pastilla sutil"], ["outline", "Borde fino"], ["solid", "Barra sólida"], ["dot", "Solo punto"]], s.calLabelStyle) +
            "</div>";
        }) +
        settingsFold("colors-saved", "Mis combinaciones", customThemesBriefHTML(), function () {
          return buildCustomThemesHTML();
        }) +
        '<div class="settings-reset-row">' +
          '<button type="button" class="btn btn-sm btn-ghost btn-ghost-warn" data-action="reset-appearance">' + icon("undo", 14) + "<span>Restablecer apariencia</span></button>" +
        "</div>";
    } else if (state.settingsTab === "ui") {
      contentHTML =
        buildSettingsSection("Forma y superficie",
          '<div class="settings-option-group">' +
            '<span class="settings-group-label">Bordes</span>' +
            buildSettingsChoiceButtons("radius", [["sharp", "Afilado 0px"], ["technical", "Técnico 4px"], ["subtle", "Sutil 8px"], ["soft", "Suave 12px"], ["round", "Redondeado"]], s.radius, radiusMatches) +
          "</div>" +
          '<div class="settings-option-group">' +
            '<span class="settings-group-label">Botones</span>' +
            buildSettingsChoiceButtons("btnStyle", [["solid", "Rellenos"], ["outline", "Con contorno"]], s.btnStyle) +
          "</div>" +
          '<div class="settings-option-group">' +
            '<span class="settings-group-label">Superficie</span>' +
            buildSettingsChoiceButtons("surfaceStyle", [["flat", "Plana"], ["elevated", "Elevada"], ["glass", "Cristal sutil"]], s.surfaceStyle) +
          "</div>"
        ) +

        buildSettingsSection("Tipografía",
          '<div class="form-grid settings-form">' +
            buildSettingsSelect("set-font", "Tipo de letra", "font", [["inter", "Inter Editorial"], ["jakarta", "Plus Jakarta Sans Moderna"], ["jetbrains", "JetBrains Mono Técnica"]], s.font) +
            buildSettingsSelect("set-size", "Escala base", "size", [["compact", "Compacta"], ["normal", "Normal"], ["comfortable", "Cómoda"], ["large", "Grande"]], s.size) +
            '<div class="field col-span-full">' +
              '<label class="field-label" for="font-scale">Escala fina <span id="font-scale-val" class="field-value">' + s.fontScale + "%</span></label>" +
              '<input id="font-scale" class="range-input" type="range" min="85" max="115" step="1" value="' + s.fontScale + '" data-input="font-scale">' +
            "</div>" +
          "</div>" +
          '<div class="settings-option-group">' +
            '<span class="settings-group-label">Peso de titulares</span>' +
            buildSettingsChoiceButtons("headingWeight", [["normal", "Normal"], ["bold", "Marcado"]], s.headingWeight) +
          "</div>" +
          '<label class="check-row settings-check">' +
            '<input type="checkbox" data-change="setting-bool" data-key="tabularNums"' + (s.tabularNums ? " checked" : "") + ">" +
            "<span>Números tabulares</span>" +
          "</label>"
        ) +

        buildSettingsSection("Atmósfera",
          '<div class="settings-option-group">' +
            '<span class="settings-group-label">Textura de fondo</span>' +
            buildSettingsChoiceButtons("texture", [["none", "Lisa"], ["grid", "Cuadrícula"], ["dots", "Puntos"], ["linen", "Lino"], ["grain", "Grano papel"]], s.texture) +
          "</div>" +
          '<label class="check-row settings-check">' +
            '<input type="checkbox" data-change="setting-bool" data-key="scanlines"' + (s.scanlines ? " checked" : "") + ">" +
            "<span>Líneas finas de textura (opcional)</span>" +
          "</label>"
        ) +

        buildSettingsSection("Diseño y comodidad",
          '<div class="settings-option-group"><span class="settings-group-label">Ancho</span>' + buildSettingsChoiceButtons("contentWidth", [["balanced", "Equilibrado"], ["wide", "Amplio"], ["full", "Pantalla completa"]], s.contentWidth) + "</div>" +
          '<div class="settings-option-group"><span class="settings-group-label">Densidad</span>' + buildSettingsChoiceButtons("density", [["compact", "Compacta"], ["standard", "Estándar"], ["airy", "Aireada"]], s.density) + "</div>" +
          '<div class="settings-option-group"><span class="settings-group-label">Animaciones</span>' + buildSettingsChoiceButtons("animations", [["full", "Fluidas (completas)"], ["reduced", "Sutiles (reducidas)"], ["off", "Desactivadas"]], s.animations) + "</div>" +
          '<div class="settings-option-group"><span class="settings-group-label">Efectos y transparencias</span>' + buildSettingsChoiceButtons("effects", [["standard", "Estándar"], ["lite", "Ultra ligero (máxima fluidez)"]], s.effects) + "</div>"
        ) +

        buildSettingsSection("Calendario",
          '<div class="form-grid settings-form">' +
            buildSettingsSelect("set-cal-density", "Altura de casillas", "calDensity", [["compact", "Compacta"], ["normal", "Estándar"], ["wide", "Ejecutiva"]], s.calDensity) +
          "</div>" +
          '<div class="settings-option-group"><span class="settings-group-label">Primer día de la semana</span>' + buildSettingsChoiceButtons("weekStart", [["monday", "Lunes"], ["sunday", "Domingo"]], s.weekStart) + "</div>" +
          '<label class="check-row settings-check"><input type="checkbox" data-change="setting-bool" data-key="highlightWeekends"' + (s.highlightWeekends ? " checked" : "") + "><span>Destacar fines de semana</span></label>" +
          '<label class="check-row settings-check"><input type="checkbox" data-change="setting-bool" data-key="showWeekNumbers"' + (s.showWeekNumbers ? " checked" : "") + "><span>Mostrar números de semana</span></label>"
        ) +

        buildSettingsSection("Navegación",
          '<div class="settings-option-group"><span class="settings-group-label">Barra superior</span>' + buildSettingsChoiceButtons("navStyle", [["fixed", "Superior fija"], ["compact", "Compacta"]], s.navStyle) + "</div>" +
          '<div class="settings-option-group"><span class="settings-group-label">Barra inferior en móvil</span>' + buildSettingsChoiceButtons("mobileNavStyle", [["floating", "Flotante táctil"], ["bar", "Fija a todo el ancho"]], s.mobileNavStyle) + "</div>"
        ) +

        buildSettingsSection("Formato regional",
          '<div class="settings-option-group"><span class="settings-group-label">Hora</span>' + buildSettingsChoiceButtons("timeFormat", [["24h", "24 horas"], ["12h", "12 horas"]], s.timeFormat) + "</div>" +
          '<div class="settings-option-group"><span class="settings-group-label">Fecha</span>' + buildSettingsChoiceButtons("dateFormat", [["dmy", "DD/MM/YYYY"], ["iso", "YYYY-MM-DD"]], s.dateFormat) + "</div>" +
          '<div class="form-grid settings-form">' +
            buildSettingsSelect("set-currency", "Moneda", "currency", [["€", "€"], ["$", "$"], ["£", "£"]], s.currency) +
            buildSettingsSelect("set-decimals", "Decimales", "decimals", [["2", "2 decimales"], ["0", "Sin decimales"]], s.decimals) +
            buildSettingsTime("set-in", "Hora de entrada", "checkInTime", s.checkInTime) +
            buildSettingsTime("set-out", "Hora de salida", "checkOutTime", s.checkOutTime) +
            buildSettingsNumber("set-def-dep", "Fianza habitual (" + s.currency + ")", "defaultDeposit", formatNumInput(s.defaultDeposit)) +
          "</div>"
        ) +
        buildSettingsSection("Lectura y accesibilidad",
          buildSettingsToggle("easyRead", "Modo lectura fácil (letra y botones grandes)", "Aumenta el tamaño del texto, el espaciado y los botones en toda la app.", s.easyRead)
        ) +
        '<div class="settings-reset-row">' +
          '<button type="button" class="btn btn-sm btn-ghost btn-ghost-warn" data-action="reset-appearance">' + icon("undo", 14) + "<span>Restablecer apariencia</span></button>" +
        "</div>";
    } else if (state.settingsTab === "security") {
      contentHTML =
        buildSettingsSection("Estado de seguridad", buildSecurityStatusHTML()) +
        buildSettingsSection("Contraseña de protección", buildProtectionBlockHTML()) +
        settingsFold("sec-access", "Acceso y auto-bloqueo", securityAccessBriefHTML(), function () {
          return '<div class="form-grid settings-form">' +
              buildSettingsSelect("set-autolock", "Bloquear por inactividad", "autoLockMinutes", [["1", "1 minuto"], ["3", "3 minutos"], ["5", "5 minutos"], ["10", "10 minutos"], ["30", "30 minutos"]], s.autoLockMinutes, "Cierra la sesión sola tras unos minutos sin actividad. En un dispositivo compartido, elige un tiempo corto.") +
              buildSettingsSelect("set-kdf", "Iteraciones PBKDF2", "kdfIterations", [["600000", "600.000 (recomendado)"], ["800000", "800.000"], ["1000000", "1.000.000 (más lento en móvil)"]], s.kdfIterations, "Cuántas veces se deriva la clave de tu contraseña. Más iteraciones hacen más difícil un ataque por fuerza bruta, pero desbloquear tarda un poco más.") +
            "</div>" +
            '<p class="field-hint">Las iteraciones se aplican al activar o cambiar la contraseña.</p>' +
            buildSettingsToggle("lockOnVisibility", "Bloquear al cambiar de pestaña o minimizar", "", s.lockOnVisibility, "Si pasas a otra pestaña o minimizas, la app se bloquea. Útil en móviles compartidos.") +
            buildSettingsToggle("lockOnBlur", "Bloquear al perder el foco de la ventana", "Puede cerrarse al abrir el selector de archivos.", s.lockOnBlur, "Bloquea al perder el foco. Puede pedirte la contraseña al abrir un selector de archivos.") +
            buildSettingsToggle("privacyCurtain", "Cortina de privacidad en segundo plano", "Cubre la pantalla y cambia el título a RentOS.", s.privacyCurtain, "Cubre el contenido y cambia el título cuando dejas la app en segundo plano.");
        }) +
        settingsFold("sec-privacy", "Privacidad y datos", securityPrivacyBriefHTML(), function () {
          return buildSettingsToggle("maskSensitive", "Enmascarar DNI, teléfono e IBAN", "Con botón Ver que se oculta a los 10 s.", s.maskSensitive, "Oculta los datos sensibles hasta que pulses Ver. Se vuelven a ocultar a los 10 segundos.") +
            buildSettingsToggle("clipboardClear", "Limpiar el portapapeles 30 s después", "Solo si la pestaña sigue con foco.", s.clipboardClear, "Borra lo copiado a los 30 segundos si la pestaña sigue abierta, para no dejarlo en el portapapeles.") +
            buildSettingsToggle("panicWipe", "Borrado de emergencia tras 10 fallos", "Requiere confirmación. Ten una copia cifrada fuera.", s.panicWipe, "Tras 10 intentos fallidos borra los datos locales. Ten siempre una copia cifrada fuera del dispositivo.") +
            '<div class="toolbar"><button type="button" class="btn btn-sm btn-danger" data-action="panic-wipe-now"' + tipAttr("Borra ahora todos los datos guardados en este dispositivo. No se puede deshacer sin una copia.") + '>' + icon("trash", 14) + "<span>Borrar todos los datos</span></button></div>";
        }) +
        settingsFold("sec-staff", "Modo Staff / limpieza", securityStaffBriefHTML(), function () {
          return buildStaffBlockHTML();
        }) +
        settingsFold("sec-audit", "Auditoría y registro", securityAuditBriefHTML(), function () {
          return buildAuditHTML();
        }) +
        settingsFold("sec-diag", "Autodiagnóstico", securityDiagBriefHTML(), function () {
          return buildDiagnosticsHTML();
        }) +
        settingsFold("sec-device", "Este dispositivo", securityDeviceBriefHTML(), function () {
          return '<p class="field-hint">WebAuthn solo puede verificar que estás delante del dispositivo. Sin servidor no sustituye a tu contraseña ni desbloquea los datos.</p>' +
            '<div class="toolbar">' +
              '<button type="button" class="btn btn-sm btn-secondary" data-action="webauthn-register"' + tipAttr("Usa la huella o el rostro del dispositivo como atajo. No sustituye a tu contraseña ni a la copia de seguridad.") + (!webauthnAvailable() ? " disabled" : "") + ">Registrar este dispositivo</button>" +
            "</div>";
        });
    } else {
      contentHTML =
        buildSettingsSection("Lo que tienes guardado", buildSavedSummaryHTML()) +
        buildSettingsSection("Guardar y recuperar", buildBackupReminderHTML() + buildBackupControlsHTML("import-json-input")) +
        settingsFold("drive-account", "Google Drive y cuenta", driveAccountBriefHTML(), function () {
          return buildDriveAccountHTML();
        }) +
        buildSettingsSection("Datos del propietario / arrendador", buildOwnerSettingsHTML()) +
        buildSettingsSection("Mensajes rápidos de WhatsApp", buildWaTemplatesHTML()) +
        buildSettingsSection("Empezar de cero", buildStartOverControlsHTML());
    }

    var liveContent = document.getElementById("settings-content");
    var liveRoot = document.getElementById("modal-root");
    if (liveContent && liveRoot && liveRoot.classList.contains("is-open") && isDescendantOf(liveContent, liveRoot)) {
      /* El marco del modal (marca, pestañas, pastilla y pie) es persistente:
         solo se reemplaza el panel interno. */
      var sameTab = lastSettingsTabRendered === state.settingsTab;
      var openFoldIds = sameTab
        ? Object.keys(settingsFoldOpen).filter(function (id) { return settingsFoldOpen[id]; })
        : [];
      setHTML(liveContent, contentHTML);
      settingsFoldOpen = Object.create(null);
      openFoldIds.forEach(function (id) {
        if (document.getElementById("fold-body-" + id)) openSettingsFold(id, true);
      });
      syncSettingsTabs();
      updateNavPills();
      refreshFoldBriefs();
      lastSettingsTabRendered = state.settingsTab;
      return;
    }
    settingsFoldOpen = Object.create(null);
    lastSettingsTabRendered = state.settingsTab;

    openModal({
      title: "Ajustes",
      size: "lg",
      className: "modal-settings",
      body: brandHTML + tabBtns + '<div id="settings-content" class="settings-content">' + contentHTML + "</div>",
      footer:
        '<span class="settings-saved-note">Los cambios se guardan solos en este dispositivo.</span>' +
        '<div class="modal-footer-right">' +
          '<button type="button" class="btn btn-primary" data-action="close-modal">' + icon("check", 15) + "<span>Listo</span></button>" +
        "</div>"
    });
  }

  function isDescendantOf(node, ancestor) {
    var current = node;
    var depth = 0;
    while (current && depth < 12) {
      if (current === ancestor) return true;
      current = current.parentNode;
      depth++;
    }
    return false;
  }

  function syncSettingsTabs() {
    document.querySelectorAll(".settings-tabs .seg-btn").forEach(function (btn) {
      var on = btn.getAttribute("data-tab") === state.settingsTab;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
  }

  /* ========================================================================
     Delegación central de eventos (cero inline onclick/onchange)
     ======================================================================== */
  var earlyNavEvents = typeof WeakSet === "function" ? new WeakSet() : null;

  document.addEventListener("click", function (ev) {
    if (earlyNavEvents && ev && earlyNavEvents.has(ev)) return;
    var target = ev.target.closest("[data-action]");
    if (!target) return;
    var action = target.getAttribute("data-action");

    var staffBlockedActions = [
      "new-res", "edit-res", "new-res-client", "new-res-prop", "new-client", "edit-client", "delete-client",
      "new-prop", "edit-prop", "delete-prop", "quick-pay", "quick-pay-partial", "quick-deposit", "quick-deposit-cycle",
      "set-deposit-status", "new-expense-prop", "edit-expense", "delete-expense", "fin-subtab", "go-fin-subtab",
      "export-json", "export-csv", "panic-wipe-now", "settings-tab", "apply-theme-preset", "apply-studio-preset", "apply-accent", "restore-colors", "setting-set",
      "clear-sample-data", "reset-all", "protection-activate-start", "protection-change-start", "protection-remove-start",
      "new-block", "toggle-cleaning", "import-ics", "ics-import-run", "export-ics", "save-wa-templates", "reset-wa-templates",
      "insert-token", "wa-client", "force-save-client", "use-duplicate-client",
      "copy-client-phone", "wa-copy-phone", "wa-copy-msg", "wa-open", "wa-template",
      "drive-connect", "drive-sync", "drive-unlink", "account-logout", "account-change",
      "save-res", "delete-res", "toggle-archive-prop", "archive-prop-confirm", "force-delete-prop",
      "res-type", "rp-nav", "rp-day", "res-dur", "res-guests", "res-mark-all-paid", "res-recalc-price"
    ];
    if (state.staffMode && staffBlockedActions.indexOf(action) !== -1) {
      showToast("No disponible en modo Staff.", "warn");
      return;
    }

    if (action === "go-tab") {
      try { switchTab(target.getAttribute("data-tab")); }
      catch (err) { renderViewError(target.getAttribute("data-tab"), err); if (typeof reportFatal === "function") reportFatal(err, ""); }
    } else if (action === "open-settings") {
      try { openSettingsModal(); }
      catch (err) { if (typeof reportFatal === "function") reportFatal(err, ""); }
    } else if (action === "lock-now") {
      lockApp(false);
    } else if (action === "protection-activate-start") {
      openProtectionModal("activate");
    } else if (action === "protection-change-start") {
      if (cryptoKey) openProtectionModal("change");
      else showToast("Abre primero la app con tu contraseña.", "warn");
    } else if (action === "protection-remove-start") {
      if (cryptoKey) openProtectionModal("remove");
      else showToast("Abre primero la app con tu contraseña.", "warn");
    } else if (action === "reveal-sensitive") {
      revealSensitive(target.getAttribute("data-key"));
    } else if (action === "select-color-key") {
      colorPickerKey = target.getAttribute("data-key") || "accent";
      var hsvSel = rgbToHsv(state.settings.colors[colorPickerKey] || DEFAULT_COLORS[colorPickerKey]);
      colorPickerH = hsvSel.h;
      colorPickerS = hsvSel.s;
      colorPickerV = hsvSel.v;
      renderSettingsKeepingScroll();
    } else if (action === "toggle-password") {
      var toggleId = target.getAttribute("data-target");
      var toggleInput = toggleId ? document.getElementById(toggleId) : null;
      if (toggleInput) {
        var showing = toggleInput.type === "text";
        toggleInput.type = showing ? "password" : "text";
        target.textContent = showing ? "Ver" : "Ocultar";
      }
    } else if (action === "copy-recovery-code") {
      copyTextToClipboard(target.getAttribute("data-code") || "", true);
    } else if (action === "download-recovery-code") {
      downloadRecoveryText(target.getAttribute("data-code") || "");
    } else if (action === "recovery-done") {
      closeModal();
      openSettingsModal("security");
    } else if (action === "open-recovery-unlock") {
      openRecoveryUnlockModal();
    } else if (action === "webauthn-register") {
      registerWebAuthnDevice();
    } else if (action === "webauthn-verify") {
      verifyDeviceWebAuthn();
    } else if (action === "protection-cancel") {
      closeModal();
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
        state.quickPayId = null;
        saveData();
        renderActiveView();
        showToast("Guardado", "ok", {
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
    } else if (action === "quick-pay-toggle") {
      var qpId = target.getAttribute("data-id");
      state.quickPayId = state.quickPayId === qpId ? null : qpId;
      renderActiveView();
    } else if (action === "quick-pay-close") {
      state.quickPayId = null;
      renderActiveView();
    } else if (action === "quick-pay-partial") {
      var qppId = target.getAttribute("data-id");
      var rq = getReservation(qppId);
      if (rq) {
        var qpInp = document.getElementById("quick-pay-amount");
        var extraAmt = parseNum(qpInp ? qpInp.value : "");
        var curPend = getPendingAmount(rq);
        if (!(extraAmt > 0)) {
          showToast("Escribe una cantidad mayor que 0.", "warn");
        } else if (toCents(extraAmt) > toCents(curPend)) {
          showToast("La cantidad supera lo pendiente (" + formatMoney(curPend) + ").", "warn");
        } else {
          var prevPaidP = rq.paidAmount;
          rq.paidAmount = fromCents(Math.min(toCents(rq.totalPrice), toCents(rq.paidAmount) + toCents(extraAmt)));
          state.quickPayId = null;
          saveData();
          renderActiveView();
          showToast("Guardado", "ok", {
            label: "Deshacer",
            onClick: function () {
              var rrP = getReservation(qppId);
              if (rrP) {
                rrP.paidAmount = prevPaidP;
                saveData();
                renderActiveView();
                showToast("Cambio deshecho.", "info");
              }
            }
          });
        }
      }
    } else if (action === "quick-deposit-cycle") {
      var rdcId = target.getAttribute("data-id");
      var rdc = getReservation(rdcId);
      if (rdc) {
        var prevDepC = rdc.depositStatus;
        rdc.depositStatus = getNextDepositStatus(rdc.depositStatus);
        saveData();
        renderActiveView();
        showToast("Guardado", "ok", {
          label: "Deshacer",
          onClick: function () {
            var rrC = getReservation(rdcId);
            if (rrC) {
              rrC.depositStatus = prevDepC;
              saveData();
              renderActiveView();
              showToast("Cambio deshecho.", "info");
            }
          }
        });
      }
    } else if (action === "set-deposit-status") {
      var sdId = target.getAttribute("data-id");
      var sdVal = target.getAttribute("data-status");
      var sdRes = getReservation(sdId);
      if (sdRes && sdRes.depositStatus !== sdVal) {
        var prevDepS = sdRes.depositStatus;
        sdRes.depositStatus = sdVal;
        saveData();
        renderActiveView();
        showToast("Guardado", "ok", {
          label: "Deshacer",
          onClick: function () {
            var rrS = getReservation(sdId);
            if (rrS) {
              rrS.depositStatus = prevDepS;
              saveData();
              renderActiveView();
              showToast("Cambio deshecho.", "info");
            }
          }
        });
      }
    } else if (action === "fin-subtab") {
      var prevFinSub = state.finSubtab;
      state.finSubtab = target.getAttribute("data-subtab") || "resumen";
      var finSubOrder = ["resumen", "por_cobrar", "fianzas", "gastos"];
      state.quickPayId = null;
      renderActiveView();
      animatePanelChange("#view-finanzas .fin-content",
        finSubOrder.indexOf(state.finSubtab) >= finSubOrder.indexOf(prevFinSub) ? 1 : -1);
    } else if (action === "go-fin-subtab") {
      state.finSubtab = target.getAttribute("data-subtab") || "resumen";
      state.finPropFilter = state.globalPropFilter || "all";
      state.quickPayId = null;
      if (isMobileView() && isTabHiddenOnMobile("finanzas") && !mobileFullSectionsEnabled()) {
        showToast("Activa «Mostrar todas las secciones» en Ajustes para ver Cuentas.", "info");
        openSettingsModal();
      } else {
        switchTab("finanzas");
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
      animateAgendaShift(dirC >= 0 ? 1 : -1);
    } else if (action === "cal-view") {
      var prevCalView = state.calView;
      state.calView = target.getAttribute("data-view");
      var calOrder = ["month", "week", "agenda"];
      renderActiveView();
      animatePanelChange("#view-calendario .cal-grid-wrap, #view-calendario .m-cal-card",
        calOrder.indexOf(state.calView) >= calOrder.indexOf(prevCalView) ? 1 : -1);
    } else if (action === "cal-cell-click") {
      if (ev.target.closest(".cal-event-bar") || ev.target.closest(".cal-more-btn")) return;
      var isoClick = target.getAttribute("data-date");
      state.calSelectedDay = isoClick;
      if (isMobileView()) renderActiveView();
      else openDayDetailModal(isoClick);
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
          getData().reservations = getData().reservations.filter(function (r) {
            if (r.id === delId) { removedRes = r; return false; }
            return true;
          });
          saveData();
          closeModal();
          renderActiveView();
          appendAudit("delete_reservation");
          showToast("Reserva borrada.", "info", {
            label: "Deshacer",
            onClick: function () {
              if (removedRes && !getReservation(removedRes.id)) {
                getData().reservations.push(removedRes);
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
      var prevTag = state.clientsTag;
      state.clientsTag = target.getAttribute("data-tag");
      var tagOrder = ["all"].concat(CLIENT_TAGS);
      renderActiveView();
      animatePanelChange("#clients-cards-grid",
        tagOrder.indexOf(state.clientsTag) >= tagOrder.indexOf(prevTag) ? 1 : -1);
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
          getData().clients = getData().clients.filter(function (x) {
            if (x.id === delCid) { removedClient = x; return false; }
            return true;
          });
          saveData();
          closeModal();
          renderActiveView();
          appendAudit("delete_client");
          showToast("Cliente borrado.", "info", {
            label: "Deshacer",
            onClick: function () {
              if (removedClient && !getClient(removedClient.id)) {
                getData().clients.push(removedClient);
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
      var backupRes = getData().reservations.filter(function (r) { return r.propertyId === fpid; });
      var backupExp = getData().expenses.filter(function (e) { return e.propertyId === fpid; });
      var prevGlobalFilter = state.globalPropFilter;
      getData().properties = getData().properties.filter(function (p) { return p.id !== fpid; });
      getData().reservations = getData().reservations.filter(function (r) { return r.propertyId !== fpid; });
      getData().expenses = getData().expenses.filter(function (e) { return e.propertyId !== fpid; });
      if (state.globalPropFilter === fpid) state.globalPropFilter = "all";
      saveData();
      closeModal();
      renderActiveView();
      appendAudit("delete_property");
      showToast("Vivienda y sus apuntes borrados.", "info", {
        label: "Deshacer",
        onClick: function () {
          if (!backupProp || getProperty(backupProp.id)) return;
          getData().properties.push(backupProp);
          backupRes.forEach(function (r) {
            if (!getReservation(r.id)) getData().reservations.push(r);
          });
          backupExp.forEach(function (e) {
            if (!getExpense(e.id)) getData().expenses.push(e);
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
      var prevFinMode = state.finPeriodMode;
      state.finPeriodMode = target.getAttribute("data-mode");
      var finModeOrder = ["month", "year", "all"];
      renderActiveView();
      animatePanelChange("#view-finanzas .fin-content",
        finModeOrder.indexOf(state.finPeriodMode) >= finModeOrder.indexOf(prevFinMode) ? 1 : -1);
    } else if (action === "fin-nav") {
      var dirF = parseInt(target.getAttribute("data-dir"), 10);
      if (state.finPeriodMode === "month") state.finCursor = addMonthsYM(state.finCursor, dirF);
      else if (state.finPeriodMode === "year") state.finCursor = { y: state.finCursor.y + dirF, m: state.finCursor.m };
      renderActiveView();
      animatePanelChange("#view-finanzas .fin-content", dirF >= 0 ? 1 : -1);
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
          getData().expenses = getData().expenses.filter(function (e) {
            if (e.id === delEid) { removedExp = e; return false; }
            return true;
          });
          if (state.finEditingExpenseId === delEid) state.finEditingExpenseId = null;
          saveData();
          closeModal();
          renderActiveView();
          appendAudit("delete_expense");
          showToast("Gasto borrado.", "info", {
            label: "Deshacer",
            onClick: function () {
              if (removedExp && !getExpense(removedExp.id)) {
                getData().expenses.push(removedExp);
                saveData();
                renderActiveView();
                showToast("Gasto recuperado.", "ok");
              }
            }
          });
        }
      );
    } else if (action === "settings-tab") {
      var nextSettingsTab = target.getAttribute("data-tab");
      var prevSettingsTab = state.settingsTab;
      state.settingsTab = ["colors", "ui", "security", "data"].indexOf(nextSettingsTab) !== -1 ? nextSettingsTab : "colors";
      renderSettingsKeepingScroll();
      animateSettingsContent(prevSettingsTab, state.settingsTab);
    } else if (action === "apply-theme-preset") {
      var pid = target.getAttribute("data-id");
      var found = THEME_PRESETS.find(function (t) { return t.id === pid; });
      if (found) {
        state.settings.colors = cloneObj(found.colors);
        state.settings.followSystemTheme = false;
        saveSettings();
        applySettingsToDOM();
        renderSettingsKeepingScroll();
        showToast("Tema «" + found.name + "» aplicado.", "ok");
      }
    } else if (action === "apply-studio-preset") {
      var spId = target.getAttribute("data-id");
      var spFound = STUDIO_PRESETS.find(function (sp) { return sp.id === spId; });
      if (spFound) {
        state.settings.colors = cloneObj(spFound.colors);
        state.settings.radius = spFound.radius;
        state.settings.font = spFound.font;
        state.settings.surfaceStyle = spFound.surfaceStyle;
        state.settings.followSystemTheme = false;
        saveSettings();
        applySettingsToDOM();
        renderSettingsKeepingScroll();
        showToast("Estilo «" + spFound.name + "» aplicado.", "ok");
      }
    } else if (action === "apply-accent") {
      state.settings.colors.accent = safeHexColor(target.getAttribute("data-color"), state.settings.colors.accent);
      saveSettings();
      applySettingsToDOM();
      renderSettingsKeepingScroll();
    } else if (action === "restore-colors") {
      state.settings.colors = cloneObj(DEFAULT_COLORS);
      state.settings.followSystemTheme = false;
      saveSettings();
      applySettingsToDOM();
      renderSettingsKeepingScroll();
      showToast("Colores de Obsidiana restaurados.", "info");
    } else if (action === "save-custom-theme") {
      var themeNameInput = document.getElementById("custom-theme-name");
      var themeName = cleanTrim(themeNameInput ? themeNameInput.value : "", 30);
      if (!themeName) {
        showToast("Escribe un nombre para tu combinación.", "warn");
        return;
      }
      if ((state.settings.customThemes || []).length >= 20) {
        showToast("Has llegado al máximo de 20 combinaciones.", "warn");
        return;
      }
      state.settings.customThemes = (state.settings.customThemes || []).concat([{
        id: uid("theme"),
        name: themeName,
        colors: cloneObj(state.settings.colors)
      }]);
      saveSettings();
      renderSettingsKeepingScroll();
      showToast("Combinación guardada.", "ok");
    } else if (action === "apply-custom-theme") {
      var applyThemeId = target.getAttribute("data-id");
      var applyTheme = (state.settings.customThemes || []).find(function (t) { return t.id === applyThemeId; });
      if (applyTheme) {
        state.settings.colors = cloneObj(applyTheme.colors);
        state.settings.followSystemTheme = false;
        saveSettings();
        applySettingsToDOM();
        renderSettingsKeepingScroll();
        showToast("Combinación «" + applyTheme.name + "» aplicada.", "ok");
      }
    } else if (action === "duplicate-custom-theme") {
      var dupId = target.getAttribute("data-id");
      var dupTheme = (state.settings.customThemes || []).find(function (t) { return t.id === dupId; });
      if (dupTheme && (state.settings.customThemes || []).length < 20) {
        state.settings.customThemes = state.settings.customThemes.concat([{
          id: uid("theme"),
          name: cleanTrim(dupTheme.name + " (copia)", 30),
          colors: cloneObj(dupTheme.colors)
        }]);
        saveSettings();
        renderSettingsKeepingScroll();
      }
    } else if (action === "delete-custom-theme") {
      var delThemeId = target.getAttribute("data-id");
      state.settings.customThemes = (state.settings.customThemes || []).filter(function (t) { return t.id !== delThemeId; });
      saveSettings();
      renderSettingsKeepingScroll();
    } else if (action === "suggest-theme") {
      var baseTheme = THEME_PRESETS[randomIndex(THEME_PRESETS.length)];
      var sameMood = THEME_PRESETS.filter(function (t) { return isLightTheme(t.colors) === isLightTheme(baseTheme.colors); });
      var accentTheme = sameMood.length ? sameMood[randomIndex(sameMood.length)] : baseTheme;
      var mixedColors = cloneObj(baseTheme.colors);
      ["accent", "ok", "warn", "danger", "info"].forEach(function (k) {
        mixedColors[k] = accentTheme.colors[k];
      });
      state.settings.colors = mixedColors;
      state.settings.followSystemTheme = false;
      saveSettings();
      applySettingsToDOM();
      renderSettingsKeepingScroll();
      showToast("Combinación sugerida: «" + baseTheme.name + "» + «" + accentTheme.name + "».", "ok");
    } else if (action === "reset-appearance") {
      var appearanceDefaults = createDefaultSettings();
      [
        "colors", "radius", "btnStyle", "font", "size", "fontScale", "headingWeight", "tabularNums",
        "calDensity", "scanlines", "surfaceStyle", "texture", "contentWidth", "density", "weekStart",
        "highlightWeekends", "showWeekNumbers", "navStyle", "mobileNavStyle", "animations", "effects", "timeFormat",
        "dateFormat", "decimals", "currency",
        "surfaceTint", "borderIntensity", "calLabelStyle", "followSystemTheme", "mobileFullSections"
      ].forEach(function (k) {
        state.settings[k] = isPlainObject(appearanceDefaults[k]) ? cloneObj(appearanceDefaults[k]) : appearanceDefaults[k];
      });
      saveSettings();
      applySettingsToDOM();
      markViewsDirty();
      renderSettingsKeepingScroll();
      showToast("Apariencia restablecida. Tus datos y tu seguridad no se han tocado.", "info");
    } else if (action === "verify-audit") {
      var auditFp = auditLogFingerprint();
      if (auditVerifyCache && auditVerifyCache.fp === auditFp) {
        paintAuditVerifyResult(auditVerifyCache.result);
        return;
      }
      verifyAuditChain().then(function (result) {
        auditVerifyCache = { fp: auditFp, result: result };
        paintAuditVerifyResult(result);
      });
    } else if (action === "panic-wipe-now") {
      openConfirmModal(
        "¿Borrar todos los datos?",
        "Se borrarán datos, ajustes, PIN y copias locales. Ten una copia cifrada fuera del dispositivo. Esta acción no se puede deshacer.",
        "Continuar",
        "btn-danger",
        function () {
          openConfirmModal(
            "Última confirmación",
            "¿Seguro? El borrado será inmediato y no se puede deshacer.",
            "Sí, borrar todo",
            "btn-danger",
            function () { performPanicWipe("manual"); }
          );
        }
      );
    } else if (action === "staff-pin-create") {
      openPinModal("create");
    } else if (action === "staff-pin-change") {
      openPinModal("change");
    } else if (action === "staff-pin-remove") {
      openPinModal("remove");
    } else if (action === "staff-enter") {
      openPinModal("enter");
    } else if (action === "staff-exit") {
      openPinModal("exit");
    } else if (action === "drive-status") {
      handleDriveStatusClick();
    } else if (action === "account-switch-action") {
      if (accountMode === "connect") setLockAccountMode(lastLockModeBeforeConnect);
      else setLockAccountMode("connect");
    } else if (action === "account-connect-drive") {
      connectDriveFromLock();
    } else if (action === "account-use-local") {
      useLocalFromConnect();
    } else if (action === "drive-connect") {
      connectDriveFromSettings();
    } else if (action === "drive-sync") {
      syncDriveFromSettings();
    } else if (action === "drive-unlink") {
      unlinkDriveFromSettings();
    } else if (action === "account-logout") {
      logoutAccountFromSettings();
    } else if (action === "account-change") {
      openChangeAccountModal();
    } else if (action === "settings-fold") {
      toggleSettingsFold(target.getAttribute("data-fold") || "");
    } else if (action === "setting-set") {
      var setKey = target.getAttribute("data-key");
      var setVal = target.getAttribute("data-val");
      if (!Object.prototype.hasOwnProperty.call(SETTING_CHOICE_VALUES, setKey)) return;
      var setNext = safeChoice(setVal, SETTING_CHOICE_VALUES[setKey], state.settings[setKey]);
      state.settings[setKey] = setNext;
      syncChoiceGroup(target, setKey, setNext);
      applySettingsToDOM();
      refreshFoldBriefs();
      scheduleSettingsSave();
      updateNavPills();
      if (["weekStart", "timeFormat", "dateFormat", "density", "contentWidth", "font", "size", "radius", "calDensity", "surfaceStyle", "animations", "effects"].indexOf(setKey) !== -1) markViewsDirty();
    } else if (action === "export-json") {
      exportBackupJSON();
    } else if (action === "export-csv") {
      exportExpensesCSV();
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
          appendAudit("clear_data");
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
          var prevWasBlocked = state.storageBlocked;
          var prevRawD = prevWasBlocked ? safeGetItem(STORAGE_DATA_KEY) : null;
          var prevRawS = prevWasBlocked ? safeGetItem(STORAGE_SETTINGS_KEY) : null;
          state.settings = createDefaultSettings();
          state.data = createSampleData();
          state.globalPropFilter = "all";
          state.storageBlocked = false;
          state.dataBlocked = false;
          state.settingsBlocked = false;
          safeRemoveItem(PANIC_FLAG_KEY);
          saveSettings();
          saveData();
          applySettingsToDOM();
          closeModal();
          renderActiveView();
          appendAudit("reset_app");
          showToast("Aplicación restablecida.", "info", {
            label: "Deshacer",
            onClick: function () {
              state.settings = prevSettings;
              state.data = prevAllData;
              if (prevWasBlocked) {
                if (prevRawD === null) safeRemoveItem(STORAGE_DATA_KEY); else safeSetItem(STORAGE_DATA_KEY, prevRawD);
                if (prevRawS === null) safeRemoveItem(STORAGE_SETTINGS_KEY); else safeSetItem(STORAGE_SETTINGS_KEY, prevRawS);
                state.storageBlocked = true;
                state.dataBlocked = true;
                state.settingsBlocked = true;
              } else {
                saveSettings();
                saveData();
              }
              applySettingsToDOM();
              renderActiveView();
              showToast("Todo recuperado.", "ok");
            }
          });
        }
      );
    } else if (action === "cal-legend-filter") {
      var lf = target.getAttribute("data-filter") || "all";
      state.calLegendFilter = (state.calLegendFilter === lf && lf !== "all") ? "all" : lf;
      renderActiveView();
    } else if (action === "new-block") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
      openQuickBlockModal(target.getAttribute("data-date") || "", target.getAttribute("data-prop") || "");
    } else if (action === "print-month") {
      printCalendarMonth();
    } else if (action === "print-receipt") {
      printReceipt(target.getAttribute("data-id") || "");
    } else if (action === "print-finances") {
      printFinancesSummary();
    } else if (action === "print-client") {
      printClientSheet(target.getAttribute("data-id") || "");
    } else if (action === "open-search") {
      openSearchModal();
    } else if (action === "search-open-client") {
      var sCli = getClient(target.getAttribute("data-id") || "");
      if (!sCli) return;
      if (state.staffMode) {
        closeModal();
        switchTab("clientes");
      } else {
        openClientModal(sCli.id);
      }
    } else if (action === "search-open-prop") {
      var sProp = getProperty(target.getAttribute("data-id") || "");
      if (!sProp) return;
      closeModal();
      switchTab("propiedades");
      if (!state.staffMode) openPropertyModal(sProp.id);
    } else if (action === "search-open-res") {
      var sRes = getReservation(target.getAttribute("data-id") || "");
      if (!sRes) return;
      closeModal();
      var srP = parseISODate(sRes.checkIn);
      if (srP) { state.calCursor = { y: srP.y, m: srP.m }; state.calSelectedDay = sRes.checkIn; }
      switchTab("calendario");
      if (!state.staffMode) openReservationModal({ id: sRes.id });
    } else if (action === "toggle-cleaning") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
      var clProp = target.getAttribute("data-prop") || "";
      var clDate = target.getAttribute("data-date") || "";
      if (!getProperty(clProp) || !parseISODate(clDate)) return;
      var clDone = target.getAttribute("data-done") === "1";
      var clPrev = isCleaningDone(clProp, clDate);
      setCleaningDone(clProp, clDate, clDone);
      saveData();
      var clCard = target.closest ? target.closest(".radar-item, .quick-arrival-card") : null;
      if (clCard) {
        clCard.classList.toggle("is-done", clDone);
        target.setAttribute("data-done", clDone ? "0" : "1");
        target.className = clDone ? "btn btn-xs btn-ghost" : "btn btn-xs btn-secondary";
        setHTML(target, clDone ? icon("undo", 13) + "<span>Deshacer</span>" : icon("check", 13) + "<span>Hecho</span>");
      } else {
        renderActiveView();
      }
      showToast(clDone ? "Limpieza marcada como hecha." : "Limpieza marcada como pendiente.", "ok", {
        label: "Deshacer",
        onClick: function () {
          setCleaningDone(clProp, clDate, clPrev);
          saveData();
          renderActiveView();
        }
      });
    } else if (action === "copy-client-phone") {
      var ccClient = getClient(target.getAttribute("data-id") || "");
      if (ccClient && ccClient.phone) copyTextToClipboard(ccClient.phone, true);
    } else if (action === "wa-client") {
      openWhatsAppModal(target.getAttribute("data-id") || "");
    } else if (action === "wa-template") {
      state.waTemplateKey = target.getAttribute("data-key") || "confirm";
      renderWhatsAppModal();
    } else if (action === "wa-copy-phone") {
      var wc = getClient(state.waClientId);
      if (wc && wc.phone) copyTextToClipboard(wc.phone, true);
    } else if (action === "wa-copy-msg") {
      var wmEl = document.getElementById("wa-message-preview");
      if (wmEl && wmEl.value) copyTextToClipboard(wmEl.value, true);
    } else if (action === "wa-open") {
      var wc2 = getClient(state.waClientId);
      var wmEl2 = document.getElementById("wa-message-preview");
      var wUrl = buildWhatsAppMessageUrl(wc2 ? wc2.phone : "", wmEl2 ? wmEl2.value : "");
      if (!wUrl) { showToast("Ese teléfono no es válido para WhatsApp.", "warn"); return; }
      window.open(wUrl, "_blank", "noopener,noreferrer");
    } else if (action === "use-duplicate-client") {
      var dupId = target.getAttribute("data-id") || "";
      state.pendingClientSave = null;
      closeModal();
      showToast("Usando la ficha que ya existía.", "info");
      if (dupId && getClient(dupId)) renderActiveView();
    } else if (action === "force-save-client") {
      var forced = state.pendingClientSave;
      state.pendingClientSave = null;
      if (!forced) { closeModal(); return; }
      finalizeClientSave(forced);
    } else if (action === "export-ics") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
      if (state.privacyMode) { showToast("Sal del modo privacidad para exportar.", "warn"); return; }
      exportPropertyICS(target.getAttribute("data-id") || "");
    } else if (action === "import-ics") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
      openICSImportModal(target.getAttribute("data-id") || "");
    } else if (action === "ics-import-run") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
      var icsPropEl = document.getElementById("ics-prop");
      var icsFileEl = document.getElementById("ics-file");
      var icsFile = icsFileEl && icsFileEl.files && icsFileEl.files[0] ? icsFileEl.files[0] : null;
      if (!icsFile) { showToast("Elige un archivo .ics.", "warn"); return; }
      importICSFile(icsFile, icsPropEl ? icsPropEl.value : "");
    } else if (action === "insert-token") {
      var tkKey = target.getAttribute("data-key") || "confirm";
      var tkVal = target.getAttribute("data-token") || "";
      var tkArea = document.getElementById("wa-tpl-" + tkKey);
      if (tkArea && tkVal) {
        var tkStart = tkArea.selectionStart !== undefined ? tkArea.selectionStart : tkArea.value.length;
        var tkEnd = tkArea.selectionEnd !== undefined ? tkArea.selectionEnd : tkArea.value.length;
        var tkNext = tkArea.value.slice(0, tkStart) + tkVal + tkArea.value.slice(tkEnd);
        if (tkNext.length > 600) tkNext = tkNext.slice(0, 600);
        tkArea.value = tkNext;
        tkArea.focus({ preventScroll: true });
        try { tkArea.setSelectionRange(tkStart + tkVal.length, tkStart + tkVal.length); } catch (e) {}
      }
    } else if (action === "save-wa-templates") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
      var nextTpls = {};
      Object.keys(WA_TEMPLATE_DEFAULTS).forEach(function (k) {
        var el = document.getElementById("wa-tpl-" + k);
        nextTpls[k] = el ? el.value : "";
      });
      state.settings.waTemplates = sanitizeWaTemplates(nextTpls);
      saveSettings();
      renderSettingsKeepingScroll();
      showToast("Mensajes guardados.", "ok");
    } else if (action === "reset-wa-templates") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
      state.settings.waTemplates = sanitizeWaTemplates({});
      saveSettings();
      renderSettingsKeepingScroll();
      showToast("Mensajes restablecidos.", "info");
    }
  });

  document.addEventListener("change", function (ev) {
    var target = ev.target;
    var ch = target.getAttribute("data-change");
    if (!ch) return;

    if (ch === "account-remember") {
      var rememberDrive = driveModule();
      if (rememberDrive) rememberDrive.saveRemember(Boolean(target.checked));
      if (target.checked && accountKey && rememberDrive) {
        accountRemember = true;
        accountPersistent = true;
        rememberDrive.sessionSave(accountKey, { user: accountUser, salt: accountSalt, iter: accountIter, remember: true });
      } else {
        accountRemember = false;
        accountPersistent = false;
        if (rememberDrive) rememberDrive.sessionClear();
        resetAutoLock();
      }
    } else if (ch === "global-prop-filter") {
      state.globalPropFilter = target.value;
      if (target.options && target.selectedIndex >= 0) {
        target.setAttribute("title", target.options[target.selectedIndex].text);
      }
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
    } else if (ch === "res-block-reason" && state.resDraft) {
      state.resDraft.notes = target.value;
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
      var selKey = target.getAttribute("data-key");
      var selAllowed = {
        font: ["inter", "jakarta", "jetbrains"],
        size: ["compact", "normal", "comfortable", "large"],
        calDensity: ["compact", "normal", "wide"],
        currency: ["€", "$", "£"],
        autoLockMinutes: ["1", "3", "5", "10", "30"],
        kdfIterations: ["600000", "800000", "1000000"],
        decimals: ["0", "2"]
      };
      if (selKey === "autoLockMinutes") {
        autoLockExplicit = true;
        try { localStorage.setItem("rentos_autolock_explicit", "1"); } catch (e) {}
      }
      if (selKey === "checkInTime" || selKey === "checkOutTime") {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(target.value)) return;
        state.settings[selKey] = target.value;
      } else if (Object.prototype.hasOwnProperty.call(selAllowed, selKey) && selAllowed[selKey].indexOf(target.value) !== -1) {
        state.settings[selKey] = (selKey === "autoLockMinutes" || selKey === "decimals" || selKey === "kdfIterations")
          ? parseInt(target.value, 10)
          : target.value;
      } else {
        return;
      }
      saveSettings();
      applySettingsToDOM();
      markViewsDirty();
      updateNavPills();
    } else if (ch === "setting-bool") {
      var boolKey = target.getAttribute("data-key");
      var boolAllowed = ["scanlines", "mobileFullSections", "followSystemTheme", "highlightWeekends", "showWeekNumbers", "lockOnVisibility", "lockOnBlur", "privacyCurtain", "maskSensitive", "clipboardClear", "panicWipe", "tabularNums", "easyRead"];
      if (boolAllowed.indexOf(boolKey) === -1) return;
      if (boolKey === "panicWipe" && target.checked) {
        target.checked = false;
        openConfirmModal(
          "¿Activar el borrado de emergencia?",
          "Tras 10 intentos fallidos se borrarán los datos locales. Asegúrate de tener una copia .json cifrada fuera del dispositivo.",
          "Sí, activar",
          "btn-danger",
          function () {
            state.settings.panicWipe = true;
            safeSetItem(PANIC_FLAG_KEY, "1");
            saveSettings();
            renderSettingsKeepingScroll();
          }
        );
        return;
      }
      state.settings[boolKey] = target.checked;
      if (boolKey === "panicWipe" && !target.checked) safeRemoveItem(PANIC_FLAG_KEY);
      saveSettings();
      applySettingsToDOM();
      if (boolKey === "followSystemTheme" && target.checked) {
        applySystemThemePreference();
        renderSettingsKeepingScroll();
      }
      if (["mobileFullSections", "maskSensitive", "highlightWeekends", "showWeekNumbers", "privacyCurtain", "easyRead"].indexOf(boolKey) !== -1) markViewsDirty();
      if (boolKey === "easyRead") updateNavPills();
    } else if (ch === "setting-num") {
      if (target.getAttribute("data-key") !== "defaultDeposit") return;
      state.settings.defaultDeposit = safeFiniteNumber(target.value, state.settings.defaultDeposit, 0, 1e9);
      saveSettings();
    } else if (ch === "color-picker-key") {
      colorPickerKey = target.value;
      var hsvKey = rgbToHsv(state.settings.colors[colorPickerKey] || DEFAULT_COLORS[colorPickerKey]);
      colorPickerH = hsvKey.h;
      colorPickerS = hsvKey.s;
      colorPickerV = hsvKey.v;
      renderSettingsKeepingScroll();
    } else if (ch === "setting-color-commit") {
      if (colorSaveTimer) {
        window.clearTimeout(colorSaveTimer);
        colorSaveTimer = null;
      }
      saveSettings();
    } else if (ch === "import-json") {
      if (state.staffMode) {
        showToast("No disponible en modo Staff.", "warn");
      } else if (target.files && target.files[0]) {
        importBackupJSON(target.files[0]);
      }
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
    } else if (inp === "global-search") {
      state.searchQuery = target.value;
      var gr = document.getElementById("global-search-results");
      if (gr) setHTML(gr, buildSearchResultsHTML(target.value));
    } else if (inp === "wa-template") {
      var wtKey = target.getAttribute("data-key");
      if (wtKey && WA_TEMPLATE_DEFAULTS[wtKey]) {
        state.settings.waTemplates = state.settings.waTemplates || {};
        state.settings.waTemplates[wtKey] = cleanText(target.value, 600);
      }
    } else if (inp === "wa-preview") {
      return;
    } else if (inp === "clients-search") {
      state.clientsSearch = target.value;
      var caret = target.selectionStart;
      renderActiveView();
      var newInput = document.querySelector('[data-input="clients-search"]');
      if (newInput) {
        newInput.focus({ preventScroll: true });
        try { newInput.setSelectionRange(caret, caret); } catch (e) {}
      }
    } else if (inp === "res-table-search") {
      state.resTableSearch = target.value;
      var caretT = target.selectionStart;
      renderActiveView();
      var newT = document.querySelector('[data-input="res-table-search"]');
      if (newT) {
        newT.focus({ preventScroll: true });
        try { newT.setSelectionRange(caretT, caretT); } catch (e) {}
      }
    } else if (inp === "font-scale") {
      state.settings.fontScale = Math.max(85, Math.min(115, parseInt(target.value, 10) || 100));
      var scaleLabel = document.getElementById("font-scale-val");
      if (scaleLabel) scaleLabel.textContent = state.settings.fontScale + "%";
      applySettingsToDOM();
      markViewsDirty();
      updateNavPills();
      if (colorSaveTimer) window.clearTimeout(colorSaveTimer);
      colorSaveTimer = window.setTimeout(saveSettings, 350);
    } else if (inp === "hue-range") {
      colorPickerH = Math.max(0, Math.min(360, parseInt(target.value, 10) || 0));
      if (!hsvPointerRaf) {
        hsvPointerRaf = raf(function () {
          hsvPointerRaf = 0;
          updateColorPickerUI();
        });
      }
    } else if (inp === "protection-password") {
      var strength = estimatePasswordStrength(target.value);
      var meter = document.getElementById("pw-meter");
      if (meter) meter.setAttribute("data-level", String(strength.score));
      var meterFill = document.getElementById("pw-meter-fill");
      if (meterFill) meterFill.className = "pw-meter-fill is-" + strength.score;
      var meterLabel = document.getElementById("pw-meter-label");
      if (meterLabel) meterLabel.textContent = strength.label;
    } else if (inp === "setting-color") {
      var ck = target.getAttribute("data-key");
      if (Object.prototype.hasOwnProperty.call(DEFAULT_COLORS, ck)) {
        var nextColor = safeHexColor(target.value, state.settings.colors[ck] || DEFAULT_COLORS[ck]);
        state.settings.colors[ck] = nextColor;
        var hexLbl = document.getElementById("hex-" + ck);
        if (hexLbl) hexLbl.textContent = nextColor.toUpperCase();
        applySettingsToDOM();
        if (colorSaveTimer) window.clearTimeout(colorSaveTimer);
        colorSaveTimer = window.setTimeout(saveSettings, 350);
      }
    }
  });

  document.addEventListener("submit", function (ev) {
    var form = ev.target;
    var action = form.getAttribute("data-submit");
    if (!action) return;
    ev.preventDefault();

    if (action === "account-change") {
      changeAccountCredentials();
      return;
    }
    if (action === "unlock-app") {
      var unlockPw = readFieldValue("unlock-password");
      performUnlock(unlockPw);
      var unlockInput = document.getElementById("unlock-password");
      if (unlockInput) unlockInput.value = "";
      return;
    }
    if (action === "protection-activate") {
      var pNew = readFieldValue("prot-new");
      var pConfirm = readFieldValue("prot-confirm");
      var pRecoveryEl = document.getElementById("prot-recovery");
      if (passwordLength(pNew) < 12) {
        showToast("Usa al menos 12 caracteres.", "danger");
        return;
      }
      if (pNew !== pConfirm) {
        showToast("Las contraseñas no coinciden.", "danger");
        return;
      }
      activateProtection(pNew, Boolean(pRecoveryEl && pRecoveryEl.checked));
      return;
    }
    if (action === "protection-change") {
      var pCurrent = readFieldValue("prot-current");
      var pNew2 = readFieldValue("prot-new");
      var pConfirm2 = readFieldValue("prot-confirm");
      if (!pCurrent) {
        showToast("Escribe tu contraseña actual.", "danger");
        return;
      }
      if (passwordLength(pNew2) < 12) {
        showToast("Usa al menos 12 caracteres.", "danger");
        return;
      }
      if (pNew2 !== pConfirm2) {
        showToast("Las contraseñas nuevas no coinciden.", "danger");
        return;
      }
      if (pNew2 === pCurrent) {
        showToast("La nueva contraseña debe ser distinta.", "warn");
        return;
      }
      changeProtectionPassword(pCurrent, pNew2);
      return;
    }
    if (action === "protection-remove") {
      var pCurrentRemove = readFieldValue("prot-current");
      if (!pCurrentRemove) {
        showToast("Escribe tu contraseña actual.", "danger");
        return;
      }
      removeProtection(pCurrentRemove);
      return;
    }
    if (action === "staff-create") {
      if (!cryptoAvailable()) { showToast("Este navegador no permite proteger el PIN aquí.", "danger"); return; }
      var staffNew = readFieldValue("staff-new");
      var staffConfirm = readFieldValue("staff-confirm");
      if (!/^\d{4,12}$/.test(staffNew)) {
        showToast("El PIN debe tener entre 4 y 12 dígitos.", "danger");
        return;
      }
      if (staffNew !== staffConfirm) {
        showToast("Los PIN no coinciden.", "danger");
        return;
      }
      buildStaffPinVerifier(staffNew).then(function (verifier) {
        state.settings.staffPin = verifier;
        saveSettings();
        closeModal();
        renderSettingsKeepingScroll();
        showToast("PIN de Staff creado.", "ok");
      }).catch(function () {
        showToast("No se ha podido crear el PIN.", "danger");
      });
      return;
    }
    if (action === "staff-change") {
      if (!cryptoAvailable()) { showToast("Este navegador no permite proteger el PIN aquí.", "danger"); return; }
      var staffCurrent = readFieldValue("staff-current");
      var staffNew2 = readFieldValue("staff-new");
      var staffConfirm2 = readFieldValue("staff-confirm");
      if (!/^\d{4,12}$/.test(staffNew2)) {
        showToast("El PIN debe tener entre 4 y 12 dígitos.", "danger");
        return;
      }
      if (staffNew2 !== staffConfirm2) {
        showToast("Los PIN no coinciden.", "danger");
        return;
      }
      checkStaffPin(staffCurrent, state.settings.staffPin).then(function (pinOk) {
        if (!pinOk) { showToast("PIN actual incorrecto.", "danger"); return null; }
        return buildStaffPinVerifier(staffNew2);
      }).then(function (verifier) {
        if (!verifier) return;
        state.settings.staffPin = verifier;
        saveSettings();
        closeModal();
        renderSettingsKeepingScroll();
        showToast("PIN de Staff cambiado.", "ok");
      });
      return;
    }
    if (action === "staff-remove") {
      var staffCurrentRemove = readFieldValue("staff-current");
      checkStaffPin(staffCurrentRemove, state.settings.staffPin).then(function (pinOk) {
        if (!pinOk) { showToast("PIN actual incorrecto.", "danger"); return; }
        state.settings.staffPin = null;
        saveSettings();
        closeModal();
        renderSettingsKeepingScroll();
        showToast("PIN de Staff quitado.", "info");
      });
      return;
    }
    if (action === "staff-enter") {
      var staffEnterPin = readFieldValue("staff-current");
      checkStaffPin(staffEnterPin, state.settings.staffPin).then(function (pinOk) {
        if (!pinOk) { showToast("PIN incorrecto.", "danger"); return; }
        state.staffMode = true;
        document.body.classList.add("is-staff-mode");
        closeModal();
        state.activeTab = "panel";
        syncTabUI();
        renderActiveView();
        showToast("Modo Staff activo.", "info");
      });
      return;
    }
    if (action === "staff-exit") {
      var staffExitPin = readFieldValue("staff-current");
      checkStaffPin(staffExitPin, state.settings.staffPin).then(function (pinOk) {
        if (!pinOk) { showToast("PIN incorrecto.", "danger"); return; }
        state.staffMode = false;
        document.body.classList.remove("is-staff-mode");
        closeModal();
        renderActiveView();
        showToast("Has salido del modo Staff.", "ok");
      });
      return;
    }

    if (action === "recovery-unlock") {
      var recCode = normalizeRecoveryCode(readFieldValue("rec-code"));
      var recNew = readFieldValue("rec-new");
      var recConfirm = readFieldValue("rec-confirm");
      if (!recCode) {
        showToast("El código de recuperación no es válido.", "danger");
        return;
      }
      if (passwordLength(recNew) < 12) {
        showToast("La nueva contraseña necesita al menos 12 caracteres.", "danger");
        return;
      }
      if (recNew !== recConfirm) {
        showToast("Las contraseñas no coinciden.", "danger");
        return;
      }
      recoveryUnlock(recCode, recNew);
      return;
    }

    if (action === "import-unlock") {
      if (!state.pendingImport) {
        showToast("No hay ninguna copia pendiente. No se ha cambiado nada.", "danger");
        return;
      }
      var importPw = readFieldValue("import-password");
      if (!importPw) {
        showToast("Escribe la contraseña de la copia.", "danger");
        return;
      }
      var pending = state.pendingImport;
      if (pending.kind === "v2") {
        var importKr = pending.keyring;
        var importSalt = base64ToBytes(importKr.password.salt);
        deriveCryptoKey(importPw, importSalt, importKr.iter).then(function (kek) {
          return unwrapDEKRaw(kek, importKr.password, "dek-password", importKr.iter);
        }).then(function (rawDek) {
          return importDEKRaw(rawDek).then(function (dek) {
            rawDek.fill(0);
            return decryptV2(dek, pending.payload).then(function (value) {
              applyImportedBackup(value, { mode: "v2", key: dek, keyring: importKr });
            });
          }).catch(function (err) {
            rawDek.fill(0);
            throw err;
          });
        }).catch(function () {
          showToast("Contraseña incorrecta o copia dañada. No se ha cambiado nada.", "danger");
        });
      } else {
        decryptEnvelope(pending.envelope, importPw).then(function (res) {
          applyImportedBackup(res.value, { key: res.key, salt: res.salt });
        }).catch(function () {
          showToast("Contraseña incorrecta o copia dañada. No se ha cambiado nada.", "danger");
        });
      }
      return;
    }

    var fd = new FormData(form);

    if (action === "save-owner") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
      state.settings.owner = sanitizeOwner({
        name: fd.get("name"),
        dni: fd.get("dni"),
        phone: fd.get("phone"),
        address: fd.get("address"),
        footer: fd.get("footer")
      });
      saveSettings();
      renderSettingsKeepingScroll();
      showToast("Datos del propietario guardados.", "ok");
    } else if (action === "save-quick-block") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
      var qbPropId = cleanText(fd.get("propertyId"), SECURITY_LIMITS.id);
      var qbIn = cleanText(fd.get("checkIn"), 20);
      var qbOut = cleanText(fd.get("checkOut"), 20);
      var qbReason = safeChoice(cleanText(fd.get("reason"), 40), BLOCK_REASONS, "Mantenimiento");
      var qbDetail = cleanTrim(fd.get("detail"), 120);
      if (!getProperty(qbPropId)) { showToast("Elige una vivienda.", "danger"); return; }
      if (!parseISODate(qbIn) || !parseISODate(qbOut) || qbOut <= qbIn) {
        showToast("La fecha de salida debe ser posterior a la de entrada.", "danger");
        return;
      }
      var qbOverlap = findOverlap(qbPropId, qbIn, qbOut, null);
      if (qbOverlap) {
        showToast("Esas fechas ya están ocupadas por " + (qbOverlap.type === "block" ? "un bloqueo" : qbOverlap.clientName) + ".", "danger");
        return;
      }
      var qbRecord = {
        id: uid("res"), type: "block", propertyId: qbPropId, clientId: null, clientName: "",
        clientPhone: "", clientEmail: "", clientDni: "", clientNotes: "",
        checkIn: qbIn, checkOut: qbOut, guests: 1, discountType: "eur", discountValue: 0,
        totalPrice: 0, paidAmount: 0, paymentMethod: "Transferencia", depositAmount: 0,
        depositStatus: "no_aplica",
        notes: cleanText(qbReason + (qbDetail ? " · " + qbDetail : ""), SECURITY_LIMITS.stringLong).trim()
      };
      getData().reservations.push(qbRecord);
      saveData();
      closeModal();
      renderActiveView();
      showToast("Días bloqueados.", "ok");
    } else if (action === "save-client") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
      var cid = (fd.get("id") || "").trim();
      var name = (fd.get("name") || "").trim();
      if (!name) {
        showToast("Escribe el nombre del cliente.", "danger");
        return;
      }
      var prevClientC = cid ? getClient(cid) : null;
      var recC = prevClientC ? cloneObj(prevClientC) : {};
      recC.id = cid || uid("cli");
      recC.name = cleanTrim(name, SECURITY_LIMITS.stringShort);
      recC.tag = safeChoice(cleanText(fd.get("tag"), 40), CLIENT_TAGS, "Nuevo");
      recC.phone = cleanTrim(fd.get("phone"), 40).replace(/[^0-9+().\-\s]/g, "");
      recC.dni = cleanTrim(fd.get("dni"), 40);
      recC.address = cleanTrim(fd.get("address"), 200);
      recC.birthdate = safeDateISO(fd.get("birthdate"), "");
      recC.email = cleanTrim(fd.get("email"), 200);
      recC.notes = cleanText(fd.get("notes"), SECURITY_LIMITS.stringLong).trim();
      recC.createdAt = prevClientC ? (prevClientC.createdAt || todayISO()) : todayISO();
      if (!cid) {
        var dupC = findDuplicateClient(recC.name, recC.phone, null);
        if (dupC) {
          openDuplicateClientModal(dupC, recC);
          return;
        }
      }
      finalizeClientSave(recC);
    } else if (action === "save-prop") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
      var pid = (fd.get("id") || "").trim();
      var pname = (fd.get("name") || "").trim();
      if (!pname) {
        showToast("Escribe un nombre para la vivienda.", "danger");
        return;
      }
      var existingP = pid ? getProperty(pid) : null;
      var recP = {
        id: pid || uid("prop"),
        name: cleanTrim(pname, SECURITY_LIMITS.stringShort),
        type: safeChoice(cleanText(fd.get("type"), 40), PROP_TYPES, "Apartamento"),
        rate: safeFiniteNumber(fd.get("rate"), 0, 0, 1e9),
        defaultDeposit: safeFiniteNumber(fd.get("defaultDeposit"), 0, 0, 1e9),
        capacity: Math.max(1, Math.min(50, parseInt(fd.get("capacity"), 10) || 1)),
        color: safeHexColor(fd.get("color"), PROP_COLORS[0]),
        notes: cleanText(fd.get("notes"), SECURITY_LIMITS.stringLong).trim(),
        archived: existingP ? Boolean(existingP.archived) : false
      };
      if (pid) {
        var pIdx = getData().properties.findIndex(function (x) { return x.id === pid; });
        if (pIdx !== -1) getData().properties[pIdx] = recP;
      } else {
        getData().properties.push(recP);
      }
      saveData();
      closeModal();
      renderActiveView();
      showToast("Guardado correctamente", "ok");
    } else if (action === "save-expense") {
      if (state.staffMode) { showToast("No disponible en modo Staff.", "warn"); return; }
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
        propertyId: cleanText(fd.get("propertyId"), SECURITY_LIMITS.id) || "general",
        category: safeChoice(cleanText(fd.get("category"), 40), EXPENSE_CATEGORIES, "Otros"),
        concept: cleanTrim(concept, SECURITY_LIMITS.stringMedium),
        amount: safeFiniteNumber(amount, 0, 0, 1e9),
        method: safeChoice(cleanText(fd.get("method"), 40), PAYMENT_METHODS, "Transferencia")
      };
      if (eid) {
        var eIdx = getData().expenses.findIndex(function (x) { return x.id === eid; });
        if (eIdx !== -1) getData().expenses[eIdx] = recE;
      } else {
        getData().expenses.push(recE);
      }
      state.finEditingExpenseId = null;
      saveData();
      if (form.id === "quick-exp-form") closeModal();
      renderActiveView();
      showToast("Guardado correctamente", "ok");
    }
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.ctrlKey && ev.shiftKey && String(ev.key).toLowerCase() === "h") {
      ev.preventDefault();
      setPrivacyMode(!state.privacyMode);
      return;
    }
    if (ev.ctrlKey && ev.shiftKey && String(ev.key).toLowerCase() === "l") {
      ev.preventDefault();
      if (cryptoKey) lockApp(false);
      else showToast("Activa la contraseña de protección para bloquear la app.", "warn");
      return;
    }
    if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && String(ev.key).toLowerCase() === "k") {
      var mrK = document.getElementById("modal-root");
      if (state.locked || state.privacyMode) return;
      if (mrK && mrK.classList.contains("is-open")) return;
      ev.preventDefault();
      openSearchModal();
      return;
    }
    if (ev.key === "Escape") {
      var modalRoot = document.getElementById("modal-root");
      if (modalRoot && modalRoot.classList.contains("is-open")) {
        closeModal();
      }
    }
  });

  window.addEventListener("beforeprint", function () {
    if (state.privacyMode || state.staffMode) document.body.classList.add("is-print-redacted");
  });
  window.addEventListener("afterprint", function () {
    document.body.classList.remove("is-print-redacted");
  });

  /* ========================================================================
     Arranque inicial y cambio automático entre móvil y ordenador
     ======================================================================== */
  var viewsDirty = false;
  function markViewsDirty() { viewsDirty = true; }

  var lastMobileView = isMobileView();
  window.addEventListener("resize", function () {
    if (resizeRaf) return;
    resizeRaf = raf(function () {
      resizeRaf = 0;
      var nowMobile = isMobileView();
      if (nowMobile === lastMobileView) return;
      lastMobileView = nowMobile;
      if (state.locked) return;
      if (nowMobile && isTabHiddenOnMobile(state.activeTab) && !mobileFullSectionsEnabled()) {
        state.activeTab = "panel";
      }
      syncTabUI();
      renderActiveView();
      updateNavPills();
      observeNavPills();
    });
  }, { passive: true });

  ["pointerdown", "keydown", "touchstart", "input"].forEach(function (evtName) {
    document.addEventListener(evtName, noteActivity, { passive: true });
  });

  document.addEventListener("pointerdown", function (ev) {
    var box = ev.target && ev.target.closest ? ev.target.closest("[data-hsv-square]") : null;
    if (!box) return;
    hsvDrag = box;
    if (ev.preventDefault) ev.preventDefault();
    updateHSVFromPointer(ev, box);
  });
  document.addEventListener("pointermove", function (ev) {
    if (hsvDrag) updateHSVFromPointer(ev, hsvDrag);
  }, { passive: true });
  document.addEventListener("pointerup", function () { hsvDrag = null; }, { passive: true });
  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("pagehide", flushSettingsSave);
  window.addEventListener("blur", function () {
    if (!state.settings || !state.settings.lockOnBlur || !cryptoKey) return;
    window.setTimeout(function () {
      var focused = typeof document.hasFocus === "function" ? document.hasFocus() : false;
      if (!focused) lockApp(true);
    }, 300);
  });

  function enforceFrameProtection() {
    var framed = false;
    try {
      framed = window.self !== window.top;
    } catch (e) {
      framed = true;
    }
    if (!framed) return false;
    var shell = document.getElementById("app-shell");
    if (shell) shell.hidden = true;
    var lock = document.getElementById("lock-screen");
    if (lock) lock.hidden = true;
    var privacy = document.getElementById("privacy-curtain");
    if (privacy) privacy.hidden = true;
    var notice = document.createElement("div");
    notice.className = "frame-warning";
    notice.textContent = "Por seguridad, RentOS no se puede mostrar dentro de otra página.";
    document.body.appendChild(notice);
    return true;
  }

  var bootLockIntent = false;

  function clearBootFallback() {
    try {
      var single = document.getElementById("boot-fallback");
      if (single) {
        if (single.parentNode && typeof single.parentNode.removeChild === "function") single.parentNode.removeChild(single);
        else single.hidden = true;
      }
      if (typeof document.querySelectorAll === "function") {
        Array.prototype.forEach.call(document.querySelectorAll(".boot-fallback"), function (node) {
          if (!node) return;
          if (node.parentNode && typeof node.parentNode.removeChild === "function") node.parentNode.removeChild(node);
          else node.hidden = true;
        });
      }
    } catch (e) {}
  }

  function reportFatal(err, fallbackLoc) {
    var msg = err && err.message ? err.message : (typeof err === "string" ? err : "Error inesperado");
    var loc = "";
    if (err && err.stack) loc = locationFromStack(err.stack);
    if (!loc && fallbackLoc) loc = fallbackLoc;
    showFatalBanner(msg, loc);
  }

  function recoverBootFailure(err) {
    reportFatal(err, "");
    try {
      if (!state.data) {
        state.data = createEmptyData();
        state.dataBlocked = true;
        state.storageBlocked = true;
      }
      if (!state.settings) state.settings = createDefaultSettings();
      var lockEl = document.getElementById("lock-screen");
      if (state.locked && lockEl && !lockEl.hidden) {
        updateLockIndicator();
        return;
      }
      bootLockIntent = false;
      state.locked = false;
      applySystemThemePreference();
      applySettingsToDOM();
      hideLockScreen();
      switchTab("panel");
      renderViewError("panel", err);
      updateLockIndicator();
    } catch (e) {}
  }

  function bootApp() {
    bootLockIntent = false;
    try {
      if (enforceFrameProtection()) return;
      initHTMLPolicy();
      initLockChannel();
      restoreUnlockGuard();
      initTopbarSentinel();
      setupAccordionAnimations();
      initGlobalTooltip();
      updateNavPills();
      observeNavPills();
      if (window.matchMedia) {
        var schemeQuery = window.matchMedia("(prefers-color-scheme: light)");
        if (schemeQuery && schemeQuery.addEventListener) {
          schemeQuery.addEventListener("change", function () {
            if (state.settings && state.settings.followSystemTheme) {
              applySystemThemePreference();
              if (state.settingsOpen) renderSettingsKeepingScroll();
            }
          });
        }
      }
      initDriveLayer();
      requestPersistStorage();
      var info = detectStoredEncryption();
      if (info.account) {
        bootLockIntent = true;
        showLockScreen("");
        prepareAccountLockScreen(info);
        tryRestoreAccountSession(info);
        updateLockIndicator();
        return;
      }
      if (!info.enabled && shouldOfferDriveEntry()) {
        var driveBoot = driveModule();
        var driveMeta = driveBoot ? driveBoot.readMeta() : {};
        var hasLocalCopy = Boolean(safeGetItem(STORAGE_DATA_KEY) || safeGetItem(STORAGE_SETTINGS_KEY));
        if (driveMeta.driveLinked && driveMeta.remember && hasLocalCopy) {
          hideLockScreen();
          loadAll();
          syncPanicFlag();
          applySystemThemePreference();
          applySettingsToDOM();
          switchTab("panel");
          appReadyForSync = true;
          bootLockIntent = false;
          driveBoot.trySilentRenew().then(function (token) {
            if (token) driveBoot.scheduleSync(600);
            else updateDriveIndicator("reconnect");
          });
          updateLockIndicator();
          return;
        }
        bootLockIntent = true;
        showLockScreen("");
        setLockAccountMode("connect");
        if (driveMeta.driveLinked && driveMeta.remember) resumeDriveEntry();
        updateLockIndicator();
        return;
      }
      if (info.enabled) {
        bootLockIntent = true;
        var lockMsg = "";
        if (info.corrupt) lockMsg = "No se pueden leer los datos cifrados. No se ha borrado nada.";
        else if (!cryptoAvailable()) lockMsg = "Este navegador no puede descifrar aquí. Abre la app en local o por HTTPS.";
        showLockScreen(lockMsg);
        setLockAccountMode("local");
        if (info.corrupt || !cryptoAvailable()) {
          var unlockBtn = document.getElementById("unlock-submit");
          if (unlockBtn) unlockBtn.disabled = true;
        }
      } else {
        hideLockScreen();
        loadAll();
        syncPanicFlag();
        applySystemThemePreference();
        applySettingsToDOM();
        switchTab("panel");
      }
      appReadyForSync = true;
      bootLockIntent = false;
      updateLockIndicator();
    } catch (err) {
      if (state.locked && bootLockIntent) {
        reportFatal(err, "");
        try { updateLockIndicator(); } catch (e) {}
      } else {
        recoverBootFailure(err);
      }
    } finally {
      clearBootFallback();
    }
  }

  function sanitizeErrorFile(file) {
    var s = String(file || "");
    if (!s) return "";
    s = s.split("#")[0].split("?")[0];
    var parts = s.split(/[\\/]/);
    var base = parts[parts.length - 1] || "";
    base = base.replace(/[^A-Za-z0-9_.-]/g, "");
    return base.slice(0, 60);
  }

  function formatErrorLocation(file, line, col) {
    var base = sanitizeErrorFile(file);
    if (!base) return "";
    var ln = parseInt(line, 10);
    var cl = parseInt(col, 10);
    if (isFinite(ln) && ln > 0) return base + ":" + ln + (isFinite(cl) && cl > 0 ? ":" + cl : "");
    return base;
  }

  function locationFromStack(stack) {
    var s = String(stack || "");
    var m = s.match(/([A-Za-z0-9_.-]+\.js):(\d+):(\d+)/);
    if (!m) return "";
    return formatErrorLocation(m[1], m[2], m[3]);
  }

  function cleanFatalMessage(message) {
    var s = String(message || "Error inesperado");
    s = s.replace(/[\r\n\t]+/g, " ");
    s = s.replace(/https?:\/\/[^\s)]+/gi, "[url]");
    s = s.replace(/\bBearer\s+[A-Za-z0-9._~+\/-]+=*/gi, "Bearer [redacted]");
    s = s.replace(/([?&](?:access_token|id_token|refresh_token|token|code|key|secret|password)=)[^&\s)]+/gi, "$1…");
    s = s.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email]");
    s = s.replace(/\b[A-Za-z0-9_~+\/-]{40,}={0,2}\b/g, "…");
    return s.slice(0, 260);
  }

  function showFatalBanner(message, loc) {
    var banner = document.getElementById("fatal-banner");
    if (!banner) return;
    var safeLoc = String(loc || "").replace(/[^A-Za-z0-9_.:-]/g, "").slice(0, 80);
    banner.textContent = "RentOS: " + cleanFatalMessage(message) + (safeLoc ? " (" + safeLoc + ")" : "");
    banner.hidden = false;
  }

  window.addEventListener("error", function (ev) {
    if (!ev) return;
    if (!ev.message && !ev.error) return;
    if (ev.message === "Script error.") return;
    var file = ev.filename ? String(ev.filename) : "";
    if (file.indexOf("accounts.google.com") !== -1) return;
    var loc = formatErrorLocation(file, ev.lineno, ev.colno);
    if (!loc && ev.error && ev.error.stack) loc = locationFromStack(ev.error.stack);
    var msg = ev.message || (ev.error && ev.error.message) || "Error inesperado";
    showFatalBanner(msg, loc);
  });
  window.addEventListener("unhandledrejection", function (ev) {
    var reason = ev ? ev.reason : null;
    var msg = reason && reason.message ? reason.message : (typeof reason === "string" ? reason : "Promesa rechazada");
    var loc = reason && reason.stack ? locationFromStack(reason.stack) : "";
    showFatalBanner(msg, loc);
  });

  function handleNavTabActivation(tab) {
    try {
      switchTab(tab);
    } catch (err) {
      renderViewError(tab, err);
      try { reportFatal(err, ""); } catch (e) {}
    }
  }

  function bindEarlyNavTabs() {
    function bindGroup(list) {
      Array.prototype.forEach.call(list || [], function (btn) {
        if (!btn || btn.__rentosNavBound) return;
        btn.__rentosNavBound = true;
        btn.addEventListener("click", function (ev) {
          if (ev) {
            if (earlyNavEvents) {
              try { earlyNavEvents.add(ev); } catch (e) {}
            }
            if (typeof ev.preventDefault === "function") ev.preventDefault();
          }
          handleNavTabActivation(btn.getAttribute("data-tab"));
        });
      });
    }
    try {
      bindGroup(document.querySelectorAll(".bottom-tab[data-tab]"));
      bindGroup(document.querySelectorAll(".nav-tab[data-tab]"));
    } catch (e) {}
  }

  bindEarlyNavTabs();
  bootApp();

  if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }, { once: true, passive: true });
  }
})();
