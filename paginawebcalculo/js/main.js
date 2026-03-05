// main.js - Application State and UI binding
let appState = {
    dataset: [],
    isDiscrete: true
};

document.addEventListener('DOMContentLoaded', () => {
    // Tab Navigation
    document.getElementById('tab-stats').addEventListener('click', (e) => switchTab('stats', e.target));
    document.getElementById('tab-prob').addEventListener('click', (e) => switchTab('prob', e.target));

    // Config Toggles
    document.getElementById('btn-discrete').addEventListener('click', (e) => {
        appState.isDiscrete = true;
        updateToggleStates('btn-discrete', 'btn-continuous');
        processData();
    });
    document.getElementById('btn-continuous').addEventListener('click', (e) => {
        appState.isDiscrete = false;
        updateToggleStates('btn-continuous', 'btn-discrete');
        processData();
    });

    // Data Inputs
    document.getElementById('btn-add-single').addEventListener('click', addSingleData);
    document.getElementById('single-data-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addSingleData();
    });

    document.getElementById('btn-process-list').addEventListener('click', processListData);

    document.getElementById('btn-generate-random').addEventListener('click', () => {
        let randoms = [];
        for (let i = 0; i < 30; i++) {
            // Generate roughly gaussian or flat randoms
            randoms.push(Math.floor(Math.random() * 50) + 1);
        }
        document.getElementById('list-data-input').value += (document.getElementById('list-data-input').value ? ', ' : '') + randoms.join(', ');
        processListData();
    });

    document.getElementById('btn-reset').addEventListener('click', () => {
        appState.dataset = [];
        document.getElementById('list-data-input').value = '';
        processData();
    });
});

function switchTab(tabName, btn) {
    document.querySelectorAll('.app-container > aside .sidebar-section .toggle-group:first-child .toggle-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (tabName === 'stats') {
        document.getElementById('sidebar-stats').classList.remove('hidden');
        document.getElementById('sidebar-prob').classList.add('hidden');
        document.getElementById('content-stats').classList.remove('hidden');
        document.getElementById('content-prob').classList.add('hidden');
    } else {
        document.getElementById('sidebar-stats').classList.add('hidden');
        document.getElementById('sidebar-prob').classList.remove('hidden');
        document.getElementById('content-stats').classList.add('hidden');
        document.getElementById('content-prob').classList.remove('hidden');
        // trigger prob module render if not ready
        const evt = new Event('change');
        document.getElementById('prob-module-select').dispatchEvent(evt);
    }
}

function updateToggleStates(activeId, inactiveId) {
    document.getElementById(activeId).classList.add('active');
    document.getElementById(inactiveId).classList.remove('active');
}

function addSingleData() {
    const input = document.getElementById('single-data-input');
    const val = parseFloat(input.value);
    if (!isNaN(val)) {
        appState.dataset.push(val);
        input.value = '';
        processData();
    }
}

function processListData() {
    const text = document.getElementById('list-data-input').value;
    // split by comma, space or newline
    const rawItems = text.split(/[\s,]+/);
    const newItems = rawItems.map(item => parseFloat(item)).filter(val => !isNaN(val));

    if (newItems.length > 0) {
        appState.dataset = appState.dataset.concat(newItems);
        document.getElementById('list-data-input').value = '';
        processData();
    }
}

function processData() {
    document.getElementById('data-count-display').textContent = appState.dataset.length;

    const stats = calculateStats(appState.dataset, appState.isDiscrete);
    updateKPIs(stats);
    updateFreqTable(stats);
    if (typeof renderCharts === 'function') {
        renderCharts(stats);
    }
}

function updateKPIs(stats) {
    if (!stats) {
        const els = ['mean', 'median', 'mode', 'min', 'max', 'range'];
        els.forEach(id => document.getElementById(`val-${id}`).textContent = '-');
        return;
    }

    const fmt = n => typeof n === 'number' ? n.toFixed(2).replace(/\.00$/, '') : n;

    document.getElementById(`val-mean`).textContent = fmt(stats.mean);
    document.getElementById(`val-median`).textContent = fmt(stats.median);
    document.getElementById(`val-mode`).textContent = Array.isArray(stats.mode) ? stats.mode.join(', ') : stats.mode;
    document.getElementById(`val-min`).textContent = fmt(stats.min);
    document.getElementById(`val-max`).textContent = fmt(stats.max);
    document.getElementById(`val-range`).textContent = fmt(stats.range);
}

function updateFreqTable(stats) {
    const tbody = document.getElementById('freq-table-body');
    tbody.innerHTML = '';

    if (!stats || !stats.table || stats.table.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">Esperando datos...</td></tr>`;
        return;
    }

    const fmt = n => Number.isInteger(n) ? n.toString() : n.toFixed(3);

    stats.table.forEach(r => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${r.label}</td>
            <td>${r.fi}</td>
            <td>${fmt(r.fr)}</td>
            <td>${r.Fi}</td>
            <td>${fmt(r.Fr)}</td>
            <td>${r.pct.toFixed(2)}%</td>
        `;
        tbody.appendChild(tr);
    });
}
