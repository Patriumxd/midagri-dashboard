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
  '#6c757d', // Gris neutro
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

function shortLabel(row) {
  const lbl = row.label || '';
  const key = row.key || '';

  // Pliegos (Sector 13)
  if (lbl.startsWith('013 ')) return '013 MIDAGRI';
  if (lbl.startsWith('018 ')) return '018 Agromercado';
  if (lbl.startsWith('160 ')) return '160 SENASA';
  if (lbl.startsWith('163 ')) return '163 INIA';
  if (lbl.startsWith('164 ')) return '164 ANA';
  if (lbl.startsWith('165 ')) return '165 SERFOR';

  // Categorías × Tipo de Gasto (1.d)
  if (lbl.includes(' - capital') || lbl.includes(' - corriente')) {
    const suffix = lbl.includes(' - capital') ? 'Cap.' : 'Corr.';
    if (lbl.startsWith('0042 ')) return `0042 Rec. Hídricos - ${suffix}`;
    if (lbl.startsWith('0068 ')) return `0068 Desastres - ${suffix}`;
    if (lbl.startsWith('0089 ')) return `0089 Suelos - ${suffix}`;
    if (lbl.startsWith('0121 ')) return `0121 Articulación - ${suffix}`;
    if (lbl.startsWith('0130 ')) return `0130 Forestal - ${suffix}`;
    if (lbl.startsWith('9001 ')) return `9001 Acc. Centrales - ${suffix}`;
    if (lbl.startsWith('9002 ')) return `9002 APNOP - ${suffix}`;
  }

  // Categorías (1.a / 1.d.2)
  if (lbl.startsWith('0042 ')) return '0042 Rec. Hídricos';
  if (lbl.startsWith('0068 ')) return '0068 Desastres';
  if (lbl.startsWith('0089 ')) return '0089 Suelos';
  if (lbl.startsWith('0121 ')) return '0121 Articulación';
  if (lbl.startsWith('0130 ')) return '0130 Forestal';
  if (lbl.startsWith('9001 ')) return '9001 Acc. Centrales';
  if (lbl.startsWith('9002 ')) return '9002 APNOP';

  // Productos PP 0042
  if (lbl.startsWith('3000001 ')) return '3000001 Acc. Comunes';
  if (lbl.startsWith('3000528 ')) return '3000528 Prod. Agrarios';
  if (lbl.startsWith('3000783 ')) return '3000783 Prof. GORE/GL';
  if (lbl.toLowerCase().includes('proyecto')) return 'Proyectos Inv. (AP−A)';

  // Genéricas
  if (lbl.startsWith('2.1 ')) return '2.1 Personal';
  if (lbl.startsWith('2.2 ')) return '2.2 Pensiones';
  if (lbl.startsWith('2.3 ')) return '2.3 Bienes y Serv.';
  if (lbl.startsWith('2.4 ')) {
    if (lbl.includes('(corriente)') || key.includes('5-24')) return '2.4 Donac. (Corr.)';
    if (lbl.includes('(capital)') || key.includes('6-24')) return '2.4 Donac. (Cap.)';
    return '2.4 Donac. y Transf.';
  }
  if (lbl.startsWith('2.5 ')) {
    if (lbl.includes('(capital)') || key.includes('6-25')) return '2.5 Otros (Cap.)';
    return '2.5 Otros (Corr.)';
  }
  if (lbl.startsWith('2.6 ')) return '2.6 Activos No Fin.';
  if (lbl.startsWith('2.7 ')) return '2.7 Activos Fin.';

  // Fuentes de financiamiento
  if (lbl.startsWith('ROOC ')) return 'ROOC';
  if (lbl.startsWith('RO ')) return 'RO';
  if (lbl.startsWith('RDR ')) return 'RDR';
  if (lbl.startsWith('DyT ')) return 'DyT';
  if (lbl.startsWith('RD ')) return 'RD';

  return lbl.length > 26 ? lbl.slice(0, 25) + '…' : lbl;
}

function stackedTotals(years, rows) {
  return years.map((_, yi) =>
    rows.reduce((acc, r) => acc + (r.values[yi] || 0), 0)
  );
}

function makeTotalTrace(years, totals, decimals = 0) {
  return {
    x: [...years],
    y: totals,
    text: totals.map(v =>
      v.toLocaleString('es-PE', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    ),
    textposition: 'top center',
    textfont: { size: 11, color: '#1a1618', family: 'Outfit, sans-serif' },
    mode: 'text',
    type: 'scatter',
    showlegend: false,
    hoverinfo: 'skip',
  };
}

function baseLayout(overrides = {}) {
  return Object.assign({
    font: { family: 'Outfit, sans-serif', color: '#1a1618', size: 12 },
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    bargap: 0.28,
    bargroupgap: 0.12,
    margin: { t: 36, r: 24, b: 56, l: 64 },
    hovermode: 'x unified',
    hoverlabel: {
      bgcolor: '#ffffff',
      bordercolor: '#e8e3e6',
      font: { family: 'Outfit, sans-serif', size: 12, color: '#1a1618' },
    },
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
        name: 'PIM Nominal',
        type: 'bar',
        marker: { color: '#6e1628' },
        hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>',
      },
      {
        x: [...xLabels],
        y: [...real.values],
        name: 'PIM Real (2021)',
        type: 'scatter',
        mode: 'lines+markers',
        line: { color: '#1b5e3a', width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8, color: '#1b5e3a' },
        hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>',
      },
      {
        x: [...xLabels],
        y: [...dev.values],
        name: 'Devengado',
        type: 'scatter',
        mode: 'lines+markers',
        line: { color: '#c58b16', width: 2.8, dash: 'dot', shape: 'spline', smoothing: 0.8 },
        marker: { size: 7, color: '#c58b16' },
        hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>',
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
        x: [...ALL_YEARS], y: pp0042.values, name: 'PP 0042 Rec. Hídricos',
        type: 'scatter', mode: 'lines+markers+text',
        text: fmtLabels(pp0042.values, 0), textposition: 'top center', textfont: { size: 10, color: '#1b5e3a' },
        line: { color: '#1b5e3a', width: 3, shape: 'spline', smoothing: 0.8 }, marker: { size: 8 },
        hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>',
      },
      {
        x: [...ALL_YEARS], y: pp0068.values, name: 'PP 0068 Desastres',
        type: 'scatter', mode: 'lines+markers+text',
        text: fmtLabels(pp0068.values, 0), textposition: 'top center', textfont: { size: 10, color: '#b3263a' },
        line: { color: '#b3263a', width: 3, shape: 'spline', smoothing: 0.8 }, marker: { size: 8 },
        hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>',
      },
      {
        x: [...ALL_YEARS], y: pp0121.values, name: 'PP 0121 Articulación',
        type: 'scatter', mode: 'lines+markers',
        line: { color: '#c58b16', width: 2.5, dash: 'dash', shape: 'spline', smoothing: 0.8 }, marker: { size: 7 },
        hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>',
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
    const totals = stackedTotals(years, series);
    const maxTot = Math.max(...totals, 100);
    const traces = series.map((s, idx) => ({
      x: [...years],
      y: s.values,
      name: shortLabel(s),
      type: 'bar',
      marker: { color: PALETTE[idx % PALETTE.length] },
      hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>'
    }));
    traces.push(makeTotalTrace(years, totals, 0));

    plotAndResize(el1, traces, baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, maxTot * 1.16] }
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
        x: [...years],
        y: estVals,
        text: fmtLabels(estVals, 1, '%'),
        textposition: 'bottom center',
        textfont: { size: 10.5, color: '#6e1628' },
        name: 'Part. Pliego 013',
        type: 'scatter', mode: 'lines+markers+text',
        fill: 'tozeroy',
        fillcolor: 'rgba(110, 22, 40, 0.08)',
        line: { color: '#6e1628', width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8 },
        hovertemplate: '%{fullData.name}: %{y:.1f}%<extra></extra>'
      },
      {
        x: [...years],
        y: av013Vals,
        text: fmtLabels(av013Vals, 1, '%'),
        textposition: 'top center',
        textfont: { size: 10, color: '#1b5e3a' },
        name: 'Avance Pliego 013',
        type: 'scatter', mode: 'lines+markers+text',
        line: { color: '#1b5e3a', width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8 },
        hovertemplate: '%{fullData.name}: %{y:.1f}%<extra></extra>'
      },
      {
        x: [...years],
        y: avTotVals,
        name: 'Avance Sector 13',
        type: 'scatter', mode: 'lines+markers',
        line: { color: '#c58b16', width: 2.5, dash: 'dot', shape: 'spline', smoothing: 0.8 },
        marker: { size: 7 },
        hovertemplate: '%{fullData.name}: %{y:.1f}%<extra></extra>'
      }
    ], baseLayout({
      yaxis: { title: 'Porcentaje (%)', range: [0, 114], gridcolor: '#f0ecee', ticksuffix: '%' }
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
    const totals = stackedTotals(years, rows);
    const maxTot = Math.max(...totals, 100);
    const traces = rows.map((s, i) => ({
      x: [...years], y: s.values, name: shortLabel(s), type: 'bar',
      marker: { color: PALETTE[i % PALETTE.length] },
      hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>'
    }));
    traces.push(makeTotalTrace(years, totals, 0));

    plotAndResize(el1a, traces, baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, maxTot * 1.16] }
    }));
  }

  // 1b Corriente vs Capital
  const el1b = document.getElementById('plot-1b-tg');
  if (el1b) {
    const rows = getSeriesValues('1b_TipoGasto', metric, mode, years, 1e6).filter(r => !r.isTotal);
    const est = getBlock('1b_TipoGasto', 'Estructura del PIM');
    const corrEst = est.find(r => r.label.toLowerCase().includes('corriente'));
    const totals = stackedTotals(years, rows);
    const maxTot = Math.max(...totals, 100);

    const traces = rows.map((s, i) => ({
      x: [...years], y: s.values, name: s.label, type: 'bar',
      text: fmtLabels(s.values, 0), textposition: 'inside', textfont: { size: 10.5, color: '#fff' },
      marker: { color: i === 0 ? '#6e1628' : '#1b5e3a' },
      hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>'
    }));

    if (corrEst) {
      const rigVals = years.map(y => (corrEst.values[y] || 0) * 100);
      traces.push({
        x: [...years],
        y: rigVals,
        text: fmtLabels(rigVals, 1, '%'),
        textposition: 'top center',
        textfont: { size: 10.5, color: '#8c6008' },
        name: 'Rigidez (% Corriente)',
        type: 'scatter', mode: 'lines+markers+text',
        yaxis: 'y2',
        line: { color: '#c58b16', width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8 },
        hovertemplate: '%{fullData.name}: %{y:.1f}%<extra></extra>'
      });
    }

    plotAndResize(el1b, traces, baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, maxTot * 1.14] },
      yaxis2: {
        title: '% Rigidez', overlaying: 'y', side: 'right',
        range: [0, 110], showgrid: false, ticksuffix: '%'
      },
      margin: { t: 36, r: 58, b: 56, l: 64 }
    }));
  }

  // 1c Genérica de gasto
  const el1c = document.getElementById('plot-1c-gen');
  if (el1c) {
    const rows = getSeriesValues('1c_Generica', metric, mode, years, 1e6).filter(r => !r.isTotal);
    const totals = stackedTotals(years, rows);
    const maxTot = Math.max(...totals, 100);
    const traces = rows.map((s, i) => ({
      x: [...years], y: s.values, name: shortLabel(s), type: 'bar',
      marker: { color: PALETTE[i % PALETTE.length] },
      hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>'
    }));
    traces.push(makeTotalTrace(years, totals, 0));

    plotAndResize(el1c, traces, baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, maxTot * 1.16] }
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
        x: [...years],
        y: s.values,
        name: shortLabel(s),
        type: 'bar',
        marker: { color: colorByLabel[lbl] || '#888' },
        hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>'
      });
    });

    const totals = stackedTotals(years, rows);
    const maxTot = Math.max(...totals, 100);
    traces.push(makeTotalTrace(years, totals, 0));

    plotAndResize(el1dStack, traces, baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, maxTot * 1.16] },
      legend: { orientation: 'h', y: -0.26, x: 0.5, xanchor: 'center', font: { size: 10.5 } },
      margin: { t: 36, r: 20, b: 96, l: 64 }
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
        x: [...years],
        y: vals,
        text: textArr,
        textposition: code === '0068' ? 'bottom right' : 'middle right',
        textfont: { size: 10.5, color: catColors[code] || PALETTE[i % PALETTE.length] },
        name: shortLabel(r),
        type: 'scatter',
        mode: showEndLabel ? 'lines+markers+text' : 'lines+markers',
        line: { color: catColors[code] || PALETTE[i % PALETTE.length], width: 2.6, shape: 'spline', smoothing: 0.8 },
        marker: { size: 7 },
        hovertemplate: '%{fullData.name}: %{y:.1f}%<extra></extra>'
      };
    });

    const capEst = getBlock('1b_TipoGasto', 'Estructura del PIM')
      .find(r => r.label.toLowerCase().includes('capital'));
    if (capEst) {
      const totVals = years.map(y => (capEst.values[y] || 0) * 100);
      traces.push({
        x: [...years],
        y: totVals,
        text: years.map((y, idx) => y === lastYr ? `${totVals[idx].toFixed(1)}%` : ''),
        textposition: 'middle right',
        textfont: { size: 10.5, color: '#1a1618' },
        name: 'Total Pliego 013',
        type: 'scatter',
        mode: 'lines+markers+text',
        line: { color: '#1a1618', width: 3, dash: 'dash', shape: 'spline', smoothing: 0.8 },
        marker: { size: 8, symbol: 'square', color: '#1a1618' },
        hovertemplate: '%{fullData.name}: %{y:.1f}%<extra></extra>'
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
        x: [...years], y: s.values, name: shortLabel(s),
        text: fmtLabels(s.values, 2), textposition: 'top center', textfont: { size: 10 },
        type: 'scatter', mode: 'lines+markers+text',
        line: { color: PALETTE[i % PALETTE.length], width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8 },
        hovertemplate: '%{fullData.name}: S/ %{y:,.2f} M<extra></extra>'
      })), baseLayout({
        yaxis: { title: `Productos Operativos — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.2f' }
      }));
    } else {
      const traces = [];
      if (proy) {
        traces.push({
          x: [...years], y: proy.values, name: 'Proyectos Inv. (>96%)',
          text: fmtLabels(proy.values, 0), textposition: 'outside', textfont: { size: 10.5, color: '#1b5e3a' },
          type: 'bar', marker: { color: '#1b5e3a' },
          hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>'
        });
      }
      const opsTotal = years.map((_, idx) => ops.reduce((acc, o) => acc + (o.values[idx] || 0), 0));
      traces.push({
        x: [...years], y: opsTotal, name: 'Prod. Operativos (eje der.)',
        text: fmtLabels(opsTotal, 1), textposition: 'top center', textfont: { size: 10, color: '#6e1628' },
        type: 'scatter', mode: 'lines+markers+text', yaxis: 'y2',
        line: { color: '#6e1628', width: 3, shape: 'spline', smoothing: 0.8 },
        marker: { size: 8 },
        hovertemplate: '%{fullData.name}: S/ %{y:,.2f} M<extra></extra>'
      });

      plotAndResize(el2a, traces, baseLayout({
        yaxis: { title: `Proyectos — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, 820] },
        yaxis2: { title: 'Productos operativos (M S/)', overlaying: 'y', side: 'right', showgrid: false, range: [0, 28] },
        margin: { t: 36, r: 62, b: 56, l: 64 }
      }));
    }
  }

  // 2a Avance de ejecución por producto
  const el2aAv = document.getElementById('plot-2a-av');
  if (el2aAv) {
    const rows = getBlock('2a_PP_Producto', 'Avance de ejecución').filter(r => !r.is_total);
    plotAndResize(el2aAv, rows.map((r, i) => ({
      x: [...years],
      y: years.map(y => (r.values[y] || 0) * 100),
      name: shortLabel(r),
      type: 'scatter', mode: 'lines+markers',
      line: { color: PALETTE[i % PALETTE.length], width: 3, shape: 'spline', smoothing: 0.8 },
      marker: { size: 8 },
      hovertemplate: '%{fullData.name}: %{y:.1f}%<extra></extra>'
    })), baseLayout({
      yaxis: { title: 'Avance (Devengado / PIM %)', range: [0, 112], gridcolor: '#f0ecee', ticksuffix: '%' }
    }));
  }

  // 2c Genérica PP 0042
  const el2c = document.getElementById('plot-2c-gen');
  if (el2c) {
    const rows = getSeriesValues('2c_PP_Generica', metric, mode, years, 1e6).filter(r => !r.isTotal);
    const totals = stackedTotals(years, rows);
    const maxTot = Math.max(...totals, 100);
    const traces = rows.map((s, i) => ({
      x: [...years], y: s.values, name: shortLabel(s), type: 'bar',
      marker: { color: PALETTE[i % PALETTE.length] },
      hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>'
    }));
    traces.push(makeTotalTrace(years, totals, 0));

    plotAndResize(el2c, traces, baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, maxTot * 1.16] }
    }));
  }

  // 2d Fuentes de financiamiento (RO vs ROOC)
  const el2d = document.getElementById('plot-2d-fuente');
  if (el2d) {
    const rows = getSeriesValues('2d_PP_Fuente', metric, mode, years, 1e6).filter(r => !r.isTotal);
    const totals = stackedTotals(years, rows);
    const maxTot = Math.max(...totals, 100);
    const traces = rows.map((s, i) => ({
      x: [...years], y: s.values, name: shortLabel(s), type: 'bar',
      marker: { color: i === 0 ? '#6e1628' : i === 2 ? '#1b5e3a' : PALETTE[(i + 2) % PALETTE.length] },
      hovertemplate: '%{fullData.name}: S/ %{y:,.1f} M<extra></extra>'
    }));
    traces.push(makeTotalTrace(years, totals, 0));

    plotAndResize(el2d, traces, baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode)}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, maxTot * 1.16] }
    }));
  }
}

// =========================================================
// SUBTAB 4: ACTIVIDAD 5000155 (EN MILES DE S/)
// =========================================================
function renderActividadCharts(filters) {
  const { mode, metric, years } = filters;

  // 2e PIM vs Devengado (miles de S/)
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
      return val / 1000;
    };

    const piaVals = years.map(y => scaleFn(piaRow, y));
    const pimVals = years.map(y => scaleFn(pimRow, y));
    const devVals = years.map(y => scaleFn(devRow, y));
    const avVals  = years.map(y => (avRow?.values[y] || 0) * 100);

    plotAndResize(el2e, [
      {
        x: [...years], y: piaVals,
        text: fmtLabels(piaVals, 1), textposition: 'outside', textfont: { size: 10, color: '#8c6008' },
        name: 'PIA', type: 'bar', marker: { color: '#c58b16' },
        hovertemplate: '%{fullData.name}: S/ %{y:,.1f} mil<extra></extra>'
      },
      {
        x: [...years], y: pimVals,
        text: fmtLabels(pimVals, 1), textposition: 'outside', textfont: { size: 10, color: '#6e1628' },
        name: 'PIM', type: 'bar', marker: { color: '#6e1628' },
        hovertemplate: '%{fullData.name}: S/ %{y:,.1f} mil<extra></extra>'
      },
      {
        x: [...years], y: devVals,
        text: fmtLabels(devVals, 1), textposition: 'outside', textfont: { size: 10, color: '#1b5e3a' },
        name: 'Devengado', type: 'bar', marker: { color: '#1b5e3a' },
        hovertemplate: '%{fullData.name}: S/ %{y:,.1f} mil<extra></extra>'
      },
      {
        x: [...years], y: avVals,
        text: fmtLabels(avVals, 1, '%'), textposition: 'top center', textfont: { size: 10.5, color: '#2a5b7c' },
        name: 'Avance (%)', type: 'scatter', mode: 'lines+markers+text', yaxis: 'y2',
        line: { color: '#2a5b7c', width: 3, shape: 'spline', smoothing: 0.8 }, marker: { size: 8 },
        hovertemplate: '%{fullData.name}: %{y:.1f}%<extra></extra>'
      }
    ], baseLayout({
      barmode: 'group',
      yaxis: { title: unitLabel(mode, 'K'), gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, 820] },
      yaxis2: { title: 'Avance (%)', overlaying: 'y', side: 'right', range: [0, 118], showgrid: false, ticksuffix: '%' },
      margin: { t: 36, r: 58, b: 56, l: 64 }
    }));
  }

  // 2f Genérica Actividad 5000155 (miles de S/)
  const el2f = document.getElementById('plot-2f-gen');
  if (el2f) {
    const rows = getSeriesValues('2f_Act_Generica', metric, mode, years, 1000).filter(r => !r.isTotal);
    const totals = stackedTotals(years, rows);
    const maxTot = Math.max(...totals, 100);
    const traces = rows.map((s, i) => ({
      x: [...years], y: s.values, name: shortLabel(s), type: 'bar',
      text: fmtLabels(s.values, 1), textposition: 'inside', textfont: { size: 10.5, color: '#fff' },
      marker: { color: i === 0 ? '#6e1628' : '#1b5e3a' },
      hovertemplate: '%{fullData.name}: S/ %{y:,.1f} mil<extra></extra>'
    }));
    traces.push(makeTotalTrace(years, totals, 1));

    plotAndResize(el2f, traces, baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode, 'K')}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, maxTot * 1.18] }
    }));
  }

  // 2g Fuente Actividad 5000155 (miles de S/)
  const el2g = document.getElementById('plot-2g-fuente');
  if (el2g) {
    const rows = getSeriesValues('2g_Act_Fuente', metric, mode, years, 1000)
      .filter(r => !r.isTotal && r.values.some(v => v && v > 0));
    plotAndResize(el2g, rows.map((s, i) => ({
      x: [...years], y: s.values, name: shortLabel(s), type: 'bar',
      text: fmtLabels(s.values, 1), textposition: 'outside', textfont: { size: 10.5, color: '#1b5e3a' },
      marker: { color: i === 0 ? '#1b5e3a' : PALETTE[(i + 1) % PALETTE.length] },
      hovertemplate: '%{fullData.name}: S/ %{y:,.1f} mil<extra></extra>'
    })), baseLayout({
      barmode: 'stack',
      yaxis: { title: `${metric} — ${unitLabel(mode, 'K')}`, gridcolor: '#f0ecee', tickformat: ',.0f', range: [0, 820] }
    }));
  }
}
