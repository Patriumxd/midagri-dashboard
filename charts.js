// charts.js — Visualizaciones interactivas Plotly.js para MIDAGRI & PP 0042

const PALETTE = [
  '#6e1628', // Guinda UNMSM
  '#1b5e3a', // Verde Agrario MIDAGRI
  '#c58b16', // Oro Editorial
  '#2a5b7c', // Azul Hídrico
  '#8f2238', // Guinda Claro
  '#3ca36b', // Verde Esmeralda
  '#7d5a50', // Tierra
  '#4a6fa5', // Acero
];

const ALL_YEARS = ['2021', '2022', '2023', '2024', '2025', '2026'];

function getDeflactor(year) {
  const ipc = window.MIDAGRI_DATA.ipc_annual.find(d => String(d.anio) === String(year));
  return ipc ? ipc.deflactor : 100;
}

function getBlock(sheetName, prefix) {
  const sheet = window.MIDAGRI_DATA.sheets[sheetName];
  if (!sheet) return [];
  const blockKey = Object.keys(sheet.blocks).find(k => k.startsWith(prefix));
  return blockKey ? sheet.blocks[blockKey] : [];
}

function findRowByCode(rows, code) {
  return rows.find(r => (`${r.key || ''} ${r.label || ''}`).includes(code));
}

function getSeriesValues(sheetName, metric, mode, years, scale = 1e6) {
  const prefixMap = {
    PIA: 'PIA (S/)',
    PIM: 'PIM (S/)',
    Devengado: 'Devengado (S/)',
  };
  const rows = getBlock(sheetName, prefixMap[metric]);
  return rows.map(row => {
    const yVals = years.map(y => {
      const raw = row.values[y];
      if (raw === null || raw === undefined) return null;
      const val = mode === 'real' ? (raw / getDeflactor(y)) * 100 : raw;
      return val / scale;
    });
    return {
      key: row.key,
      label: row.label,
      isTotal: row.is_total,
      values: yVals,
      tcpa: row.tcpa,
    };
  });
}

function baseLayout(overrides = {}) {
  return Object.assign({
    font: { family: 'Outfit, sans-serif', color: '#1a1618', size: 12 },
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    bargap: 0.28,
    bargroupgap: 0.12,
    margin: { t: 32, r: 24, b: 52, l: 64 },
    hovermode: 'x unified',
    legend: {
      orientation: 'h',
      y: -0.2,
      x: 0.5,
      xanchor: 'center',
      font: { size: 11.5 }
    },
    xaxis: {
      type: 'category',
      gridcolor: '#f0ecee',
      linecolor: '#e8e3e6',
    },
    yaxis: {
      gridcolor: '#f0ecee',
      zerolinecolor: '#d8d0d4',
      tickformat: ',.1f',
    },
  }, overrides);
}

const PLOT_CFG = { responsive: true, displayModeBar: false };

function plotAndResize(el, traces, layout) {
  if (!el) return;
  Plotly.newPlot(el, traces, layout, PLOT_CFG).then(() => {
    requestAnimationFrame(() => Plotly.Plots.resize(el));
  });
}

function unitLabel(mode, unit = 'M') {
  const base = unit === 'K' ? 'miles de S/' : 'millones de S/';
  return mode === 'real' ? `${base} (constantes 2021)` : `${base} (corrientes)`;
}

function shortName(label, max = 30) {
  return label.length > max ? label.slice(0, max - 1) + '…' : label;
}

function fmtLabels(vals, decimals = 0, suffix = '') {
  return vals.map(v => (v === null || v === undefined ? '' : `${v.toFixed(decimals)}${suffix}`));
}

// =========================================================
// RESUMEN EJECUTIVO CHARTS
// =========================================================
function renderResumenCharts() {
  const el1 = document.getElementById('plot-resumen-013');
  if (el1) {
    const nom = findRowByCode(getSeriesValues('0_Sector', 'PIM', 'nominal', ALL_YEARS, 1e6), '013');
    const real = findRowByCode(getSeriesValues('0_Sector', 'PIM', 'real', ALL_YEARS, 1e6), '013');
    const dev = findRowByCode(getSeriesValues('0_Sector', 'Devengado', 'nominal', ALL_YEARS, 1e6), '013');
    const xLabels = ['2021', '2022', '2023', '2024', '2025', '2026*'];

    plotAndResize(el1, [
      {
        x: [...xLabels],
        y: [...nom.values],
        text: fmtLabels(nom.values, 0),
        textposition: 'outside',
        textfont: { size: 10.5, color: '#6e1628' },
        name: 'PIM Nominal (S/ corrientes)',
        type: 'bar',
        marker: { color: '#6e1628' },
        hovertemplate: '<b>%{x}</b><br>PIM Nominal: S/ %{y:,.1f} M<extra></extra>',
      },
      {
        x: [...xLabels],
        y: [...real.values],
        name: 'PIM Real (S/ de 2021)',
        type: 'scatter',
        mode: 'lines+markers',
        line: { color: '#1b5e3a', width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8, color: '#1b5e3a' },
        hovertemplate: '<b>%{x}</b><br>PIM Real (2021): S/ %{y:,.1f} M<extra></extra>',
      },
      {
        x: [...xLabels],
        y: [...dev.values],
        name: 'Devengado Nominal',
        type: 'scatter',
        mode: 'lines+markers',
        line: { color: '#c58b16', width: 2.8, dash: 'dot', shape: 'spline', smoothing: 0.8 },
        marker: { size: 7, color: '#c58b16' },
        hovertemplate: '<b>%{x}</b><br>Devengado: S/ %{y:,.1f} M<extra></extra>',
      }
    ], baseLayout({
      xaxis: {
        type: 'category',
        categoryorder: 'array',
        categoryarray: xLabels,
        gridcolor: '#f0ecee',
        linecolor: '#e8e3e6',
      },
      yaxis: { title: 'Millones de S/', gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, 3450] },
      annotations: [{
        x: '2026*', y: nom.values[5], text: '2026*: corte 14/11',
        showarrow: true, arrowhead: 2, ax: -42, ay: -32,
        font: { size: 11, color: '#645b5f' }
      }]
    }));
  }

  const el2 = document.getElementById('plot-resumen-pp');
  if (el2) {
    const rows = getSeriesValues('1a_Categoria', 'PIM', 'nominal', ALL_YEARS, 1e6);
    const pp0042 = findRowByCode(rows, '0042');
    const pp0068 = findRowByCode(rows, '0068');
    const pp0121 = findRowByCode(rows, '0121');

    plotAndResize(el2, [
      {
        x: ALL_YEARS, y: pp0042.values, name: 'PP 0042 Recursos Hídricos (TCPA -5.1%)',
        type: 'scatter', mode: 'lines+markers+text',
        text: fmtLabels(pp0042.values, 0), textposition: 'top center', textfont: { size: 10, color: '#1b5e3a' },
        line: { color: '#1b5e3a', width: 3, shape: 'spline', smoothing: 0.8 }, marker: { size: 8 }
      },
      {
        x: ALL_YEARS, y: pp0068.values, name: 'PP 0068 Desastres (TCPA +39.5%)',
        type: 'scatter', mode: 'lines+markers+text',
        text: fmtLabels(pp0068.values, 0), textposition: 'top center', textfont: { size: 10, color: '#b3263a' },
        line: { color: '#b3263a', width: 3, shape: 'spline', smoothing: 0.8 }, marker: { size: 8 }
      },
      {
        x: ALL_YEARS, y: pp0121.values, name: 'PP 0121 Articulación al Mercado',
        type: 'scatter', mode: 'lines+markers',
        line: { color: '#c58b16', width: 2.5, dash: 'dash', shape: 'spline', smoothing: 0.8 }, marker: { size: 7 }
      }
    ], baseLayout({
      yaxis: { title: 'PIM (Millones de S/ corrientes)', gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, 1120] }
    }));
  }
}

// =========================================================
// SUBTAB 1: SECTOR 13
// =========================================================
function renderSectorCharts(filters) {
  const { mode, metric, years } = filters;
  const series = getSeriesValues('0_Sector', metric, mode, years, 1e6).filter(r => !r.isTotal);

  const el1 = document.getElementById('plot-sector-stacked');
  if (el1) {
    const traces = series.map((s, idx) => ({
      x: years,
      y: s.values,
      name: shortName(s.label, 28),
      type: 'bar',
      marker: { color: PALETTE[idx % PALETTE.length] },
      hovertemplate: `<b>${s.label}</b><br>%{x}: S/ %{y:,.1f} M<extra></extra>`
    }));
    plotAndResize(el1, traces, baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f' }
    }));
  }

  const el2 = document.getElementById('plot-sector-share');
  if (el2) {
    const est = findRowByCode(getBlock('0_Sector', 'Estructura del PIM'), '013');
    const av013 = findRowByCode(getBlock('0_Sector', 'Avance de ejecución'), '013');
    const avTot = getBlock('0_Sector', 'Avance de ejecución').find(r => r.is_total);

    const estVals = years.map(y => (est?.values[y] || 0) * 100);
    const av013Vals = years.map(y => (av013?.values[y] || 0) * 100);
    const avTotVals = years.map(y => (avTot?.values[y] || 0) * 100);

    plotAndResize(el2, [
      {
        x: years,
        y: estVals,
        text: fmtLabels(estVals, 1, '%'),
        textposition: 'bottom center',
        textfont: { size: 10.5, color: '#6e1628' },
        name: 'Participación Pliego 013 en Sector 13 (%)',
        type: 'scatter', mode: 'lines+markers+text',
        fill: 'tozeroy',
        fillcolor: 'rgba(110, 22, 40, 0.08)',
        line: { color: '#6e1628', width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8 },
        hovertemplate: '<b>Participación 013</b><br>%{x}: %{y:.1f}%<extra></extra>'
      },
      {
        x: years,
        y: av013Vals,
        text: fmtLabels(av013Vals, 1, '%'),
        textposition: 'top center',
        textfont: { size: 10, color: '#1b5e3a' },
        name: 'Avance Ejecución Pliego 013 (%)',
        type: 'scatter', mode: 'lines+markers+text',
        line: { color: '#1b5e3a', width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8 },
        hovertemplate: '<b>Avance Pliego 013</b><br>%{x}: %{y:.1f}%<extra></extra>'
      },
      {
        x: years,
        y: avTotVals,
        name: 'Avance Ejecución Sector 13 (%)',
        type: 'scatter', mode: 'lines+markers',
        line: { color: '#c58b16', width: 2.5, dash: 'dot', shape: 'spline', smoothing: 0.8 },
        marker: { size: 7 },
        hovertemplate: '<b>Avance Sector 13</b><br>%{x}: %{y:.1f}%<extra></extra>'
      }
    ], baseLayout({
      yaxis: { title: 'Porcentaje (%)', range: [0, 112], gridcolor: '#f0ecee', ticksuffix: '%' }
    }));
  }
}

// =========================================================
// SUBTAB 2: PLIEGO 013 (1a, 1b, 1c, 1d)
// =========================================================
function renderPliegoCharts(filters) {
  const { mode, metric, years } = filters;

  // 1a Categoría
  const el1a = document.getElementById('plot-1a-cat');
  if (el1a) {
    const rows = getSeriesValues('1a_Categoria', metric, mode, years, 1e6)
      .filter(r => !r.isTotal && !(`${r.key} ${r.label}`).includes('0039'));
    plotAndResize(el1a, rows.map((s, i) => ({
      x: years, y: s.values, name: shortName(s.label, 26), type: 'bar',
      marker: { color: PALETTE[i % PALETTE.length] },
      hovertemplate: `<b>${s.label}</b><br>%{x}: S/ %{y:,.1f} M<extra></extra>`
    })), baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f' }
    }));
  }

  // 1b Corriente vs Capital
  const el1b = document.getElementById('plot-1b-tg');
  if (el1b) {
    const rows = getSeriesValues('1b_TipoGasto', metric, mode, years, 1e6).filter(r => !r.isTotal);
    const est = getBlock('1b_TipoGasto', 'Estructura del PIM');
    const corrEst = est.find(r => r.label.toLowerCase().includes('corriente'));

    const traces = rows.map((s, i) => ({
      x: years, y: s.values, name: s.label, type: 'bar',
      text: fmtLabels(s.values, 0), textposition: 'inside', textfont: { size: 10.5, color: '#fff' },
      marker: { color: i === 0 ? '#6e1628' : '#1b5e3a' },
      hovertemplate: `<b>${s.label}</b><br>%{x}: S/ %{y:,.1f} M<extra></extra>`
    }));

    if (corrEst) {
      const rigVals = years.map(y => (corrEst.values[y] || 0) * 100);
      traces.push({
        x: years,
        y: rigVals,
        text: fmtLabels(rigVals, 1, '%'),
        textposition: 'top center',
        textfont: { size: 10.5, color: '#8c6008' },
        name: 'Índice de rigidez (% Corriente en PIM)',
        type: 'scatter', mode: 'lines+markers+text',
        yaxis: 'y2',
        line: { color: '#c58b16', width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8 },
        hovertemplate: '<b>Rigidez del gasto</b><br>%{x}: %{y:.1f}%<extra></extra>'
      });
    }

    plotAndResize(el1b, traces, baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f' },
      yaxis2: {
        title: '% Rigidez', overlaying: 'y', side: 'right',
        range: [0, 108], showgrid: false, ticksuffix: '%'
      },
      margin: { t: 32, r: 58, b: 52, l: 64 }
    }));
  }

  // 1c Genérica de gasto
  const el1c = document.getElementById('plot-1c-gen');
  if (el1c) {
    const rows = getSeriesValues('1c_Generica', metric, mode, years, 1e6).filter(r => !r.isTotal);
    plotAndResize(el1c, rows.map((s, i) => ({
      x: years, y: s.values, name: shortName(s.label, 28), type: 'bar',
      marker: { color: PALETTE[i % PALETTE.length] },
      hovertemplate: `<b>${s.label}</b><br>%{x}: S/ %{y:,.1f} M<extra></extra>`
    })), baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f' }
    }));
  }

  // 1d.1 PIM del Pliego 013 por categoría y tipo de gasto (14 series apiladas)
  const el1dStack = document.getElementById('plot-1d-stack');
  if (el1dStack) {
    const rows = getSeriesValues('1d_Cat_x_TG', metric, mode, years, 1e6)
      .filter(r => !r.isTotal && !(`${r.key} ${r.label}`).includes('0039'));

    const colorByLabel = {
      '0042 Recursos hídricos - capital': '#1f4e78',
      '0042 Recursos hídricos - corriente': '#a6c8e0',
      '0068 Desastres - capital': '#b44d19',
      '0068 Desastres - corriente': '#f4b183',
      '0089 Suelos agrarios - capital': '#7f6000',
      '0089 Suelos agrarios - corriente': '#ffe699',
      '0121 Articulación al mercado - capital': '#38761d',
      '0121 Articulación al mercado - corriente': '#b6d7a8',
      '0130 Forestal y fauna - capital': '#6e1628',
      '0130 Forestal y fauna - corriente': '#d5a6bd',
      '9001 Acciones centrales - capital': '#434343',
      '9001 Acciones centrales - corriente': '#cccccc',
      '9002 APNOP - capital': '#1b5e3a',
      '9002 APNOP - corriente': '#93d2b0',
    };

    const orderedLabels = [
      '0042 Recursos hídricos - capital',
      '0042 Recursos hídricos - corriente',
      '0068 Desastres - capital',
      '0068 Desastres - corriente',
      '0089 Suelos agrarios - capital',
      '0089 Suelos agrarios - corriente',
      '0121 Articulación al mercado - capital',
      '0121 Articulación al mercado - corriente',
      '0130 Forestal y fauna - capital',
      '0130 Forestal y fauna - corriente',
      '9001 Acciones centrales - capital',
      '9001 Acciones centrales - corriente',
      '9002 APNOP - capital',
      '9002 APNOP - corriente',
    ];

    const traces = [];
    orderedLabels.forEach(lbl => {
      const s = rows.find(r => r.label === lbl);
      if (!s) return;
      traces.push({
        x: years,
        y: s.values,
        name: shortName(s.label, 30),
        type: 'bar',
        marker: { color: colorByLabel[lbl] || '#888' },
        hovertemplate: `<b>${s.label}</b><br>%{x}: S/ %{y:,.1f} M<extra></extra>`
      });
    });

    // Totales anuales encima de cada barra
    const totals = years.map((_, yi) =>
      rows.reduce((acc, r) => acc + (r.values[yi] || 0), 0)
    );
    const maxTot = Math.max(...totals, 100);
    traces.push({
      x: years,
      y: totals,
      text: totals.map(v => Math.round(v).toLocaleString('es-PE')),
      textposition: 'top center',
      textfont: { size: 11, color: '#1a1618', family: 'Outfit, sans-serif' },
      mode: 'text',
      type: 'scatter',
      showlegend: false,
      hoverinfo: 'skip'
    });

    plotAndResize(el1dStack, traces, baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, maxTot * 1.15] },
      legend: { orientation: 'h', y: -0.25, x: 0.5, xanchor: 'center', font: { size: 10.5 } },
      margin: { t: 32, r: 20, b: 90, l: 64 }
    }));
  }

  // 1d.2 Peso del gasto de capital dentro de cada categoría (% Capital / PIM de la categoría)
  const el1d = document.getElementById('plot-1d-cap');
  if (el1d) {
    const rows = getBlock('1d_Cat_x_TG', 'Peso del gasto de capital').filter(r => !r.is_total);
    const catColors = {
      '0042': '#1f4e78',
      '0068': '#b44d19',
      '0089': '#7f6000',
      '0121': '#38761d',
      '0130': '#6e1628',
      '9001': '#434343',
      '9002': '#1b5e3a',
    };

    const lastYr = years[years.length - 1];
    const traces = rows.map((r, i) => {
      const code = r.label.slice(0, 4);
      const vals = years.map(y => (r.values[y] || 0) * 100);
      const showEndLabel = ['0042', '0130', '0068'].includes(code);
      const textArr = years.map((y, idx) =>
        showEndLabel && y === lastYr ? `${Math.round(vals[idx])}%` : ''
      );
      return {
        x: years,
        y: vals,
        text: textArr,
        textposition: code === '0068' ? 'bottom right' : 'middle right',
        textfont: { size: 10.5, color: catColors[code] || PALETTE[i % PALETTE.length] },
        name: shortName(r.label, 24),
        type: 'scatter',
        mode: showEndLabel ? 'lines+markers+text' : 'lines+markers',
        line: { color: catColors[code] || PALETTE[i % PALETTE.length], width: 2.6, shape: 'spline', smoothing: 0.8 },
        marker: { size: 7 },
        hovertemplate: `<b>${r.label}</b><br>%{x}: %{y:.1f}%<extra></extra>`
      };
    });

    // Línea negra discontinua: Total Pliego 013 (% Capital en PIM)
    const capEst = getBlock('1b_TipoGasto', 'Estructura del PIM')
      .find(r => r.label.toLowerCase().includes('capital'));
    if (capEst) {
      const totVals = years.map(y => (capEst.values[y] || 0) * 100);
      traces.push({
        x: years,
        y: totVals,
        text: years.map((y, idx) => y === lastYr ? `${totVals[idx].toFixed(1)}%` : ''),
        textposition: 'middle right',
        textfont: { size: 10.5, color: '#1a1618' },
        name: 'Total Pliego 013',
        type: 'scatter',
        mode: 'lines+markers+text',
        line: { color: '#1a1618', width: 3, dash: 'dash', shape: 'spline', smoothing: 0.8 },
        marker: { size: 8, symbol: 'square', color: '#1a1618' },
        hovertemplate: '<b>Total Pliego 013 (% Capital)</b><br>%{x}: %{y:.1f}%<extra></extra>'
      });
    }

    plotAndResize(el1d, traces, baseLayout({
      yaxis: { title: 'Capital / PIM de la categoría (%)', range: [-4, 108], gridcolor: '#f0ecee', ticksuffix: '%' },
      legend: { orientation: 'h', y: -0.22, x: 0.5, xanchor: 'center', font: { size: 11 } },
      margin: { t: 28, r: 46, b: 82, l: 64 }
    }));
  }
}

// =========================================================
// SUBTAB 3: PP 0042 (2a, 2b, 2c, 2d)
// =========================================================
function renderPP0042Charts(filters) {
  const { mode, metric, years, prodView = 'conjunta' } = filters;

  // 2a Proyectos vs Productos operativos
  const el2a = document.getElementById('plot-2a-prod');
  if (el2a) {
    const rows = getSeriesValues('2a_PP_Producto', metric, mode, years, 1e6)
      .filter(r => !r.isTotal && !r.label.includes('Peso'));
    const proy = rows.find(r => r.label.toLowerCase().includes('proyecto'));
    const ops = rows.filter(r => !r.label.toLowerCase().includes('proyecto'));

    if (prodView === 'operativos') {
      plotAndResize(el2a, ops.map((s, i) => ({
        x: years, y: s.values, name: shortName(s.label, 30),
        text: fmtLabels(s.values, 2), textposition: 'top center', textfont: { size: 10 },
        type: 'scatter', mode: 'lines+markers+text',
        line: { color: PALETTE[i % PALETTE.length], width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8 },
        hovertemplate: `<b>${s.label}</b><br>%{x}: S/ %{y:,.2f} M<extra></extra>`
      })), baseLayout({
        yaxis: { title: `Productos Operativos — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.2f' }
      }));
    } else {
      const traces = [];
      if (proy) {
        traces.push({
          x: years, y: proy.values, name: 'Proyectos de inversión (>96%)',
          text: fmtLabels(proy.values, 0), textposition: 'outside', textfont: { size: 10.5, color: '#1b5e3a' },
          type: 'bar', marker: { color: '#1b5e3a' },
          hovertemplate: '<b>Proyectos de inversión</b><br>%{x}: S/ %{y:,.1f} M<extra></extra>'
        });
      }
      // Sum operative products for clean dual-axis comparison
      const opsTotal = years.map((_, idx) => ops.reduce((acc, o) => acc + (o.values[idx] || 0), 0));
      traces.push({
        x: years, y: opsTotal, name: 'Total Productos Operativos (eje der.)',
        text: fmtLabels(opsTotal, 1), textposition: 'top center', textfont: { size: 10, color: '#6e1628' },
        type: 'scatter', mode: 'lines+markers+text', yaxis: 'y2',
        line: { color: '#6e1628', width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8 },
        hovertemplate: '<b>Productos operativos</b><br>%{x}: S/ %{y:,.2f} M<extra></extra>'
      });

      plotAndResize(el2a, traces, baseLayout({
        yaxis: { title: `Proyectos — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, 820] },
        yaxis2: { title: 'Productos operativos (M S/)', overlaying: 'y', side: 'right', showgrid: false, range: [0, 28] },
        margin: { t: 32, r: 62, b: 56, l: 64 }
      }));
    }
  }

  // 2a Avance de ejecución por producto
  const el2aAv = document.getElementById('plot-2a-av');
  if (el2aAv) {
    const rows = getBlock('2a_PP_Producto', 'Avance de ejecución').filter(r => !r.is_total);
    plotAndResize(el2aAv, rows.map((r, i) => {
      const vals = years.map(y => (r.values[y] || 0) * 100);
      return {
        x: years,
        y: vals,
        name: shortName(r.label, 28),
        type: 'scatter', mode: 'lines+markers',
        line: { color: PALETTE[i % PALETTE.length], width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8 },
        hovertemplate: `<b>${r.label}</b><br>%{x}: %{y:.1f}%<extra></extra>`
      };
    }), baseLayout({
      yaxis: { title: 'Avance (Devengado / PIM %)', range: [0, 112], gridcolor: '#f0ecee', ticksuffix: '%' }
    }));
  }

  // 2c Genérica PP 0042
  const el2c = document.getElementById('plot-2c-gen');
  if (el2c) {
    const rows = getSeriesValues('2c_PP_Generica', metric, mode, years, 1e6).filter(r => !r.isTotal);
    plotAndResize(el2c, rows.map((s, i) => ({
      x: years, y: s.values, name: shortName(s.label, 28), type: 'bar',
      marker: { color: PALETTE[i % PALETTE.length] },
      hovertemplate: `<b>${s.label}</b><br>%{x}: S/ %{y:,.1f} M<extra></extra>`
    })), baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f' }
    }));
  }

  // 2d Fuentes de financiamiento (RO vs ROOC)
  const el2d = document.getElementById('plot-2d-fuente');
  if (el2d) {
    const rows = getSeriesValues('2d_PP_Fuente', metric, mode, years, 1e6).filter(r => !r.isTotal);
    plotAndResize(el2d, rows.map((s, i) => ({
      x: years, y: s.values, name: shortName(s.label, 30), type: 'bar',
      marker: { color: i === 0 ? '#6e1628' : i === 2 ? '#1b5e3a' : PALETTE[(i + 2) % PALETTE.length] },
      hovertemplate: `<b>${s.label}</b><br>%{x}: S/ %{y:,.1f} M<extra></extra>`
    })), baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f' }
    }));
  }
}

// =========================================================
// SUBTAB 4: ACTIVIDAD 5000155 (EN MILES DE S/)
// =========================================================
function renderActividadCharts(filters) {
  const { mode, metric, years } = filters;

  // 2e PIM vs Devengado (miles de S/) — leído desde 'Actividad elegida: evolución'
  const el2e = document.getElementById('plot-2e-act');
  if (el2e) {
    const evol = getBlock('2e_Actividad', 'Actividad elegida: evolución');
    const piaRow = evol.find(r => r.label.startsWith('PIA'));
    const pimRow = evol.find(r => r.label.startsWith('PIM (S/)'));
    const devRow = evol.find(r => r.label.startsWith('Devengado (S/)'));
    const avRow  = evol.find(r => r.label.startsWith('Avance'));

    const scaleFn = (row, y) => {
      const raw = row?.values[y];
      if (raw === null || raw === undefined) return null;
      const val = mode === 'real' ? (raw / getDeflactor(y)) * 100 : raw;
      return val / 1000; // miles de S/
    };

    const piaVals = years.map(y => scaleFn(piaRow, y));
    const pimVals = years.map(y => scaleFn(pimRow, y));
    const devVals = years.map(y => scaleFn(devRow, y));
    const avVals  = years.map(y => (avRow?.values[y] || 0) * 100);

    plotAndResize(el2e, [
      {
        x: years, y: piaVals,
        text: fmtLabels(piaVals, 1), textposition: 'outside', textfont: { size: 10, color: '#8c6008' },
        name: 'PIA (miles S/)', type: 'bar', marker: { color: '#c58b16' },
        hovertemplate: '<b>PIA</b><br>%{x}: S/ %{y:,.1f} mil<extra></extra>'
      },
      {
        x: years, y: pimVals,
        text: fmtLabels(pimVals, 1), textposition: 'outside', textfont: { size: 10, color: '#6e1628' },
        name: 'PIM (miles S/)', type: 'bar', marker: { color: '#6e1628' },
        hovertemplate: '<b>PIM</b><br>%{x}: S/ %{y:,.1f} mil<extra></extra>'
      },
      {
        x: years, y: devVals,
        text: fmtLabels(devVals, 1), textposition: 'outside', textfont: { size: 10, color: '#1b5e3a' },
        name: 'Devengado (miles S/)', type: 'bar', marker: { color: '#1b5e3a' },
        hovertemplate: '<b>Devengado</b><br>%{x}: S/ %{y:,.1f} mil<extra></extra>'
      },
      {
        x: years, y: avVals,
        text: fmtLabels(avVals, 1, '%'), textposition: 'top center', textfont: { size: 10.5, color: '#2a5b7c' },
        name: 'Avance (%)', type: 'scatter', mode: 'lines+markers+text', yaxis: 'y2',
        line: { color: '#2a5b7c', width: 3, shape: 'spline', smoothing: 0.8 }, marker: { size: 8 },
        hovertemplate: '<b>Avance</b><br>%{x}: %{y:.1f}%<extra></extra>'
      }
    ], baseLayout({
      barmode: 'group',
      yaxis: { title: unitLabel(mode, 'K'), gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, 820] },
      yaxis2: { title: 'Avance (%)', overlaying: 'y', side: 'right', range: [0, 118], showgrid: false, ticksuffix: '%' },
      margin: { t: 36, r: 58, b: 52, l: 64 }
    }));
  }

  // 2f Genérica Actividad 5000155 (miles de S/)
  const el2f = document.getElementById('plot-2f-gen');
  if (el2f) {
    const rows = getSeriesValues('2f_Act_Generica', metric, mode, years, 1000).filter(r => !r.isTotal);
    plotAndResize(el2f, rows.map((s, i) => ({
      x: years, y: s.values, name: shortName(s.label, 28), type: 'bar',
      text: fmtLabels(s.values, 1), textposition: 'inside', textfont: { size: 10.5, color: '#fff' },
      marker: { color: i === 0 ? '#6e1628' : '#1b5e3a' },
      hovertemplate: `<b>${s.label}</b><br>%{x}: S/ %{y:,.1f} mil<extra></extra>`
    })), baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode, 'K')}`, gridcolor: '#f0ecee', tickformat: ',.0f' }
    }));
  }

  // 2g Fuente Actividad 5000155 (miles de S/)
  const el2g = document.getElementById('plot-2g-fuente');
  if (el2g) {
    const rows = getSeriesValues('2g_Act_Fuente', metric, mode, years, 1000)
      .filter(r => !r.isTotal && r.values.some(v => v && v > 0));
    plotAndResize(el2g, rows.map((s, i) => ({
      x: years, y: s.values, name: shortName(s.label, 30), type: 'bar',
      text: fmtLabels(s.values, 1), textposition: 'outside', textfont: { size: 10.5, color: '#1b5e3a' },
      marker: { color: i === 0 ? '#1b5e3a' : PALETTE[(i + 1) % PALETTE.length] },
      hovertemplate: `<b>${s.label}</b><br>%{x}: S/ %{y:,.1f} mil<extra></extra>`
    })), baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode, 'K')}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, 800] }
    }));
  }
}
