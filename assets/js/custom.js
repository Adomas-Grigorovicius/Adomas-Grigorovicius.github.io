/* Mano CV - papildomas JavaScript (visi LD pakeitimai rašomi tik čia) */

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* ===== Kontaktų forma ===== */
  var form = document.getElementById("contact-form");
  if (!form) return;

  /* Slankiklių reikšmės rodomos šalia kiekvieno slankiklio */
  form.querySelectorAll('input[type="range"]').forEach(function (slider) {
    var output = document.getElementById(slider.id + "-value");
    if (!output) return;
    output.textContent = slider.value;
    slider.addEventListener("input", function () {
      output.textContent = slider.value;
    });
  });
});
