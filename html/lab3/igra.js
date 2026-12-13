const platno = document.getElementById("igra");
const ctx = platno.getContext("2d");

const BROJ_REDOVA = 5;
const BROJ_STUPACA = 10;
const BROJ_CIGLI = BROJ_REDOVA * BROJ_STUPACA;
const POCETNA_BRZINA = 340; // piksela u sekundi
const BRZINA_PALICE = 520;
const BOJE = [
    "rgb(153, 51, 0)",
    "rgb(255, 0, 0)",
    "rgb(255, 153, 204)",
    "rgb(0, 255, 0)",
    "rgb(255, 255, 153)"
];

// Položaj svakog pravokutnika određen njegovim gornjim lijevim kutom.
const palica = { x: 420, y: 528, sirina: 120, visina: 16 };
const loptica = { x: 0, y: 0, sirina: 14, visina: 14, vx: 0, vy: 0 };
const cigle = [];

let brzina = POCETNA_BRZINA;
let bodovi = 0;
let rekord = 0;
let stanje = "pocetak";
let lijevo = false;
let desno = false;
let prethodnoVrijeme = 0;

// Ako je pohrana blokirana, igra i dalje radi s rekordom u memoriji.
try {
    rekord = Number(localStorage.getItem("breakoutRekord"));
} catch (greska) {
    console.warn("Rekord nije dostupan.", greska);
}

function sloziCigle() {
    const sirina = 64;
    const visina = 20;
    const razmakX = 30;
    const razmakY = 16;
    const sirinaReda = BROJ_STUPACA * sirina + (BROJ_STUPACA - 1) * razmakX;
    const pocetakX = (platno.width - sirinaReda) / 2;

    cigle.length = 0;
    for (let red = 0; red < BROJ_REDOVA; red++) {
        for (let stupac = 0; stupac < BROJ_STUPACA; stupac++) {
            cigle.push({
                x: pocetakX + stupac * (sirina + razmakX),
                y: 68 + red * (visina + razmakY),
                sirina: sirina,
                visina: visina,
                boja: BOJE[red],
                vidljiva: true
            });
        }
    }
}

function pokreniIgru() {
    sloziCigle();
    bodovi = 0;
    stanje = "igra";
    palica.x = (platno.width - palica.sirina) / 2;
    loptica.x = palica.x + (palica.sirina - loptica.sirina) / 2;
    loptica.y = palica.y - loptica.visina;

    // Jednake apsolutne komponente brzine daju kut od 45 stupnjeva.
    brzina = POCETNA_BRZINA;
    loptica.vx = brzina / Math.sqrt(2);
    loptica.vy = -brzina / Math.sqrt(2);
    if (Math.random() < 0.5) {
        loptica.vx = -loptica.vx;
    }

    prethodnoVrijeme = performance.now();
    requestAnimationFrame(animacija);
}

// Držanje tipke pomiče palicu.
document.addEventListener("keydown", function (dogadaj) {
    if (dogadaj.code === "ArrowLeft") {
        lijevo = true;
    } else if (dogadaj.code === "ArrowRight") {
        desno = true;
    } else if (dogadaj.code === "Space") {
        if (stanje !== "igra" && !dogadaj.repeat) {
            pokreniIgru();
        }
    } else {
        return;
    }
    dogadaj.preventDefault();
});

document.addEventListener("keyup", function (dogadaj) {
    if (dogadaj.code === "ArrowLeft") {
        lijevo = false;
    }
    if (dogadaj.code === "ArrowRight") {
        desno = false;
    }
});

window.addEventListener("blur", function () {
    lijevo = false;
    desno = false;
});

// Svjetliji gornji i tamniji donji rub.
function nacrtajBlok(blok, boja) {
    ctx.fillStyle = boja;
    ctx.fillRect(blok.x, blok.y, blok.sirina, blok.visina);
    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.fillRect(blok.x, blok.y, blok.sirina, 2);
    ctx.fillRect(blok.x, blok.y, 2, blok.visina);
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.fillRect(blok.x, blok.y + blok.visina - 2, blok.sirina, 2);
    ctx.fillRect(blok.x + blok.sirina - 2, blok.y, 2, blok.visina);
}

function nacrtajIgru() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, platno.width, platno.height);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (stanje === "pocetak") {
        ctx.fillStyle = "white";
        ctx.font = "bold 36px Helvetica, Verdana, Arial, sans-serif";
        ctx.fillText("BREAKOUT", platno.width / 2, platno.height / 2);
        ctx.font = "italic bold 18px Helvetica, Verdana, Arial, sans-serif";
        ctx.fillText("Press SPACE to begin", platno.width / 2, platno.height / 2 + 37);
        return;
    }

    ctx.fillStyle = "white";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = "bold 15px Helvetica, Verdana, Arial, sans-serif";
    ctx.fillText("Bodovi: " + bodovi, 20, 20);
    ctx.textAlign = "right";
    ctx.fillText("Rekord: " + rekord, platno.width - 100, 20);

    for (let i = 0; i < cigle.length; i++) {
        if (cigle[i].vidljiva) {
            nacrtajBlok(cigle[i], cigle[i].boja);
        }
    }
    nacrtajBlok(palica, "#e4e4e4");
    nacrtajBlok(loptica, "white");

    if (stanje !== "igra") {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillStyle = "yellow";
        ctx.font = "bold 40px Helvetica, Verdana, Arial, sans-serif";
        if (stanje === "pobjeda") {
            ctx.fillText("YOU WIN", platno.width / 2, platno.height / 2);
        } else {
            ctx.fillText("GAME OVER", platno.width / 2, platno.height / 2);
        }
    }
}

function pogodiCiglu(cigla, udaracUKut) {
    cigla.vidljiva = false;
    bodovi++;
    if (bodovi > rekord) {
        rekord = bodovi;
        try {
            localStorage.setItem("breakoutRekord", String(rekord));
        } catch (greska) {
            console.warn("Rekord nije spremljen.", greska);
        }
    }

    if (udaracUKut) {
        // Obje komponente povećavamo u istom omjeru da sačuvamo kut.
        const novaBrzina = brzina + 4;
        loptica.vx *= novaBrzina / brzina;
        loptica.vy *= novaBrzina / brzina;
        brzina = novaBrzina;
    }

    if (bodovi === BROJ_CIGLI) {
        stanje = "pobjeda";
    }
}

// Dva pravokutnika moraju se preklapati po obje osi.
function dodiruje(blok) {
    return loptica.x < blok.x + blok.sirina &&
           loptica.x + loptica.sirina > blok.x &&
           loptica.y < blok.y + blok.visina &&
           loptica.y + loptica.visina > blok.y;
}

function pomakniLopticu(dt) {
    const stariX = loptica.x;
    const stariY = loptica.y;
    loptica.x += loptica.vx * dt;
    loptica.y += loptica.vy * dt;

    if (loptica.x < 0) {
        loptica.x = 0;
        loptica.vx = -loptica.vx;
    } else if (loptica.x + loptica.sirina > platno.width) {
        loptica.x = platno.width - loptica.sirina;
        loptica.vx = -loptica.vx;
    }
    if (loptica.y < 0) {
        loptica.y = 0;
        loptica.vy = -loptica.vy;
    }
    if (loptica.y >= platno.height) {
        stanje = "poraz";
        return;
    }

    // Udarac bliže kraju palice daje veći otklon od okomice.
    if (loptica.vy > 0 && stariY + loptica.visina <= palica.y && dodiruje(palica)) {
        loptica.y = palica.y - loptica.visina;
        const sredinaLoptice = loptica.x + loptica.sirina / 2;
        const sredinaPalice = palica.x + palica.sirina / 2;
        const pomak = (sredinaLoptice - sredinaPalice) / (palica.sirina / 2);
        const kut = pomak * Math.PI / 3;
        loptica.vx = brzina * Math.sin(kut);
        loptica.vy = -brzina * Math.cos(kut);
    }

    for (let i = 0; i < cigle.length; i++) {
        const cigla = cigle[i];
        if (!cigla.vidljiva || !dodiruje(cigla)) {
            continue;
        }

        // Stari položaj pokazuje s koje je strane loptica ušla u ciglu.
        // Pri udarcu u kut oba uvjeta mogu biti ispunjena.
        const sudarX = stariX + loptica.sirina <= cigla.x || stariX >= cigla.x + cigla.sirina;
        const sudarY = stariY + loptica.visina <= cigla.y || stariY >= cigla.y + cigla.visina;
        if (sudarX) {
            loptica.x = stariX;
            loptica.vx = -loptica.vx;
        }
        if (sudarY) {
            loptica.y = stariY;
            loptica.vy = -loptica.vy;
        }
        pogodiCiglu(cigla, sudarX && sudarY);
        break;
    }
}

function animacija(vrijeme) {
    // Nakon povratka na karticu ne nadoknađujemo cijelo vrijeme odsutnosti.
    let proteklo = (vrijeme - prethodnoVrijeme) / 1000;
    prethodnoVrijeme = vrijeme;
    if (proteklo > 0.05) {
        proteklo = 0.05;
    }

    // U malim koracima loptica ne preskače tanke objekte ni na sporijem računalu.
    while (proteklo > 0 && stanje === "igra") {
        const dt = Math.min(proteklo, 1 / 240);
        if (lijevo) {
            palica.x -= BRZINA_PALICE * dt;
        }
        if (desno) {
            palica.x += BRZINA_PALICE * dt;
        }
        if (palica.x < 0) {
            palica.x = 0;
        }
        if (palica.x + palica.sirina > platno.width) {
            palica.x = platno.width - palica.sirina;
        }
        pomakniLopticu(dt);
        proteklo -= dt;
    }

    nacrtajIgru();
    if (stanje === "igra") {
        requestAnimationFrame(animacija);
    }
}

// Početni zaslon čeka space da bi se pokrenula igra.
nacrtajIgru();
