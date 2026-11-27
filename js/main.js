/* =========================================================
   main.js
   1. WhatsApp            4. Pestañas del menú
   2. Header y menú móvil 5. Visor de galería
   3. Sección activa      6. Aparición al hacer scroll

   Todo está dentro de una función que se ejecuta sola (IIFE) para no
   crear variables globales que choquen con otras.
   ========================================================= */

(function () {
  "use strict";

  /* Avisa al CSS de que JavaScript funciona. Las reglas ".js ..." del CSS
     dependen de esta clase: sin JS, la página sigue siendo usable. */
  document.documentElement.classList.add("js");

  var CONFIG = window.SABOR_CONFIG;


  /* ---------------------------------------------------------
     1. WHATSAPP
     Convierte cada elemento con data-wa en un enlace real a
     https://wa.me/NÚMERO?text=MENSAJE
     --------------------------------------------------------- */
  function initWhatsApp() {
    var links = document.querySelectorAll("[data-wa]");
    var phoneLabels = document.querySelectorAll("[data-wa-phone]");

    // Si la configuración falta o el número no es válido, NO se finge que funciona:
    // los enlaces conservan su respaldo (#reservas) y se avisa en la consola.
    var digits = CONFIG && CONFIG.whatsapp
      ? String(CONFIG.whatsapp.countryCode + CONFIG.whatsapp.phone).replace(/\D/g, "")
      : "";

    if (!/^\d{10,15}$/.test(digits)) {
      console.warn("[Sabor & Brasa] Número de WhatsApp inválido o ausente en js/config.js. Los botones no abrirán WhatsApp.");
      links.forEach(function (link) {
        link.removeAttribute("target");
        link.removeAttribute("rel");
      });
      return;
    }

    links.forEach(function (link) {
      var key = link.dataset.wa;
      var template = CONFIG.messages[key] || CONFIG.messages.general;

      if (key === "plato") {
        template = template.replace("{plato}", link.dataset.waDish || "este plato");
      }

      // encodeURIComponent convierte espacios, tildes y saltos de línea a un formato válido para URL
      link.href = "https://wa.me/" + digits + "?text=" + encodeURIComponent(template);
    });

    // Muestra el número con formato legible: +57 301 380 9211
    var phone = CONFIG.whatsapp.phone;
    var pretty = phone.length === 10
      ? "+" + CONFIG.whatsapp.countryCode + " " + phone.slice(0, 3) + " " + phone.slice(3, 6) + " " + phone.slice(6)
      : "+" + digits;

    phoneLabels.forEach(function (el) {
      el.textContent = pretty;
    });
  }


  /* ---------------------------------------------------------
     2. HEADER Y MENÚ MÓVIL
     --------------------------------------------------------- */
  function initHeaderAndNav() {
    var header = document.getElementById("site-header");
    var nav = document.querySelector(".nav");
    var toggle = document.querySelector(".nav-toggle");
    if (!header || !nav || !toggle) return;

    var toggleText = toggle.querySelector(".visually-hidden");
    var desktop = window.matchMedia("(min-width: 62.5rem)");

    // Mientras el menú está abierto, el contenido de atrás no debe recibir foco con Tab.
    // El atributo "inert" lo desactiva para teclado y lectores de pantalla.
    var behind = [document.getElementById("contenido"), document.querySelector(".site-footer")];

    // --- Fondo sólido del header al bajar ---
    function updateHeader() {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    }
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    // --- Abrir y cerrar el menú ---
    function setMenu(open) {
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (toggleText) {
        toggleText.textContent = open ? "Cerrar menú de navegación" : "Abrir menú de navegación";
      }
      behind.forEach(function (el) {
        if (el) el.inert = open;
      });
    }

    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Al elegir un enlace, el menú se cierra y la página salta a la sección
    nav.addEventListener("click", function (event) {
      if (event.target.closest(".nav__link")) setMenu(false);
    });

    // Escape cierra el menú y devuelve el foco al botón
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        toggle.focus();
      }
    });

    // Si se ensancha la ventana hasta modo escritorio con el menú abierto, se cierra
    desktop.addEventListener("change", function (event) {
      if (event.matches) setMenu(false);
    });
  }


  /* ---------------------------------------------------------
     3. SECCIÓN ACTIVA EN LA NAVEGACIÓN
     IntersectionObserver avisa cuando un elemento cruza cierta zona
     de la pantalla, sin tener que medir posiciones en cada scroll.
     --------------------------------------------------------- */
  function initActiveSection() {
    if (!("IntersectionObserver" in window)) return;

    var links = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));
    var linkById = {};
    links.forEach(function (link) {
      linkById[link.getAttribute("href").slice(1)] = link;
    });

    // Se observan también el hero y reservas (no están en el menú) para limpiar el resaltado
    var ids = ["inicio"].concat(Object.keys(linkById), ["reservas"]);

    // La "zona de detección" es una franja fina en el centro de la pantalla
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) { link.removeAttribute("aria-current"); });
        var active = linkById[entry.target.id];
        if (active) active.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    ids.forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }


  /* ---------------------------------------------------------
     4. PESTAÑAS DEL MENÚ
     Patrón ARIA de pestañas: flechas izquierda/derecha, Inicio y Fin.
     --------------------------------------------------------- */
  function initMenuTabs() {
    var section = document.getElementById("menu");
    if (!section) return;

    var tablist = section.querySelector('[role="tablist"]');
    if (!tablist) return;

    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (tab) {
      return document.getElementById(tab.getAttribute("aria-controls"));
    });
    if (!tabs.length || panels.indexOf(null) !== -1) return;

    // Se activan las pestañas: aparecen, y el CSS oculta los títulos repetidos de cada panel
    tablist.hidden = false;
    section.dataset.tabs = "ready";
    panels.forEach(function (panel) { panel.tabIndex = 0; });

    function select(index, moveFocus) {
      tabs.forEach(function (tab, i) {
        var selected = i === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;   // solo la pestaña activa entra en el orden de Tab
        panels[i].hidden = !selected;
      });

      if (moveFocus) tabs[index].focus();
      tabs[index].scrollIntoView({ block: "nearest", inline: "center" });
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(i, false); });
    });

    tablist.addEventListener("keydown", function (event) {
      var current = tabs.indexOf(document.activeElement);
      if (current === -1) return;

      var next = null;
      if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;

      if (next !== null) {
        event.preventDefault();
        select(next, true);
      }
    });

    // Estado inicial: solo el primer panel visible
    select(0, false);
  }


  /* ---------------------------------------------------------
     5. VISOR DE GALERÍA
     Usa el <dialog> nativo: showModal() abre, close() cierra, y el
     navegador se encarga del foco y de la tecla Escape.
     --------------------------------------------------------- */
  function initLightbox() {
    var dialog = document.getElementById("lightbox");
    var links = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));

    // Si el navegador no soporta <dialog>, los enlaces siguen abriendo la foto sola
    if (!dialog || typeof dialog.showModal !== "function" || !links.length) return;

    var image = dialog.querySelector(".lightbox__img");
    var caption = dialog.querySelector(".lightbox__caption");
    var current = 0;

    // Los datos de cada foto se leen del propio HTML: no hay lista duplicada en JS
    var items = links.map(function (link) {
      var thumb = link.querySelector("img");
      return {
        src: link.getAttribute("href"),
        alt: thumb ? thumb.alt : "",
        width: thumb ? thumb.getAttribute("width") : "",
        height: thumb ? thumb.getAttribute("height") : ""
      };
    });

    function show(index) {
      current = (index + items.length) % items.length;   // da la vuelta al llegar al final o al inicio
      var item = items[current];

      image.alt = item.alt;
      if (item.width) image.setAttribute("width", item.width);
      if (item.height) image.setAttribute("height", item.height);
      image.src = item.src;
      caption.textContent = item.alt + " (" + (current + 1) + " de " + items.length + ")";

      // Precarga las fotos vecinas para que el cambio sea inmediato
      [current - 1, current + 1].forEach(function (i) {
        new Image().src = items[(i + items.length) % items.length].src;
      });
    }

    links.forEach(function (link, i) {
      link.addEventListener("click", function (event) {
        // Respeta Ctrl/Cmd/Shift + clic y clic central: el usuario quiere abrir la foto aparte
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        show(i);
        dialog.showModal();
        document.body.style.overflow = "hidden";   // evita que la página se mueva detrás
      });
    });

    dialog.querySelector(".lightbox__btn--prev").addEventListener("click", function () { show(current - 1); });
    dialog.querySelector(".lightbox__btn--next").addEventListener("click", function () { show(current + 1); });
    dialog.querySelector(".lightbox__btn--close").addEventListener("click", function () { dialog.close(); });

    // Clic en la zona oscura (fuera de la foto y los botones) cierra el visor
    dialog.addEventListener("click", function (event) {
      if (!event.target.closest(".lightbox__img, .lightbox__caption, .lightbox__btn")) dialog.close();
    });

    // Flechas del teclado para navegar. Escape ya lo gestiona el navegador.
    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") show(current - 1);
      if (event.key === "ArrowRight") show(current + 1);
    });

    // Deslizar con el dedo
    var touchStartX = null;
    dialog.addEventListener("touchstart", function (event) {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    dialog.addEventListener("touchend", function (event) {
      if (touchStartX === null) return;
      var dx = event.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 50) show(dx < 0 ? current + 1 : current - 1);
    }, { passive: true });

    // Se dispara siempre que el visor se cierra, sea por Escape, botón o clic fuera
    dialog.addEventListener("close", function () {
      document.body.style.overflow = "";
    });
  }


  /* ---------------------------------------------------------
     6. APARICIÓN AL HACER SCROLL
     --------------------------------------------------------- */
  function initReveal() {
    var elements = document.querySelectorAll("[data-reveal]");
    if (!elements.length) return;

    // Sin IntersectionObserver, todo se muestra de inmediato: nunca queda contenido oculto
    if (!("IntersectionObserver" in window)) {
      elements.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);   // aparece una sola vez
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    elements.forEach(function (el) { observer.observe(el); });
  }


  /* ---------------------------------------------------------
     ARRANQUE
     Cada módulo va aislado: si uno falla, los demás siguen funcionando.
     --------------------------------------------------------- */
  [initWhatsApp, initHeaderAndNav, initActiveSection, initMenuTabs, initLightbox, initReveal]
    .forEach(function (init) {
      try {
        init();
      } catch (error) {
        console.error("[Sabor & Brasa] Error en " + init.name + ":", error);
      }
    });
})();
