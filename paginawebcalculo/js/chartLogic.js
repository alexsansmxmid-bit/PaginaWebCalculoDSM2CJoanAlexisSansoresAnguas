// Charts Module
let histChart = null;
let ogiveChart = null;
let paretoChart = null;

function renderCharts(stats) {
    if (!stats || !stats.table || stats.table.length === 0) return;

    const labels = stats.table.map(row => row.label);
    const fiData = stats.table.map(row => row.fi);
    const currentXiData = stats.table.map(row => row.xi);
    const FiData = stats.table.map(row => row.Fi);
    const pctData = stats.table.map(row => row.pct);

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'bottom' }
        }
    };

    // 1. Histogram & Polygon
    if (histChart) histChart.destroy();
    const ctxHist = document.getElementById('chart-hist-poly').getContext('2d');
    histChart = new Chart(ctxHist, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    type: 'line',
                    label: 'Polígono de Frecuencias',
                    data: fiData,
                    borderColor: '#ef4444',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    tension: 0.1,
                    pointBackgroundColor: '#ef4444'
                },
                {
                    type: 'bar',
                    label: 'Histograma (fi)',
                    data: fiData,
                    backgroundColor: 'rgba(59, 130, 246, 0.5)',
                    borderColor: '#3b82f6',
                    borderWidth: 1
                }
            ]
        },
        options: {
            ...commonOptions,
            scales: { y: { beginAtZero: true } }
        }
    });

    // 2. Ogive (Fi)
    if (ogiveChart) ogiveChart.destroy();
    const ctxOgive = document.getElementById('chart-ogive').getContext('2d');
    ogiveChart = new Chart(ctxOgive, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Ojiva (Fr. Acumulada Fi)',
                data: FiData,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            ...commonOptions,
            scales: { y: { beginAtZero: true } }
        }
    });

    // 3. Pareto (Sorted by fi descending for Pareto rules)
    if (paretoChart) paretoChart.destroy();

    // Sort logic specifically for pareto: rank table by fi descendant
    const paretoTable = [...stats.table].sort((a, b) => b.fi - a.fi);
    let cumPareto = 0;
    const paretoLabels = [];
    const paretoBars = [];
    const paretoLine = [];

    paretoTable.forEach(row => {
        paretoLabels.push(row.label);
        paretoBars.push(row.fi);
        cumPareto += row.fi;
        paretoLine.push((cumPareto / stats.n) * 100);
    });

    const ctxPareto = document.getElementById('chart-pareto').getContext('2d');
    paretoChart = new Chart(ctxPareto, {
        type: 'bar',
        data: {
            labels: paretoLabels,
            datasets: [
                {
                    type: 'line',
                    label: '% Acumulado',
                    data: paretoLine,
                    borderColor: '#f59e0b',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    yAxisID: 'y1',
                    tension: 0.1,
                    pointBackgroundColor: '#f59e0b'
                },
                {
                    type: 'bar',
                    label: 'Frecuencia (fi)',
                    data: paretoBars,
                    backgroundColor: 'rgba(79, 70, 229, 0.6)',
                    borderColor: '#4f46e5',
                    borderWidth: 1,
                    yAxisID: 'y'
                }
            ]
        },
        options: {
            ...commonOptions,
            scales: {
                y: { type: 'linear', display: true, position: 'left', beginAtZero: true },
                y1: { type: 'linear', display: true, position: 'right', beginAtZero: true, grid: { drawOnChartArea: false }, max: 100 }
            }
        }
    });
}
