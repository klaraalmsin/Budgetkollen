// 1. DATA: HÄMTA SPARAD DATA FRÅN WEBBLÄSARENS MINNE (LOCALSTORAGE)
let utgifter = JSON.parse(localStorage.getItem('budget_utgifter')) || [];
let redigerarIndex = -1; // -1 betyder att vi INTE redigerar just nu

// Globala variabler för att hålla reda på uträknade summor
let kommandeAutogiroSumma = 0;
let kommandeLopandeSumma = 0;

// Elementkopplingar
const saldoInput = document.getElementById('saldoInput');
const lonInput = document.getElementById('lonInput');
const lonDatumInput = document.getElementById('lonDatumInput');
const utgiftNamn = document.getElementById('utgiftNamn');
const utgiftBelopp = document.getElementById('utgiftBelopp');
const utgiftDatum = document.getElementById('utgiftDatum');
const utgiftTyp = document.getElementById('utgiftTyp');
const laggTillKnapp = document.getElementById('laggTillKnapp');
const utgiftsListaVy = document.getElementById('utgiftsListaVy');
const kopInput = document.getElementById('kopInput');
const kollaRadKnapp = document.getElementById('kollaRadKnapp');
const resultatVy = document.getElementById('resultatVy');

// HÄMTA SPARAT SALDO OCH DATUM (Om det finns sparat sedan tidigare)
if (localStorage.getItem('budget_saldo')) {
    saldoInput.value = localStorage.getItem('budget_saldo');
}
if (localStorage.getItem('budget_londatum')) {
    lonDatumInput.value = localStorage.getItem('budget_londatum');
}

// Sätt dagens datum som standard i utgiftsfältet
utgiftDatum.value = new Date().toISOString().split('T')[0];


// 2. HUVUDFUNKTION: RÄKNAR UT ALLT OCH UPPDATERAR SKÄRMEN
function kalkyleraBudget() {
    const nuvarandeSaldo = Number(saldoInput.value);
    const nastaLonDatum = new Date(lonDatumInput.value);
    const idag = new Date();
    idag.setHours(0, 0, 0, 0); // Nollställ klockslag för rättvis dag-jämförelse

    // Nollställ de globala summorna innan vi räknar om dem
    kommandeAutogiroSumma = 0;
    kommandeLopandeSumma = 0;

    // Töm listvyn innan vi renderar om den
    utgiftsListaVy.innerHTML = "";

    utgifter.forEach((utgift, index) => {
        const uDatum = new Date(utgift.datum);
        uDatum.setHours(0, 0, 0, 0);

        // Skapa listobjekt i gränssnittet
        const li = document.createElement('li');
        const typEtikett = utgift.typ === 'autogiro' ? 'Autogiro' : 'Löpande';
        
        // Sätt en röd eller blå kant baserat på utgiftstyp för extra tydlighet
        li.style.borderLeftColor = utgift.typ === 'autogiro' ? '#4a5568' : '#718096';
        
        li.innerHTML = `
            <span><strong>${utgift.namn}</strong> - ${utgift.belopp} kr (${typEtikett}) <br><small style="color: #1d1212;">${utgift.datum}</small></span>
            <div style="display: flex; gap: 5px;">
                <button onclick="startaRedigering(${index})">Ändra</button>
                <button onclick="taBortUtgift(${index})">Ta bort</button>
            </div>
        `;

        utgiftsListaVy.appendChild(li);

        // Filtrera: Räkna bara med utgiften om den sker IDAG eller i FRAMTIDEN, samt INNAN nästa lön
        if (uDatum >= idag && uDatum < nastaLonDatum) {
            if (utgift.typ === 'autogiro') {
                kommandeAutogiroSumma += utgift.belopp;
            } else {
                kommandeLopandeSumma += utgift.belopp;
            }
        }
    });

    // Räkna ut det verkliga ekonomiska utrymmet
    const totalaBokadeUtgifter = kommandeAutogiroSumma + kommandeLopandeSumma;
    const pengarKvarAttLevaPa = nuvarandeSaldo - totalaBokadeUtgifter;

    // Räkna ut dagar kvar till lön
    const tidsDiff = nastaLonDatum.getTime() - idag.getTime();
    const dagarKvar = Math.max(0, Math.ceil(tidsDiff / (1000 * 60 * 60 * 24)));

    // Skriv ut resultatet strukturerat i rader
    resultatVy.innerHTML = `
        <div class="resultat-rad">
            <span>Dagar kvar till lön:</span>
            <strong>${dagarKvar} dagar</strong>
        </div>
        <div class="resultat-rad">
            <span>Reserverat för kommande autogiron:</span>
            <strong style="color: #1f1515;">-${kommandeAutogiroSumma} kr</strong>
        </div>
        <div class="resultat-total">
            <span>Kvar av lön efter inköp:</span>
            <span style="color: ${pengarKvarAttLevaPa >= 0 ? '#1f4430' : '#4b2525'};">${pengarKvarAttLevaPa} kr</span>
        </div>
    `;

    // SPARA ALLT PERMANENT I WEBBLÄSAREN
    localStorage.setItem('budget_utgifter', JSON.stringify(utgifter));
    localStorage.setItem('budget_saldo', saldoInput.value);
    localStorage.setItem('budget_londatum', lonDatumInput.value);
}


// 3. EVENT-LYSSNARE & INTERAKTIONER
laggTillKnapp.addEventListener('click', () => {
    const namn = utgiftNamn.value.trim();
    const belopp = Number(utgiftBelopp.value);
    const datum = utgiftDatum.value;
    const typ = utgiftTyp.value;

    if (!namn || belopp <= 0 || !datum) {
        alert("Fyll i alla fält (namn, belopp och ett giltigt datum).");
        return;
    }

    if (redigerarIndex === -1) {
        utgifter.push({ namn, belopp, datum, typ });
    } else {
        utgifter[redigerarIndex] = { namn, belopp, datum, typ };
        redigerarIndex = -1;
        laggTillKnapp.textContent = "Lägg till i din budget";
    }
    
    // Nollställ fälten för nästa inmatning
    utgiftNamn.value = "";
    utgiftBelopp.value = "";
    
    kalkyleraBudget();
});

window.taBortUtgift = function(index) {
    if (redigerarIndex === index) {
        redigerarIndex = -1;
        laggTillKnapp.textContent = "Lägg till i din budget";
        utgiftNamn.value = "";
        utgiftBelopp.value = "";
    }

    utgifter.splice(index, 1);
    kalkyleraBudget();
};

window.startaRedigering = function(index) {
    const utgift = utgifter[index];

    utgiftNamn.value = utgift.namn;
    utgiftBelopp.value = utgift.belopp;
    utgiftDatum.value = utgift.datum;
    utgiftTyp.value = utgift.typ;

    redigerarIndex = index;
    laggTillKnapp.textContent = "Spara ändringar";
    utgiftNamn.focus();
};

// KÖP-KOLLEN (Här använder vi nu färdiga, globala uträkningar istället för dubbelkod)
kollaRadKnapp.addEventListener('click', () => {
    const nuvarandeSaldo = Number(saldoInput.value);
    const kopSumma = Number(kopInput.value);

    if (kopSumma <= 0 || isNaN(kopSumma)) {
        alert("Skriv in en giltig summa för köpet.");
        return;
    }

    // Vi plockar utgifterna som redan beräknats i kalkyleraBudget()
    const totalaKommandeUtgifter = kommandeAutogiroSumma + kommandeLopandeSumma;
    const frittUtrymme = nuvarandeSaldo - totalaKommandeUtgifter;
    const saldoEfterKop = frittUtrymme - kopSumma;

    if (frittUtrymme >= kopSumma) {
        alert(`Det går bra! Du har råd.\n\nNär köpet är gjort och alla framtida räkningar innan nästa lön är undanstoppade, har du fortfarande ${saldoEfterKop} kr kvar att röra dig med.`);
    } else {
        alert(`Du har ikke råd min vän!\n\nDu saknar ${Math.abs(saldoEfterKop)} kr. Om du genomför köpet riskerar du att inte kunna täcka dina kommande autogiron eller inplanerade utgifter innan nästa lön.`);
    }
});

// FLIKSYSTEM: Byta sida/flik i appen
window.bytSida = function(sidaId) {
    const allaSidor = document.querySelectorAll('.sida');
    allaSidor.forEach(sida => sida.classList.remove('aktiv'));

    const allaKnappar = document.querySelectorAll('.flik-knapp');
    allaKnappar.forEach(knapp => knapp.classList.remove('aktiv'));

    document.getElementById(sidaId).classList.add('aktiv');

    const klickadKnapp = Array.from(allaKnappar).find(knapp => knapp.getAttribute('onclick').includes(sidaId));
    if (klickadKnapp) {
        klickadKnapp.classList.add('aktiv');
    }
};

// Lyssna på ändringar i grundfälten så att budgeten uppdateras i realtid när du skriver
saldoInput.addEventListener('input', kalkyleraBudget);
lonDatumInput.addEventListener('change', kalkyleraBudget);

kalkyleraBudget();

// >>> NYTT: KONTROLLERA OM DET ÄR FÖRSTA BESÖKET
// Vi kollar om vår flagga "har_besokt_forut" saknas i minnet
if (!localStorage.getItem('har_besokt_forut')) {
    
    // 1. Skicka användaren till Grunduppgifter-sidan direkt
    bytSida('installningarSida');
    
    // 2. Spara flaggan i minnet så appen vet att du har varit här nu
    localStorage.setItem('har_besokt_forut', 'true');
    
} else {
    // Om flaggan finns (det är inte ditt första besök), se till att du hamnar på Testa köp
    bytSida('testaKopSida');
}