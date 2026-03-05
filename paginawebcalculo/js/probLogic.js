// probLogic.js - Operations for Sets, Probability and Combinatorics

document.addEventListener('DOMContentLoaded', () => {
    const select = document.getElementById('prob-module-select');
    if (select) {
        select.addEventListener('change', renderProbModule);
    }
});

function renderProbModule() {
    const val = document.getElementById('prob-module-select').value;
    const body = document.getElementById('prob-content-body');
    const title = document.getElementById('prob-content-title');
    const container = document.getElementById('prob-inputs-container');

    body.innerHTML = '';
    container.innerHTML = '';

    if (val === 'sets') {
        title.textContent = "Operaciones con Conjuntos";
        container.innerHTML = `
            <div class="input-group">
                <label>Conjunto Universal (U) - sep. por comas</label>
                <input type="text" id="set-u" value="1, 2, 3, 4, 5, 6, 7, 8, 9, 10">
            </div>
            <div class="input-group">
                <label>Conjunto A</label>
                <input type="text" id="set-a" value="2, 4, 6, 8, 10">
            </div>
            <div class="input-group">
                <label>Conjunto B</label>
                <input type="text" id="set-b" value="1, 2, 3, 4, 5">
            </div>
            <button class="btn-primary w-100 mt-2" onclick="calcSets()">Calcular Operaciones</button>
        `;
        body.innerHTML = `
            <div class="prob-result-box" id="sets-result-box" style="display:none;"></div>
        `;
    } else if (val === 'probability') {
        title.textContent = "Probabilidad y Combinatoria";
        container.innerHTML = `
            <div class="input-group">
                <label>Total de Elementos (n)</label>
                <input type="number" id="comb-n" value="5">
            </div>
            <div class="input-group">
                <label>Elementos seleccionados (r o k)</label>
                <input type="number" id="comb-r" value="3">
            </div>
            <button class="btn-primary w-100 mt-2" onclick="calcCombinatorics()">Calcular Perm/Comb</button>

            <hr style="margin: 1.5rem 0; border: 0; border-top: 1px solid #e5e7eb;">
            <div class="input-group">
                <label>Probabilidad de A P(A)</label>
                <input type="number" id="prob-a" value="0.5" step="0.1" max="1" min="0">
            </div>
            <div class="input-group">
                <label>Probabilidad de B P(B)</label>
                <input type="number" id="prob-b" value="0.4" step="0.1" max="1" min="0">
            </div>
             <div class="input-group">
                <label>¿Son independientes?</label>
                <select id="prob-indep">
                    <option value="yes">Sí</option>
                    <option value="no">No (Requiere P(B|A))</option>
                </select>
            </div>
            <button class="btn-primary w-100 mt-2" onclick="calcProb()">Calculo Prob. / Regla Multiplicativa</button>
        `;
        body.innerHTML = `
            <div class="prob-result-box" id="prob-result-box" style="display:none;"></div>
        `;
    }
}

// Sets logic
function parseSet(str) {
    return new Set(str.split(',').map(s => s.trim()).filter(s => s !== ''));
}

function calcSets() {
    const U = parseSet(document.getElementById('set-u').value);
    const A = parseSet(document.getElementById('set-a').value);
    const B = parseSet(document.getElementById('set-b').value);

    const union = new Set([...A, ...B]);
    const intersection = new Set([...A].filter(x => B.has(x)));
    const diffAB = new Set([...A].filter(x => !B.has(x)));
    const diffBA = new Set([...B].filter(x => !A.has(x)));
    const compA = new Set([...U].filter(x => !A.has(x)));
    const compB = new Set([...U].filter(x => !B.has(x)));

    const formatS = s => `{ ${[...s].join(', ')} }`;

    const resBox = document.getElementById('sets-result-box');
    resBox.style.display = 'block';
    resBox.innerHTML = `
        <h4>Resultados de Conjuntos</h4>
        <div style="font-size:0.95rem; margin-top:1rem; line-height:1.6; color:#374151;">
            <strong>A ∪ B (Unión):</strong> ${formatS(union)}<br>
            <strong>A ∩ B (Intersección):</strong> ${formatS(intersection)}<br>
            <strong>A - B (Diferencia):</strong> ${formatS(diffAB)}<br>
            <strong>B - A (Diferencia):</strong> ${formatS(diffBA)}<br>
            <strong>A' (Complemento A):</strong> ${formatS(compA)}<br>
            <strong>B' (Complemento B):</strong> ${formatS(compB)}
        </div>
    `;
}

// Combinatorics logic
function factorial(num) {
    if (num < 0) return undefined;
    if (num === 0 || num === 1) return 1;
    let result = 1;
    for (let i = 2; i <= num; i++) {
        result *= i;
    }
    return result;
}

function calcCombinatorics() {
    const n = parseInt(document.getElementById('comb-n').value);
    const r = parseInt(document.getElementById('comb-r').value);
    const resBox = document.getElementById('prob-result-box');
    resBox.style.display = 'block';

    if (isNaN(n) || isNaN(r) || n < 0 || r < 0 || r > n) {
        resBox.innerHTML = `<p style="color:var(--danger)">Error: n y r deben ser positivos y r ≤ n.</p>`;
        return;
    }

    const nFact = factorial(n);
    const rFact = factorial(r);
    const nrFact = factorial(n - r);

    const perm = nFact / nrFact;
    const comb = nFact / (rFact * nrFact);

    resBox.innerHTML = `
        <h4>Permutaciones y Combinaciones</h4>
        <div style="font-size:0.95rem; margin-top:1rem; line-height:1.6; color:#374151;">
            <strong>Permutaciones P(${n},${r}) = n! / (n-r)!:</strong><br><span style="font-size:1.5rem; color:var(--primary)">${perm}</span><br>
            <em>(El orden SÍ importa)</em><br><br>
            
            <strong>Combinaciones C(${n},${r}) = n! / (r! * (n-r)!):</strong><br><span style="font-size:1.5rem; color:var(--primary)">${comb}</span><br>
            <em>(El orden NO importa)</em>
        </div>
    `;
}

// Prob Logic & Tree
function calcProb() {
    const pA = parseFloat(document.getElementById('prob-a').value);
    const pB = parseFloat(document.getElementById('prob-b').value);
    const indep = document.getElementById('prob-indep').value === 'yes';

    const resBox = document.getElementById('prob-result-box');
    resBox.style.display = 'block';

    if (isNaN(pA) || isNaN(pB) || pA < 0 || pA > 1 || pB < 0 || pB > 1) {
        resBox.innerHTML = `<p style="color:var(--danger)">Las probabilidades deben estar entre 0 y 1.</p>`;
        return;
    }

    let pAandB;
    if (indep) {
        // Regla multiplicativa eventos independientes
        pAandB = pA * pB;
    } else {
        // Simulando que P(B) en este contexto ingresado era P(B|A) solo para el demo
        // P(A ∩ B) = P(A) * P(B|A)
        pAandB = pA * pB;
    }

    const pAorB = pA + (indep ? pB : pB) - pAandB; // aproximado asumiendo pB es prob marginal o condicional

    resBox.innerHTML = `
        <h4>Probabilidades y Regla Multiplicativa</h4>
        <div style="font-size:0.95rem; margin-top:1rem; line-height:1.6; color:#374151;">
            <strong>P(A):</strong> ${pA.toFixed(2)}<br>
            <strong>P(B):</strong> ${pB.toFixed(2)} ${indep ? '' : '(Tratado como P(B|A) para dependientes)'}<br>
            <strong>Regla Multiplicativa P(A ∩ B):</strong> ${(pAandB).toFixed(4)}<br>
            <strong>Regla Aditiva P(A ∪ B):</strong> ${Math.min(1, pAorB).toFixed(4)}<br>
        </div>
        
        <div style="margin-top: 2rem;">
            <h5>Diagrama de Árbol Simulado (2 niveles)</h5>
            <div style="display:flex; justify-content:center; align-items:flex-start; margin-top:1rem; font-size: 0.85rem;">
                <div style="text-align:right; padding-right: 10px;">
                    <div style="padding: 10px 0;">-- P(A)=${pA} --> [A]</div>
                    <div style="padding: 10px 0;">-- P(A')=${(1 - pA).toFixed(2)} --> [A']</div>
                </div>
                <div style="border-left: 2px solid #ccc; padding-left: 10px;">
                    <div style="padding: 5px 0;">-- P(B|A)=${pB.toFixed(2)} --> [A ∩ B] (${(pA * pB).toFixed(2)})</div>
                    <div style="padding: 5px 0;">-- P(B'|A)=${(1 - pB).toFixed(2)} --> [A ∩ B'] (${(pA * (1 - pB)).toFixed(2)})</div>
                    <div style="padding: 5px 0;">-- P(B|A')=${pB.toFixed(2)} --> [A' ∩ B] (${((1 - pA) * pB).toFixed(2)})</div>
                    <div style="padding: 5px 0;">-- P(B'|A')=${(1 - pB).toFixed(2)} --> [A' ∩ B'] (${((1 - pA) * (1 - pB)).toFixed(2)})</div>
                </div>
            </div>
        </div>
    `;
}
