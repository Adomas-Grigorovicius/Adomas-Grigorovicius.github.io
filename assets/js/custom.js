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

  /* Pradinė įgūdžių būsena (naudojama, kai vietinėje saugykloje nieko nėra) */
  var NUMATYTIEJI_IGUDZIAI = [
    { pavadinimas: "Python programavimas", busena: "Atlikta", xp: 80 },
    { pavadinimas: "SQL ir duomenų bazės", busena: "Atlikta", xp: 40 },
    { pavadinimas: "scikit-learn", busena: "Atlikta", xp: 60 },
    { pavadinimas: "Git ir GitHub", busena: "Atlikta", xp: 30 },
    { pavadinimas: "PyTorch", busena: "Mokomasi", xp: 70 },
    { pavadinimas: "Kalbos modeliai (LLM)", busena: "Mokomasi", xp: 60 },
    { pavadinimas: "Docker", busena: "Planuojama", xp: 40 },
    { pavadinimas: "MLOps", busena: "Planuojama", xp: 50 }
  ];

  /* ----- 1. Vietinė saugykla (Local Storage) ----- */
  var SAUGYKLOS_RAKTAS = "cvIgudziuBusenos";

  /* Išsaugo dabartines būsenas. try/catch, nes saugykla gali būti išjungta ar pilna */
  function issaugotiIgudzius() {
    try {
      var busenos = igudziai.map(function (igudis) {
        return { pavadinimas: igudis.pavadinimas, busena: igudis.busena };
      });
      localStorage.setItem(SAUGYKLOS_RAKTAS, JSON.stringify(busenos));
    } catch (klaida) {
      console.warn("Nepavyko išsaugoti į vietinę saugyklą:", klaida);
    }
  }

  /* Sukuria įgūdžių sąrašą: pradinė būsena + išsaugotos būsenos, jei jų yra */
  function ikeltiIgudzius() {
    var igudziai = NUMATYTIEJI_IGUDZIAI.map(function (igudis) {
      return { pavadinimas: igudis.pavadinimas, busena: igudis.busena, xp: igudis.xp };
    });

    try {
      var tekstas = localStorage.getItem(SAUGYKLOS_RAKTAS);
      if (tekstas === null) return igudziai; /* nieko neišsaugota: pradinė būsena */

      var issaugota = JSON.parse(tekstas);
      if (!Array.isArray(issaugota)) return igudziai;

      igudziai.forEach(function (igudis) {
        issaugota.forEach(function (irasas) {
          /* priimame tik žinomą įgūdį su leistina būsena; XP visada imame iš kodo */
          if (
            irasas && irasas.pavadinimas === igudis.pavadinimas &&
            BUSENOS.indexOf(irasas.busena) !== -1
          ) {
            igudis.busena = irasas.busena;
          }
        });
      });
    } catch (klaida) {
      console.warn("Nepavyko nuskaityti vietinės saugyklos:", klaida);
    }
    return igudziai;
  }

  var igudziai = ikeltiIgudzius();

  /* 4. Lygių ir rangų lentelė */
  var LYGIAI = [
    { lygis: 1, min: 0,   rangas: "Pradedantysis" },
    { lygis: 2, min: 50,  rangas: "Praktikantas" },
    { lygis: 3, min: 150, rangas: "Specialistas" },
    { lygis: 4, min: 300, rangas: "Profesionalas" }
  ];

  /* ----- Skaičiavimai ----- */

  /* 3c, 3d, 4a: XP skaičiuojami tik iš įgūdžių, kurių būsena „Atlikta" */
  function bendrasXP() {
    return igudziai.reduce(function (suma, igudis) {
      return igudis.busena === "Atlikta" ? suma + igudis.xp : suma;
    }, 0);
  }

  /* 4b: grąžina lygio indeksą pagal XP */
  function lygioIndeksas(xp) {
    var indeksas = 0;
    LYGIAI.forEach(function (lygis, i) {
      if (xp >= lygis.min) indeksas = i;
    });
    return indeksas;
  }

  /* ----- Suvestinė (XP, lygis, rangas) ----- */

  var suvestine = document.createElement("div");
  suvestine.className = "kanban-summary";
  board.parentNode.insertBefore(suvestine, board);

  /* Vartotojo ikonėlė (kuriama vieną kartą, atnaujinama keičiantis lygiui) */
  var avataras = document.createElement("img");
  avataras.className = "user-avatar";
  avataras.width = 140;
  avataras.height = 140;

  var avataroBlokas = document.createElement("div");
  avataroBlokas.className = "user-avatar-wrap";
  avataroBlokas.appendChild(avataras);
  suvestine.appendChild(avataroBlokas);

  /* Dalis, kuri perpiešiama kiekvieną kartą keičiantis duomenims */
  var suvestinesTurinys = document.createElement("div");
  suvestinesTurinys.className = "summary-content";
  suvestinesTurinys.setAttribute("aria-live", "polite");
  suvestine.appendChild(suvestinesTurinys);

  /* 7. Ikonėlė pagal lygį (if / else) */
  function atnaujintiIkonele(lygis) {
    if (lygis === 1) {
      avataras.src = "assets/img/avatar-level-1.svg";
      avataras.alt = "Pradedančiojo ikonėlė (1 lygis)";
    } else if (lygis === 2) {
      avataras.src = "assets/img/avatar-level-2.svg";
      avataras.alt = "Praktikanto ikonėlė (2 lygis)";
    } else if (lygis === 3) {
      avataras.src = "assets/img/avatar-level-3.svg";
      avataras.alt = "Specialisto ikonėlė (3 lygis)";
    } else {
      avataras.src = "assets/img/avatar-level-4.svg";
      avataras.alt = "Profesionalo ikonėlė (4 lygis)";
    }
  }

  function pridetiRodikli(tevas, pavadinimas, reiksme, id) {
    var blokas = document.createElement("div");
    blokas.className = "summary-item";

    var etikete = document.createElement("span");
    etikete.className = "summary-label";
    etikete.textContent = pavadinimas;

    var verte = document.createElement("span");
    verte.className = "summary-value";
    verte.id = id;
    verte.textContent = reiksme;

    blokas.appendChild(etikete);
    blokas.appendChild(verte);
    tevas.appendChild(blokas);
  }

  function atvaizduotiSuvestine() {
    var xp = bendrasXP();
    var i = lygioIndeksas(xp);
    var dabartinis = LYGIAI[i];
    var kitas = LYGIAI[i + 1];

    atnaujintiIkonele(dabartinis.lygis); /* ikonėlė keičiasi kartu su lygiu */

    suvestinesTurinys.textContent = "";

    var rodikliai = document.createElement("div");
    rodikliai.className = "summary-items";
    pridetiRodikli(rodikliai, "Bendras XP", xp + " XP", "total-xp");
    pridetiRodikli(rodikliai, "Lygis", String(dabartinis.lygis), "current-level");
    pridetiRodikli(rodikliai, "Rangas", dabartinis.rangas, "current-rank");
    suvestinesTurinys.appendChild(rodikliai);

    /* 5. Progreso juosta: nuo einamojo lygio pradžios iki kito lygio ribos */
    var procentai = 100;
    var tekstas = "Pasiektas aukščiausias lygis";
    var kairysTekstas = dabartinis.lygis + " lygis: " + dabartinis.min + " XP";
    var desinysTekstas = "Maksimalus lygis";
    if (kitas) {
      /* pvz., 100 XP, 2 lygis: (100 - 50) / (150 - 50) = 50 % */
      procentai = ((xp - dabartinis.min) / (kitas.min - dabartinis.min)) * 100;
      tekstas = "Iki " + kitas.lygis + " lygio trūksta " + (kitas.min - xp) + " XP";
      desinysTekstas = kitas.lygis + " lygis: " + kitas.min + " XP";
    }
    var procentuTekstas = Math.round(procentai) + " %";

    var juostosAntraste = document.createElement("div");
    juostosAntraste.className = "summary-progress-head";
    [kairysTekstas, procentuTekstas, desinysTekstas].forEach(function (t, k) {
      var dalis = document.createElement("span");
      dalis.textContent = t;
      if (k === 1) dalis.className = "summary-progress-percent";
      juostosAntraste.appendChild(dalis);
    });
    suvestinesTurinys.appendChild(juostosAntraste);

    var juosta = document.createElement("div");
    juosta.className = "summary-progress";
    juosta.setAttribute("role", "progressbar");
    juosta.setAttribute("aria-label", "Progresas iki kito lygio");
    juosta.setAttribute("aria-valuemin", "0");
    juosta.setAttribute("aria-valuemax", "100");
    juosta.setAttribute("aria-valuenow", String(Math.round(procentai)));
    var pildymas = document.createElement("div");
    pildymas.className = "summary-progress-fill";
    pildymas.style.width = procentai + "%";
    juosta.appendChild(pildymas);
    suvestinesTurinys.appendChild(juosta);

    var pastaba = document.createElement("p");
    pastaba.className = "summary-note";
    pastaba.textContent = tekstas + ". XP skaičiuojami tik iš įgūdžių, kurių būsena „Atlikta“.";
    suvestinesTurinys.appendChild(pastaba);
  }

  /* ----- 6. Įgūdžių statistika ----- */

  var statistika = document.createElement("div");
  statistika.className = "kanban-summary kanban-stats";
  statistika.setAttribute("aria-live", "polite");
  board.parentNode.insertBefore(statistika, board);

  function atvaizduotiStatistika() {
    var viso = igudziai.length;
    var atlikta = igudziai.filter(function (igudis) {
      return igudis.busena === "Atlikta";
    }).length;
    var procentas = viso === 0 ? 0 : Math.round((atlikta / viso) * 100);

    statistika.textContent = "";

    var rodikliai = document.createElement("div");
    rodikliai.className = "summary-items";
    pridetiRodikli(rodikliai, "Iš viso įgūdžių", String(viso), "stat-total");
    pridetiRodikli(rodikliai, "Atlikta įgūdžių", String(atlikta), "stat-done");
    pridetiRodikli(rodikliai, "Atlikta procentais", procentas + " %", "stat-percent");
    statistika.appendChild(rodikliai);
  }

  /* ----- 2. Pasiekimai (Achievements) ----- */

  function atliktuSkaicius() {
    return igudziai.filter(function (igudis) {
      return igudis.busena === "Atlikta";
    }).length;
  }

  /* Visi pasiekimai rodomi nuo pradžių; sąlyga tikrinama kiekvieną kartą iš naujo */
  var PASIEKIMAI = [
    {
      pavadinimas: "Įgūdžių atradėjas",
      aprasas: "Atlikite bent 1 įgūdį",
      ikona: "bi-compass",
      ar_atrakintas: function (atlikta, lygis) { return atlikta >= 1; }
    },
    {
      pavadinimas: "Įgūdžių meistras",
      aprasas: "Atlikite bent 4 įgūdžius",
      ikona: "bi-award",
      ar_atrakintas: function (atlikta, lygis) { return atlikta >= 4; }
    },
    {
      pavadinimas: "Įgūdžių ekspertas",
      aprasas: "Pasiekite 4 lygį",
      ikona: "bi-trophy",
      ar_atrakintas: function (atlikta, lygis) { return lygis >= 4; }
    }
  ];

  var pasiekimuBlokas = document.createElement("div");
  pasiekimuBlokas.className = "achievements";
  board.parentNode.insertBefore(pasiekimuBlokas, board);

  function atvaizduotiPasiekimus() {
    var atlikta = atliktuSkaicius();
    var lygis = LYGIAI[lygioIndeksas(bendrasXP())].lygis;

    pasiekimuBlokas.textContent = "";

    var antraste = document.createElement("h3");
    antraste.className = "achievements-title";
    antraste.textContent = "Pasiekimai";
    pasiekimuBlokas.appendChild(antraste);

    var tinklelis = document.createElement("div");
    tinklelis.className = "achievements-grid";

    PASIEKIMAI.forEach(function (pasiekimas) {
      var atrakintas = pasiekimas.ar_atrakintas(atlikta, lygis);

      var kortele = document.createElement("div");
      kortele.className = "achievement-card " + (atrakintas ? "unlocked" : "locked");

      var ikona = document.createElement("i");
      ikona.className = "achievement-icon bi " + (atrakintas ? pasiekimas.ikona : "bi-lock-fill");
      ikona.setAttribute("aria-hidden", "true");

      var tekstai = document.createElement("div");
      tekstai.className = "achievement-text";

      var pavadinimas = document.createElement("span");
      pavadinimas.className = "achievement-name";
      pavadinimas.textContent = pasiekimas.pavadinimas;

      var aprasas = document.createElement("span");
      aprasas.className = "achievement-desc";
      aprasas.textContent = pasiekimas.aprasas;

      var busena = document.createElement("span");
      busena.className = "achievement-status";
      busena.textContent = atrakintas ? "Atrakinta" : "Neatrakinta";

      tekstai.appendChild(pavadinimas);
      tekstai.appendChild(aprasas);
      tekstai.appendChild(busena);
      kortele.appendChild(ikona);
      kortele.appendChild(tekstai);
      tinklelis.appendChild(kortele);
    });

    pasiekimuBlokas.appendChild(tinklelis);
  }

  /* ----- Lenta ----- */

  /* 3a: kortelė su būsenos pasirinkimu */
  function sukurtiKortele(igudis, indeksas) {
    var kortele = document.createElement("div");
    kortele.className = "kanban-card";
    kortele.dataset.index = indeksas;

    var virsus = document.createElement("div");
    virsus.className = "kanban-card-top";

    var pavadinimas = document.createElement("span");
    pavadinimas.className = "kanban-card-name";
    pavadinimas.textContent = igudis.pavadinimas;

    var xp = document.createElement("span");
    xp.className = "kanban-card-xp";
    xp.textContent = igudis.xp + " XP";

    virsus.appendChild(pavadinimas);
    virsus.appendChild(xp);

    var pasirinkimas = document.createElement("select");
    pasirinkimas.className = "kanban-select";
    pasirinkimas.setAttribute("aria-label", "Įgūdžio „" + igudis.pavadinimas + "“ būsena");

    BUSENOS.forEach(function (busena) {
      var pasirinkimas_option = document.createElement("option");
      pasirinkimas_option.value = busena;
      pasirinkimas_option.textContent = busena;
      pasirinkimas_option.selected = busena === igudis.busena;
      pasirinkimas.appendChild(pasirinkimas_option);
    });

    /* 3b: pakeitus būseną, atnaujiname duomenis ir perpiešiame lentą (be perkrovimo) */
    pasirinkimas.addEventListener("change", function () {
      igudziai[indeksas].busena = pasirinkimas.value;
      issaugotiIgudzius(); /* 1a: automatiškai išsaugome */
      atvaizduoti();
      var naujas = board.querySelector('[data-index="' + indeksas + '"] select');
      if (naujas) naujas.focus(); /* išlaikome fokusą klaviatūros naudotojams */
    });

    kortele.appendChild(virsus);
    kortele.appendChild(pasirinkimas);
    return kortele;
  }

  function sukurtiStulpeli(busena) {
    var stulpelis = document.createElement("div");
    stulpelis.className = "kanban-column";
    stulpelis.dataset.busena = busena;

    var antraste = document.createElement("h3");
    antraste.className = "kanban-column-title";

    var sarasas = document.createElement("div");
    sarasas.className = "kanban-cards";

    var kiekis = 0;
    igudziai.forEach(function (igudis, indeksas) {
      if (igudis.busena === busena) {
        sarasas.appendChild(sukurtiKortele(igudis, indeksas));
        kiekis++;
      }
    });

    antraste.textContent = busena + " (" + kiekis + ")";
    stulpelis.appendChild(antraste);
    stulpelis.appendChild(sarasas);
    return stulpelis;
  }

  /* Perpiešia visą lentą ir suvestinę pagal esamus duomenis */
  function atvaizduoti() {
    board.textContent = "";
    BUSENOS.forEach(function (busena) {
      board.appendChild(sukurtiStulpeli(busena));
    });
    atvaizduotiSuvestine();
    atvaizduotiStatistika();
    atvaizduotiPasiekimus();
  }

  atvaizduoti();
});
