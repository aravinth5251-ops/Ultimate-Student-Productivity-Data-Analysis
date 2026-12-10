/* ==========================================================================
   Student Productivity Data Analysis Dashboard — Client Logic
   Renders all verified tables, KPIs, interactive filters, and lightbox views
   strictly from window.DASHBOARD_DATA (generated directly by Python).
   ========================================================================== */

(function () {
  "use strict";

  const data = window.DASHBOARD_DATA;
  if (!data) {
    console.error("DASHBOARD_DATA missing. Ensure dashboard_data.js is loaded.");
    return;
  }

  // Crisp inline SVG icon map (offline-safe, zero icon font dependencies)
  const ICONS = {
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    columns: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>',
    "copy-check": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 15 2 2 4-4"/><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    "shield-check": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    calendar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    "book-open": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    "pen-tool": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>',
    monitor: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    smartphone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    activity: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    coffee: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>',
    target: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    flame: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    "trending-up": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
    award: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>',
  };

  function escHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmt(num, digits = 2) {
    return Number(num).toFixed(digits);
  }

  // ========================================================================
  // 1. Render KPI Cards
  // ========================================================================
  function renderKPIs() {
    const grid = document.getElementById("kpi-grid");
    grid.innerHTML = data.kpis
      .map(
        (kpi) => `
      <article class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">${escHtml(kpi.label)}</span>
          <span class="kpi-icon tone-${escHtml(kpi.tone)}" aria-hidden="true">
            ${ICONS[kpi.icon] || ICONS.activity}
          </span>
        </div>
        <div class="kpi-value-row">
          <span class="kpi-value mono">${escHtml(kpi.value)}</span>
          <span class="kpi-unit">${escHtml(kpi.unit)}</span>
        </div>
        <p class="kpi-desc">${escHtml(kpi.desc)}</p>
      </article>`
      )
      .join("");
  }

  // ========================================================================
  // 2. Render Data Cleaning Section
  // ========================================================================
  function renderCleaning() {
    const cl = data.cleaning;
    document.getElementById("cleaning-summary-cards").innerHTML = `
      <div class="stat-pill-card">
        <div class="label">Original Dimensions</div>
        <div class="val mono">${cl.original_shape[0].toLocaleString()} &times; ${cl.original_shape[1]}</div>
        <div class="sub">Raw CSV records &amp; columns</div>
      </div>
      <div class="stat-pill-card">
        <div class="label">Final Dimensions</div>
        <div class="val mono">${cl.cleaned_shape[0].toLocaleString()} &times; ${cl.cleaned_shape[1]}</div>
        <div class="sub">Cleaned (23 cols after encoding)</div>
      </div>
      <div class="stat-pill-card">
        <div class="label">Duplicates Removed</div>
        <div class="val mono" style="color: var(--accent-emerald);">${cl.duplicates_removed}</div>
        <div class="sub">${cl.duplicates_identified} found; ${cl.duplicates_final} final</div>
      </div>
      <div class="stat-pill-card">
        <div class="label">Missing Values Left</div>
        <div class="val mono" style="color: var(--accent-emerald);">${cl.missing_total_after}</div>
        <div class="sub">${cl.missing_total_before} initially; 100% complete</div>
      </div>
    `;

    document.getElementById("duplicate-panel-body").innerHTML = `
      <ul style="margin: 8px 0 0; padding-left: 18px; display: grid; gap: 6px;">
        <li><strong>Exact Duplicate Rows Identified:</strong> <span class="mono">${cl.duplicates_identified}</span></li>
        <li><strong>Duplicate <code>student_id</code> Values:</strong> <span class="mono">${cl.duplicates_id}</span> (strictly sequential 1..5000)</li>
        <li><strong>Duplicate Feature Profiles (excl. ID):</strong> <span class="mono">${cl.duplicates_features_only}</span></li>
        <li><strong>Duplicates Removed:</strong> <span class="mono">${cl.duplicates_removed}</span> (automated <code>drop_duplicates()</code> verified)</li>
        <li><strong>Final Duplicate Count:</strong> <span class="badge badge-green">0 Duplicates Verified</span></li>
      </ul>
    `;

    document.getElementById("missing-panel-body").innerHTML = `
      <ul style="margin: 8px 0 0; padding-left: 18px; display: grid; gap: 6px;">
        <li><strong>Missing Values Identified:</strong> <span class="mono">${cl.missing_total_before}</span> across all 21 columns (0.00% each)</li>
        <li><strong>Configured Numerical Rule:</strong> Median if <code>|skew| &gt; 0.5</code> or IQR outliers &gt; 1%, else Mean</li>
        <li><strong>Configured Categorical Rule:</strong> Most frequent category (Mode)</li>
        <li><strong>Domain Audit:</strong> 0 whitespace errors, 0 negative values, ${cl.over_24h_multitasking_rows} rows with overlapping activity sums &gt; 24h retained as multitasking</li>
        <li><strong>Final Missing Count:</strong> <span class="badge badge-green">0 Missing Values Verified</span></li>
      </ul>
    `;

    const schemaTbody = document.querySelector("#schema-table tbody");
    function drawSchema(filter = "") {
      const q = filter.trim().toLowerCase();
      const rows = cl.schema.filter(
        (r) =>
          !q ||
          r.column.toLowerCase().includes(q) ||
          r.role.toLowerCase().includes(q) ||
          r.raw_dtype.toLowerCase().includes(q)
      );
      schemaTbody.innerHTML = rows
        .map(
          (r) => `
        <tr>
          <td class="mono">${r.index}</td>
          <td><code>${escHtml(r.column)}</code></td>
          <td class="mono">${escHtml(r.raw_dtype)}</td>
          <td class="mono">${escHtml(r.clean_dtype)}</td>
          <td class="mono">${escHtml(r.encoded_dtype)}</td>
          <td>${escHtml(r.role)}</td>
          <td class="mono">${r.missing_count}</td>
          <td class="mono">${fmt(r.missing_pct, 2)}%</td>
          <td class="mono">${r.unique_count.toLocaleString()}</td>
        </tr>`
        )
        .join("");
    }
    drawSchema();
    document.getElementById("schema-search").addEventListener("input", (e) => drawSchema(e.target.value));

    const outlierTbody = document.querySelector("#outlier-table tbody");
    outlierTbody.innerHTML = cl.outliers
      .map((o) => {
        const badgeClass = o.iqr_outliers > 0 ? "badge-amber" : "badge-green";
        return `
        <tr>
          <td><code>${escHtml(o.column)}</code></td>
          <td class="mono">${fmt(o.min, 2)}</td>
          <td class="mono">${fmt(o.q1, 2)}</td>
          <td class="mono">${fmt(o.q3, 2)}</td>
          <td class="mono">${fmt(o.iqr, 2)}</td>
          <td class="mono">${fmt(o.max, 2)}</td>
          <td class="mono">${fmt(o.lower_bound, 2)}</td>
          <td class="mono">${fmt(o.upper_bound, 2)}</td>
          <td class="mono"><strong>${o.iqr_outliers}</strong></td>
          <td class="mono">${fmt(o.iqr_pct, 2)}%</td>
          <td class="mono">${o.z3_outliers}</td>
          <td><span class="badge ${badgeClass}">${escHtml(o.decision)}</span></td>
        </tr>`;
      })
      .join("");
  }

  // ========================================================================
  // 3. Render Statistical Analysis Table
  // ========================================================================
  function renderStatistics() {
    const tbody = document.querySelector("#stats-table tbody");
    function drawStats(filter = "") {
      const q = filter.trim().toLowerCase();
      const rows = data.statistics.filter(
        (s) =>
          !q ||
          s.column.toLowerCase().includes(q) ||
          s.distribution_type.toLowerCase().includes(q)
      );
      tbody.innerHTML = rows
        .map((s) => {
          let badge = "badge-slate";
          if (s.distribution_type.includes("Normal")) badge = "badge-green";
          else if (s.distribution_type.includes("Skewed")) badge = "badge-amber";
          else if (s.distribution_type.includes("Uniform")) badge = "badge-indigo";
          return `
          <tr>
            <td><code>${escHtml(s.column)}</code></td>
            <td class="mono">${fmt(s.mean, 2)}</td>
            <td class="mono">${fmt(s.median, 2)}</td>
            <td class="mono">${fmt(s.mode, 2)}</td>
            <td class="mono">${fmt(s.min, 2)}</td>
            <td class="mono">${fmt(s.max, 2)}</td>
            <td class="mono">${fmt(s.range, 2)}</td>
            <td class="mono">${fmt(s.std, 2)}</td>
            <td class="mono">${fmt(s.variance, 2)}</td>
            <td class="mono">${fmt(s.q1, 2)}</td>
            <td class="mono">${fmt(s.q3, 2)}</td>
            <td class="mono">${fmt(s.iqr, 2)}</td>
            <td class="mono">${s.skewness >= 0 ? "+" : ""}${fmt(s.skewness, 4)}</td>
            <td class="mono">${fmt(s.kurtosis, 4)}</td>
            <td class="mono">${fmt(s.ks_p, 4)}</td>
            <td><span class="badge ${badge}">${escHtml(s.distribution_type)}</span></td>
          </tr>`;
        })
        .join("");
    }
    drawStats();
    document.getElementById("stats-search").addEventListener("input", (e) => drawStats(e.target.value));
  }

  // ========================================================================
  // 4. Render Standardization Tables & Toggle Preview
  // ========================================================================
  function renderStandardization() {
    const st = data.standardization;
    const prevHead = document.querySelector("#scaler-preview-table thead");
    const prevBody = document.querySelector("#scaler-preview-table tbody");

    function drawPreview(mode) {
      const cols = st.sample_preview.columns;
      const rows = st.sample_preview[mode];
      prevHead.innerHTML = `<tr>${cols.map((c) => `<th>${escHtml(c)}</th>`).join("")}</tr>`;
      prevBody.innerHTML = rows
        .map(
          (row) => `
        <tr>
          ${cols
            .map((c) => `<td class="mono">${c === "student_id" ? row[c] : fmt(row[c], 4)}</td>`)
            .join("")}
        </tr>`
        )
        .join("");
    }
    drawPreview("original");

    document.querySelectorAll("#scaler-preview-tabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#scaler-preview-tabs .tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        drawPreview(btn.dataset.mode);
      });
    });

    const cmpBody = document.querySelector("#scaling-compare-table tbody");
    cmpBody.innerHTML = st.comparison
      .map(
        (r) => `
      <tr>
        <td><code>${escHtml(r.column)}</code></td>
        <td class="mono">${fmt(r.orig_mean, 2)}</td>
        <td class="mono">${fmt(r.orig_std, 2)}</td>
        <td class="mono">${fmt(r.orig_min, 2)}</td>
        <td class="mono">${fmt(r.orig_max, 2)}</td>
        <td class="mono">${fmt(r.std_mean, 4)}</td>
        <td class="mono">${fmt(r.std_std, 4)}</td>
        <td class="mono">${fmt(r.std_min, 2)}</td>
        <td class="mono">${fmt(r.std_max, 2)}</td>
        <td class="mono">${fmt(r.mm_mean, 4)}</td>
        <td class="mono">${fmt(r.mm_std, 4)}</td>
        <td class="mono">[${fmt(r.mm_min, 1)}, ${fmt(r.mm_max, 1)}]</td>
      </tr>`
      )
      .join("");
  }

  // ========================================================================
  // 5. Render Transformation Cards, Benchmark & New Columns
  // ========================================================================
  function renderTransformation() {
    const tf = data.transformation;
    document.getElementById("applied-transform-cards").innerHTML = tf.applied
      .map(
        (item) => `
      <div class="panel" style="margin-bottom: 0; border-left: 4px solid var(--accent-emerald);">
        <div class="panel-header" style="margin-bottom: 10px;">
          <h3><code>${escHtml(item.column)}</code></h3>
          <span class="badge badge-green">${escHtml(item.method)}</span>
        </div>
        <div class="grid-3" style="margin-bottom: 10px;">
          <div class="stat-pill-card">
            <div class="label">Original Skew</div>
            <div class="val mono" style="font-size: 1.1rem; color: var(--accent-amber);">+${fmt(item.orig_skew, 4)}</div>
          </div>
          <div class="stat-pill-card">
            <div class="label">Transformed Skew</div>
            <div class="val mono" style="font-size: 1.1rem; color: var(--accent-emerald);">${fmt(item.new_skew, 4)}</div>
          </div>
          <div class="stat-pill-card">
            <div class="label">Zero Values</div>
            <div class="val mono" style="font-size: 1.1rem;">${item.zeros}</div>
          </div>
        </div>
        <p style="font-size: 0.87rem; color: var(--text-secondary); margin: 0;">${escHtml(item.reason)}</p>
      </div>`
      )
      .join("");

    document.querySelector("#transform-benchmark-table tbody").innerHTML = tf.benchmark
      .map((b) => {
        const appliedBadge = b.applied.startsWith("None") ? "badge-slate" : "badge-green";
        return `
        <tr>
          <td><code>${escHtml(b.column)}</code></td>
          <td class="mono">${fmt(b.min, 2)}</td>
          <td class="mono">${b.zeros}</td>
          <td class="mono">${b.orig_skew >= 0 ? "+" : ""}${fmt(b.orig_skew, 4)}</td>
          <td class="mono">${b.log1p_skew >= 0 ? "+" : ""}${fmt(b.log1p_skew, 4)}</td>
          <td class="mono">${b.sqrt_skew >= 0 ? "+" : ""}${fmt(b.sqrt_skew, 4)}</td>
          <td class="mono">${escHtml(b.boxcox_result)}</td>
          <td class="mono">${b.yeojohnson_skew >= 0 ? "+" : ""}${fmt(b.yeojohnson_skew, 4)}</td>
          <td><span class="badge ${appliedBadge}">${escHtml(b.applied)}</span></td>
        </tr>`;
      })
      .join("");

    document.querySelector("#new-cols-table tbody").innerHTML = tf.newly_created_columns
      .map(
        (c) => `
      <tr>
        <td><code>${escHtml(c.column)}</code></td>
        <td>${escHtml(c.origin)}</td>
        <td><code>${escHtml(c.formula)}</code></td>
        <td class="mono">${c.count_1.toLocaleString()} (${fmt((c.count_1 / 5000) * 100, 2)}%)</td>
        <td class="wrap-cell">${escHtml(c.purpose)}</td>
      </tr>`
      )
      .join("");
  }

  // ========================================================================
  // 6. Render Categorical Analysis Cards
  // ========================================================================
  function renderCategorical() {
    const cat = data.categorical;
    document.getElementById("cat-cards-grid").innerHTML = cat.columns
      .map(
        (colObj) => `
      <article class="cat-card">
        <div class="cat-card-head">
          <h4><code>${escHtml(colObj.column)}</code></h4>
          <span class="badge badge-blue">${escHtml(colObj.role)}</span>
        </div>
        <div style="font-size: 0.8rem; color: var(--text-secondary);">
          Unique: <strong>${colObj.unique_count}</strong> &bull; Mode: <strong>${escHtml(colObj.mode)}</strong>
        </div>
        <div class="cat-bar-list">
          ${colObj.categories
            .map(
              (c) => `
            <div class="cat-bar-row">
              <div class="cat-bar-labels">
                <span>${escHtml(c.label)}</span>
                <span class="mono">${c.count.toLocaleString()} (${fmt(c.pct, 2)}%)</span>
              </div>
              <div class="cat-track">
                <div class="cat-fill" style="width: ${Math.min(c.pct, 100)}%;"></div>
              </div>
            </div>`
            )
            .join("")}
        </div>
        <div class="cat-foot">
          <strong>Encoding:</strong> ${escHtml(colObj.encoding_applied)}
        </div>
      </article>`
      )
      .join("");

    const bn = cat.burnout_continuous_note;
    document.getElementById("burnout-note-box").innerHTML = `
      <strong>Important Finding on <code>burnout_level</code>:</strong>
      Although listed in categorical prompts, in the actual dataset <code>burnout_level</code> is a <strong>continuous numerical score</strong>
      (<code>${escHtml(bn.dtype)}</code>, ${bn.unique_count.toLocaleString()} unique values spanning <strong>${bn.min} to ${bn.max}</strong>, Mean = <strong>${bn.mean}</strong>, Median = <strong>${bn.median}</strong>).
      It was preserved as continuous numeric rather than one-hot encoded. Grouped purely for intuitive readability into severity tiers:
      ${bn.brackets.map((b) => `<strong>${escHtml(b.label)}</strong>: ${b.count.toLocaleString()} (${fmt(b.pct, 2)}%)`).join(" &bull; ")}.
    `;
  }

  // ========================================================================
  // 7. Render Visualizations Gallery with Filter & Search
  // ========================================================================
  function renderGallery() {
    const items = data.gallery;
    const categories = ["All", ...new Set(items.map((g) => g.category))];
    const tabBar = document.getElementById("gallery-filter-tabs");
    const grid = document.getElementById("gallery-grid");
    const searchInput = document.getElementById("gallery-search");

    let activeCat = "All";

    function drawTabs() {
      tabBar.innerHTML = categories
        .map((cat) => {
          const count = cat === "All" ? items.length : items.filter((i) => i.category === cat).length;
          return `<button class="tab-btn ${cat === activeCat ? "active" : ""}" data-cat="${escHtml(cat)}">${escHtml(cat)} (${count})</button>`;
        })
        .join("");

      tabBar.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCat = btn.dataset.cat;
          drawTabs();
          drawCards();
        });
      });
    }

    function drawCards() {
      const q = searchInput.value.trim().toLowerCase();
      const filtered = items.filter((item) => {
        const matchCat = activeCat === "All" || item.category === activeCat;
        const matchSearch =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.insights.toLowerCase().includes(q) ||
          item.represents.toLowerCase().includes(q);
        return matchCat && matchSearch;
      });

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="panel" style="grid-column: 1 / -1; text-align: center;">No charts matched your search filter.</div>`;
        return;
      }

      grid.innerHTML = filtered
        .map(
          (g) => `
        <article class="chart-card">
          <div class="chart-card-head">
            <h3>${escHtml(g.title)}</h3>
            <span class="badge badge-indigo">${escHtml(g.category)}</span>
          </div>
          <div class="chart-img-wrap" data-img="${escHtml(g.image)}" data-title="${escHtml(g.title)}" data-caption="${escHtml(g.insights)}">
            <img src="${escHtml(g.image)}" alt="${escHtml(g.title)}" loading="lazy" />
            <span class="zoom-hint">Click to zoom</span>
          </div>
          <div class="chart-meta">
            <div><strong>Why Selected:</strong> ${escHtml(g.why)}</div>
            <div><strong>Represents:</strong> ${escHtml(g.represents)}</div>
            <div><strong>Key Insights:</strong> ${escHtml(g.insights)}</div>
          </div>
        </article>`
        )
        .join("");

      grid.querySelectorAll(".chart-img-wrap").forEach((wrap) => {
        wrap.addEventListener("click", () => {
          window.openLightbox(wrap.dataset.img, wrap.dataset.title, wrap.dataset.caption);
        });
      });
    }

    searchInput.addEventListener("input", drawCards);
    drawTabs();
    drawCards();
  }

  // ========================================================================
  // 8. Render Key Insights & Findings
  // ========================================================================
  function renderInsights() {
    document.getElementById("top-drivers-pills").innerHTML = data.insights.top_drivers
      .map((d) => {
        const isNeg = d.r.startsWith("-");
        return `<span class="badge ${isNeg ? "badge-rose" : "badge-green"}">${escHtml(d.name)}: <strong class="mono">${escHtml(d.r)}</strong></span>`;
      })
      .join("");

    document.getElementById("insights-grid").innerHTML = data.insights.relationships
      .map((rel) => {
        let badge = "badge-slate";
        if (rel.strength.includes("Strong Positive")) badge = "badge-green";
        else if (rel.strength.includes("Moderate Positive")) badge = "badge-blue";
        else if (rel.strength.includes("Negative")) badge = "badge-rose";
        else if (rel.strength.includes("Weak Positive")) badge = "badge-indigo";

        return `
        <article class="insight-card">
          <div class="insight-head">
            <h4>${escHtml(rel.title)}</h4>
            <span class="badge ${badge}">${escHtml(rel.strength)}</span>
          </div>
          <div class="insight-metrics">
            <div class="insight-metric">
              <span>Pearson r</span>
              <strong class="mono">${rel.pearson_r >= 0 ? "+" : ""}${fmt(rel.pearson_r, 4)}</strong>
            </div>
            <div class="insight-metric">
              <span>Spearman &rho;</span>
              <strong class="mono">${rel.spearman_rho >= 0 ? "+" : ""}${fmt(rel.spearman_rho, 4)}</strong>
            </div>
            <div class="insight-metric">
              <span>Bottom 25% Avg</span>
              <strong class="mono">${fmt(rel.bottom_quartile_mean, 2)}</strong>
            </div>
            <div class="insight-metric">
              <span>Top 25% Avg</span>
              <strong class="mono">${fmt(rel.top_quartile_mean, 2)}</strong>
            </div>
          </div>
          <p>${escHtml(rel.takeaway)}</p>
        </article>`;
      })
      .join("");
  }

  // ========================================================================
  // Lightbox Controls & Scroll Spy
  // ========================================================================
  const lightboxEl = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxCaption = document.getElementById("lightbox-caption");

  window.openLightbox = function (src, title, caption) {
    lightboxImg.src = src;
    lightboxTitle.textContent = title || "Chart Preview";
    lightboxCaption.textContent = caption || "";
    lightboxEl.classList.add("open");
  };

  window.closeLightbox = function () {
    lightboxEl.classList.remove("open");
    lightboxImg.src = "";
  };

  lightboxEl.addEventListener("click", (e) => {
    if (e.target === lightboxEl) window.closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightboxEl.classList.contains("open")) {
      window.closeLightbox();
    }
  });

  // Active nav link highlight on scroll
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  window.addEventListener(
    "scroll",
    () => {
      const scrollY = window.scrollY + 110;
      let currentId = sections[0]?.id;
      for (const sec of sections) {
        if (sec.offsetTop <= scrollY) currentId = sec.id;
      }
      navLinks.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
      });
    },
    { passive: true }
  );

  // Initialize dashboard
  renderKPIs();
  renderCleaning();
  renderStatistics();
  renderStandardization();
  renderTransformation();
  renderCategorical();
  renderGallery();
  renderInsights();
})();
