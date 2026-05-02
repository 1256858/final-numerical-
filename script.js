/* ===== utilities ===== */

function showSection(id) {
    document.querySelectorAll(".section").forEach(s => s.style.display = "none");
    document.getElementById(id).style.display = "block";
}

function parseFunc(expr) {
    expr = expr
        .replace(/\^/g, "**")
        .replace(/(\d)(x)/g, "$1*$2")
        .replace(/x(\d)/g, "x*$1");

    return new Function("x", "return " + expr);
}

function clearTable(id) {
    document.querySelector(`#${id} tbody`).innerHTML = "";
}

function addRow(id, arr) {
    const tr = document.createElement("tr");
    arr.forEach(v => {
        const td = document.createElement("td");
        td.innerText = v;
        tr.appendChild(td);
    });
    document.querySelector(`#${id} tbody`).appendChild(tr);
}

function exportPDF(title, tableId) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text(title, 14, 15);
    doc.autoTable({ html: `#${tableId}`, startY: 25 });
    doc.save(title + ".pdf");
}

/* ===== Unified Chart ===== */
function drawChart(canvasId, labels, data, label, oldChart) {
    const ctx = document.getElementById(canvasId).getContext("2d");

    if (oldChart) oldChart.destroy();

    return new Chart(ctx, {
        type: "line",
        data: {
            labels,
            datasets: [{
                label,
                data,
                borderWidth: 2,
                fill: false
            }]
        }
    });
}
function exportPDF(title, tableId, chartId = null) {

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text(title, 14, 15);

    // Table
    const table = document.querySelector(`#${tableId}`);

    if (table) {
        doc.autoTable({
            html: table,
            startY: 25
        });
    }

    let finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 30;

    // Chart (optional)
    if (chartId) {
        const canvas = document.getElementById(chartId);

        if (canvas) {
            const img = canvas.toDataURL("image/png");

            doc.addImage(img, "PNG", 15, finalY, 180, 80);
        }
    }

    doc.save(title + ".pdf");
}

/* ================= BISECTION ================= */

let bisChart;

function solveBisection() {

    clearTable("bisTable");

    const f = parseFunc(bisFunc.value);

    let xl = +bisA.value;
    let xu = +bisB.value;
    let tol = +bisTol.value;

    let xr, xrOld = 0, err = 100, i = 0;

    let labels = [], data = [];

    while (err > tol && i < 50) {

        xr = (xl + xu) / 2;

        if (i !== 0)
            err = Math.abs((xr - xrOld) / xr) * 100;

        addRow("bisTable", [
            i, xl.toFixed(5), f(xl).toFixed(5),
            xu.toFixed(5), f(xu).toFixed(5),
            xr.toFixed(5), f(xr).toFixed(5),
            i === 0 ? "-" : err.toFixed(3) + "%"
        ]);

        labels.push(i);
        data.push(xr);

        if (f(xl) * f(xr) < 0) xu = xr;
        else xl = xr;

        xrOld = xr;
        i++;
    }

    bisResult.innerText = "Root = " + xr.toFixed(6);

    bisChart = drawChart("bisChart", labels, data, "xr", bisChart);
}
function exportBisectionPDF() {
    exportPDF("Bisection Method", "bisTable", "bisChart");
}

/* ================= FALSE POSITION ================= */

let fpChart;

function solveFalsePosition() {

    clearTable("fpTable");

    const f = parseFunc(fpFunc.value);

    let xl = +fpA.value;
    let xu = +fpB.value;
    let tol = +fpTol.value;

    let xr, xrOld = 0, err = 100, i = 0;

    let labels = [], data = [];

    while (err > tol && i < 50) {

        xr = xu - (f(xu)*(xl-xu))/(f(xl)-f(xu));

        if (i !== 0)
            err = Math.abs((xr - xrOld) / xr) * 100;

        addRow("fpTable", [
            i, xl.toFixed(5), f(xl).toFixed(5),
            xu.toFixed(5), f(xu).toFixed(5),
            xr.toFixed(5), f(xr).toFixed(5),
            i === 0 ? "-" : err.toFixed(3) + "%"
        ]);

        labels.push(i);
        data.push(xr);

        if (f(xl) * f(xr) < 0) xu = xr;
        else xl = xr;

        xrOld = xr;
        i++;
    }

    fpResult.innerText = "Root = " + xr.toFixed(6);

    fpChart = drawChart("fpChart", labels, data, "xr", fpChart);
}
function exportFalsePositionPDF() {
    exportPDF("False Position Method", "fpTable", "fpChart");
}

/* ================= SECANT ================= */

let secChart;

function solveSecant() {

    clearTable("secTable");

    const f = parseFunc(secFunc.value);

    let x0 = +secX0.value;
    let x1 = +secX1.value;
    let tol = +secTol.value;

    let err = 100, i = 0;

    let labels = [], data = [];

    while (err > tol && i < 50) {

        let x2 = x1 - (f(x1)*(x0-x1))/(f(x0)-f(x1));

        if (i !== 0)
            err = Math.abs((x2 - x1)/x2)*100;

        addRow("secTable", [
            i, x0.toFixed(5), x1.toFixed(5),
            x2.toFixed(5), f(x2).toFixed(5),
            i === 0 ? "-" : err.toFixed(3) + "%"
        ]);

        labels.push(i);
        data.push(x1);

        x0 = x1;
        x1 = x2;

        i++;
    }

    secResult.innerText = "Root = " + x1.toFixed(6);

    secChart = drawChart("secChart", labels, data, "xi", secChart);
}
function exportSecantPDF() {
    exportPDF("Secant Method", "secTable", "secChart");
}

/* ================= NEWTON ================= */

let newtonChart;

function solveNewton() {

    clearTable("newtonTable");

    const f = parseFunc(newtonFunc.value);
    const df = parseFunc(newtonDeriv.value);

    let x = +newtonX0.value;
    let tol = +newtonTol.value;

    let err = 100, i = 0;

    let labels = [], data = [];

    while (err > tol && i < 50) {

        let x2 = x - f(x)/df(x);

        if (i !== 0)
            err = Math.abs((x2 - x)/x2)*100;

        addRow("newtonTable", [
            i, x.toFixed(5),
            f(x).toFixed(5),
            df(x).toFixed(5),
            x2.toFixed(5),
            i === 0 ? "-" : err.toFixed(4) + "%"
        ]);

        labels.push(i);
        data.push(x);

        x = x2;
        i++;
    }

    newtonResult.innerText = "Root = " + x.toFixed(6);

    newtonChart = drawChart("newtonChart", labels, data, "x", newtonChart);
}
function exportNewtonPDF() {
    exportPDF("Newton Method", "newtonTable", "newtonChart");
}
/* ================= Fixed Point ================= */

let fixedPointChart = null;
function solveFixedPoint() {

    let funcInput = fpFuncG.value.trim();
    let x = parseFloat(fpX0.value);
    let tol = parseFloat(fpTol2.value);

    clearTable("fixedPointTable");

    let g = new Function("x", "return " + funcInput.replace(/\^/g, "**"));

    let error = 100;
    let i = 0;

    let labels = [];
    let data = [];

    while (error > tol && i < 50) {

        let xNew = g(x);

        if (i !== 0)
            error = Math.abs((xNew - x) / xNew) * 100;

        addRow("fixedPointTable", [
            i,
            x.toFixed(6),
            xNew.toFixed(6),
            i === 0 ? "-" : error.toFixed(4) + "%"
        ]);

        labels.push(i);
        data.push(x);

        x = xNew;
        i++;
    }

    fixedPointResult.innerText =
        `Root = ${x.toFixed(6)} in ${i} iterations`;

    // ====== GRAPH ======
    const ctx = document.getElementById("fixedPointChart").getContext("2d");

    if (fixedPointChart) fixedPointChart.destroy();

    fixedPointChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "x values",
                data: data,
                borderWidth: 2,
                fill: false
            }]
        }
    });
}

/* Export */
function exportFixedPointPDF() {
    exportPDF("Fixed Point Method", "fixedPointTable");
}
/* ================= GaussJordan ================= */

function solveGaussJordan() {

    clearTable("gjTable");

    let m = gjMatrix.value.trim()
        .split("\n")
        .map(r => r.trim().split(/\s+/).map(Number));

    for (let i = 0; i < 3; i++) {

        let pivot = m[i][i];

        for (let j = 0; j < 4; j++) {
            m[i][j] /= pivot;
        }

        for (let k = 0; k < 3; k++) {
            if (k !== i) {
                let factor = m[k][i];
                for (let j = 0; j < 4; j++) {
                    m[k][j] -= factor * m[i][j];
                }
            }
        }

        addRow("gjTable", [
            "Step " + i,
            JSON.stringify(m)
        ]);
    }

    gjResult.innerText =
        `x=${m[0][3].toFixed(3)}, y=${m[1][3].toFixed(3)}, z=${m[2][3].toFixed(3)}`;
}

/* Export */
function exportGJPDF() {
    exportPDF("Gauss Jordan Method", "gjTable");
}
/* ================= Crammer ================= */


function solveCramer() {

    clearTable("cramerTable");

    let A = cramerMatrix.value.trim()
        .split("\n")
        .map(r => r.trim().split(/\s+/).map(Number));

    let B = cramerB.value.trim()
        .split(/\s+/)
        .map(Number);

    if (A.length !== 3 || B.length !== 3) {
        alert("Enter 3x3 matrix and RHS vector");
        return;
    }

    function det3(m) {
        return m[0][0]*(m[1][1]*m[2][2] - m[1][2]*m[2][1])
             - m[0][1]*(m[1][0]*m[2][2] - m[1][2]*m[2][0])
             + m[0][2]*(m[1][0]*m[2][1] - m[1][1]*m[2][0]);
    }

    let D = det3(A);

    if (D === 0) {
        alert("No unique solution");
        return;
    }

    let A1 = JSON.parse(JSON.stringify(A));
    let A2 = JSON.parse(JSON.stringify(A));
    let A3 = JSON.parse(JSON.stringify(A));

    for (let i = 0; i < 3; i++) {
        A1[i][0] = B[i];
        A2[i][1] = B[i];
        A3[i][2] = B[i];
    }

    let Dx = det3(A1);
    let Dy = det3(A2);
    let Dz = det3(A3);

    let x = Dx / D;
    let y = Dy / D;
    let z = Dz / D;

    addRow("cramerTable", [
        "Result",
        `D=${D}, Dx=${Dx}, Dy=${Dy}, Dz=${Dz}`,
        `x=${x.toFixed(4)}, y=${y.toFixed(4)}, z=${z.toFixed(4)}`
    ]);

    cramerResult.innerText = `x=${x.toFixed(4)}, y=${y.toFixed(4)}, z=${z.toFixed(4)}`;
}

/* Export */
function exportCramerPDF() {
    exportPDF("Cramer Rule", "cramerTable");
}
/* ================= Gauss ================= */

function solveGauss() {

    clearTable("gaussTable");

    let m = gaussMatrix.value.trim()
        .split("\n")
        .map(r => r.trim().split(/\s+/).map(Number));

    if (m.length !== 3 || m[0].length !== 4) {
        alert("Enter 3x4 matrix");
        return;
    }

    for (let i = 0; i < 3; i++) {

        for (let j = i + 1; j < 3; j++) {

            let factor = m[j][i] / m[i][i];

            for (let k = 0; k < 4; k++) {
                m[j][k] -= factor * m[i][k];
            }
        }

        addRow("gaussTable", [
            "Step " + i,
            JSON.stringify(m)
        ]);
    }

    let x3 = m[2][3] / m[2][2];
    let x2 = (m[1][3] - m[1][2] * x3) / m[1][1];
    let x1 = (m[0][3] - m[0][2] * x3 - m[0][1] * x2) / m[0][0];

    gaussResult.innerText =
        `x=${x1.toFixed(3)}, y=${x2.toFixed(3)}, z=${x3.toFixed(3)}`;
}

/* Export */
function exportGaussPDF() {
    exportPDF("Gauss Elimination", "gaussTable");
}
/* ================= LU ================= */

function solveLU() {

    clearTable("luTable");

    let M = luMatrix.value.trim()
        .split("\n")
        .map(r => r.trim().split(/\s+/).map(Number));

    if (M.length !== 3 || M[0].length !== 4) {
        alert("Enter 3x4 matrix");
        return;
    }

    let A = M.map(r => r.slice(0, 3));
    let B = M.map(r => r[3]);

    let n = 3;

    let L = [
        [1,0,0],
        [0,1,0],
        [0,0,1]
    ];

    let U = [
        [0,0,0],
        [0,0,0],
        [0,0,0]
    ];

    for (let i = 0; i < n; i++) {

        for (let k = i; k < n; k++) {
            let sum = 0;
            for (let j = 0; j < i; j++) {
                sum += L[i][j] * U[j][k];
            }
            U[i][k] = A[i][k] - sum;
        }

        for (let k = i + 1; k < n; k++) {
            let sum = 0;
            for (let j = 0; j < i; j++) {
                sum += L[k][j] * U[j][i];
            }
            L[k][i] = (A[k][i] - sum) / U[i][i];
        }

        addRow("luTable", [
            "Step " + i,
            JSON.stringify(L),
            JSON.stringify(U)
        ]);
    }

    let Y = [0,0,0];
    Y[0] = B[0];
    Y[1] = B[1] - L[1][0]*Y[0];
    Y[2] = B[2] - L[2][0]*Y[0] - L[2][1]*Y[1];

    let X = [0,0,0];
    X[2] = Y[2] / U[2][2];
    X[1] = (Y[1] - U[1][2]*X[2]) / U[1][1];
    X[0] = (Y[0] - U[0][1]*X[1] - U[0][2]*X[2]) / U[0][0];

    luResult.innerText =
        `x1=${X[0].toFixed(3)}, x2=${X[1].toFixed(3)}, x3=${X[2].toFixed(3)}`;
}

/* Export */
function exportLUPDF() {
    exportPDF("LU Decomposition", "luTable");
}
