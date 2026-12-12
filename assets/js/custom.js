/* Mano CV - papildomas JavaScript (visi LD pakeitimai rašomi tik čia) */

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* ===================================================================
     11 LD: KONTAKTŲ FORMA (privaloma 2, 4, 5, 6; papildoma 1, 2, 3)
     =================================================================== */
  var form = document.getElementById("contact-form");
  if (!form) return;

  var submitBtn = form.querySelector('button[type="submit"]');
  var clearBtn = document.getElementById("clear-btn");
  var resultBox = document.getElementById("form-result");

  /* 11 LD | papildoma 1: laukai, kuriems atliekama validacija (id -> tikrinimo funkcija) */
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

  /* ===== 11 LD | papildoma 1: validacijos funkcijos (grąžina klaidos tekstą arba "") ===== */

  /* 11 LD | papildoma 1a (tušti laukai) ir 1c (vardą ir pavardę sudaro tik raidės, įskaitant lietuviškas) */
  function validateName(value, label) {
    value = value.trim();
    if (value === "") return label + " yra privalomas.";
    if (!/^\p{L}+$/u.test(value)) return label + " gali būti sudarytas tik iš raidžių.";
    return "";
  }

  /* 11 LD | papildoma 1b: el. pašto formatas */
  function validateEmail(value) {
    value = value.trim();
    if (value === "") return "El. paštas yra privalomas.";
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(value)) {
      return "Neteisingas el. pašto formatas (pvz., vardas@pavyzdys.lt).";
    }
    return "";
  }

  /* 11 LD | papildoma 1d: vertinimo klausimų reikšmės nuo 1 iki 10 */
  function validateRating(value) {
    var n = Number(value);
    if (value === "" || !Number.isInteger(n) || n < 1 || n > 10) {
      return "Vertinimas turi būti sveikas skaičius nuo 1 iki 10.";
    }
    return "";
  }

  /* 11 LD | papildoma 2c: telefono numerio tikrinimas, formatas +370 6xx xxxxx */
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

  /* ===== 11 LD | papildoma 2: telefono numerio formatavimas realiu laiku ===== */
  function formatPhone(raw) {
    var d = raw.replace(/\D/g, "");          /* papildoma 2a: paliekame tik skaitmenis */
    if (d !== "" && "370".indexOf(d) === 0) {
      return "+" + d;                        /* šalies kodas dar vedamas / trinamas */
    }
    if (d.indexOf("370") === 0) {
      d = d.slice(3);                        /* šalies kodas pridedamas automatiškai */
    }
    d = d.slice(0, 8);                       /* papildoma 2b: ilgio apribojimas, 8 skaitmenys */
    if (d === "") return "";
    var out = "+370 " + d.slice(0, 3);       /* papildoma 2a, 2c: automatiškai pridedami +370 ir tarpai */
    if (d.length > 3) out += " " + d.slice(3);
    return out;
  }

  /* ===== 11 LD | papildoma 1f: klaidų rodymas realiu laiku (raudonas rėmelis + tekstas po lauku) ===== */
  function showError(id, message) {
    var field = document.getElementById(id);
    var box = document.getElementById(id + "-error");
    field.classList.toggle("is-invalid", message !== "");
    field.setAttribute("aria-invalid", message !== "" ? "true" : "false");
    if (box) box.textContent = message;
  }

  /* 11 LD | papildoma 1f: tikrina vieną lauką; klaidą rodo tik jei laukas jau lietėtas */
  function checkField(id) {
    var message = validators[id](document.getElementById(id).value);
    showError(id, touched[id] ? message : "");
    return message === "";
  }

  /* 11 LD | privaloma 6a ir papildoma 1e: mygtukas „Siųsti" aktyvus tik kai visi laukai užpildyti ir teisingi */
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

  /* ===== 11 LD | papildoma 1 (tikrinimas realiu laiku: input, blur) ir 2a (telefono formatavimas) ===== */
  fieldIds.forEach(function (id) {
    var field = document.getElementById(id);

    field.addEventListener("input", function () {
      if (id === "telefonas") {
        field.value = formatPhone(field.value);
      }
      /* 11 LD | privaloma 2f: slankiklių (1-10) pasirinkta reikšmė rodoma šalia */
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

  /* ===== 11 LD | privaloma 4 ir 5: formos pateikimas, duomenų ir vidurkio rodymas ===== */
  form.addEventListener("submit", function (event) {
    /* 11 LD | privaloma 4a: sustabdome numatytąjį pateikimą (puslapis neperkraunamas) */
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

    /* 11 LD | privaloma 4b: surenkame laukų vertes į JavaScript objektą */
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

    /* 11 LD | privaloma 4c: išvedame objektą į naršyklės konsolę */
    console.log(duomenys);

    /* 11 LD | privaloma 5: trijų klausimų įvertinimų vidurkis */
    var vidurkis =
      (duomenys.vertinimas1 + duomenys.vertinimas2 + duomenys.vertinimas3) / 3;

    /* 11 LD | privaloma 4d: rodome duomenis formos apačioje (textContent: įvestas tekstas nevykdomas kaip HTML) */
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

    /* 11 LD | privaloma 5: rezultato formatas „Vardas Pavardė: vidurkis" */
    var vidurkioEilute = document.createElement("p");
    vidurkioEilute.className = "average-line";
    vidurkioEilute.textContent =
      duomenys.vardas + " " + duomenys.pavarde + ": " + vidurkis.toFixed(1);
    resultBox.appendChild(vidurkioEilute);

    resultBox.hidden = false;
  });

  /* ===== 11 LD | papildoma 3: mygtukas „Išvalyti" (3a), forma grąžinama į pradinę būseną be perkrovimo (3c) ===== */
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

    /* 11 LD | papildoma 3b: pašaliname rodomus duomenis, vidurkį ir klaidų pranešimus */
    resultBox.textContent = "";
    resultBox.hidden = true;

    updateSubmitState(); /* „Siųsti" vėl neaktyvus */
    document.getElementById("vardas").focus();
  });

  /* 11 LD | privaloma 6a: pradžioje mygtukas „Siųsti" neaktyvus */
  updateSubmitState();
});

/* ===================================================================
   12 LD: KOMPETENCIJŲ PAŽANGOS MODULIS (Skill Kanban)
   Privaloma 2-8 ir papildoma 1-2.
   Privaloma 8: logika suskirstyta į funkcijas: bendrasXP, lygioIndeksas,
   atnaujintiIkonele, atvaizduotiSuvestine, atvaizduotiStatistika,
   atvaizduotiPasiekimus, sukurtiKortele, sukurtiStulpeli, atvaizduoti.
   =================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  var board = document.getElementById("kanban");
  if (!board) return;

  /* 12 LD | privaloma 2b: trys būsenos (stulpeliai) */
  var BUSENOS = ["Planuojama", "Mokomasi", "Atlikta"];

  /* 12 LD | privaloma 2a, 2c: masyvas su 8 įgūdžių objektais (pavadinimas, būsena, XP 20-80, suma 430 ≥ 300)
     12 LD | papildoma 1c: tai pradinė būsena, naudojama kai vietinėje saugykloje nieko nėra */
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

  /* ----- 12 LD | papildoma 1: vietinė saugykla (Local Storage) ----- */
  var SAUGYKLOS_RAKTAS = "cvIgudziuBusenos";

  /* 12 LD | papildoma 1a: išsaugo dabartines būsenas. try/catch, nes saugykla gali būti išjungta ar pilna */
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

  /* 12 LD | papildoma 1b (atkuria išsaugotas būsenas perkrovus puslapį) ir 1c (jei nieko nėra, lieka pradinė būsena) */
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

  /* 12 LD | privaloma 4b: 4 lygių ir rangų lentelė */
  var LYGIAI = [
    { lygis: 1, min: 0,   rangas: "Pradedantysis" },
    { lygis: 2, min: 50,  rangas: "Praktikantas" },
    { lygis: 3, min: 150, rangas: "Specialistas" },
    { lygis: 4, min: 300, rangas: "Profesionalas" }
  ];

  /* ----- Skaičiavimai ----- */

  /* 12 LD | privaloma 3c, 3d, 4a (8a: atskira funkcija): XP skaičiuojami tik iš įgūdžių, kurių būsena „Atlikta" */
  function bendrasXP() {
    return igudziai.reduce(function (suma, igudis) {
      return igudis.busena === "Atlikta" ? suma + igudis.xp : suma;
    }, 0);
  }

  /* 12 LD | privaloma 4b (8a: atskira funkcija): grąžina lygio indeksą pagal XP */
  function lygioIndeksas(xp) {
    var indeksas = 0;
    LYGIAI.forEach(function (lygis, i) {
      if (xp >= lygis.min) indeksas = i;
    });
    return indeksas;
  }

  /* ----- 12 LD | privaloma 4c: suvestinė (XP, lygis, rangas) ----- */

  var suvestine = document.createElement("div");
  suvestine.className = "kanban-summary";
  board.parentNode.insertBefore(suvestine, board);

  /* 12 LD | privaloma 7: vartotojo ikonėlė (kuriama vieną kartą, atnaujinama keičiantis lygiui) */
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

  /* 12 LD | privaloma 7d, 7e (8a: atskira funkcija): ikonėlė pagal lygį, naudojami if / else; lygiui krentant grįžta žemesnio lygio ikonėlė */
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

  /* 12 LD | privaloma 4c ir 6a: pagalbinė funkcija vienam rodikliui (XP, lygis, statistika) sukurti */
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

  /* 12 LD | privaloma 4c, 4d, 5, 7e (8a: atskira funkcija): perskaičiuoja ir parodo XP, lygį, rangą, progreso juostą ir ikonėlę */
  function atvaizduotiSuvestine() {
    var xp = bendrasXP();
    var i = lygioIndeksas(xp);
    var dabartinis = LYGIAI[i];
    var kitas = LYGIAI[i + 1];

    atnaujintiIkonele(dabartinis.lygis); /* 12 LD | privaloma 7d, 7e: ikonėlė keičiasi kartu su lygiu */

    suvestinesTurinys.textContent = "";

    var rodikliai = document.createElement("div");
    rodikliai.className = "summary-items";
    pridetiRodikli(rodikliai, "Bendras XP", xp + " XP", "total-xp");
    pridetiRodikli(rodikliai, "Lygis", String(dabartinis.lygis), "current-level");
    pridetiRodikli(rodikliai, "Rangas", dabartinis.rangas, "current-rank");
    suvestinesTurinys.appendChild(rodikliai);

    /* 12 LD | privaloma 5a, 5b, 5c: progreso juosta nuo einamojo lygio pradžios iki kito lygio ribos,
       perskaičiuojama kiekvieną kartą pasikeitus XP */
    var procentai = 100; /* privaloma 5d: 4 lygyje kito lygio nėra, juosta rodo maksimalų progresą (100 %) */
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

  /* ----- 12 LD | privaloma 6a, 6b: įgūdžių pažangos statistika ----- */

  var statistika = document.createElement("div");
  statistika.className = "kanban-summary kanban-stats";
  statistika.setAttribute("aria-live", "polite");
  board.parentNode.insertBefore(statistika, board);

  /* 12 LD | privaloma 6a (iš viso, atlikta, procentas) ir 6b (atnaujinama keičiantis būsenoms), 8a: atskira funkcija */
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

  /* ----- 12 LD | papildoma 2: pasiekimų sistema (Achievements) ----- */

  function atliktuSkaicius() {
    return igudziai.filter(function (igudis) {
      return igudis.busena === "Atlikta";
    }).length;
  }

  /* 12 LD | papildoma 2a (trys pasiekimai), 2b (rodomi nuo pradžių), 2e (sąlyga tikrinama kiekvieną kartą iš naujo,
     todėl pasiekimas gali grįžti į neatrakintą) */
  var PASIEKIMAI = [
    {
      pavadinimas: "Įgūdžių atradėjas", /* papildoma 2a-i: bent 1 atliktas įgūdis */
      aprasas: "Atlikite bent 1 įgūdį",
      ikona: "bi-compass",
      ar_atrakintas: function (atlikta, lygis) { return atlikta >= 1; }
    },
    {
      pavadinimas: "Įgūdžių meistras", /* papildoma 2a-ii: bent 4 atlikti įgūdžiai */
      aprasas: "Atlikite bent 4 įgūdžius",
      ikona: "bi-award",
      ar_atrakintas: function (atlikta, lygis) { return atlikta >= 4; }
    },
    {
      pavadinimas: "Įgūdžių ekspertas", /* papildoma 2a-iii: pasiektas 4 lygis */
      aprasas: "Pasiekite 4 lygį",
      ikona: "bi-trophy",
      ar_atrakintas: function (atlikta, lygis) { return lygis >= 4; }
    }
  ];

  var pasiekimuBlokas = document.createElement("div");
  pasiekimuBlokas.className = "achievements";
  board.parentNode.insertBefore(pasiekimuBlokas, board);

  /* 12 LD | papildoma 2b, 2c, 2d, 2e; privaloma 8a (atskira funkcija): perpiešia pasiekimų korteles pagal esamą pažangą */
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
      /* papildoma 2c: klasė unlocked / locked keičia išvaizdą (spalva, skaidrumas, rėmelis, ikonėlė) */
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

  /* ----- 12 LD | privaloma 2d, 2e, 3: įgūdžių lenta ----- */

  /* 12 LD | privaloma 2d (kortelė sukuriama JavaScript, be HTML žymių), 2e (pavadinimas ir XP), 3a (būsenos pasirinkimas), 8a */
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

    /* 12 LD | privaloma 3b: pakeitus būseną, atnaujiname duomenis ir perpiešiame lentą (be perkrovimo) */
    pasirinkimas.addEventListener("change", function () {
      igudziai[indeksas].busena = pasirinkimas.value;
      issaugotiIgudzius(); /* 12 LD | papildoma 1a: automatiškai išsaugome */
      atvaizduoti();
      var naujas = board.querySelector('[data-index="' + indeksas + '"] select');
      if (naujas) naujas.focus(); /* išlaikome fokusą klaviatūros naudotojams */
    });

    kortele.appendChild(virsus);
    kortele.appendChild(pasirinkimas);
    return kortele;
  }

  /* 12 LD | privaloma 2b, 2d, 3b (8a: atskira funkcija): sukuria stulpelį su tos būsenos kortelėmis */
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

  /* 12 LD | privaloma 3b, 4d, 5c, 6b, 8a ir papildoma 2d: perpiešia lentą, suvestinę, statistiką ir pasiekimus pagal esamus duomenis */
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
