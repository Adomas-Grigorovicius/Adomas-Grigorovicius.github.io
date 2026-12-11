/* Mano CV - papildomas JavaScript (visi LD pakeitimai rašomi tik čia) */

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* ===== Kontaktų forma ===== */
  var form = document.getElementById("contact-form");
  if (!form) return;

  var submitBtn = form.querySelector('button[type="submit"]');
  var resultBox = document.getElementById("form-result");
  var requiredFields = form.querySelectorAll("[required]");

  /* Slankiklių reikšmės rodomos šalia kiekvieno slankiklio */
  form.querySelectorAll('input[type="range"]').forEach(function (slider) {
    var output = document.getElementById(slider.id + "-value");
    if (!output) return;
    output.textContent = slider.value;
    slider.addEventListener("input", function () {
      output.textContent = slider.value;
    });
  });

  /* ===== 6. Mygtukas „Siųsti" aktyvus tik kai užpildyti visi privalomi laukai ===== */
  function updateSubmitState() {
    var allFilled = true;
    requiredFields.forEach(function (field) {
      if (field.value.trim() === "") {
        allFilled = false;
      }
    });
    submitBtn.disabled = !allFilled;
  }

  form.addEventListener("input", updateSubmitState);
  updateSubmitState(); /* pradinė būsena: mygtukas neaktyvus */

  /* ===== 4. Formos pateikimas ===== */
  form.addEventListener("submit", function (event) {
    /* a) sustabdome numatytąjį pateikimą (puslapis neperkraunamas) */
    event.preventDefault();

    if (submitBtn.disabled) return;

    /* b) surenkame laukų vertes į objektą */
    var duomenys = {
      vardas: form.elements["vardas"].value.trim(),
      pavarde: form.elements["pavarde"].value.trim(),
      elPastas: form.elements["el-pastas"].value.trim(),
      telefonas: form.elements["telefonas"].value.trim(),
      adresas: form.elements["adresas"].value.trim(),
      vertinimas1: Number(form.elements["vertinimas1"].value),
      vertinimas2: Number(form.elements["vertinimas2"].value),
      vertinimas3: Number(form.elements["vertinimas3"].value)
    };

    /* c) išvedame objektą į naršyklės konsolę */
    console.log(duomenys);

    /* 5. trijų klausimų įvertinimų vidurkis */
    var vidurkis =
      (duomenys.vertinimas1 + duomenys.vertinimas2 + duomenys.vertinimas3) / 3;

    /* d) rodome rezultatą formos apačioje (textContent, kad įvestas tekstas nebūtų vykdomas kaip HTML) */
    var eilutes = [
      "Vardas: " + duomenys.vardas,
      "Pavardė: " + duomenys.pavarde,
      "El. paštas: " + duomenys.elPastas,
      "Tel. Numeris: " + duomenys.telefonas,
      "Adresas: " + duomenys.adresas,
      "Vertinimas 1: " + duomenys.vertinimas1,
      "Vertinimas 2: " + duomenys.vertinimas2,
      "Vertinimas 3: " + duomenys.vertinimas3
    ];

    resultBox.textContent = "";

    eilutes.forEach(function (tekstas) {
      var p = document.createElement("p");
      p.textContent = tekstas;
      resultBox.appendChild(p);
    });

    /* 5. formatas: Vardas Pavardė: vidurkis */
    var vidurkioEilute = document.createElement("p");
    vidurkioEilute.className = "average-line";
    vidurkioEilute.textContent =
      duomenys.vardas + " " + duomenys.pavarde + ": " + vidurkis.toFixed(1);
    resultBox.appendChild(vidurkioEilute);

    resultBox.hidden = false;
  });
});
