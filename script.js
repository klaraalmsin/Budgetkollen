// ============================================================================
// --- DEL 1: KALENDERMODUL (3D-BOXAR MED AKTIVITETSTEXT & MARKERING) ---
// ============================================================================
(function() {
    const idagRiktig = new Date();
    let visasAr = idagRiktig.getFullYear();
    let visasManad = idagRiktig.getMonth();
    let aktiviteter = JSON.parse(localStorage.getItem('kalender_aktiviteter')) || [];
    let redigerarIndex = -1;

    window.addEventListener('DOMContentLoaded', () => {
        const kalenderElement = document.getElementById('calendar-month-year');
        const dagarBehallare = document.getElementById('calendar-days');
        const prevKnapp = document.getElementById('prev-month');
        const nextKnapp = document.getElementById('next-month');
        
        const modal = document.getElementById('activity-modal');
        const modalTitle = document.getElementById('modal-title');
        const closeModalBtn = document.getElementById('close-activity-modal');
        const saveActBtn = document.getElementById('save-activity');
        const deleteActBtn = document.getElementById('delete-activity');
        const actDateInput = document.getElementById('act-date');
        const actTextInput = document.getElementById('act-text');

        if (!kalenderElement || !dagarBehallare) return;

        function renderaKalender(ar, manad) {
            const fiktivtDatum = new Date(ar, manad, 1);
            let manadArText = fiktivtDatum.toLocaleDateString('sv-SE', { month: 'long', year: 'numeric' });
            kalenderElement.textContent = manadArText.charAt(0).toUpperCase() + manadArText.slice(1);

            let startVeckodag = fiktivtDatum.getDay() - 1;
            if (startVeckodag === -1) startVeckodag = 6; 

            dagarBehallare.innerHTML = '';
            for (let i = 0; i < startVeckodag; i++) {
                const tomRuta = document.createElement('div');
                tomRuta.className = 'empty';
                dagarBehallare.appendChild(tomRuta);
            }

            const antalDagarIManaden = new Date(ar, manad + 1, 0).getDate();
            for (let dag = 1; dag <= antalDagarIManaden; dag++) {
                const dagRuta = document.createElement('div');
                
                const sifferBehallare = document.createElement('span');
                sifferBehallare.className = 'ac-day-number';
                sifferBehallare.textContent = dag;
                dagRuta.appendChild(sifferBehallare);

                const datumStr = `${ar}-${String(manad + 1).padStart(2, '0')}-${String(dag).padStart(2, '0')}`;
                if (ar === idagRiktig.getFullYear() && manad === idagRiktig.getMonth() && dag === idagRiktig.getDate()) {
                    dagRuta.className = 'today';
                }

                const sparadAktivitet = aktiviteter.find(act => act.datum === datumStr);
                
                if (sparadAktivitet) {
                    dagRuta.classList.add('has-activity');
                    const textEtikett = document.createElement('span');
                    textEtikett.className = 'ac-day-text';
                    textEtikett.textContent = sparadAktivitet.text;
                    dagRuta.appendChild(textEtikett);
                } else {
                    const plus = document.createElement('span'); 
                    plus.className = 'ac-day-plus'; 
                    plus.textContent = '+'; 
                    dagRuta.appendChild(plus);
                }

                dagRuta.addEventListener('click', () => {
                    document.querySelectorAll('.ac-days div').forEach(d => d.classList.remove('is-selecting'));
                    dagRuta.classList.add('is-selecting');

                    actDateInput.value = datumStr;
                    const befintligIndex = aktiviteter.findIndex(act => act.datum === datumStr);

                    if (befintligIndex !== -1) {
                        redigerarIndex = befintligIndex;
                        modalTitle.textContent = "Hantera aktivitet";
                        actTextInput.value = aktiviteter[befintligIndex].text;
                        if (deleteActBtn) deleteActBtn.style.display = 'block'; 
                        if (saveActBtn) saveActBtn.textContent = "Spara ändring";
                    } else {
                        redigerarIndex = -1;
                        modalTitle.textContent = "Lägg till aktivitet";
                        actTextInput.value = '';
                        if (deleteActBtn) deleteActBtn.style.display = 'none'; 
                        if (saveActBtn) saveActBtn.textContent = "Spara";
                    }

                    if (modal) modal.style.display = 'block';
                    if (actTextInput) actTextInput.focus();
                });
                dagarBehallare.appendChild(dagRuta);
            }
        }

        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', (e) => { 
                e.preventDefault(); 
                modal.style.display = 'none'; 
                actTextInput.value = ''; 
                redigerarIndex = -1;
                document.querySelectorAll('.ac-days div').forEach(d => d.classList.remove('is-selecting'));
            });
        }

        if (saveActBtn) {
            saveActBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const texten = actTextInput.value.trim();
                const datumet = actDateInput.value;
                if (!datumet || !texten) return alert("Fyll i fält!");

                if (redigerarIndex === -1) {
                    aktiviteter.push({ datum: datumet, text: texten });
                } else {
                    aktiviteter[redigerarIndex] = { datum: datumet, text: texten };
                    redigerarIndex = -1;
                }

                localStorage.setItem('kalender_aktiviteter', JSON.stringify(aktiviteter));
                modal.style.display = 'none'; 
                actTextInput.value = ''; 
                document.querySelectorAll('.ac-days div').forEach(d => d.classList.remove('is-selecting'));
                renderaKalender(visasAr, visasManad);
            });
        }

        if (deleteActBtn) {
            deleteActBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (redigerarIndex !== -1) {
                    aktiviteter.splice(redigerarIndex, 1); 
                    localStorage.setItem('kalender_aktiviteter', JSON.stringify(aktiviteter));
                    redigerarIndex = -1;
                    modal.style.display = 'none';
                    actTextInput.value = '';
                    document.querySelectorAll('.ac-days div').forEach(d => d.classList.remove('is-selecting'));
                    renderaKalender(visasAr, visasManad);
                }
            });
        }

        if (prevKnapp) {
            prevKnapp.addEventListener('click', (e) => { 
                e.preventDefault(); 
                visasManad--; 
                if (visasManad < 0) { visasManad = 11; visasAr--; } 
                renderaKalender(visasAr, visasManad); 
            });
        }

        if (nextKnapp) {
            nextKnapp.addEventListener('click', (e) => { 
                e.preventDefault(); 
                visasManad++; 
                if (visasManad > 11) { visasManad = 0; visasAr++; } 
                renderaKalender(visasAr, visasManad); 
            });
        }

        renderaKalender(visasAr, visasManad);
    });
})();

// ============================================================================
// --- DEL 2: BUDGETMODUL & FLIKSYSTEM (BERÄKNINGAR OCH LOGIK) ---
// ============================================================================
let utgifter = JSON.parse(localStorage.getItem('budget_utgifter')) || [];
let redigerarIndex = -1;
let kommandeAutogiroSumma = 0;
let kommandeLopandeSumma = 0;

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

if (localStorage.getItem('budget_saldo') && saldoInput) {
    saldoInput.value = localStorage.getItem('budget_saldo');
}
if (localStorage.getItem('budget_londatum') && lonDatumInput) {
    lonDatumInput.value = localStorage.getItem('budget_londatum');
}
if (utgiftDatum) {
    utgiftDatum.value = new Date().toISOString().split('T')[0];
}

function kalkyleraBudget() {
    if (!saldoInput || !lonDatumInput || !resultatVy || !utgiftsListaVy) return;
    const nuvarandeSaldo = Number(saldoInput.value);
    const nastaLonDatum = new Date(lonDatumInput.value);
    const idag = new Date();
    idag.setHours(0,0,0,0); 
    
    kommandeAutogiroSumma = 0; 
    kommandeLopandeSumma = 0; 
    utgiftsListaVy.innerHTML = "";

    utgifter.forEach((utgift, index) => {
        const uDatum = new Date(utgift.datum); 
        uDatum.setHours(0,0,0,0);
        const li = document.createElement('li');
        
        li.style.borderLeft = "2px solid " + (utgift.typ === 'autogiro' ? '#4b2e2d' : '#4b2e2d');
        li.innerHTML = `<span><strong>${utgift.namn}</strong> - ${utgift.belopp} kr (${utgift.typ === 'autogiro' ? 'Autogiro' : 'Löpande'}) <br><small>${utgift.datum}</small></span>
            <div style="display: flex; gap: 5px;"><button onclick="startaRedigering(${index})">Ändra</button><button onclick="taBortUtgift(${index})">Ta bort</button></div>`;
        utgiftsListaVy.appendChild(li);

        if (uDatum >= idag && uDatum < nastaLonDatum) {
            if (utgift.typ === 'autogiro') kommandeAutogiroSumma += utgift.belopp;
            else kommandeLopandeSumma += utgift.belopp;
        }
    });

    const totalaBokadeUtgifter = kommandeAutogiroSumma + kommandeLopandeSumma;
    const pengarKvarAttLevaPa = nuvarandeSaldo - totalaBokadeUtgifter;
    const dagarKvar = Math.max(0, Math.ceil((nastaLonDatum.getTime() - idag.getTime()) / (1000 * 60 * 60 * 24)));

    resultatVy.innerHTML = `
        <div class="resultat-rad"><span>Dagar kvar till lön:</span><strong>${dagarKvar} dagar</strong></div>
        <div class="resultat-rad"><span>Reserverat för autogiron:</span><strong>-${kommandeAutogiroSumma} kr</strong></div>
        <div class="resultat-total"><span>Kvar efter fasta kostnader:</span><strong>${pengarKvarAttLevaPa} kr</strong></div>
    `;

    localStorage.setItem('budget_utgifter', JSON.stringify(utgifter));
    localStorage.setItem('budget_saldo', saldoInput.value);
    localStorage.setItem('budget_londatum', lonDatumInput.value);
}

if (laggTillKnapp) {
    laggTillKnapp.addEventListener('click', () => {
        const namn = utgiftNamn.value.trim();
        const belopp = Number(utgiftBelopp.value);
        const datum = utgiftDatum.value;
        const typ = utgiftTyp.value;
        
        if (!namn || belopp <= 0 || !datum) return alert("Fyll i alla fält.");
        if (redigerarIndex === -1) {
            utgifter.push({ namn, belopp, datum, typ });
        } else { 
            utgifter[redigerarIndex] = { namn, belopp, datum, typ }; 
            redigerarIndex = -1; 
            laggTillKnapp.textContent = "Lägg till i din budget"; 
        }
        utgiftNamn.value = ""; 
        utgiftBelopp.value = ""; 
        kalkyleraBudget();
    });
}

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

if (kollaRadKnapp) {
    kollaRadKnapp.addEventListener('click', () => {
        const saldoEfterKop = (Number(saldoInput.value) - (kommandeAutogiroSumma + kommandeLopandeSumma)) - Number(kopInput.value);
        if (saldoEfterKop >= 0) {
            alert(`Det går bra! Du har råd.\nKvar efter köp: ${saldoEfterKop} kr.`);
        } else {
            alert(`Du har inte råd! Du saknar ${Math.abs(saldoEfterKop)} kr.`);
        }
    });
}

window.bytSida = function(sidaId) {
    document.querySelectorAll('.sida').forEach(s => s.classList.remove('aktiv'));
    document.querySelectorAll('.flik-knapp').forEach(k => k.classList.remove('aktiv'));

    const aktuellSida = document.getElementById(sidaId); 
    if (aktuellSida) aktuellSida.classList.add('aktiv');
    
    // Säkerställd knappaktivering utan array-metoder som kan krocka
    const knappar = document.querySelectorAll('.flik-knapp');
    for (let i = 0; i < knappar.length; i++) {
        if (knappar[i].getAttribute('onclick').includes(sidaId)) {
            knappar[i].classList.add('aktiv');
            break;
        }
    }

    localStorage.setItem('senaste_sida', sidaId);
};

if (saldoInput) saldoInput.addEventListener('input', kalkyleraBudget);
if (lonDatumInput) lonDatumInput.addEventListener('change', kalkyleraBudget);

kalkyleraBudget();

const sparadSida = localStorage.getItem('senaste_sida') || 'testaKopSida';
bytSida(sparadSida);
