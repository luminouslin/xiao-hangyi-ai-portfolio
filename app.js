(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  let currentCat = "all";
  let currentOri = "all";
  let currentModalIndex = 0;
  let activeHeroWork = DATA.works[0];
  let activeLabWork = null;

  /* 1. Interactive Canvas Neural Node Background */
  function initNodeCanvas() {
    const canvas = document.getElementById("nodeCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const mouse = { x: -9999, y: -9999 };

    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    window.addEventListener("mouseleave", () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    const count = Math.min(48, Math.floor((w * h) / 28000));
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.38,
      vy: (Math.random() - 0.5) * 0.38,
      r: Math.random() * 1.6 + 1
    }));

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(56, 189, 248, 0.55)";
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 135) * 0.16})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        const md = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (md < 170) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(129, 140, 248, ${(1 - md / 170) * 0.35})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* 2. Hero Featured Reel Switcher */
  function initHeroReel() {
    const featured = DATA.works.filter((w) => w.featured);
    const video = document.getElementById("heroVideo");
    const badge = document.getElementById("heroReelBadge");
    const title = document.getElementById("heroReelTitle");
    const switchers = document.getElementById("heroSwitchers");
    const openBtn = document.getElementById("heroOpenModal");

    function loadHero(work) {
      activeHeroWork = work;
      video.poster = work.poster;
      video.src = work.file;
      video.play().catch(() => {});
      badge.textContent = `${work.categoryLabel} · ${work.aspectRatio}`;
      title.textContent = work.title;
      Array.from(switchers.children).forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.id === work.id);
      });
    }

    featured.forEach((w, idx) => {
      const btn = document.createElement("button");
      btn.className = "reel-chip" + (idx === 0 ? " active" : "");
      btn.dataset.id = w.id;
      btn.textContent = `0${idx + 1} ${w.categoryLabel}`;
      btn.addEventListener("click", () => loadHero(w));
      switchers.appendChild(btn);
    });

    openBtn.addEventListener("click", () => {
      const idx = DATA.works.findIndex((x) => x.id === activeHeroWork.id);
      openModal(idx >= 0 ? idx : 0);
    });

    if (featured.length) loadHero(featured[0]);
  }

  /* 3. Interactive AI Pipeline */
  function initPipeline() {
    const nodesEl = document.getElementById("pipelineNodes");
    const inspectorEl = document.getElementById("pipelineInspector");

    function renderInspector(node) {
      inspectorEl.innerHTML = `
        <div>
          <div class="inspector-top">
            <span class="inspector-badge">NODE ${node.step} // ${node.enTitle}</span>
            <span class="mono" style="font-size:11px;color:#34d399;">STATUS: ACTIVE</span>
          </div>
          <h3 class="inspector-title">${node.title}</h3>
          <p class="inspector-summary">${node.summary}</p>
          <div class="tool-pills">
            ${node.tools.map((t) => `<span class="tool-pill">${t}</span>`).join("")}
          </div>
          <ul class="inspector-list">
            ${node.highlights.map((h) => `<li>${h}</li>`).join("")}
          </ul>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid rgba(148,163,184,0.14);">
          <span class="mono" style="font-size:11.5px;color:#64748b;">PIPELINE → OUTPUT</span>
          <button class="btn-ghost" id="jumpFilterBtn" style="padding:8px 14px;font-size:12.5px;">筛选对应赛道作品 →</button>
        </div>
      `;
      document.getElementById("jumpFilterBtn").addEventListener("click", () => {
        setCategoryFilter(node.filterCategory);
        document.getElementById("works").scrollIntoView({ behavior: "smooth" });
      });
    }

    DATA.pipelineNodes.forEach((node, idx) => {
      const btn = document.createElement("button");
      btn.className = "node-btn" + (idx === 0 ? " active" : "");
      btn.innerHTML = `
        <div class="node-left">
          <div class="node-step">${node.step}</div>
          <div>
            <div class="node-title">${node.title}</div>
            <div class="node-en">${node.enTitle}</div>
          </div>
        </div>
        <span class="node-arrow">→</span>
      `;
      btn.addEventListener("click", () => {
        nodesEl.querySelectorAll(".node-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderInspector(node);
      });
      nodesEl.appendChild(btn);
    });

    renderInspector(DATA.pipelineNodes[0]);
  }

  /* 4. Character Consistency Lab */
  function initCharLab() {
    const labWorks = DATA.works.filter((w) => w.series === "char-lock");
    const video = document.getElementById("labVideo");
    const hud = document.getElementById("labHud");
    const enTitle = document.getElementById("labEnTitle");
    const title = document.getElementById("labTitle");
    const desc = document.getElementById("labDesc");
    const strip = document.getElementById("labSceneStrip");
    const inspectBtn = document.getElementById("labInspectBtn");

    function loadLabScene(work, idx) {
      activeLabWork = work;
      video.poster = work.poster;
      video.src = work.file;
      video.play().catch(() => {});
      hud.textContent = `CHAR_LOCK // SCENE 0${idx + 1} · ${work.duration}`;
      enTitle.textContent = work.enTitle;
      title.textContent = work.title;
      desc.textContent = work.summary;
      strip.querySelectorAll(".scene-thumb").forEach((el, i) => {
        el.classList.toggle("active", i === idx);
      });
    }

    labWorks.forEach((w, idx) => {
      const btn = document.createElement("button");
      btn.className = "scene-thumb" + (idx === 0 ? " active" : "");
      btn.innerHTML = `<img src="${w.poster}" alt="${w.title}" loading="lazy" /><span>${w.sceneLabel || w.title}</span>`;
      btn.addEventListener("click", () => loadLabScene(w, idx));
      strip.appendChild(btn);
    });

    inspectBtn.addEventListener("click", () => {
      if (!activeLabWork) return;
      const idx = DATA.works.findIndex((x) => x.id === activeLabWork.id);
      openModal(idx >= 0 ? idx : 0);
    });

    if (labWorks.length) loadLabScene(labWorks[0], 0);
  }

  /* 5. Full Works Gallery & Hover Preview */
  function setCategoryFilter(cat) {
    currentCat = cat;
    document.querySelectorAll("#categoryFilters .filter-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.cat === cat);
    });
    renderGallery();
  }

  function renderGallery() {
    const grid = document.getElementById("worksGrid");
    const list = DATA.works.filter((w) => {
      const catOk = currentCat === "all" || w.category === currentCat;
      const oriOk = currentOri === "all" || w.orientation === currentOri;
      return catOk && oriOk;
    });

    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:#94a3b8;">当前筛选条件下暂无匹配作品，请切换画幅或赛道。</div>`;
      return;
    }

    grid.innerHTML = "";
    list.forEach((work) => {
      const globalIdx = DATA.works.findIndex((x) => x.id === work.id);
      const card = document.createElement("article");
      card.className = "work-card";
      card.innerHTML = `
        <div class="card-media">
          <img src="${work.poster}" alt="${work.title}" loading="lazy" />
          <video muted loop playsinline preload="none"></video>
          <div class="card-badges">
            <span class="badge-cat">${work.categoryLabel}</span>
            <span class="badge-dur">${work.duration} · ${work.aspectRatio}</span>
          </div>
          <span class="play-hint">OPEN DIRECTOR CUT</span>
        </div>
        <div class="card-body">
          <div class="card-en">${work.enTitle}</div>
          <h3 class="card-title">${work.title}</h3>
          <p class="card-summary">${work.summary}</p>
          <div class="card-tools">
            ${work.tools.map((t) => `<span class="card-tool">${t}</span>`).join("")}
          </div>
        </div>
      `;

      const vid = card.querySelector("video");
      card.addEventListener("mouseenter", () => {
        if (!vid.src) vid.src = work.file;
        card.classList.add("is-previewing");
        vid.play().catch(() => {});
      });
      card.addEventListener("mouseleave", () => {
        card.classList.remove("is-previewing");
        vid.pause();
        vid.currentTime = 0;
      });
      card.addEventListener("click", () => openModal(globalIdx));
      grid.appendChild(card);
    });
  }

  function initFilters() {
    document.querySelectorAll("#categoryFilters .filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => setCategoryFilter(btn.dataset.cat));
    });
    document.querySelectorAll("#aspectFilters .filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentOri = btn.dataset.ori;
        document.querySelectorAll("#aspectFilters .filter-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.ori === currentOri);
        });
        renderGallery();
      });
    });
    renderGallery();
  }

  /* 6. Director's Cut Modal */
  const modal = document.getElementById("videoModal");
  const modalStage = document.getElementById("modalStage");
  const modalVideo = document.getElementById("modalVideo");

  function openModal(index) {
    currentModalIndex = (index + DATA.works.length) % DATA.works.length;
    const work = DATA.works[currentModalIndex];

    modalStage.classList.toggle("portrait", work.orientation === "portrait");
    modalVideo.poster = work.poster;
    modalVideo.src = work.file;
    modalVideo.play().catch(() => {});

    document.getElementById("modalEnTitle").textContent = `${work.enTitle} · #${String(currentModalIndex + 1).padStart(2, "0")}`;
    document.getElementById("modalTitle").textContent = work.title;
    document.getElementById("modalSpecs").innerHTML = `
      <div class="spec-box"><div class="k">DURATION</div><div class="v">${work.duration}</div></div>
      <div class="spec-box"><div class="k">RESOLUTION</div><div class="v">${work.resolution}</div></div>
      <div class="spec-box"><div class="k">ASPECT</div><div class="v">${work.aspectRatio}</div></div>
    `;
    document.getElementById("modalTools").innerHTML = work.tools.map((t) => `<span class="tool-pill">${t}</span>`).join("");
    document.getElementById("modalSummary").textContent = work.summary;
    document.getElementById("modalBreakdown").textContent = work.breakdown;
    document.getElementById("modalPrompt").textContent = work.promptSample;

    const copyBtn = document.getElementById("copyPromptBtn");
    copyBtn.textContent = "复制参考 Prompt";
    copyBtn.onclick = () => {
      navigator.clipboard?.writeText(work.promptSample).then(() => {
        copyBtn.textContent = "已复制到剪贴板 ✓";
        setTimeout(() => (copyBtn.textContent = "复制参考 Prompt"), 1800);
      });
    };

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    modalVideo.pause();
    modalVideo.removeAttribute("src");
    modalVideo.load();
    document.body.style.overflow = "";
  }

  function initModalEvents() {
    document.getElementById("modalClose").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.getElementById("modalPrev").addEventListener("click", () => openModal(currentModalIndex - 1));
    document.getElementById("modalNext").addEventListener("click", () => openModal(currentModalIndex + 1));
    window.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("open")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") openModal(currentModalIndex - 1);
      if (e.key === "ArrowRight") openModal(currentModalIndex + 1);
    });
  }

  /* 7. AI Interviewer Terminal */
  function initTerminal() {
    const log = document.getElementById("terminalLog");
    const chips = document.getElementById("qaChips");
    const form = document.getElementById("terminalForm");
    const input = document.getElementById("terminalInput");

    function appendMsg(role, text, typewriter) {
      const div = document.createElement("div");
      div.className = `msg ${role}`;
      log.appendChild(div);
      if (!typewriter) {
        div.textContent = text;
        log.scrollTop = log.scrollHeight;
        return;
      }
      let i = 0;
      const timer = setInterval(() => {
        i += 2;
        div.textContent = text.slice(0, i);
        log.scrollTop = log.scrollHeight;
        if (i >= text.length) clearInterval(timer);
      }, 16);
    }

    function matchAnswer(q) {
      const s = q.toLowerCase();
      if (s.includes("工具") || s.includes("熟练") || s.includes("软件") || s.includes("即梦") || s.includes("tapnow") || s.includes("comfy")) {
        return DATA.qaPresets[0].a;
      }
      if (s.includes("一致") || s.includes("角色") || s.includes("换脸") || s.includes("控制")) {
        return DATA.qaPresets[1].a;
      }
      if (s.includes("实习") || s.includes("成果") || s.includes("经验") || s.includes("fairy") || s.includes("公司")) {
        return DATA.qaPresets[2].a;
      }
      if (s.includes("英语") || s.includes("英文") || s.includes("学历") || s.includes("联系") || s.includes("到岗") || s.includes("电话") || s.includes("邮箱")) {
        return DATA.qaPresets[3].a;
      }
      return "我擅长用 TapNow、LibTV、小云雀、Updream、即梦 AI、ComfyUI 与 Midjourney 跑通 AI 视频全流程，本页已收录 15 部原创短片供直接检阅。你可以点击左侧按钮打开 PDF 简历，或联系 18138963158 / 1163521541@qq.com 约聊面试！";
    }

    DATA.qaPresets.forEach((item) => {
      const btn = document.createElement("button");
      btn.className = "qa-chip";
      btn.textContent = item.q;
      btn.addEventListener("click", () => {
        appendMsg("user", item.q, false);
        appendMsg("bot", item.a, true);
      });
      chips.appendChild(btn);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      input.value = "";
      appendMsg("user", val, false);
      appendMsg("bot", matchAnswer(val), true);
    });

    const copyContactBtn = document.getElementById("copyContactBtn");
    copyContactBtn.addEventListener("click", () => {
      const text = `肖杭沂 | 电话: ${DATA.creator.phone} | 邮箱: ${DATA.creator.email}`;
      navigator.clipboard?.writeText(text).then(() => {
        copyContactBtn.textContent = "已复制联系方式 ✓";
        setTimeout(() => (copyContactBtn.textContent = "复制联系方式"), 1800);
      });
    });
  }

  initNodeCanvas();
  initHeroReel();
  initPipeline();
  initCharLab();
  initFilters();
  initModalEvents();
  initTerminal();
})();
