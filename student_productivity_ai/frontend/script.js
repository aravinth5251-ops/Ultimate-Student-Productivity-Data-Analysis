/* ==========================================================================
   Student Productivity AI System — Shared Frontend Helpers & API Client
   ========================================================================== */

(function () {
  "use strict";

  const API_BASE =
    window.location.protocol === "file:"
      ? "http://127.0.0.1:8000"
      : window.location.origin;

  const NAV_ITEMS = [
    { group: "Analytics", label: "Overview Dashboard", href: "/", id: "nav-home" },
    { group: "Analytics", label: "Data Analysis", href: "/pages/data_analysis.html", id: "nav-analysis" },
    { group: "AI Models", label: "ML Prediction", href: "/pages/prediction.html", id: "nav-prediction" },
    { group: "AI Models", label: "Student Clustering", href: "/pages/clustering.html", id: "nav-clustering" },
    { group: "AI Models", label: "Explainable AI (SHAP)", href: "/pages/explainable_ai.html", id: "nav-shap" },
    { group: "Decision Tools", label: "Smart Recommendations", href: "/pages/recommendations.html", id: "nav-recs" },
    { group: "Decision Tools", label: "What-If Simulator", href: "/pages/what_if.html", id: "nav-whatif" },
    { group: "Decision Tools", label: "PDF Reports", href: "/pages/reports.html", id: "nav-reports" },
    { group: "Documentation", label: "About Project", href: "/pages/about.html", id: "nav-about" },
  ];

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function apiGet(path) {
    const res = await fetch(`${API_BASE}${path}`);
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(payload.detail || `Request failed (${res.status})`);
    }
    return payload;
  }

  async function apiPost(path, body) {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(payload.detail || `Request failed (${res.status})`);
    }
    return payload;
  }

  async function downloadPdfReport(studentId, buttonEl) {
    const originalText = buttonEl ? buttonEl.textContent : "";
    if (buttonEl) {
      buttonEl.disabled = true;
      buttonEl.textContent = "Generating PDF...";
    }
    try {
      const res = await fetch(`${API_BASE}/api/report/${studentId}`, { method: "POST" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Failed to generate PDF report");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `student_${studentId}_productivity_report.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      if (buttonEl) {
        buttonEl.disabled = false;
        buttonEl.textContent = originalText;
      }
    }
  }

  function renderSidebar(activeId) {
    const mount = document.getElementById("sidebar-mount");
    if (!mount) return;

    let lastGroup = "";
    const linksHtml = NAV_ITEMS.map((item) => {
      let groupHtml = "";
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        groupHtml = `<div class="nav-group-label">${esc(item.group)}</div>`;
      }
      const activeCls = item.id === activeId ? "active" : "";
      return `${groupHtml}<a class="nav-link ${activeCls}" href="${item.href}">${esc(item.label)}</a>`;
    }).join("");

    mount.innerHTML = `
      <aside class="sidebar" id="app-sidebar">
        <div class="sidebar-brand">
          <div class="brand-logo">AI</div>
          <div class="brand-text">
            <strong>Student Productivity</strong>
            <span>ML &amp; Explainable AI</span>
          </div>
        </div>
        <nav class="sidebar-nav">${linksHtml}</nav>
        <div class="sidebar-footer">
          FastAPI + Scikit-learn + SHAP<br/>
          N = 5,000 Records &bull; Seed 42
        </div>
      </aside>
    `;

    const menuBtn = document.getElementById("mobile-menu-btn");
    const sidebar = document.getElementById("app-sidebar");
    if (menuBtn && sidebar) {
      menuBtn.addEventListener("click", () => sidebar.classList.toggle("open"));
    }
  }

  function showLoading(el, message = "Loading live data from FastAPI...") {
    if (!el) return;
    el.innerHTML = `<div class="loading-bar"><span class="spinner"></span><span>${esc(message)}</span></div>`;
  }

  function showError(el, message) {
    if (!el) return;
    el.innerHTML = `<div class="alert alert-error"><strong>Error:</strong> ${esc(message)}</div>`;
  }

  window.SP_APP = {
    API_BASE,
    esc,
    apiGet,
    apiPost,
    downloadPdfReport,
    renderSidebar,
    showLoading,
    showError,
  };
})();
