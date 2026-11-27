/* =========================================================
   config.js
   Los datos que cambian de un cliente a otro viven aquí.
   Para reutilizar la plantilla, solo se edita este archivo.

   Se carga ANTES que main.js (ver el orden de los <script> en index.html).
   ========================================================= */

window.SABOR_CONFIG = Object.freeze({

  whatsapp: {
    // Prefijo del país, sin "+" ni ceros. Colombia = 57
    countryCode: "57",
    // Número local, solo dígitos, sin espacios ni guiones
    phone: "3013809211"
  },

  // Mensajes que se escriben solos al abrir WhatsApp.
  // Cada clave coincide con el atributo data-wa del HTML (data-wa="reserva", etc.).
  // \n significa salto de línea. {plato} se reemplaza por el nombre del plato.
  messages: {
    reserva:
      "Hola, Sabor & Brasa. Quiero reservar una mesa.\n\n" +
      "Fecha:\n" +
      "Hora:\n" +
      "Número de personas:\n\n" +
      "¡Gracias!",

    evento:
      "Hola, Sabor & Brasa. Quiero información para una reserva de grupo o evento.\n\n" +
      "Fecha aproximada:\n" +
      "Número de personas:\n" +
      "Tipo de evento:",

    plato:
      "Hola, Sabor & Brasa. Quiero consultar por el plato: {plato}. ¿Está disponible?",

    general:
      "Hola, Sabor & Brasa. Tengo una consulta."
  }
});
