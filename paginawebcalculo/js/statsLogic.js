// Statistics Module
function calculateStats(dataList, isDiscrete) {
    if (!dataList || dataList.length === 0) return null;

    // Basic sorting for median and table
    const sorted = [...dataList].sort((a, b) => a - b);
    const n = sorted.length;

    // Min, Max, Range
    const min = sorted[0];
    const max = sorted[n - 1];
    const range = max - min;

    // Mean
    const sum = sorted.reduce((acc, val) => acc + val, 0);
    const mean = sum / n;

    // Median
    let median;
    if (n % 2 !== 0) {
        median = sorted[Math.floor(n / 2)];
    } else {
        median = (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    }

    // Frequencies & Mode
    const freqMap = {};
    sorted.forEach(val => {
        freqMap[val] = (freqMap[val] || 0) + 1;
    });

    let maxFreq = 0;
    let mode = [];
    for (const [val, freq] of Object.entries(freqMap)) {
        if (freq > maxFreq) {
            maxFreq = freq;
            mode = [Number(val)];
        } else if (freq === maxFreq) {
            mode.push(Number(val));
        }
    }
    // If all values appear same times, usually no mode, but here we report all or "Amodal"
    if (maxFreq === 1 && Object.keys(freqMap).length === n) {
        mode = "Amodal";
    }

    // Variance and Std Dev (Sample)
    const ss = sorted.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0);
    const variance = n > 1 ? ss / (n - 1) : 0;
    const stdDev = Math.sqrt(variance);
    const varCoef = (stdDev / mean) * 100;

    // Freq Table
    let table = [];
    if (isDiscrete || Object.keys(freqMap).length < 20) {
        // Discrete table
        let cumFreq = 0;
        let cumRelFreq = 0;
        
        const uniqueValues = Object.keys(freqMap).map(Number).sort((a, b) => a - b);
        
        table = uniqueValues.map(val => {
            const fi = freqMap[val];
            const fr = fi / n;
            cumFreq += fi;
            cumRelFreq += fr;
            
            return {
                label: String(val),
                xi: val,
                fi: fi,
                fr: fr,
                Fi: cumFreq,
                Fr: cumRelFreq,
                pct: cumRelFreq * 100
            };
        });
    } else {
        // Continuous Table (Sturges Rule)
        const k = Math.ceil(1 + 3.322 * Math.log10(n));
        const amplitude = range / k;
        let bins = [];
        let currMin = min;
        
        for (let i = 0; i < k; i++) {
            const nextMin = currMin + amplitude;
            bins.push({ min: currMin, max: nextMin, mid: (currMin + nextMin) / 2, fi: 0 });
            currMin = nextMin;
        }

        // Count fi
        sorted.forEach(val => {
            const binIdx = bins.findIndex((b, i) => i === k - 1 ? val >= b.min && val <= b.max : val >= b.min && val < b.max);
            if (binIdx >= 0) bins[binIdx].fi++;
        });

        let cumFreq = 0;
        let cumRelFreq = 0;

        table = bins.map(b => {
            const fi = b.fi;
            const fr = fi / n;
            cumFreq += fi;
            cumRelFreq += fr;

            return {
                label: `[${b.min.toFixed(2)} - ${b.max.toFixed(2)})`,
                xi: b.mid, // Marca de clase
                fi: fi,
                fr: fr,
                Fi: cumFreq,
                Fr: cumRelFreq,
                pct: cumRelFreq * 100
            };
        });
    }

    return {
        n, mean, median, mode, min, max, range, variance, stdDev, varCoef, table
    };
}
