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
// --- DEL 2: BUDGETMODUL & DETALJERAD DIAGNOSUTRAKNING ---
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
if (utgiftDatum && !utgiftDatum.value) {
    utgiftDatum.value = new Date().getDate();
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

    const tidsDiff = nastaLonDatum.getTime() - idag.getTime();
    const dagarKvar = Math.max(1, Math.ceil(tidsDiff / (1000 * 60 * 60 * 24)));

    utgifter.forEach((utgift, index) => {
        const li = document.createElement('li');
        const typEtikett = utgift.typ === 'autogiro' ? 'Autogiro' : 'Löpande';
        
        li.style.borderLeft = "2px solid " + (utgift.typ === 'autogiro' ? '#916556' : '#916556');
        li.innerHTML = `<span><strong>${utgift.namn}</strong> - ${utgift.belopp} kr (${typEtikett}) <br><small>Den ${utgift.datum}:e varje månad</small></span>
            <div style="display: flex; gap: 5px;"><button onclick="startaRedigering(${index})">Ändra</button><button onclick="taBortUtgift(${index})">Ta bort</button></div>`;
        utgiftsListaVy.appendChild(li);

        let utgiftsDatumObj = new Date(idag.getFullYear(), idag.getMonth(), utgift.datum);
        utgiftsDatumObj.setHours(0,0,0,0);

        if (utgiftsDatumObj < idag && utgiftsDatumObj.getMonth() === idag.getMonth()) {
            utgiftsDatumObj = new Date(idag.getFullYear(), idag.getMonth() + 1, utgift.datum);
        }

        if (utgiftsDatumObj >= idag && utgiftsDatumObj < nastaLonDatum) {
            if (utgift.typ === 'autogiro') kommandeAutogiroSumma += utgift.belopp;
            else kommandeLopandeSumma += utgift.belopp;
        }
    });

    const totalaBokadeUtgifter = kommandeAutogiroSumma + kommandeLopandeSumma;
    const fickpengarKvar = nuvarandeSaldo - totalaBokadeUtgifter;
    const dagsBudget = Math.max(0, Math.floor(fickpengarKvar / dagarKvar));

    resultatVy.innerHTML = `
        <div class="resultat-rad" style="border-bottom: 1px solid #44231e22; padding-bottom: 5px;"><span>Reserverat för kommande utgifter:</span><strong style="color: var(--danger);">${totalaBokadeUtgifter} kr</strong></div>
        <div class="resultat-rad" style="margin-top: 10px;"><span>Dina fickpengar (totalt till lön):</span><strong style="color: #587953;">${fickpengarKvar} kr</strong></div>
        <div class="resultat-total" style="border-top: 2px dashed #44231e; padding-top: 10px; margin-top: 10px; font-weight: bold; display: flex; justify-content: space-between;"><span>Din dagsbudget:</span><strong style="font-size: 1.2rem; color: ${fickpengarKvar > 0 ? '#587953' : 'var(--danger)'};">${dagsBudget} kr / dag</strong></div>
    `;

    localStorage.setItem('budget_utgifter', JSON.stringify(utgifter));
    localStorage.setItem('budget_saldo', saldoInput.value);
    localStorage.setItem('budget_londatum', lonDatumInput.value);
}
// ============================================================================
// --- DEL 3: EVENT-HANDLER, PROGNOSPANEL & FLIKSYSTEM ---
// ============================================================================
if (laggTillKnapp) {
    laggTillKnapp.addEventListener('click', () => {
        const namn = utgiftNamn.value.trim();
        const belopp = Number(utgiftBelopp.value);
        const datum = Math.min(31, Math.max(1, Number(utgiftDatum.value))); 
        const typ = utgiftTyp.value;
        
        if (!namn || belopp <= 0 || isNaN(datum)) return alert("Fyll i alla fält korrekt.");
        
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
        const nuvarandeSaldo = Number(saldoInput.value);
        const totalaBokadeUtgifter = kommandeAutogiroSumma + kommandeLopandeSumma;
        const frittUtrymme = nuvarandeSaldo - totalaBokadeUtgifter;
        const kopSumma = Number(kopInput.value);

        if (kopSumma <= 0 || isNaN(kopSumma)) return alert("Skriv in en giltig summa för köpet.");

        const nastaLonDatum = new Date(lonDatumInput.value);
        const idag = new Date();
        idag.setHours(0,0,0,0);
        const dagarKvar = Math.max(1, Math.ceil((nastaLonDatum.getTime() - idag.getTime()) / (1000 * 60 * 60 * 24)));

        const nuvarandeDagsbudget = Math.floor(frittUtrymme / dagarKvar);
        const nyDagsbudget = Math.floor((frittUtrymme - kopSumma) / dagarKvar);
        const fickpengarEfterKop = frittUtrymme - kopSumma;

        let budgetBeskedHtml = "";

        if (frittUtrymme >= kopSumma) {
            budgetBeskedHtml = `
                <div style="margin-top: 15px; padding: 12px; background-color: rgba(88, 121, 83, 0.15); border-radius: 12px; border: 2px solid #587953; text-align: left;">
                    <strong style="color: #587953; display: block; margin-bottom: 5px; font-size: 1rem;">JA, DU HAR RÅD!</strong>
                    <span style="font-size: 0.85rem; display: block; line-height: 1.4; color: #44231e;">
                        Köpet drar inte ner dig på minus. Det kommer sänka din dagsbudget från <strong>${nuvarandeDagsbudget} kr</strong> till <strong>${nyDagsbudget} kr/dag</strong> under de sista ${dagarKvar} dagarna fram till lön.
                        <br><br>
                        <strong>Fickpengar kvar totalt:</strong> ${fickpengarEfterKop} kr.
                    </span>
                </div>
            `;
        } else {
            const saknas = Math.abs(frittUtrymme - kopSumma);
            budgetBeskedHtml = `
                <div style="margin-top: 15px; padding: 12px; background-color: rgba(179, 57, 57, 0.15); border-radius: 12px; border: 2px solid #b33939; text-align: left;">
                    <strong style="color: #b33939; display: block; margin-bottom: 5px; font-size: 1rem;">NEJ, DU HAR INTE RÅD!</strong>
                    <span style="font-size: 0.85rem; display: block; line-height: 1.4; color: #44231e;">
                        Om du genomför detta köp kommer du att <strong>sakna ${saknas} kr</strong> till de räkningar och utgifter som förväntas dras innan lönen kommer. 
                        <br><br>
                        Spontanköpet äter upp pengar som redan är öronmärkta för dina fasta kostnader!
                    </span>
                </div>
            `;
        }

        resultatVy.innerHTML = `
            <div class="resultat-rad" style="border-bottom: 1px solid #44231e22; padding-bottom: 5px;"><span>Reserverat för kommande utgifter:</span><strong style="color: var(--danger);">${totalaBokadeUtgifter} kr</strong></div>
            <div class="resultat-rad" style="margin-top: 10px;"><span>Dina fickpengar (just nu):</span><strong style="color: #587953;">${frittUtrymme} kr</strong></div>
            <div class="resultat-total" style="border-top: 2px dashed #44231e; padding-top: 10px; margin-top: 10px; font-weight: bold; display: flex; justify-content: space-between;"><span>Din dagsbudget just nu:</span><strong style="font-size: 1.1rem; color: #587953;">${nuvarandeDagsbudget} kr / dag</strong></div>
            ${budgetBeskedHtml}
        `;
    });
}

window.bytSida = function(sidaId) {
    document.querySelectorAll('.sida').forEach(s => s.classList.remove('aktiv'));
    document.querySelectorAll('.flik-knapp').forEach(k => k.classList.remove('aktiv'));

    const aktuellSida = document.getElementById(sidaId); 
    if (aktuellSida) aktuellSida.classList.add('aktiv');
    
    const knappar = document.querySelectorAll('.flik-knapp');
    for (let i = 0; i < knappar.length; i++) {
        if (knappar[i].getAttribute('onclick').includes(sidaId)) {
            knappar[i].classList.add('aktiv');
            break;
        }
    }
    localStorage.setItem('senaste_sida', senderId = sidaId);
};

if (saldoInput) saldoInput.addEventListener('input', kalkyleraBudget);
if (lonDatumInput) lonDatumInput.addEventListener('change', kalkyleraBudget);

kalkyleraBudget();

const sparadSida = localStorage.getItem('senaste_sida') || 'testaKopSida';
bytSida(sparadSida);
