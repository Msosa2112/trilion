const { performance } = require('perf_hooks');

const runs = 100000;
const days = [
    { key: "monday" }, { key: "tuesday" }, { key: "wednesday" },
    { key: "thursday" }, { key: "friday" }, { key: "saturday" }, { key: "sunday" }
];

function runBaseline() {
    for (let i = 0; i < runs; i++) {
        days.forEach(day => {
            const todayIndex = new Date().getDay();
            const dayKeys = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
            const isToday = dayKeys[todayIndex] === day.key;
        });
    }
}

function runOptimized() {
    for (let i = 0; i < runs; i++) {
        const todayIndex = new Date().getDay();
        const dayKeys = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
        const todayKey = dayKeys[todayIndex];
        days.forEach(day => {
            const isToday = todayKey === day.key;
        });
    }
}

const startBase = performance.now();
runBaseline();
const endBase = performance.now();
const baselineTime = endBase - startBase;

const startOpt = performance.now();
runOptimized();
const endOpt = performance.now();
const optimizedTime = endOpt - startOpt;

console.log(`Baseline: ${baselineTime.toFixed(2)} ms`);
console.log(`Optimized: ${optimizedTime.toFixed(2)} ms`);
console.log(`Improvement: ${((baselineTime - optimizedTime) / baselineTime * 100).toFixed(2)}%`);
