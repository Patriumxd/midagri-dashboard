// app.js — SPA Router y Vistas Editoriales (MIDAGRI & PP 0042)

const state = {
  route: 'inicio',
  lastRoute: null,
  subtab: 1,          // 1: 0. Sector 13, 2: 1. Pliego 013, 3: 2. PP 0042, 4: 2e-2g Act. 5000155
  mode: 'nominal',    // 'nominal' | 'real'
  metric: 'PIM',      // 'PIA' | 'PIM' | 'Devengado'
  yearsMode: '21-26', // '21-26' | '21-25'
  prodView: 'conjunta', // 'conjunta' | 'operativos'
  hallazgoFilter: 'todos',
  explorerSheet: '0_Sector',
  explorerBlock: 'PIM (S/)',
};

const ROUTES = ['inicio', 'resumen', 'analisis', 'hallazgos', 'metodologia', 'equipo'];

const TEAM = {
  university: 'Universidad Nacional Mayor de San Marcos — Facultad de Ciencias Económicas',
  course: 'Finanzas Públicas (Semestre VIII)',
  teacher: 'Mg. Alex Sandher Quillilli Bonilla',
  students: [
    'Fred Aybar Santiago Rodríguez',
    'Pablo Juliano Paredes Sosa',
    'Ariana Flores Córdova',
    'Darling Allison Mamani Esteban',
    'Juan Pablo Vivanco Audante',
    'Luis Enrique Mori Auccahuaqui'
  ]
};

function getYears() {
  return state.yearsMode === '21-25'
    ? ['2021', '2022', '2023', '2024', '2025']
    : ['2021', '2022', '2023', '2024', '2025', '2026'];
}

function fmtNum(val, decimals = 1) {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  return val.toLocaleString('es-PE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function fmtPct(val) {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  return (val * 100).toFixed(1) + '%';
}

function footerNav(prevRoute, prevLabel, nextRoute, nextLabel) {
  return `
    <footer class="footer-nav">
      <div>
        <strong>${TEAM.university}</strong> &middot; ${TEAM.course} &middot; Docente: ${TEAM.teacher}<br/>
        <span>Integrantes: ${TEAM.students.join(' · ')}</span><br/>
        <span>Fuente: MEF Consulta Amigable (corte 14/11/2026) &middot; IPC Lima BCRP (PN38705PM, 2021=100).</span>
      </div>
      <div class="footer-links">
        ${prevRoute ? `<a href="#${prevRoute}">← ${prevLabel}</a>` : ''}
        ${nextRoute ? `<a href="#${nextRoute}">${nextLabel} →</a>` : ''}
      </div>
    </footer>
  `;
}

// =========================================================
// 1. PORTADA (#inicio)
// =========================================================
function renderInicio() {
  return `
    <section class="cover-wrap fade-in">
      <div class="cover-card">
        <div class="cover-badge">${TEAM.university}</div>
        <h1 class="cover-h1">
          Análisis Presupuestal Integral del Sector 13, Pliego 013 (MIDAGRI) y Programa Presupuestal 0042 (2021–2026)
        </h1>
        <p class="cover-sub">
          Evaluación de la asignación, modificación y ejecución del gasto público agrario e hídrico
          en soles corrientes y reales de 2021, a partir de 586 registros oficiales del MEF y el IPC del BCRP.
        </p>

        <div class="cover-meta">
          <span><strong>Cobertura:</strong> 2021 – 2026 (corte 14/11/2026)</span>
          <span><strong>Ámbito:</strong> Sector 13 &middot; Pliego 013 &middot; PP 0042 &middot; Act. 5000155</span>
          <span><strong>Fecha:</strong> Lima, Diciembre de 2026</span>
        </div>

        <div class="cover-credits">
          <div class="cover-credits-head">
            <span><strong>Curso:</strong> ${TEAM.course}</span>
            <span><strong>Docente:</strong> ${TEAM.teacher}</span>
          </div>
          <div style="font-weight: 600; margin-bottom: 6px; color: var(--guinda);">Integrantes del grupo:</div>
          <ol class="cover-authors-list">
            ${TEAM.students.map(s => `<li>${s}</li>`).join('')}
          </ol>
        </div>

        <div class="cover-actions">
          <a href="#resumen" class="btn-primary">Explorar Dashboard →</a>
          <a href="#analisis" class="btn-secondary">Ir a Gráficos Interactivos</a>
          <a href="Trabajo_Final_MIDAGRI.pdf" download class="dl-chip pdf" style="padding: 11px 18px; font-size: 13.5px;">↓ Descargar Informe PDF</a>
        </div>
      </div>
    </section>
  `;
}

// =========================================================
// 2. RESUMEN EJECUTIVO (#resumen)
// =========================================================
function renderResumen() {
  const sec013 = findRowByCode(getBlock('0_Sector', 'PIM (S/)'), '013');
  const sec013Real = findRowByCode(getBlock('0_Sector', 'PIM real'), '013');
  const av013 = findRowByCode(getBlock('0_Sector', 'Avance de ejecución'), '013');
  const est013 = findRowByCode(getBlock('0_Sector', 'Estructura del PIM'), '013');

  const pimVals = ALL_YEARS.map(y => sec013.values[y] / 1e6);
  const maxPim = Math.max(...pimVals);

  return `
    <div class="wrap fade-in">
      <div class="db-head">
        <div>
          <div class="kicker">Resumen Ejecutivo &middot; Sector 13 &amp; Pliego 013</div>
          <h1>¿Creció realmente el presupuesto del MIDAGRI?</h1>
          <p class="db-lead">
            Aunque el PIM nominal del Pliego 013 subió de S/ 2,426.8 M (2021) a S/ 2,871.8 M (2026),
            la inflación erosionó su poder de compra real y las emergencias climáticas desplazaron la inversión hídrica.
          </p>
        </div>
        <div class="controls-bar">
          <a href="#analisis" class="btn-primary" style="padding: 9px 18px; font-size: 13px;">Ver todos los gráficos →</a>
        </div>
      </div>

      <section class="hero4">
        <div>
          <div class="hero-kicker">Hallazgo central &middot; Soles corrientes vs. Soles de 2021</div>
          <h2>El PIM nominal creció <em>+3.4% anual</em>, pero en términos reales cayó <em>−0.9% anual</em>.</h2>
          <p class="hero-desc">
            Al deflactar con el IPC de Lima (2021 = 100), el presupuesto modificado del Pliego 013 pasó de
            <strong>S/ 2,426.8 M</strong> en 2021 a <strong>S/ 2,324.7 M</strong> en 2026. Simultáneamente,
            el PP 0068 (Desastres) saltó a S/ 959.2 M (+39.5% anual), desplazando al PP 0042 de Recursos Hídricos (−5.1% anual).
          </p>
        </div>
        <div class="hero-waffle-box">
          <div class="hero-stat-row">
            <span class="hero-stat-big">S/ 2,871.8 M</span>
            <span class="hero-stat-label">PIM Pliego 013 en 2026</span>
          </div>
          <div class="mini-bars">
            ${ALL_YEARS.map((y, idx) => {
              const h = Math.round((pimVals[idx] / maxPim) * 100);
              return `
                <div class="mini-bar-col">
                  <div class="mini-bar-fill ${y === '2026' ? 'accent' : ''}" style="height: ${h}%;" title="${y}: S/ ${fmtNum(pimVals[idx])} M"></div>
                  <span class="mini-bar-yr">${y.slice(2)}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <section class="kp4 tabular">
        <div class="k4">
          <div class="k4-label">PIM Pliego 013 (2026)</div>
          <div class="k4-val">S/ ${fmtNum(sec013.values['2026'] / 1e6)} M</div>
          <div class="k4-sub">TCPA Nominal 21–26: <strong>${fmtPct(sec013.tcpa)}</strong></div>
        </div>
        <div class="k4 verde">
          <div class="k4-label">PIM Real 2026 (S/ de 2021)</div>
          <div class="k4-val">S/ ${fmtNum(sec013Real.values['2026'] / 1e6)} M</div>
          <div class="k4-sub">TCPA Real 21–26: <strong>${fmtPct(sec013Real.tcpa)}</strong></div>
        </div>
        <div class="k4 oro">
          <div class="k4-label">Peso en Sector 13 (2026)</div>
          <div class="k4-val">${fmtPct(est013.values['2026'])}</div>
          <div class="k4-sub">Rango 2021–2026: 60.6% a 74.5%</div>
        </div>
        <div class="k4 azul">
          <div class="k4-label">Ejecución Dev/PIM (2025)</div>
          <div class="k4-val">${fmtPct(av013.values['2025'])}</div>
          <div class="k4-sub">2026* al 14/11: <strong>${fmtPct(av013.values['2026'])}</strong></div>
        </div>
      </section>

      <div class="grid4">
        <div class="card4 c6">
          <div class="card-head">
            <div>
              <div class="card-kicker">Pliego 013 &middot; Evolución</div>
              <h3 class="card-title">PIM Nominal vs. PIM Real (2021=100)</h3>
            </div>
          </div>
          <p class="card-note">Brecha entre soles corrientes y poder adquisitivo real en millones de S/.</p>
          <div id="plot-resumen-013" class="plot-box"></div>
        </div>

        <div class="card4 c6">
          <div class="card-head">
            <div>
              <div class="card-kicker">Reasignación interna</div>
              <h3 class="card-title">Desplazamiento: PP 0042 vs. PP 0068</h3>
            </div>
          </div>
          <p class="card-note">Crecimiento de atención a desastres frente a la contracción de recursos hídricos.</p>
          <div id="plot-resumen-pp" class="plot-box"></div>
        </div>
      </div>

      ${footerNav('inicio', 'Portada', 'analisis', 'Análisis Presupuestal')}
    </div>
  `;
}

// =========================================================
// 3. ANÁLISIS PRESUPUESTAL (#analisis)
// =========================================================
function getAnalisisSubtabHTML() {
  if (state.subtab === 1) {
    return `
      <div class="grid4">
        <div class="card4 c7">
          <div class="card-head">
            <div>
              <div class="card-kicker">Cuadro 0.1 &middot; Millones de S/</div>
              <h3 class="card-title">Presupuesto del Sector 13 por Pliego</h3>
            </div>
          </div>
          <p class="card-note">Composición de los 6 pliegos: 013 MIDAGRI, 018 Agromercado, 160 SENASA, 163 INIA, 164 ANA y 165 SERFOR.</p>
          <div id="plot-sector-stacked" class="plot-box tall"></div>
        </div>
        <div class="card4 c5">
          <div class="card-head">
            <div>
              <div class="card-kicker">Concentración y Ejecución</div>
              <h3 class="card-title">Participación del Pliego 013 y Avance (%)</h3>
            </div>
          </div>
          <p class="card-note">El Pliego 013 concentra entre 60.6% y 74.5% del PIM sectorial; en 2023 el ANA alcanzó S/ 1,131 M.</p>
          <div id="plot-sector-share" class="plot-box tall"></div>
        </div>
      </div>
    `;
  }
  if (state.subtab === 2) {
    return `
      <div class="grid4">
        <div class="card4 c6">
          <div class="card-head">
            <div>
              <div class="card-kicker">Sección 1.a &middot; Millones de S/</div>
              <h3 class="card-title">Pliego 013 por Categoría Presupuestal</h3>
            </div>
          </div>
          <p class="card-note">PP 0042, PP 0068 (Desastres), PP 0089, PP 0121, PP 0130, Acciones Centrales (9001) y APNOP (9002).</p>
          <div id="plot-1a-cat" class="plot-box"></div>
        </div>
        <div class="card4 c6">
          <div class="card-head">
            <div>
              <div class="card-kicker">Sección 1.b &middot; Rigidez del gasto</div>
              <h3 class="card-title">Gasto Corriente vs. Gasto de Capital</h3>
            </div>
          </div>
          <p class="card-note">El peso del gasto corriente subió de 54.2% (2021) a 75.1% (2026), impulsado por emergencias en PP 0068.</p>
          <div id="plot-1b-tg" class="plot-box"></div>
        </div>
        <div class="card4 c12">
          <div class="card-head">
            <div>
              <div class="card-kicker">Sección 1.c &middot; Clasificador económico</div>
              <h3 class="card-title">Pliego 013 por Genérica de Gasto</h3>
            </div>
          </div>
          <p class="card-note">La genérica 2.3 (Bienes y servicios) se triplicó en 2026 hasta S/ 1,430.5 M; 2.1 (Personal) creció +56.0% anual.</p>
          <div id="plot-1c-gen" class="plot-box"></div>
        </div>
        <div class="card4 c6">
          <div class="card-head">
            <div>
              <div class="card-kicker">Sección 1.d &middot; Gráfico 1.d.1 (Tono oscuro = Capital, claro = Corriente)</div>
              <h3 class="card-title">Pliego 013 por Categoría y Tipo de Gasto</h3>
            </div>
          </div>
          <p class="card-note">14 combinaciones (PP 0039 excluido por PIM nulo). La sustitución hacia emergencias (PP 0068 corriente) explica el giro de composición.</p>
          <div id="plot-1d-stack" class="plot-box tall"></div>
        </div>
        <div class="card4 c6">
          <div class="card-head">
            <div>
              <div class="card-kicker">Sección 1.d &middot; Gráfico 1.d.2 (Capital / PIM de cada categoría)</div>
              <h3 class="card-title">Peso del Gasto de Capital por Categoría (%)</h3>
            </div>
          </div>
          <p class="card-note">El peso del capital en el pliego cayó de <strong>45.8% (2021)</strong> a <strong>24.9% (2026)</strong>; en 2026 destacan 0042 (96%), 0130 (79%) y 0068 (4%).</p>
          <div id="plot-1d-cap" class="plot-box tall"></div>
        </div>
      </div>
    `;
  }
  if (state.subtab === 3) {
    return `
      <div class="grid4">
        <div class="card4 c6">
          <div class="card-head">
            <div>
              <div class="card-kicker">Sección 2.a &middot; Millones de S/</div>
              <h3 class="card-title">Proyectos de Inversión vs. Productos Operativos</h3>
            </div>
            <div class="seg4 verde" id="ctrl-prodview">
              <button type="button" data-pv="conjunta" class="${state.prodView === 'conjunta' ? 'active' : ''}">Vista Conjunta</button>
              <button type="button" data-pv="operativos" class="${state.prodView === 'operativos' ? 'active' : ''}">Detalle Operativos</button>
            </div>
          </div>
          <p class="card-note">
            ${state.prodView === 'operativos'
              ? 'Zoom a los 3 productos operativos: 3000001 (Acciones comunes), 3000528 (Productores agrarios) y 3000783 (Profesionales GORE/GL).'
              : 'Más de 300 proyectos concentran >96% del PIM (eje izq.), frente a S/ 8.1 M acumulados en capacitación (eje der.).'}
          </p>
          <div id="plot-2a-prod" class="plot-box"></div>
        </div>
        <div class="card4 c6">
          <div class="card-head">
            <div>
              <div class="card-kicker">Sección 2.a &middot; Desempeño</div>
              <h3 class="card-title">Avance de Ejecución por Producto (Dev/PIM %)</h3>
            </div>
          </div>
          <p class="card-note">Los proyectos pasaron de 42.2% de avance en 2021 a ~85% en 2024–2025 (68.5% al 14/11/2026).</p>
          <div id="plot-2a-av" class="plot-box"></div>
        </div>
        <div class="card4 c6">
          <div class="card-head">
            <div>
              <div class="card-kicker">Sección 2.c &middot; Clasificador</div>
              <h3 class="card-title">PP 0042 por Genérica de Gasto</h3>
            </div>
          </div>
          <p class="card-note">Dominio de la genérica 2.6 (Activos no financieros: canales, reservorios y presas).</p>
          <div id="plot-2c-gen" class="plot-box"></div>
        </div>
        <div class="card4 c6">
          <div class="card-head">
            <div>
              <div class="card-kicker">Sección 2.d &middot; Transición financiera</div>
              <h3 class="card-title">Fuentes de Financiamiento: RO vs. ROOC</h3>
            </div>
          </div>
          <p class="card-note">ROOC (endeudamiento) cayó de 73.2% (2021) a 15.5% (2026); Recursos Ordinarios subieron de 4.5% a 74.8%.</p>
          <div id="plot-2d-fuente" class="plot-box"></div>
        </div>
      </div>
    `;
  }
  return `
    <div class="grid4">
      <div class="card4 c12">
        <div class="card-head">
          <div>
            <div class="card-kicker">Sección 2.e &middot; Escala en Miles de S/</div>
            <h3 class="card-title">Actividad 5000155: Asistencia Técnica en Prácticas de Riego</h3>
          </div>
        </div>
        <p class="card-note">
          Montos expresados en <strong>miles de S/</strong> para preservar legibilidad. El PIM creció de S/ 300.9 mil (2021) a S/ 676.5 mil (2024) y S/ 472.4 mil (2026*), con ejecuciones &gt;99% entre 2021 y 2024.
        </p>
        <div id="plot-2e-act" class="plot-box tall"></div>
      </div>
      <div class="card4 c6">
        <div class="card-head">
          <div>
            <div class="card-kicker">Sección 2.f &middot; Miles de S/</div>
            <h3 class="card-title">Actividad 5000155 por Genérica de Gasto</h3>
          </div>
        </div>
        <p class="card-note">Transición de 100% Bienes y Servicios (2.3) en 2021–2023 hacia Personal propio (2.1: 77.9% en 2024 y 70.4% en 2026).</p>
        <div id="plot-2f-gen" class="plot-box"></div>
      </div>
      <div class="card4 c6">
        <div class="card-head">
          <div>
            <div class="card-kicker">Sección 2.g &middot; Miles de S/</div>
            <h3 class="card-title">Actividad 5000155 por Fuente de Financiamiento</h3>
          </div>
        </div>
        <p class="card-note">Financiada al 100% por Recursos Ordinarios (RO) del Tesoro Público durante todo el período 2021–2026.</p>
        <div id="plot-2g-fuente" class="plot-box"></div>
      </div>
    </div>
  `;
}

function renderAnalisis() {
  const subtabs = [
    { id: 1, title: '0. Sector 13', sub: '6 Pliegos (0_Sector)' },
    { id: 2, title: '1. Pliego 013 MIDAGRI', sub: 'Categoría, Gasto y Genérica' },
    { id: 3, title: '2. PP 0042 Hídrico', sub: 'Productos y Fuentes' },
    { id: 4, title: '2e–2g. Act. 5000155', sub: 'Asistencia Técnica (miles S/)' },
  ];

  return `
    <div class="wrap fade-in">
      <div class="db-head">
        <div>
          <div class="kicker">Análisis Presupuestal Interactivo &middot; 2021–2026</div>
          <h1>Exploración Multinivel del Gasto Agrario</h1>
          <p class="db-lead">Alterna entre soles corrientes y constantes (2021), etapa presupuestal y período sin perder tu posición de lectura.</p>
        </div>

        <div class="controls-bar">
          <div class="seg4" id="ctrl-mode">
            <button type="button" data-mode="nominal" class="${state.mode === 'nominal' ? 'active' : ''}">S/ Corrientes</button>
            <button type="button" data-mode="real" class="${state.mode === 'real' ? 'active' : ''}">S/ Reales (2021)</button>
          </div>
          <div class="seg4 verde" id="ctrl-metric">
            <button type="button" data-metric="PIA" class="${state.metric === 'PIA' ? 'active' : ''}">PIA</button>
            <button type="button" data-metric="PIM" class="${state.metric === 'PIM' ? 'active' : ''}">PIM</button>
            <button type="button" data-metric="Devengado" class="${state.metric === 'Devengado' ? 'active' : ''}">Devengado</button>
          </div>
          <div class="seg4" id="ctrl-years">
            <button type="button" data-years="21-26" class="${state.yearsMode === '21-26' ? 'active' : ''}">2021–2026*</button>
            <button type="button" data-years="21-25" class="${state.yearsMode === '21-25' ? 'active' : ''}">2021–2025 (Cerrado)</button>
          </div>
        </div>
      </div>

      <div class="rtabs" id="analysis-tabs">
        ${subtabs.map(t => `
          <button type="button" class="rtab ${state.subtab === t.id ? 'active' : ''}" data-subtab="${t.id}">
            <span class="rtab-num">${t.id}</span>
            <div>
              <div class="rtab-title">${t.title}</div>
              <div class="rtab-sub">${t.sub}</div>
            </div>
          </button>
        `).join('')}
      </div>

      <div id="analisis-content">
        ${getAnalisisSubtabHTML()}
      </div>

      ${footerNav('resumen', 'Resumen', 'hallazgos', 'Hallazgos y Recomendaciones')}
    </div>
  `;
}

// =========================================================
// 4. HALLAZGOS Y RECOMENDACIONES (#hallazgos)
// =========================================================
const HALLAZGOS = [
  {
    cat: 'sector',
    tag: 'HALLAZGO 01 · SECTOR 13 & PLIEGO 013',
    status: 'alerta',
    statusText: 'Contracción real −0.9%',
    title: 'Pérdida de capacidad adquisitiva real del presupuesto agrario',
    body: 'Aunque el PIM del Pliego 013 creció en términos nominales (+3.4% anual, de S/ 2,426.8 M a S/ 2,871.8 M), al deflactar por el IPC Lima (2021=100) se registra una contracción real de −0.9% anual (S/ 2,324.7 M en 2026). La inflación también encareció insumos críticos de construcción (cemento, acero, geomembranas).',
    rec: 'Indexar los techos multianuales de inversión hídrica a la variación de costos de construcción agraria para evitar erosión real de metas físicas.'
  },
  {
    cat: 'sector',
    tag: 'HALLAZGO 02 · REASIGNACIÓN INTERNA',
    status: 'alerta',
    statusText: 'PP 0068 +39.5% vs PP 0042 −5.1%',
    title: 'Desplazamiento presupuestal hacia la emergencia climática',
    body: 'El PP 0068 (Reducción de vulnerabilidad y atención de emergencias) aumentó su PIM de S/ 181.6 M (2021) a S/ 959.2 M (2026), elevando el gasto corriente del pliego en bienes y servicios (2.3) y reduciendo el peso del gasto de capital del 45.8% al 24.9%.',
    rec: 'Crear un fondo agrario de mitigación de desastres separado del presupuesto ordinario, para atender emergencias sin sacrificar la inversión estructural en riego.'
  },
  {
    cat: 'pp0042',
    tag: 'HALLAZGO 03 · BRECHA INFRAESTRUCTURA VS PARCELA',
    status: 'alerta',
    statusText: 'S/ 400 en obras por S/ 1 en capacitación',
    title: 'Desbalance entre infraestructura mayor y tecnificación en parcela',
    body: 'El PP 0042 concentra más del 96% de su PIM en más de 300 proyectos de inversión (S/ 3,237 M acumulados), mientras los productos de capacitación (3000528 y 3000783) suman S/ 8.1 M y la Actividad 5000155 recibe menos de S/ 0.7 M anuales. Sin tecnificación parcelaria, las pérdidas de conducción alcanzan hasta 50%.',
    rec: 'Elevar la asignación de asistencia técnica a por lo menos el 5% del PP 0042, asegurando operación y mantenimiento sostenible.'
  },
  {
    cat: 'pp0042',
    tag: 'HALLAZGO 04 · FUENTES DE FINANCIAMIENTO',
    status: 'neutro',
    statusText: 'ROOC 73.2% → 15.5% | RO 4.5% → 74.8%',
    title: 'Riesgo fiscal por transición de crédito externo a recursos ordinarios',
    body: 'En 2021 los Recursos por Operaciones Oficiales de Crédito (ROOC) financiaban el 73.2% del PP 0042 (BID, Banco Mundial). Para 2026 retrocedieron al 15.5%, mientras los Recursos Ordinarios (RO) subieron al 74.8%, trasladando la vulnerabilidad del ciclo de recaudación fiscal a proyectos multianuales.',
    rec: 'Evaluar nuevas operaciones de endeudamiento multilateral verde (créditos climáticos CAF/BID) con tasas concesionales para irrigación tecnificada.'
  },
  {
    cat: 'politica',
    tag: 'HALLAZGO 05 · EFICIENCIA DE EJECUCIÓN',
    status: 'positivo',
    statusText: 'Avance capital: 42.2% → ~85%',
    title: 'Mejora sostenida en la ejecución del gasto de capital',
    body: 'La ejecución de proyectos de inversión del PP 0042 pasó de un rezago crítico de 42.2% en 2021 (S/ 401 M sin ejecutar) a 90.4% en 2023 y ~85% en 2024–2025. En la Actividad 5000155, la ejecución superó el 99% entre 2021 y 2024.',
    rec: 'Institucionalizar contratos estandarizados tipo NEC y oficinas PMO en unidades ejecutoras (PSI, Agro Rural, PEBLT) para consolidar este avance y reducir arbitrajes.'
  },
  {
    cat: 'politica',
    tag: 'HALLAZGO 06 · FORMALIZACIÓN DE EQUIPO TÉCNICO',
    status: 'positivo',
    statusText: 'Genérica 2.1: +56.0% anual en Pliego 013',
    title: 'Consolidación de personal técnico propio en pliego y actividad',
    body: 'A partir de 2024 se observa un salto en la genérica 2.1 (Personal y Obligaciones Sociales) tanto en el Pliego 013 (de S/ 27 M a S/ 249.8 M en 2026) como en la Actividad 5000155 (77.9% en 2024 y 70.4% en 2026), reflejando incorporación de personal técnico propio.',
    rec: 'Vincular la estabilidad de planilla técnica con metas de cobertura de hectáreas bajo riego tecnificado.'
  }
];

function getHallazgosHTML() {
  const filtered = state.hallazgoFilter === 'todos'
    ? HALLAZGOS
    : HALLAZGOS.filter(h => h.cat === state.hallazgoFilter);

  return filtered.map(h => `
    <article class="hr4 ${h.status === 'positivo' ? 'verde' : h.status === 'neutro' ? 'oro' : ''}">
      <div class="hr4-top">
        <span class="hr4-tag">${h.tag}</span>
        <span class="pill-status ${h.status}">${h.statusText}</span>
      </div>
      <h3>${h.title}</h3>
      <p>${h.body}</p>
      <div class="hr4-rec"><strong>Política sugerida:</strong> ${h.rec}</div>
    </article>
  `).join('');
}

function renderHallazgos() {
  return `
    <div class="wrap fade-in">
      <div class="db-head">
        <div>
          <div class="kicker">Síntesis Analítica &middot; Pág. 22 del Informe</div>
          <h1>Hallazgos y Recomendaciones de Política</h1>
          <p class="db-lead">Principales conclusiones presupuestales y propuestas de reforma para el Sector 13 y el PP 0042.</p>
        </div>

        <div class="seg4" id="ctrl-hallazgos">
          <button type="button" data-hf="todos" class="${state.hallazgoFilter === 'todos' ? 'active' : ''}">Todos (${HALLAZGOS.length})</button>
          <button type="button" data-hf="sector" class="${state.hallazgoFilter === 'sector' ? 'active' : ''}">Sector y Pliego</button>
          <button type="button" data-hf="pp0042" class="${state.hallazgoFilter === 'pp0042' ? 'active' : ''}">PP 0042</button>
          <button type="button" data-hf="politica" class="${state.hallazgoFilter === 'politica' ? 'active' : ''}">Gestión y Política</button>
        </div>
      </div>

      <div class="hr-grid" id="hallazgos-content">
        ${getHallazgosHTML()}
      </div>

      ${footerNav('analisis', 'Análisis Presupuestal', 'metodologia', 'Metodología y Datos')}
    </div>
  `;
}

// =========================================================
// 5. METODOLOGÍA Y EXPLORADOR DE DATOS (#metodologia)
// =========================================================
function getExplorerTableHTML() {
  const currentSheet = window.MIDAGRI_DATA.sheets[state.explorerSheet];
  const blockNames = Object.keys(currentSheet.blocks);
  if (!blockNames.includes(state.explorerBlock)) {
    state.explorerBlock = blockNames[0];
  }
  const rows = currentSheet.blocks[state.explorerBlock] || [];
  const isPctBlock = state.explorerBlock.includes('Avance') || state.explorerBlock.includes('Estructura') || state.explorerBlock.includes('Variación') || state.explorerBlock.includes('Peso');
  const isActSheet = state.explorerSheet.startsWith('2e') || state.explorerSheet.startsWith('2f') || state.explorerSheet.startsWith('2g');

  return `
    <table class="data-table">
      <thead>
        <tr>
          <th>Concepto</th>
          ${ALL_YEARS.map(y => `<th>${y}</th>`).join('')}
          <th>TCPA</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(r => `
          <tr class="${r.is_total ? 'total-row' : ''}">
            <td>${r.label}</td>
            ${ALL_YEARS.map(y => {
              const v = r.values[y];
              if (v === null || v === undefined) return '<td>—</td>';
              if (isPctBlock) return `<td>${fmtPct(v)}</td>`;
              const scaled = isActSheet ? v / 1000 : v / 1e6;
              return `<td>${fmtNum(scaled, isActSheet ? 1 : 2)}</td>`;
            }).join('')}
            <td>${r.tcpa !== null && r.tcpa !== undefined ? fmtPct(r.tcpa) : '—'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function renderMetodologia() {
  const sheetNames = Object.keys(window.MIDAGRI_DATA.sheets);
  const currentSheet = window.MIDAGRI_DATA.sheets[state.explorerSheet];
  const blockNames = Object.keys(currentSheet.blocks);
  if (!blockNames.includes(state.explorerBlock)) {
    state.explorerBlock = blockNames[0];
  }
  const isActSheet = state.explorerSheet.startsWith('2e') || state.explorerSheet.startsWith('2f') || state.explorerSheet.startsWith('2g');

  return `
    <div class="wrap fade-in">
      <div class="db-head">
        <div>
          <div class="kicker">Transparencia y Reproducibilidad &middot; MEF + BCRP</div>
          <h1>Metodología y Base de Datos</h1>
          <p class="db-lead">586 registros oficiales del MEF (corte 14/11/2026) deflactados con el IPC de Lima Metropolitana (BCRP).</p>
        </div>
        <div class="controls-bar">
          <a href="Trabajo_Final_MIDAGRI.pdf" download class="dl-chip pdf" style="padding: 9px 16px; font-size: 13px;">↓ Descargar Informe PDF</a>
        </div>
      </div>

      <div class="grid4" style="margin-bottom: 24px;">
        <div class="card4 c6">
          <div class="card-kicker">Fuentes y Consideraciones</div>
          <h3 class="card-title">Nota Metodológica</h3>
          <p class="card-note">
            Los datos provienen de <strong>MEF Consulta Amigable</strong> (Gobierno Nacional, Sector 13 Agrario y de Riego), extraídos el 15/11/2026 con actualización al <strong>14/11/2026</strong>.
          </p>
          <ul style="font-size: 13px; color: var(--muted); padding-left: 18px; margin: 8px 0;">
            <li><strong>Año 2026 incompleto:</strong> El devengado llega al 14/11/2026; por ello, la TCPA del PIA y PIM se calcula en 2021–2026 (n=5) y la del Devengado en 2021–2025 (n=4).</li>
            <li><strong>Vistas AP vs. A:</strong> Los proyectos del PP 0042 (&gt;300 obras) se obtienen por diferencia entre la vista Actividades/Proyectos (AP) y Sólo Actividades (A).</li>
            <li><strong>Genéricas 2.4 y 2.5:</strong> Se presentan agregando su componente corriente (prefijo 5) y de capital (prefijo 6).</li>
          </ul>
          <div class="formula-box">
            TCPA(PIA, PIM) = (V<sub>2026</sub> / V<sub>2021</sub>)<sup>1/5</sup> − 1<br/>
            TCPA(Devengado) = (V<sub>2025</sub> / V<sub>2021</sub>)<sup>1/4</sup> − 1<br/>
            Monto Real<sub>2021</sub> = (Monto Nominal<sub>t</sub> / Deflactor<sub>t</sub>) × 100<br/>
            Avance = Devengado / PIM
          </div>
        </div>

        <div class="card4 c6">
          <div class="card-kicker">BCRP &middot; Serie PN38705PM</div>
          <h3 class="card-title">Deflactores IPC Lima Metropolitana (2021 = 100)</h3>
          <p class="card-note">Promedio anual calculado sobre el índice mensual (base dic. 2021 = 100). Para 2026 se usa el promedio enero–octubre.</p>
          <div style="border: 1px solid var(--line); border-radius: var(--radius-md); overflow: hidden;">
            <table class="data-table ipc-table">
              <thead>
                <tr>
                  <th>Año</th>
                  <th>Meses</th>
                  <th>IPC Promedio</th>
                  <th>Deflactor (2021=100)</th>
                </tr>
              </thead>
              <tbody>
                ${window.MIDAGRI_DATA.ipc_annual.map(r => `
                  <tr>
                    <td><strong>${r.anio}${r.anio === 2026 ? '*' : ''}</strong></td>
                    <td>${r.meses}</td>
                    <td>${fmtNum(r.ipc_promedio, 2)}</td>
                    <td><strong>${fmtNum(r.deflactor, 2)}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card4">
        <div class="card-head">
          <div>
            <div class="card-kicker">Explorador de Hojas del Excel</div>
            <h3 class="card-title" id="explorer-title">${currentSheet.title || state.explorerSheet}</h3>
            <p class="card-note" id="explorer-sub" style="margin-bottom: 0;">${currentSheet.subtitle || ''} ${isActSheet ? ' (Montos en miles de S/)' : ' (Montos en millones de S/ o %)'}</p>
          </div>
          <div>
            <select id="explorer-block-select" style="padding: 8px 12px; border-radius: 10px; border: 1px solid var(--line); font-family: var(--display); font-size: 13px;">
              ${blockNames.map(b => `<option value="${b}" ${b === state.explorerBlock ? 'selected' : ''}>${b}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="explorer-layout" style="margin-top: 16px;">
          <div class="explorer-sidebar">
            ${sheetNames.map(s => `
              <button type="button" class="sheet-btn ${s === state.explorerSheet ? 'active' : ''}" data-sheet="${s}">
                ${s}
              </button>
            `).join('')}
          </div>

          <div class="table-scroll" id="explorer-table-wrap">
            ${getExplorerTableHTML()}
          </div>
        </div>
      </div>

      ${footerNav('hallazgos', 'Hallazgos', 'equipo', 'Equipo e Informe')}
    </div>
  `;
}

// =========================================================
// 6. EQUIPO E INFORME (#equipo)
// =========================================================
function renderEquipo() {
  return `
    <div class="wrap fade-in">
      <div class="db-head">
        <div>
          <div class="kicker">Créditos Académicos &middot; ${TEAM.course}</div>
          <h1>Equipo de Investigación &amp; Documentos</h1>
          <p class="db-lead">${TEAM.university}.</p>
        </div>
      </div>

      <div class="card4" style="margin-bottom: 22px;">
        <div class="card-kicker">Docente del Curso</div>
        <div class="team-grid" style="margin-top: 10px; grid-template-columns: 1fr;">
          <div class="member-card docente">
            <div class="avatar">AQ</div>
            <div>
              <div style="font-weight: 700; font-size: 15px;">${TEAM.teacher}</div>
              <div style="font-size: 12.5px; color: var(--muted);">Docente &middot; ${TEAM.course} &middot; UNMSM</div>
            </div>
          </div>
        </div>

        <div class="card-kicker" style="margin-top: 22px;">Autores / Estudiantes</div>
        <div class="team-grid" style="margin-top: 10px;">
          ${TEAM.students.map((name, i) => {
            const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('');
            return `
              <div class="member-card">
                <div class="avatar">${initials}</div>
                <div>
                  <div style="font-weight: 600; font-size: 14px;">${i + 1}. ${name}</div>
                  <div style="font-size: 12px; color: var(--muted);">Facultad de Ciencias Económicas</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="grid4">
        <div class="card4 c12">
          <div class="card-kicker">Documento completo</div>
          <h3 class="card-title">Trabajo Final MIDAGRI (PDF)</h3>
          <p class="card-note">Informe académico completo de 22 páginas con cuadros, gráficos y análisis detallado.</p>
          <a href="Trabajo_Final_MIDAGRI.pdf" download class="btn-primary">↓ Descargar Trabajo_Final_MIDAGRI.pdf</a>
        </div>
      </div>

      ${footerNav('metodologia', 'Metodología', 'inicio', 'Volver a Portada')}
    </div>
  `;
}

// =========================================================
// ROUTER & IN-PLACE UPDATES (SIN SALTOS DE SCROLL)
// =========================================================
function render(forceScrollTop = false) {
  const hash = (window.location.hash || '#inicio').replace('#', '');
  const nextRoute = ROUTES.includes(hash) ? hash : 'inicio';
  const routeChanged = nextRoute !== state.lastRoute;
  state.route = nextRoute;
  state.lastRoute = nextRoute;

  document.querySelectorAll('#main-nav .nav-pill').forEach(el => {
    el.classList.toggle('active', el.dataset.route === state.route);
  });

  const app = document.getElementById('app');
  if (state.route === 'inicio') app.innerHTML = renderInicio();
  else if (state.route === 'resumen') {
    app.innerHTML = renderResumen();
    renderResumenCharts();
  } else if (state.route === 'analisis') {
    app.innerHTML = renderAnalisis();
    bindAnalisisEvents();
    renderActiveSubtabCharts();
  } else if (state.route === 'hallazgos') {
    app.innerHTML = renderHallazgos();
    bindHallazgosEvents();
  } else if (state.route === 'metodologia') {
    app.innerHTML = renderMetodologia();
    bindMetodologiaEvents();
  } else if (state.route === 'equipo') {
    app.innerHTML = renderEquipo();
  }

  if (routeChanged || forceScrollTop) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function updateAnalisisInPlace() {
  // Actualiza botones activos sin recargar toda la página ni mover el scroll
  document.querySelectorAll('#ctrl-mode button').forEach(b => b.classList.toggle('active', b.dataset.mode === state.mode));
  document.querySelectorAll('#ctrl-metric button').forEach(b => b.classList.toggle('active', b.dataset.metric === state.metric));
  document.querySelectorAll('#ctrl-years button').forEach(b => b.classList.toggle('active', b.dataset.years === state.yearsMode));
  document.querySelectorAll('#analysis-tabs .rtab').forEach(b => b.classList.toggle('active', Number(b.dataset.subtab) === state.subtab));

  const container = document.getElementById('analisis-content');
  if (container) {
    container.innerHTML = getAnalisisSubtabHTML();
    bindProdViewEvent();
    renderActiveSubtabCharts();
  }
}

function renderActiveSubtabCharts() {
  const filters = {
    mode: state.mode,
    metric: state.metric,
    years: getYears(),
    prodView: state.prodView,
  };
  if (state.subtab === 1) renderSectorCharts(filters);
  else if (state.subtab === 2) renderPliegoCharts(filters);
  else if (state.subtab === 3) {
    bindProdViewEvent();
    renderPP0042Charts(filters);
  }
  else if (state.subtab === 4) renderActividadCharts(filters);
}

function bindProdViewEvent() {
  document.querySelectorAll('#ctrl-prodview button').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      state.prodView = btn.dataset.pv;
      document.querySelectorAll('#ctrl-prodview button').forEach(b => b.classList.toggle('active', b.dataset.pv === state.prodView));
      renderPP0042Charts({
        mode: state.mode,
        metric: state.metric,
        years: getYears(),
        prodView: state.prodView,
      });
    });
  });
}

function bindAnalisisEvents() {
  document.querySelectorAll('#ctrl-mode button').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      state.mode = btn.dataset.mode;
      updateAnalisisInPlace();
    });
  });
  document.querySelectorAll('#ctrl-metric button').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      state.metric = btn.dataset.metric;
      updateAnalisisInPlace();
    });
  });
  document.querySelectorAll('#ctrl-years button').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      state.yearsMode = btn.dataset.years;
      updateAnalisisInPlace();
    });
  });
  document.querySelectorAll('#analysis-tabs .rtab').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      state.subtab = Number(btn.dataset.subtab);
      updateAnalisisInPlace();
    });
  });
}

function bindHallazgosEvents() {
  document.querySelectorAll('#ctrl-hallazgos button').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      state.hallazgoFilter = btn.dataset.hf;
      document.querySelectorAll('#ctrl-hallazgos button').forEach(b => b.classList.toggle('active', b.dataset.hf === state.hallazgoFilter));
      const box = document.getElementById('hallazgos-content');
      if (box) box.innerHTML = getHallazgosHTML();
    });
  });
}

function bindMetodologiaEvents() {
  document.querySelectorAll('.explorer-sidebar .sheet-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      state.explorerSheet = btn.dataset.sheet;
      document.querySelectorAll('.explorer-sidebar .sheet-btn').forEach(b => b.classList.toggle('active', b.dataset.sheet === state.explorerSheet));

      const currentSheet = window.MIDAGRI_DATA.sheets[state.explorerSheet];
      const blockNames = Object.keys(currentSheet.blocks);
      if (!blockNames.includes(state.explorerBlock)) {
        state.explorerBlock = blockNames[0];
      }
      const sel = document.getElementById('explorer-block-select');
      if (sel) {
        sel.innerHTML = blockNames.map(b => `<option value="${b}" ${b === state.explorerBlock ? 'selected' : ''}>${b}</option>`).join('');
      }
      const titleEl = document.getElementById('explorer-title');
      if (titleEl) titleEl.textContent = currentSheet.title || state.explorerSheet;
      const wrap = document.getElementById('explorer-table-wrap');
      if (wrap) wrap.innerHTML = getExplorerTableHTML();
    });
  });

  const sel = document.getElementById('explorer-block-select');
  if (sel) {
    sel.addEventListener('change', e => {
      state.explorerBlock = e.target.value;
      const wrap = document.getElementById('explorer-table-wrap');
      if (wrap) wrap.innerHTML = getExplorerTableHTML();
    });
  }
}

window.addEventListener('hashchange', () => render(true));
window.addEventListener('DOMContentLoaded', () => render(true));
