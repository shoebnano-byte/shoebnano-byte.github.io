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

    // Generate electrolyte ions (cations in Congo-red glow, anions in subtle blue)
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
      // Illustrative kinetic scaling: low scan rate -> diffusion-like (b ~ 0.55), high -> capacitive (b ~ 0.94)
      const t = (v - 5) / 195;
      const b = (0.55 + 0.39 * Math.pow(t, 0.72)).toFixed(2);
      srVal.textContent = `${Math.round(v)} mV s⁻¹`;
      bVal.textContent = `b ≈ ${b}`;
      if (t < 0.3) {
        regime.textContent = "Diffusion / intercalation";
      } else if (t < 0.65) {
        regime.textContent = "Hybrid pseudocapacitive";
      } else {
        regime.textContent = "Surface-capacitive dominated";
      }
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

      const norm = (scanRate - 5) / 195; // 0 = slow/intercalation, 1 = fast/surface
      ctx.clearRect(0, 0, width, height);

      // Subtle background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, "#0b0f16");
      bgGrad.addColorStop(0.5, "#05070a");
      bgGrad.addColorStop(1, "#0b0f16");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Top & bottom layered MXene / woven carbon-fiber nanosheets
      const drawLayers = (isTop) => {
        const count = 3;
        for (let k = 0; k < count; k++) {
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
          ctx.lineWidth = k === count - 1 ? 2.2 : 1.4;
          ctx.stroke();
        }
      };
      drawLayers(true);
      drawLayers(false);

      // Subtle mini CV-curve overlay on right side (illustrative)
      const plotW = Math.min(210, width * 0.25);
      const plotH = Math.min(92, height * 0.32);
      if (width > 560) {
        const px = width - plotW - 24;
        const py = height * 0.5 - plotH * 0.5 - 14;
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, plotW, plotH);

        // Idealized CV envelope transitions from tilted diffusion peak to quasi-rectangular EDLC
        const cx = px + plotW * 0.5;
        const cy = py + plotH * 0.5;
        const rx = plotW * 0.42;
        const ry = plotH * (0.28 + 0.14 * norm);
        const tilt = (1 - norm) * 16;

        ctx.beginPath();
        ctx.moveTo(cx - rx, cy + ry * 0.45 + tilt * 0.4);
        ctx.bezierCurveTo(
          cx - rx * 0.5, cy - ry - tilt * 0.5,
          cx + rx * 0.4, cy - ry - tilt * 0.1,
          cx + rx, cy - ry * 0.4 - tilt * 0.3
        );
        ctx.bezierCurveTo(
          cx + rx * 0.5, cy + ry + tilt * 0.5,
          cx - rx * 0.4, cy + ry + tilt * 0.1,
          cx - rx, cy + ry * 0.45 + tilt * 0.4
        );
        ctx.closePath();
        ctx.fillStyle = "rgba(200, 31, 55, 0.16)";
        ctx.fill();
        ctx.strokeStyle = "#ff8394";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Moving sweep dot sampled directly on the two cubic Bézier curves
        const p0 = { x: cx - rx, y: cy + ry * 0.45 + tilt * 0.4 };
        const p1 = { x: cx - rx * 0.5, y: cy - ry - tilt * 0.5 };
        const p2 = { x: cx + rx * 0.4, y: cy - ry - tilt * 0.1 };
        const p3 = { x: cx + rx, y: cy - ry * 0.4 - tilt * 0.3 };
        const q1 = { x: cx + rx * 0.5, y: cy + ry + tilt * 0.5 };
        const q2 = { x: cx - rx * 0.4, y: cy + ry + tilt * 0.1 };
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

      // Draw faint field lines between nearby opposite ions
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

        // Glow halo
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

        // Core particle
        ctx.fillStyle = ion.isCation ? "#ffe0e4" : "#dce6ff";
        ctx.beginPath();
        ctx.arc(x, y, ion.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        requestAnimationFrame(drawFrame);
      }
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

  // 3. Publications rendering, search, filters, and show-all toggle
  const pubList = document.getElementById("pubList");
  const pubCount = document.getElementById("pubCount");
  const pubSearch = document.getElementById("pubSearch");
  const pubYear = document.getElementById("pubYear");
  const pubRole = document.getElementById("pubRole");
  const showAllBtn = document.getElementById("showAllPubs");
  const pillButtons = Array.from(document.querySelectorAll(".fpill"));

  let activeTopic = "all";
  let showAll = false;

  if (pubList && typeof PUBLICATIONS !== "undefined") {
    // Populate year dropdown dynamically
    const years = [...new Set(PUBLICATIONS.map((p) => p.year))].sort((a, b) => b - a);
    years.forEach((yr) => {
      const opt = document.createElement("option");
      opt.value = String(yr);
      opt.textContent = String(yr);
      pubYear.appendChild(opt);
    });

    const formatAuthors = (raw) =>
      raw.replace(/\b(M\.?\s*Shoeb[#*]?|Mohd\s+Shoeb[#*]?)\b/g, "<strong>$1</strong>");

    const scholarLink = (title) =>
      `https://scholar.google.com/scholar?q=${encodeURIComponent(title)}`;

    const renderPubs = () => {
      const q = (pubSearch?.value || "").trim().toLowerCase();
      const yr = pubYear?.value || "all";
      const rl = pubRole?.value || "all";
      const hasFilter = q !== "" || yr !== "all" || rl !== "all" || activeTopic !== "all";

      const filtered = PUBLICATIONS.filter((p) => {
        if (activeTopic !== "all" && p.topic !== activeTopic) return false;
        if (yr !== "all" && String(p.year) !== yr) return false;
        if (rl !== "all" && p.role !== rl) return false;
        if (q) {
          const hay = `${p.title} ${p.journal} ${p.authors} ${p.date}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const listToShow = showAll || hasFilter ? filtered : filtered.filter((p) => p.featured);
      const hiddenCount = filtered.length - listToShow.length;

      pubList.innerHTML = listToShow
        .map((p) => {
          const badge = p.note
            ? `<span class="rtag">${p.note}</span>`
            : p.role === "first"
              ? `<span class="rtag">First Author</span>`
              : "";
          return `
            <li>
              <div class="yr">${p.year}<small>${p.date.split("/")[0]}/${p.year}</small></div>
              <div>
                <div class="pub-title">
                  <a href="${scholarLink(p.title)}" target="_blank" rel="noopener noreferrer">${p.title}</a>
                </div>
                <div class="pub-authors">${formatAuthors(p.authors)}</div>
                <div class="pub-venue">
                  <em>${p.journal}</em>
                  ${badge}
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
        if (showAll || hasFilter) {
          pubCount.textContent = `Showing ${listToShow.length} of ${PUBLICATIONS.length} CV publications`;
        } else {
          pubCount.textContent = `Showing ${listToShow.length} selected highlights · ${PUBLICATIONS.length} SCI-indexed publications listed in full`;
        }
      }

      if (showAllBtn) {
        if (hasFilter) {
          showAllBtn.style.display = "none";
        } else {
          showAllBtn.style.display = "inline-flex";
          showAllBtn.textContent = showAll
            ? "Show selected highlights only"
            : `Show all ${PUBLICATIONS.length} publications (+${hiddenCount} more)`;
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

  // 4. Render conferences (highlight first 6, expandable to all 13)
  const confGrid = document.getElementById("confGrid");
  const toggleConfBtn = document.getElementById("toggleConfs");
  let showAllConfs = false;

  if (confGrid && typeof CONFERENCES !== "undefined") {
    const renderConfs = () => {
      const items = showAllConfs ? CONFERENCES : CONFERENCES.slice(0, 6);
      confGrid.innerHTML = items
        .map(
          (c) => `
          <article class="conf-card">
            <div class="conf-meta">${c.date} · ${c.location}</div>
            <div class="conf-title">${c.title}</div>
            <div class="conf-venue">${c.venue}</div>
          </article>
        `
        )
        .join("");
      if (toggleConfBtn) {
        toggleConfBtn.textContent = showAllConfs
          ? "Show fewer conferences"
          : `Show all ${CONFERENCES.length} conferences & seminars`;
      }
    };
    toggleConfBtn?.addEventListener("click", () => {
      showAllConfs = !showAllConfs;
      renderConfs();
    });
    renderConfs();
  }

  // 5. Copy email button in footer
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

  // 6. Active section highlight in sticky nav (single active item, cleared at top)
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
          if (item.el.offsetTop <= marker) {
            activeId = item.el.id;
          }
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
})();
