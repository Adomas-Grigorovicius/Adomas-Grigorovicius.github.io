/* Mano CV - papildomas JavaScript (visi LD pakeitimai rašomi tik čia) */

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* ===== Kontaktų forma ===== */
  var form = document.getElementById("contact-form");
  if (!form) return;

  var submitBtn = form.querySelector('button[type="submit"]');
  var clearBtn = document.getElementById("clear-btn");
  var resultBox = document.getElementById("form-result");

  /* Laukai, kuriems atliekama validacija (id -> tikrinimo funkcija) */
  var validators = {
    "vardas": function (v) { return validateName(v, "Vardas"); },
    "pavarde": function (v) { return validateName(v, "Pavardė"); },
    "el-pastas": validateEmail,
    "telefonas": validatePhone,
    "adresas": function (v) {
      return v.trim() === "" ? "Adresas yra privalomas." : "";
    },
    "vertinimas1": validateRating,
    "vertinimas2": validateRating,
    "vertinimas3": validateRating
  };

  var fieldIds = Object.keys(validators);
  var touched = {}; /* laukai, su kuriais naudotojas jau dirbo */

  /* ===== 1. Validacijos funkcijos (grąžina klaidos tekstą arba "") ===== */

  /* a) tuščias laukas, c) tik raidės (įskaitant lietuviškas) */
  function validateName(value, label) {
    value = value.trim();
    if (value === "") return label + " yra privalomas.";
    if (!/^\p{L}+$/u.test(value)) return label + " gali būti sudarytas tik iš raidžių.";
    return "";
  }

  /* b) el. pašto formatas */
  function validateEmail(value) {
    value = value.trim();
    if (value === "") return "El. paštas yra privalomas.";
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(value)) {
      return "Neteisingas el. pašto formatas (pvz., vardas@pavyzdys.lt).";
    }
    return "";
  }

  /* d) vertinimas nuo 1 iki 10 */
  function validateRating(value) {
    var n = Number(value);
    if (value === "" || !Number.isInteger(n) || n < 1 || n > 10) {
      return "Vertinimas turi būti sveikas skaičius nuo 1 iki 10.";
    }
    return "";
  }

  /* telefonas: +370 6xx xxxxx */
  function nationalDigits(value) {
    return value.replace(/\D/g, "").slice(3); /* be 370 */
  }

  function validatePhone(value) {
    if (value.trim() === "") return "Telefono numeris yra privalomas.";
    var d = nationalDigits(value);
    if (d === "") return "Numeris turi turėti 8 skaitmenis po +370 (pvz., +370 612 34567).";
    if (d.charAt(0) !== "6") return "Lietuviški mobilieji numeriai prasideda skaitmeniu 6.";
    if (d.length < 8) return "Numeris turi turėti 8 skaitmenis po +370 (pvz., +370 612 34567).";
    return "";
  }

  /* ===== 2. Telefono numerio formatavimas realiu laiku ===== */
  function formatPhone(raw) {
    var d = raw.replace(/\D/g, "");          /* paliekame tik skaitmenis */
    if (d !== "" && "370".indexOf(d) === 0) {
      return "+" + d;                        /* šalies kodas dar vedamas / trinamas */
    }
    if (d.indexOf("370") === 0) {
      d = d.slice(3);                        /* šalies kodas pridedamas automatiškai */
    }
    d = d.slice(0, 8);                       /* ilgio apribojimas: 8 skaitmenys */
    if (d === "") return "";
    var out = "+370 " + d.slice(0, 3);
    if (d.length > 3) out += " " + d.slice(3);
    return out;
  }

  /* ===== Klaidų rodymas ===== */
  function showError(id, message) {
    var field = document.getElementById(id);
    var box = document.getElementById(id + "-error");
    field.classList.toggle("is-invalid", message !== "");
    field.setAttribute("aria-invalid", message !== "" ? "true" : "false");
    if (box) box.textContent = message;
  }

  /* Tikrina vieną lauką; klaidą rodo tik jei laukas jau lietėtas */
  function checkField(id) {
    var message = validators[id](document.getElementById(id).value);
    showError(id, touched[id] ? message : "");
    return message === "";
  }

  /* e) mygtukas „Siųsti" aktyvus tik kai visi laukai teisingi */
  function updateSubmitState() {
    var allValid = fieldIds.every(function (id) {
      return validators[id](document.getElementById(id).value) === "";
    });
    submitBtn.disabled = !allValid;
  }

  function onFieldChange(id) {
    touched[id] = true;
    checkField(id);
    updateSubmitState();
  }

  /* ===== Įvykių priskyrimas ===== */
  fieldIds.forEach(function (id) {
    var field = document.getElementById(id);

    field.addEventListener("input", function () {
      if (id === "telefonas") {
        field.value = formatPhone(field.value);
      }
      if (field.type === "range") {
        var output = document.getElementById(id + "-value");
        if (output) output.textContent = field.value;
      }
      onFieldChange(id);
    });

    field.addEventListener("blur", function () {
      touched[id] = true;
      checkField(id);
    });
  });

  /* ===== 4-6. Formos pateikimas ===== */
  form.addEventListener("submit", function (event) {
    /* a) sustabdome numatytąjį pateikimą (puslapis neperkraunamas) */
    event.preventDefault();

    /* apsauga: jei kažkas neteisinga, rodome klaidas ir nepateikiame */
    var valid = true;
    fieldIds.forEach(function (id) {
      touched[id] = true;
      if (!checkField(id)) valid = false;
    });
    if (!valid) {
      updateSubmitState();
      return;
    }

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

    /* trijų klausimų įvertinimų vidurkis */
    var vidurkis =
      (duomenys.vertinimas1 + duomenys.vertinimas2 + duomenys.vertinimas3) / 3;

    /* d) rodome rezultatą formos apačioje (textContent: įvestas tekstas nevykdomas kaip HTML) */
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

    /* formatas: Vardas Pavardė: vidurkis */
    var vidurkioEilute = document.createElement("p");
    vidurkioEilute.className = "average-line";
    vidurkioEilute.textContent =
      duomenys.vardas + " " + duomenys.pavarde + ": " + vidurkis.toFixed(1);
    resultBox.appendChild(vidurkioEilute);

    resultBox.hidden = false;
  });

  /* ===== 3. Mygtukas „Išvalyti": forma grąžinama į pradinę būseną ===== */
  clearBtn.addEventListener("click", function () {
    form.reset(); /* laukai grįžta į pradines reikšmes, slankikliai į 5 */

    touched = {};
    fieldIds.forEach(function (id) {
      showError(id, "");
      var field = document.getElementById(id);
      field.removeAttribute("aria-invalid");
      if (field.type === "range") {
        var output = document.getElementById(id + "-value");
        if (output) output.textContent = field.value;
      }
    });

    /* pašaliname rodomus duomenis ir vidurkį */
    resultBox.textContent = "";
    resultBox.hidden = true;

    updateSubmitState(); /* „Siųsti" vėl neaktyvus */
    document.getElementById("vardas").focus();
  });

  /* pradinė būsena */
  updateSubmitState();
});

/* =====================================================
   Įgūdžių progreso lenta (Skill Kanban)
   ===================================================== */
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  var board = document.getElementById("kanban");
  if (!board) return;

  /* Būsenos (stulpeliai) */
  var BUSENOS = ["Planuojama", "Mokomasi", "Atlikta"];

  /* Įgūdžiai: pavadinimas, būsena, XP (20-80, bendra suma >= 300) */
  var igudziai = [
    { pavadinimas: "Python programavimas", busena: "Atlikta", xp: 80 },
    { pavadinimas: "SQL ir duomenų bazės", busena: "Atlikta", xp: 40 },
    { pavadinimas: "scikit-learn", busena: "Atlikta", xp: 60 },
    { pavadinimas: "Git ir GitHub", busena: "Atlikta", xp: 30 },
    { pavadinimas: "PyTorch", busena: "Mokomasi", xp: 70 },
    { pavadinimas: "Kalbos modeliai (LLM)", busena: "Mokomasi", xp: 60 },
    { pavadinimas: "Docker", busena: "Planuojama", xp: 40 },
    { pavadinimas: "MLOps", busena: "Planuojama", xp: 50 }
  ];

  /* Sukuria vieną kortelę */
  function sukurtiKortele(igudis) {
    var kortele = document.createElement("div");
    kortele.className = "kanban-card";

    var pavadinimas = document.createElement("span");
    pavadinimas.className = "kanban-card-name";
    pavadinimas.textContent = igudis.pavadinimas;

    var xp = document.createElement("span");
    xp.className = "kanban-card-xp";
    xp.textContent = igudis.xp + " XP";

    kortele.appendChild(pavadinimas);
    kortele.appendChild(xp);
    return kortele;
  }

  /* Sukuria stulpelį su antraštė ir jo būsenos kortelėmis */
  function sukurtiStulpeli(busena) {
    var stulpelis = document.createElement("div");
    stulpelis.className = "kanban-column";
    stulpelis.dataset.busena = busena;

    var antraste = document.createElement("h3");
    antraste.className = "kanban-column-title";
    antraste.textContent = busena;

    var sarasas = document.createElement("div");
    sarasas.className = "kanban-cards";

    igudziai
      .filter(function (igudis) { return igudis.busena === busena; })
      .forEach(function (igudis) {
        sarasas.appendChild(sukurtiKortele(igudis));
      });

    stulpelis.appendChild(antraste);
    stulpelis.appendChild(sarasas);
    return stulpelis;
  }

  BUSENOS.forEach(function (busena) {
    board.appendChild(sukurtiStulpeli(busena));
  });
});
