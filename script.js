(() => {
  // 1. Dark-field interactive electrochemical ion-transport simulation canvas
  const canvas = document.getElementById("field");
  const slider = document.getElementById("scanRate");
  const srVal = document.getElementById("srVal");
  const bVal = document.getElementById("bVal");
  const regime = document.getElementById("regime");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canvas && slider) {
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, dpr = 1;
    let scanRate = Number(slider.value) || 40;
    let userTouched = false;
    let autoPhase = 0;

    const COUNT = 72;
    const ions = Array.from({ length: COUNT }, (_, i) => {
      const isCation = i < COUNT * 0.62;
      return {
        x: Math.random(),
        y: 0.22 + Math.random() * 0.56,
        vx: (Math.random() - 0.5) * 0.0022,
        vy: (Math.random() - 0.5) * 0.0022,
        r: isCation ? 2.4 + Math.random() * 1.8 : 2.0 + Math.random() * 1.3,
        isCation,
        phase: Math.random() * Math.PI * 2
      };
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const updateReadout = (v) => {
      const t = (v - 5) / 195;
      const b = (0.55 + 0.39 * Math.pow(t, 0.72)).toFixed(2);
      srVal.textContent = `${Math.round(v)} mV s⁻¹`;
      bVal.textContent = `b ≈ ${b}`;
      if (t < 0.3) regime.textContent = "Diffusion / intercalation";
      else if (t < 0.65) regime.textContent = "Hybrid pseudocapacitive";
      else regime.textContent = "Surface-capacitive dominated";
    };

    slider.addEventListener("input", () => {
      userTouched = true;
      scanRate = Number(slider.value);
      updateReadout(scanRate);
    });

    const drawFrame = (timeMs) => {
      const tSec = timeMs * 0.001;
      if (!userTouched && !prefersReduced) {
        autoPhase += 0.006;
        scanRate = 10 + 185 * (0.5 + 0.5 * Math.sin(autoPhase));
        slider.value = scanRate.toFixed(0);
        updateReadout(scanRate);
      }

      const norm = (scanRate - 5) / 195;
      ctx.clearRect(0, 0, width, height);

      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, "#0b0f16");
      bgGrad.addColorStop(0.5, "#05070a");
      bgGrad.addColorStop(1, "#0b0f16");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const drawLayers = (isTop) => {
        for (let k = 0; k < 3; k++) {
          const baseY = isTop ? 24 + k * 14 : height - 76 - k * 14;
          ctx.beginPath();
          for (let x = 0; x <= width; x += 28) {
            const wave = Math.sin(x * 0.014 + k * 1.1 + (isTop ? 0 : 2.1)) * 2.2;
            if (x === 0) ctx.moveTo(x, baseY + wave);
            else ctx.lineTo(x, baseY + wave);
          }
          ctx.strokeStyle = isTop
            ? `rgba(125, 156, 255, ${0.14 + k * 0.08})`
            : `rgba(255, 92, 114, ${0.14 + k * 0.1})`;
          ctx.lineWidth = k === 2 ? 2.2 : 1.4;
          ctx.stroke();
        }
      };
      drawLayers(true);
      drawLayers(false);

      const plotW = Math.min(210, width * 0.25);
      const plotH = Math.min(92, height * 0.32);
      if (width > 560) {
        const px = width - plotW - 24;
        const py = height * 0.5 - plotH * 0.5 - 14;
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, plotW, plotH);

        const cx = px + plotW * 0.5;
        const cy = py + plotH * 0.5;
        const rx = plotW * 0.42;
        const ry = plotH * (0.28 + 0.14 * norm);
        const tilt = (1 - norm) * 16;

        const p0 = { x: cx - rx, y: cy + ry * 0.45 + tilt * 0.4 };
        const p1 = { x: cx - rx * 0.5, y: cy - ry - tilt * 0.5 };
        const p2 = { x: cx + rx * 0.4, y: cy - ry - tilt * 0.1 };
        const p3 = { x: cx + rx, y: cy - ry * 0.4 - tilt * 0.3 };
        const q1 = { x: cx + rx * 0.5, y: cy + ry + tilt * 0.5 };
        const q2 = { x: cx - rx * 0.4, y: cy + ry + tilt * 0.1 };

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
        ctx.bezierCurveTo(q1.x, q1.y, q2.x, q2.y, p0.x, p0.y);
        ctx.closePath();
        ctx.fillStyle = "rgba(200, 31, 55, 0.16)";
        ctx.fill();
        ctx.strokeStyle = "#ff8394";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        const bez = (a, b, c, d, u) => {
          const m = 1 - u;
          return {
            x: m * m * m * a.x + 3 * m * m * u * b.x + 3 * m * u * u * c.x + u * u * u * d.x,
            y: m * m * m * a.y + 3 * m * m * u * b.y + 3 * m * u * u * c.y + u * u * u * d.y
          };
        };
        const cycle = (tSec * (0.28 + norm * 0.42)) % 2;
        const pt = cycle < 1 ? bez(p0, p1, p2, p3, cycle) : bez(p3, q1, q2, p0, cycle - 1);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();

        ctx.font = "600 10px 'IBM Plex Sans', sans-serif";
        ctx.fillStyle = "#9aa1a9";
        ctx.fillText("CV envelope (illustrative)", px + 8, py + plotH + 14);
        ctx.restore();
      }

      const maxX = width > 560 ? width - plotW - 44 : width;
      for (const ion of ions) {
        if (!prefersReduced) {
          const speed = 0.7 + norm * 1.9;
          ion.x += ion.vx * speed;
          const targetY = ion.isCation
            ? (height - 86 - (1 - norm) * 24) / height
            : (58 + (1 - norm) * 18) / height;
          const drift = Math.sin(tSec * (0.9 + norm * 1.8) + ion.phase);
          ion.y += (targetY - ion.y) * (0.004 + 0.008 * Math.abs(drift)) * (drift > 0 ? 1 : -0.35);
          ion.y += ion.vy * speed;

          if (ion.x < 0.02 || ion.x > 0.98) ion.vx *= -1;
          if (ion.y < 0.12) ion.y = 0.12;
          if (ion.y > 0.82) ion.y = 0.82;
        }

        const x = ion.x * maxX + 10;
        const y = ion.y * height;

        const grad = ctx.createRadialGradient(x, y, 0, x, y, ion.r * 4.2);
        if (ion.isCation) {
          grad.addColorStop(0, "rgba(255, 131, 148, 0.95)");
          grad.addColorStop(0.35, "rgba(200, 31, 55, 0.45)");
          grad.addColorStop(1, "rgba(200, 31, 55, 0)");
        } else {
          grad.addColorStop(0, "rgba(170, 196, 255, 0.85)");
          grad.addColorStop(0.35, "rgba(30, 63, 168, 0.35)");
          grad.addColorStop(1, "rgba(30, 63, 168, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, ion.r * 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = ion.isCation ? "#ffe0e4" : "#dce6ff";
        ctx.beginPath();
        ctx.arc(x, y, ion.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) requestAnimationFrame(drawFrame);
    };

    resize();
    updateReadout(scanRate);
    window.addEventListener("resize", resize);
    requestAnimationFrame(drawFrame);
  }

  // 2. Expand / Collapse all research project accordions
  const toggleAllBtn = document.getElementById("toggleProjects");
  const projects = Array.from(document.querySelectorAll("details.pj"));
  if (toggleAllBtn && projects.length) {
    const syncLabel = () => {
      const allOpen = projects.every((d) => d.open);
      toggleAllBtn.textContent = allOpen ? "Collapse all themes" : "Expand all themes";
    };
    toggleAllBtn.addEventListener("click", () => {
      const allOpen = projects.every((d) => d.open);
      projects.forEach((d) => (d.open = !allOpen));
      syncLabel();
    });
    projects.forEach((d) => d.addEventListener("toggle", syncLabel));
  }

  // Helpers
  const normTitle = (t) => (t || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const escHtml = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const fmtNum = (n) => (typeof n === "number" && Number.isFinite(n) ? n.toLocaleString("en-US") : "—");
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  const fetchJsonSafe = async (path) => {
    try {
      const res = await fetch(`${path}?t=${Math.floor(Date.now() / 60000)}`, { cache: "no-store" });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  };

  // SVG Chart Builders
  const renderAnnualCitationsChart = (annual) => {
    const box = document.getElementById("chartAnnualCitations");
    if (!box) return;
    const data = Array.isArray(annual) ? annual.filter((d) => Number(d.year) >= 2014) : [];
    if (!data.length) {
      box.innerHTML = `<div class="chart-empty">Annual citation counts appear automatically after the first Google Scholar sync.</div>`;
      return;
    }
    const W = 560, H = 200, padL = 38, padR = 12, padT = 20, padB = 30;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const maxVal = Math.max(...data.map((d) => d.citations), 1);
    const barW = Math.max(12, (innerW / data.length) * 0.64);
    const step = innerW / data.length;

    const grid = [0, 0.5, 1]
      .map((f) => {
        const y = padT + innerH * (1 - f);
        const val = Math.round(maxVal * f);
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="currentColor" stroke-opacity="0.1"/>
                <text x="${padL - 6}" y="${y + 3.5}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.6">${val}</text>`;
      })
      .join("");

    const bars = data
      .map((d, i) => {
        const h = (d.citations / maxVal) * innerH;
        const x = padL + i * step + (step - barW) / 2;
        const y = padT + innerH - h;
        return `<g>
          <title>${d.year}: ${d.citations.toLocaleString("en-US")} citations</title>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="3" fill="#0f766e"/>
          <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="8.8" font-weight="600" fill="currentColor" fill-opacity="0.85">${d.citations}</text>
          <text x="${(x + barW / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="9.2" fill="currentColor" fill-opacity="0.65">${d.year}</text>
        </g>`;
      })
      .join("");

    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Annual Google Scholar citation counts">${grid}${bars}</svg>`;
  };

  const renderPublicationOutputChart = (pubs) => {
    const box = document.getElementById("chartPubOutput");
    if (!box || !Array.isArray(pubs) || !pubs.length) return;
    const byYear = {};
    pubs.forEach((p) => {
      if (p.year) byYear[p.year] = (byYear[p.year] || 0) + 1;
    });
    const years = Object.keys(byYear).map(Number).sort((a, b) => a - b);
    let running = 0;
    const series = years.map((y) => {
      running += byYear[y];
      return { year: y, count: byYear[y], cum: running };
    });

    const W = 520, H = 200, padL = 34, padR = 36, padT = 20, padB = 30;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const maxAnnual = Math.max(...series.map((d) => d.count), 1);
    const maxCum = Math.max(...series.map((d) => d.cum), 1);
    const step = innerW / series.length;
    const barW = Math.max(10, step * 0.6);

    const grid = [0, 0.5, 1]
      .map((f) => {
        const y = padT + innerH * (1 - f);
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="currentColor" stroke-opacity="0.1"/>
                <text x="${padL - 6}" y="${y + 3.5}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.6">${Math.round(maxAnnual * f)}</text>
                <text x="${W - padR + 6}" y="${y + 3.5}" text-anchor="start" font-size="10" fill="#0f766e">${Math.round(maxCum * f)}</text>`;
      })
      .join("");

    const bars = series
      .map((d, i) => {
        const h = (d.count / maxAnnual) * innerH;
        const x = padL + i * step + (step - barW) / 2;
        const y = padT + innerH - h;
        const color = d.year >= 2023 ? "#0f2342" : "#94a3b8";
        return `<g>
          <title>${d.year}: ${d.count} papers (cumulative: ${d.cum})</title>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="3" fill="${color}"/>
          <text x="${(x + barW / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.65">${String(d.year).slice(2)}</text>
        </g>`;
      })
      .join("");

    const barLabels = series
      .map((d, i) => {
        const h = (d.count / maxAnnual) * innerH;
        const x = padL + i * step + (step - barW) / 2;
        const y = padT + innerH - h;
        return `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="600" fill="currentColor" stroke="#ffffff" stroke-width="2.6" stroke-linejoin="round" style="paint-order:stroke fill">${d.count}</text>`;
      })
      .join("");

    const linePts = series
      .map((d, i) => {
        const x = padL + i * step + step / 2;
        const y = padT + innerH - (d.cum / maxCum) * innerH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

    const dots = series
      .map((d, i) => {
        const x = padL + i * step + step / 2;
        const y = padT + innerH - (d.cum / maxCum) * innerH;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.8" fill="#0f766e"/>`;
      })
      .join("");

    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Annual and cumulative publication output">
      ${grid}${bars}
      <polyline points="${linePts}" fill="none" stroke="#0f766e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${dots}${barLabels}
    </svg>`;
  };

  const renderQuartilesChart = (q1Pct) => {
    const box = document.getElementById("chartQuartiles");
    if (!box) return;
    const q1 = Math.max(0, Math.min(100, Number(q1Pct) || 80));
    const other = 100 - q1;
    box.innerHTML = `
      <div class="seg-bar" role="img" aria-label="${q1}% Q1 journals, ${other}% other indexed journals">
        <span style="width:${q1}%; background:#0f766e;"></span>
        <span style="width:${other}%; background:#cbd5e1;"></span>
      </div>
      <div class="legend-grid">
        <div class="legend-item"><span class="legend-swatch" style="background:#0f766e;"></span><span>Q1 journals: <strong>${q1}%</strong></span></div>
        <div class="legend-item"><span class="legend-swatch" style="background:#cbd5e1;"></span><span>Q2 / other: <strong>${other}%</strong></span></div>
      </div>
      <p class="small" style="margin:12px 0 0; font-size:12.5px;">Overall percentage from verified CV summary; per-journal JCR classifications are maintained manually in <code>data/publication_classification.json</code>.</p>
    `;
  };

  const renderAuthorshipChart = (pubs) => {
    const box = document.getElementById("chartAuthorship");
    if (!box || !pubs.length) return;
    const counts = { first: 0, corresponding: 0, equal: 0, coauthor: 0 };
    pubs.forEach((p) => {
      counts[p.role] = (counts[p.role] || 0) + 1;
    });
    const total = pubs.length;
    const pct = (v) => ((v / total) * 100).toFixed(1);
    box.innerHTML = `
      <div class="seg-bar" role="img" aria-label="Authorship contribution breakdown">
        <span style="width:${pct(counts.first)}%; background:#0f2342;" title="First author: ${counts.first}"></span>
        <span style="width:${pct(counts.corresponding)}%; background:#0f766e;" title="Corresponding: ${counts.corresponding}"></span>
        <span style="width:${pct(counts.equal)}%; background:#3b82f6;" title="Equal contribution: ${counts.equal}"></span>
        <span style="width:${pct(counts.coauthor)}%; background:#94a3b8;" title="Co-author: ${counts.coauthor}"></span>
      </div>
      <div class="legend-grid">
        <div class="legend-item"><span class="legend-swatch" style="background:#0f2342;"></span><span>First author: <strong>${counts.first}</strong></span></div>
        <div class="legend-item"><span class="legend-swatch" style="background:#0f766e;"></span><span>Corresponding (*): <strong>${counts.corresponding}</strong></span></div>
        <div class="legend-item"><span class="legend-swatch" style="background:#3b82f6;"></span><span>Equal (#): <strong>${counts.equal}</strong></span></div>
        <div class="legend-item"><span class="legend-swatch" style="background:#94a3b8;"></span><span>Co-author: <strong>${counts.coauthor}</strong></span></div>
      </div>
      <p class="small" style="margin:12px 0 0; font-size:12.5px;">Calculated directly from ${total} verified records in <code>data/publications.json</code>.</p>
    `;
  };

  const renderHistoryChart = (snapshots) => {
    const box = document.getElementById("chartHistory");
    if (!box) return;
    if (!Array.isArray(snapshots) || snapshots.length < 2) {
      const countNote = snapshots?.length === 1
        ? `1 snapshot recorded (${escHtml(snapshots[0].date_kst)}: ${fmtNum(snapshots[0].total_citations)} citations, h-index ${fmtNum(snapshots[0].h_index)}, i10-index ${fmtNum(snapshots[0].i10_index)}). Trend line appears automatically once 2+ monthly snapshots are recorded.`
        : "Builds automatically after monthly synchronizations — no historical data fabricated.";
      box.innerHTML = `<div class="chart-empty">${countNote}</div>`;
      return;
    }
    const W = 900, H = 190, padL = 52, padR = 52, padT = 18, padB = 30;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const minC = Math.min(...snapshots.map((s) => s.total_citations));
    const maxC = Math.max(...snapshots.map((s) => s.total_citations));
    const spanC = Math.max(maxC - minC, 1);
    const maxH = Math.max(...snapshots.map((s) => Math.max(s.h_index || 0, s.i10_index || 0)), 1);

    const xAt = (i) => padL + (i / (snapshots.length - 1)) * innerW;
    const yC = (v) => padT + innerH - ((v - minC) / spanC) * innerH;
    const yH = (v) => padT + innerH - (v / maxH) * innerH;

    const citePts = snapshots.map((s, i) => `${xAt(i).toFixed(1)},${yC(s.total_citations).toFixed(1)}`).join(" ");
    const hPts = snapshots.map((s, i) => `${xAt(i).toFixed(1)},${yH(s.h_index).toFixed(1)}`).join(" ");

    const first = snapshots[0].date_kst;
    const last = snapshots[snapshots.length - 1].date_kst;

    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Historical citation and h-index progression">
      <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="currentColor" stroke-opacity="0.1"/>
      <line x1="${padL}" y1="${padT + innerH}" x2="${W - padR}" y2="${padT + innerH}" stroke="currentColor" stroke-opacity="0.15"/>
      <text x="${padL - 8}" y="${padT + 4}" text-anchor="end" font-size="10" fill="#0f766e">${fmtNum(maxC)}</text>
      <text x="${padL - 8}" y="${padT + innerH + 4}" text-anchor="end" font-size="10" fill="#0f766e">${fmtNum(minC)}</text>
      <text x="${W - padR + 8}" y="${padT + 4}" text-anchor="start" font-size="10" fill="#0f2342">h:${maxH}</text>
      <polyline points="${citePts}" fill="none" stroke="#0f766e" stroke-width="2.5"/>
      <polyline points="${hPts}" fill="none" stroke="#0f2342" stroke-width="1.8" stroke-dasharray="5,4"/>
      <text x="${padL}" y="${H - 10}" font-size="10" fill="currentColor" fill-opacity="0.65">${escHtml(first)}</text>
      <text x="${W - padR}" y="${H - 10}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.65">${escHtml(last)}</text>
    </svg>`;
  };

  // 3. Load JSON data & render Dashboard + Publications
  const bootstrapData = async () => {
    const [metricsDoc, scholarPubsDoc, verifiedPubsDoc, classDoc, historyDoc] = await Promise.all([
      fetchJsonSafe("data/scholar_metrics.json"),
      fetchJsonSafe("data/scholar_publications.json"),
      fetchJsonSafe("data/publications.json"),
      fetchJsonSafe("data/publication_classification.json"),
      fetchJsonSafe("data/citation_history.json")
    ]);

    const verifiedPubs =
      (verifiedPubsDoc && Array.isArray(verifiedPubsDoc.publications) && verifiedPubsDoc.publications) ||
      (typeof PUBLICATIONS !== "undefined" ? PUBLICATIONS : []);
    const scholarArticles = (scholarPubsDoc && Array.isArray(scholarPubsDoc.articles)) ? scholarPubsDoc.articles : [];

    // Build unified publication list:
    // 1. All verified CV publications (preserving verified metadata verbatim)
    // 2. Newly synced Google Scholar journal publications not matched to CV (rendered identically in .plist)
    const cleanVenueFallback = (rawPub) =>
      String(rawPub || "")
        .replace(/\s+\d+\s*(\([^)]*\))?\s*,.*$/, "")
        .replace(/,\s*(?:\d+|e\d+).*$/, "")
        .replace(/\s+(?:19|20)\d{2}\s*$/, "")
        .replace(/[\s,.;-]+$/, "");

    const isConferenceProc = (a) => /aip conference proceedings|conference proceedings/i.test(a.journal || a.publication || "");

    const inferTopic = (title, journal) => {
      const t = `${title || ""} ${journal || ""}`.toLowerCase();
      if (/\breview\b|coordination chemistry reviews|advances in colloid|state-of-the-art|perspective/.test(t)) {
        if (/\bpfas\b|\bpfoa\b|forever chemical/.test(t)) return "pfas";
        if (/supercapacitor/.test(t)) return "supercap";
        return "review";
      }
      if (/\bpfas\b|\bpfoa\b|perfluoro|forever chemical|electrochemical sens|detection of|imprinted.*sens|\bsensor\b/.test(t)) return "pfas";
      if (/supercapacitor|capacitor|vartm|charge storage|zn2\+ storage|energy storage|batteries|nanogenerator/.test(t)) return "supercap";
      if (/adsorption|remediation|wastewater|desulfurization|dye removal|water purification|waste[- ]to[- ](?:energy|wealth)|heavy metal|antimony|cadmium|nickel removal|lead removal|photocataly/.test(t)) return "remediation";
      return "other";
    };

    const parseSortKey = (p) => {
      const yr = Number(p.year) || 0;
      let mo = 0;
      if (p.date && /^\d{2}\/\d{4}$/.test(String(p.date))) {
        mo = Number(String(p.date).split("/")[0]) || 0;
      }
      return { yr, mo, cites: Number(p.citations) || 0, title: String(p.title || "") };
    };

    const byVerifiedId = new Map();
    const scholarByTitle = new Map();
    scholarArticles.forEach((a) => {
      if (a.matched_verified_id) byVerifiedId.set(a.matched_verified_id, a);
      const k = normTitle(a.title);
      if (k && !scholarByTitle.has(k)) scholarByTitle.set(k, a);
    });

    const mergedVerifiedIds = new Set();
    const verifiedEnriched = verifiedPubs.map((p) => {
      const match = (p.id && byVerifiedId.get(p.id)) || scholarByTitle.get(normTitle(p.title));
      if (match && p.id) mergedVerifiedIds.add(p.id);
      return {
        ...p,
        date_verified: Boolean(p.date && /^\d{2}\/\d{4}$/.test(String(p.date))),
        citations: match ? match.citations : p.citations ?? null,
        scholar_link: match?.link || p.scholar_link || null,
        doi: p.doi || match?.doi || null,
        auto_imported: false
      };
    });

    // Auto-imported Google Scholar articles not matched to verified CV records (excluding AIP conference proceedings)
    const maxVerifiedYear = Math.max(...verifiedEnriched.map((p) => Number(p.year) || 0), 2026);
    const autoImported = scholarArticles
      .filter((a) => a.needs_verification && !a.matched_verified_id && !isConferenceProc(a))
      .map((a) => {
        const journal = a.journal || cleanVenueFallback(a.publication);
        const year = Number(a.year) || null;
        const verifiedDate = a.date && /^\d{2}\/\d{4}$/.test(String(a.date)) ? String(a.date) : null;
        const verifiedRole = a.authorship_verified && a.role ? a.role : "coauthor";
        return {
          id: a.citation_id || `gs-${normTitle(a.title).slice(0, 16)}`,
          date: verifiedDate,
          date_verified: Boolean(verifiedDate),
          year,
          title: a.title,
          journal: journal || "Google Scholar Record",
          authors: a.authors || "Mohd Shoeb et al.",
          topic: a.topic || inferTopic(a.title, journal),
          role: verifiedRole,
          note: null,
          featured: Boolean(year && year >= maxVerifiedYear),
          sci_indexed: false,
          doi: a.doi || null,
          citations: typeof a.citations === "number" ? a.citations : null,
          scholar_link: a.link || null,
          authorship_verified: Boolean(a.authorship_verified),
          auto_imported: true
        };
      });

    // Unified list sorted in strict reverse chronological order (newest first)
    const allPubs = [...verifiedEnriched, ...autoImported].sort((a, b) => {
      const ka = parseSortKey(a);
      const kb = parseSortKey(b);
      if (kb.yr !== ka.yr) return kb.yr - ka.yr;
      if (kb.mo !== ka.mo) return kb.mo - ka.mo;
      if (kb.cites !== ka.cites) return kb.cites - ka.cites;
      return ka.title.localeCompare(kb.title);
    });

    // Manual classification metrics (kept strictly separate from Google Scholar total)
    const sciCount = classDoc?.sci_scie_indexed_publications ?? verifiedPubs.length;
    const q1Pct = classDoc?.q1_journal_percentage ?? 80;
    const sinceMar2023 = classDoc?.publications_since_march_2023 ?? 47;
    const all2023 = classDoc?.cv_total_since_2023_all_months ?? 50;
    const fallback = classDoc?.reference_fallbacks || { total_citations_display: "3,360+", h_index: 34 };

    setText("mSciCount", fmtNum(sciCount));
    setText("mQ1Pct", `${q1Pct}%`);
    setText("mSince2023", fmtNum(sinceMar2023));
    setText("mSince2023Sub", `${all2023} total dated 2023–2026`);

    // Live Google Scholar metrics
    const m = metricsDoc?.metrics || {};
    const isSynced = metricsDoc?.sync_status === "ok" && m.total_citations !== null;
    const syncBadge = document.getElementById("syncBadge");
    const syncBadgeText = document.getElementById("syncBadgeText");

    if (isSynced) {
      const annualArr = Array.isArray(metricsDoc?.annual_citations) ? metricsDoc.annual_citations : [];
      const from2014Rows = annualArr.filter((d) => Number(d.year) >= 2014);
      const from2014Sum = from2014Rows.reduce((sum, d) => sum + (Number(d.citations) || 0), 0);
      const lastYear = from2014Rows.length ? Math.max(...from2014Rows.map((d) => Number(d.year))) : 2026;

      setText("mCitations", fmtNum(m.total_citations));
      setText("mCitationsSub", "Live from Google Scholar");
      setText("mHIndex", fmtNum(m.h_index));
      setText("mHIndexSub", m.recent_h_index != null ? `Recent: ${m.recent_h_index}` : "All-time index");
      setText("mI10Index", fmtNum(m.i10_index));
      setText("mI10Sub", m.recent_i10_index != null ? `Recent: ${m.recent_i10_index}` : "All-time index");
      setText("mScholarPubs", m.total_listed_publications != null ? fmtNum(m.total_listed_publications) : "—");
      setText("mRecentCitations", from2014Sum > 0 ? fmtNum(from2014Sum) : "—");
      setText("mRecentLabel", "Citations");
      setText("mRecentSub", `2014–${lastYear} · Google Scholar`);

      const heroImpact = document.getElementById("heroImpact");
      if (heroImpact) {
        heroImpact.innerHTML = `${fmtNum(sciCount)} SCI-indexed papers · h-index: ${fmtNum(m.h_index)}<br>${fmtNum(m.total_citations)} citations · ${q1Pct}% in Q1 journals`;
      }
      const aboutMetrics = document.getElementById("aboutMetrics");
      if (aboutMetrics) {
        aboutMetrics.innerHTML = `h-index: <strong>${fmtNum(m.h_index)}</strong>; <strong>${fmtNum(m.total_citations)} citations</strong>; ${q1Pct}% in Q1 journals`;
      }
    } else {
      setText("mCitations", fallback.total_citations_display || "3,360+");
      setText("mCitationsSub", "CV reference · awaiting first live sync");
      setText("mHIndex", fmtNum(fallback.h_index || 34));
      setText("mHIndexSub", "CV reference · awaiting live sync");
      setText("mI10Index", "—");
      setText("mI10Sub", "Retrieved on first live sync");
      setText("mScholarPubs", "—");
      setText("mRecentCitations", "—");
      setText("mRecentLabel", "Citations");
      setText("mRecentSub", "Google Scholar");
    }

    // Render analytics charts (verified CV charts remain strictly based on verifiedPubs)
    renderAnnualCitationsChart(metricsDoc?.annual_citations || []);
    renderPublicationOutputChart(verifiedEnriched);
    renderQuartilesChart(q1Pct);
    renderAuthorshipChart(verifiedEnriched);
    renderHistoryChart(historyDoc?.snapshots || []);

    // Dynamic header counts & year range for Publications section
    const validYears = allPubs.map((p) => Number(p.year)).filter((y) => y > 1990);
    if (validYears.length) {
      const minY = Math.min(...validYears);
      const maxY = Math.max(...validYears);
      setText("pubYearRange", `${minY}–${maxY}`);
    }
    setText("pubIntroCount", fmtNum(allPubs.length));

    // Publications list with search & filters (identical .plist component for CV & auto-imported papers)
    const pubList = document.getElementById("pubList");
    const pubCount = document.getElementById("pubCount");
    const pubSearch = document.getElementById("pubSearch");
    const pubYear = document.getElementById("pubYear");
    const pubRole = document.getElementById("pubRole");
    const showAllBtn = document.getElementById("showAllPubs");
    const pillButtons = Array.from(document.querySelectorAll(".fpill"));

    let activeTopic = "all";
    let showAll = false;

    if (pubList) {
      if (pubYear) {
        pubYear.innerHTML = `<option value="all">All years</option>`;
        const years = [...new Set(validYears)].sort((a, b) => b - a);
        years.forEach((yr) => {
          const opt = document.createElement("option");
          opt.value = String(yr);
          opt.textContent = String(yr);
          pubYear.appendChild(opt);
        });
      }

      const formatAuthors = (raw) =>
        escHtml(raw).replace(
          /\b(Mohd\.?\s+Shoeb[#*]?|M\.?\s+Shoeb[#*]?|Shoeb\.?\s+Mohd[#*]?)\b/gi,
          "<strong>$1</strong>"
        );

      const pubUrl = (p) =>
        p.doi
          ? `https://doi.org/${encodeURI(p.doi)}`
          : p.scholar_link || `https://scholar.google.com/scholar?q=${encodeURIComponent(p.title)}`;

      const renderPubs = () => {
        const q = (pubSearch?.value || "").trim().toLowerCase();
        const yr = pubYear?.value || "all";
        const rl = pubRole?.value || "all";
        const hasFilter = q !== "" || yr !== "all" || rl !== "all" || activeTopic !== "all";

        const filtered = allPubs.filter((p) => {
          if (activeTopic !== "all" && p.topic !== activeTopic) return false;
          if (yr !== "all" && String(p.year) !== yr) return false;
          if (rl !== "all" && p.role !== rl) return false;
          if (q) {
            const hay = `${p.title} ${p.journal} ${p.authors} ${p.date || ""} ${p.year || ""} ${p.topic || ""}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        const listToShow = showAll || hasFilter ? filtered : filtered.filter((p) => p.featured);
        const hiddenCount = filtered.length - listToShow.length;

        pubList.innerHTML = listToShow
          .map((p) => {
            // Only display verified authorship badges (never guess corresponding / equal from Scholar alone)
            let badge = "";
            if (p.note) {
              badge = `<span class="rtag">${escHtml(p.note)}</span>`;
            } else if (p.role === "first" && (!p.auto_imported || p.authorship_verified)) {
              badge = `<span class="rtag">First Author</span>`;
            }
            const citeBadge =
              typeof p.citations === "number" && p.citations > 0
                ? `<span class="pub-cite-pill">${p.citations} cited</span>`
                : "";
            const monthHtml = p.date_verified && p.date ? `<small>${escHtml(p.date)}</small>` : "";
            const yearText = p.year ? String(p.year) : "—";

            return `
              <li>
                <div class="yr">${yearText}${monthHtml}</div>
                <div>
                  <div class="pub-title">
                    <a href="${pubUrl(p)}" target="_blank" rel="noopener noreferrer">${escHtml(p.title)}</a>
                  </div>
                  <div class="pub-authors">${formatAuthors(p.authors)}</div>
                  <div class="pub-venue">
                    <em>${escHtml(p.journal)}</em>
                    ${badge}
                    ${citeBadge}
                  </div>
                </div>
              </li>
            `;
          })
          .join("");

        if (filtered.length === 0) {
          pubList.innerHTML = `<li><div class="yr">—</div><div><p class="small">No matching publications found. Try clearing a filter.</p></div></li>`;
        }

        if (pubCount) {
          pubCount.textContent =
            showAll || hasFilter
              ? `Showing ${listToShow.length} of ${allPubs.length} publications (${sciCount} SCI/SCIE-indexed verified)`
              : `Showing ${listToShow.length} selected highlights · ${allPubs.length} total publications (${sciCount} SCI/SCIE-indexed verified)`;
        }

        if (showAllBtn) {
          if (hasFilter) {
            showAllBtn.style.display = "none";
          } else {
            showAllBtn.style.display = "inline-flex";
            showAllBtn.textContent = showAll
              ? "Show selected highlights only"
              : `Show all ${allPubs.length} publications (+${hiddenCount} more)`;
          }
        }
      };

      pillButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          pillButtons.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          activeTopic = btn.dataset.topic || "all";
          renderPubs();
        });
      });

      pubSearch?.addEventListener("input", renderPubs);
      pubYear?.addEventListener("change", renderPubs);
      pubRole?.addEventListener("change", renderPubs);
      showAllBtn?.addEventListener("click", () => {
        showAll = !showAll;
        renderPubs();
      });

      renderPubs();
    }
  };

  bootstrapData();

  // 4. Copy email button in footer
  const copyBtn = document.getElementById("copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("mshoeb@yu.ac.kr");
        copyBtn.textContent = "Copied";
        setTimeout(() => (copyBtn.textContent = "Copy"), 1800);
      } catch {
        copyBtn.textContent = "mshoeb@yu.ac.kr";
      }
    });
  }

  // 6. Interactive Peer Review publisher-logo accordion
  const REVIEW_PUBLISHERS = {
    acs: {
      title: "American Chemical Society (ACS) — 17 journals",
      verified: "113 verified completed reviews (ACS Paragon Plus)",
      journals: [
        "ACS Applied Electronic Materials",
        "ACS Applied Energy Materials",
        "ACS Applied Engineering Materials",
        "ACS Applied Materials & Interfaces",
        "ACS Applied Nano Materials",
        "ACS Applied Polymer Materials",
        "ACS ES&T Water",
        "ACS Omega",
        "ACS Sustainable Chemistry & Engineering",
        "ACS Sustainable Resource Management",
        "Energy & Fuels",
        "Environmental Science & Technology",
        "Industrial & Engineering Chemistry Research",
        "Journal of Agricultural and Food Chemistry",
        "Journal of the American Chemical Society",
        "Langmuir",
        "The Journal of Physical Chemistry"
      ]
    },
    rsc: {
      title: "Royal Society of Chemistry (RSC) — 13 journals",
      verified: null,
      journals: [
        "Analytical Methods",
        "ChemComm",
        "Dalton Transactions",
        "Environmental Science: Advances",
        "Environmental Science: Nano",
        "Environmental Science: Water Research & Technology",
        "Industrial Chemistry & Materials",
        "Journal of Materials Chemistry A",
        "Journal of Materials Chemistry C",
        "Nanoscale",
        "New Journal of Chemistry",
        "Physical Chemistry Chemical Physics (PCCP)",
        "Sustainable Energy & Fuels"
      ]
    },
    elsevier: {
      title: "Elsevier — 24 journals",
      verified: "124 verified completed reviews",
      journals: [
        "Journal of Environmental Chemical Engineering",
        "Materials Chemistry and Physics",
        "Chemical Engineering Journal",
        "South African Journal of Chemical Engineering",
        "International Journal of Biological Macromolecules",
        "Journal of Physics and Chemistry of Solids",
        "Journal of Molecular Structure",
        "Materials Today Communications",
        "Separation and Purification Technology",
        "Ceramics International",
        "Journal of Energy Storage",
        "Journal of the Indian Chemical Society",
        "Materials Science and Engineering: B",
        "Fuel",
        "International Journal of Electrochemical Science",
        "Journal of Alloys and Compounds Communications",
        "Journal of Hazardous Materials",
        "Materials Chemistry and Physics: Sustainability and Energy",
        "Advanced Powder Technology",
        "Chinese Journal of Aeronautics",
        "Journal of Alloys and Compounds",
        "Materials Letters",
        "Materials Today Sustainability",
        "Microchemical Journal"
      ]
    },
    wiley: {
      title: "Wiley — 15 journals",
      verified: null,
      journals: [
        "Advanced Composite Materials",
        "Advanced Energy Materials",
        "Advanced Engineering Materials",
        "Advanced Functional Materials",
        "Advanced Materials Interfaces",
        "Batteries & Supercaps",
        "ChemSusChem",
        "Energy & Environment",
        "Energy Technology",
        "Small",
        "Journal of Polymer Science",
        "Journal of Polymer Science, Part A: Polymer Chemistry",
        "Journal of the American Ceramic Society",
        "Journal of the Chinese Chemical Society",
        "Applied Organometallic Chemistry"
      ]
    },
    others: {
      title: "MDPI, IOP Publishing & Other Journals — 12 journals",
      verified: null,
      journals: [
        "Materials",
        "Materials Research Express",
        "Journal of Taibah University for Science",
        "Nanomaterials",
        "Nanotechnology",
        "Molecules",
        "Plants",
        "PLOS ONE",
        "Waste and Biomass Valorization",
        "Scientific Reports",
        "Energy Sources, Part A",
        "Environmental Science and Pollution Research International"
      ]
    }
  };

  const logoBtns = Array.from(document.querySelectorAll(".pub-logo-btn"));
  const reviewPanel = document.getElementById("reviewPanel");
  const reviewPanelTitle = document.getElementById("reviewPanelTitle");
  const reviewVerifiedPill = document.getElementById("reviewVerifiedPill");
  const reviewPanelList = document.getElementById("reviewPanelList");
  let activePublisher = null;

  if (logoBtns.length && reviewPanel && reviewPanelTitle && reviewPanelList) {
    logoBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.publisher;
        if (activePublisher === key) {
          activePublisher = null;
          reviewPanel.hidden = true;
          logoBtns.forEach((b) => b.setAttribute("aria-expanded", "false"));
          return;
        }
        const info = REVIEW_PUBLISHERS[key];
        if (!info) return;
        activePublisher = key;
        logoBtns.forEach((b) => b.setAttribute("aria-expanded", String(b === btn)));
        reviewPanelTitle.textContent = info.title;
        if (reviewVerifiedPill) {
          if (info.verified) {
            reviewVerifiedPill.textContent = info.verified;
            reviewVerifiedPill.hidden = false;
          } else {
            reviewVerifiedPill.hidden = true;
          }
        }
        reviewPanelList.innerHTML = info.journals.map((j) => `<span>${escHtml(j)}</span>`).join("");
        reviewPanel.hidden = false;
      });
    });
  }

  // 7. Active section highlight in sticky nav (single active item, cleared at top)
  const navLinks = Array.from(document.querySelectorAll("header.nav nav a"));
  const sections = navLinks
    .map((a) => ({ link: a, el: document.querySelector(a.getAttribute("href")) }))
    .filter((item) => item.el);

  if (sections.length) {
    const updateActiveNav = () => {
      const marker = window.scrollY + 140;
      const firstTop = sections[0].el.offsetTop;
      let activeId = null;

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        activeId = sections[sections.length - 1].el.id;
      } else if (marker >= firstTop) {
        for (const item of sections) {
          if (item.el.offsetTop <= marker) activeId = item.el.id;
        }
      }

      navLinks.forEach((a) => {
        a.classList.toggle("active", activeId !== null && a.getAttribute("href") === `#${activeId}`);
      });
    };

    window.addEventListener("scroll", updateActiveNav, { passive: true });
    window.addEventListener("resize", updateActiveNav, { passive: true });
    updateActiveNav();
  }
  // 8. Weekly visitor view counter (parallel to footer copyright, resets every ISO week)
  const viewCounter = document.getElementById("viewCounter");
  const viewCountValue = document.getElementById("viewCountValue");
  if (viewCounter && viewCountValue) {
    const getIsoWeekKey = (date) => {
      const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
      const dayNum = d.getUTCDay() || 7;
      d.setUTCDate(d.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
      return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
    };

    const weekKey = getIsoWeekKey(new Date());
    const storageKey = `shoebnano_viewed_${weekKey}`;
    const alreadyCounted = (() => {
      try {
        return sessionStorage.getItem(storageKey) === "1";
      } catch {
        return false;
      }
    })();

    const action = alreadyCounted ? "get" : "hit";
    fetch(`https://abacus.jasoncameron.dev/${action}/shoebnano-byte.github.io/views-${weekKey}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.value === "number" && Number.isFinite(data.value)) {
          if (!alreadyCounted) {
            try {
              sessionStorage.setItem(storageKey, "1");
            } catch {}
          }
          viewCountValue.textContent = data.value.toLocaleString("en-US");
          viewCounter.hidden = false;
        }
      })
      .catch(() => {
        // Keep hidden gracefully if offline or blocked by privacy extensions
      });
  }
})();
