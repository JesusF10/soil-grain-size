"use strict";

const diameters = [0.002, 0.0063, 0.02, 0.063, 0.2, 0.63, 2, 6.3, 20, 63, 200];
const observed = [2, 4, 7, 12, 22, 41, 64, 81, 92, 98, 100];
const predictions = {
  constante: diameters.map((_, index) => Number(((100 * (index + 1)) / 11).toFixed(2))),
  cercana: [4, 7, 10, 17, 29, 47, 66, 80, 91, 96, 100],
};

const canvas = document.querySelector("#curvas-emd");
const options = document.querySelector("#opciones-emd");
const score = document.querySelector("#valor-emd");
const context = canvas.getContext("2d");
const formatScore = new Intl.NumberFormat("es-MX", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function earthMoverDistance(curve) {
  let total = 0;
  for (let index = 0; index < diameters.length - 1; index++) {
    const weight = Math.log10(diameters[index + 1]) - Math.log10(diameters[index]);
    total += Math.abs(observed[index] - curve[index]) * weight;
  }
  return total;
}

function drawCurve(curve, x, y, color, dash) {
  context.beginPath();
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.setLineDash(dash);
  context.moveTo(x(diameters[0]), y(curve[0]));
  for (let index = 1; index < diameters.length; index++) {
    const boundary = x(diameters[index]);
    context.lineTo(boundary, y(curve[index - 1]));
    context.lineTo(boundary, y(curve[index]));
  }
  context.stroke();
  context.setLineDash([]);
}

function drawChart() {
  const selected = options.querySelector("input:checked");
  const curve = predictions[selected.value];
  const result = formatScore.format(earthMoverDistance(curve));
  score.value = `EMD ${result}`;
  canvas.setAttribute(
    "aria-label",
    `Curvas acumuladas por diámetro. ${selected.nextElementSibling.textContent}, EMD ${result}. Las áreas sombreadas representan el error por intervalo.`,
  );

  const { width, height } = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  context.scale(scale, scale);

  const left = 38;
  const right = width - 20;
  const top = 29;
  const bottom = height - 40;
  const start = Math.log10(diameters[0]);
  const range = Math.log10(diameters.at(-1)) - start;
  const x = (value) => left + ((Math.log10(value) - start) / range) * (right - left);
  const y = (value) => bottom - (value / 100) * (bottom - top);

  context.font = "11px system-ui, sans-serif";
  context.fillStyle = "#59564c";
  context.textAlign = "left";
  context.fillText("Masa acumulada (%)", left, 14);
  context.textAlign = "right";
  for (const tick of [0, 25, 50, 75, 100]) {
    const position = y(tick);
    context.strokeStyle = "#ded5c7";
    context.beginPath();
    context.moveTo(left, position);
    context.lineTo(right, position);
    context.stroke();
    context.fillText(String(tick), left - 7, position + 4);
  }
  context.textAlign = "center";
  for (const index of [0, 2, 4, 6, 8, 10]) {
    context.fillText(String(diameters[index]), x(diameters[index]), bottom + 15);
  }
  context.fillText("Diámetro (mm, escala logarítmica)", (left + right) / 2, height - 6);

  context.fillStyle = "#893b2930";
  for (let index = 0; index < diameters.length - 1; index++) {
    const startX = x(diameters[index]);
    const realY = y(observed[index]);
    const predictedY = y(curve[index]);
    context.fillRect(
      startX,
      Math.min(realY, predictedY),
      x(diameters[index + 1]) - startX,
      Math.abs(realY - predictedY),
    );
  }
  drawCurve(observed, x, y, "#3e5443", []);
  drawCurve(curve, x, y, "#893b29", [5, 3]);
}

if (context) {
  options.hidden = false;
  canvas.hidden = false;
  document.querySelector("#leyenda-emd").hidden = false;
  options.addEventListener("change", drawChart);
  new ResizeObserver(drawChart).observe(canvas);
  drawChart();
}

function openLinkedModule() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}

window.addEventListener("hashchange", openLinkedModule);
openLinkedModule();
