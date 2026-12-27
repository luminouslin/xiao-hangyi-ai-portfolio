(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  let currentCat = "all";
  let currentOri = "all";
  let currentModalIndex = 0;
  let activeHeroWork = DATA.works[0];
  let activeLabWork = null;

  /* 1. Hero Featured Reel */
  function initHeroReel() {
    const featured = DATA.works.filter((w) => w.featured);
    const video = document.getElementById("heroVideo");
    const catEl = document.getElementById("heroReelCat");
    const titleEl = document.getElementById("heroReelTitle");
    const tabsEl = document.getElementById("heroTabs");
    const stageEl = document.getElementById("heroReelStage");

    function loadHero(work) {
      activeHeroWork = work;
      video.poster = work.poster;
      video.src = work.file;
      video.play().catch(() => {});
      catEl.textContent = `${work.categoryLabel} · ${work.aspectRatio}`;
      titleEl.textContent = work.title;
      Array.from(tabsEl.children).forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.id === work.id);
      });
    }

    featured.forEach((w, idx) => {
      const btn = document.createElement("button");
      btn.className = "reel-tab" + (idx === 0 ? " active" : "");
      btn.dataset.id = w.id;
      btn.textContent = w.title.split(" · ")[0];
      btn.addEventListener("click", () => loadHero(w));
      tabsEl.appendChild(btn);
    });

    stageEl.addEventListener("click", () => {
      const idx = DATA.works.findIndex((x) => x.id === activeHeroWork.id);
      openModal(idx >= 0 ? idx : 0);
    });

    if (featured.length) loadHero(featured[0]);
  }

  /* 2. Works Gallery */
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
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:44px;color:#757066;">这个筛选条件下暂时没有作品，可以换个分类看看。</div>`;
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
          <div class="card-top-tags">
            <span class="tag-pill">${work.categoryLabel}</span>
            <span class="tag-time">${work.duration}</span>
          </div>
        </div>
        <div class="card-body">
          <div class="card-sub">${work.subtitle}</div>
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

  /* 3. Character Consistency 5-Scene Switcher */
  function initSeries() {
    const seriesWorks = DATA.works.filter((w) => w.series === "char-lock");
    const video = document.getElementById("labVideo");
    const subEl = document.getElementById("labSub");
    const titleEl = document.getElementById("labTitle");
    const descEl = document.getElementById("labDesc");
    const strip = document.getElementById("labSceneStrip");
    const inspectBtn = document.getElementById("labInspectBtn");

    function loadScene(work, idx) {
      activeLabWork = work;
      video.poster = work.poster;
      video.src = work.file;
      video.play().catch(() => {});
      subEl.textContent = work.subtitle;
      titleEl.textContent = work.title;
      descEl.textContent = work.summary;
      strip.querySelectorAll(".scene-thumb").forEach((el, i) => {
        el.classList.toggle("active", i === idx);
      });
    }

    seriesWorks.forEach((w, idx) => {
      const btn = document.createElement("button");
      btn.className = "scene-thumb" + (idx === 0 ? " active" : "");
      btn.innerHTML = `<img src="${w.poster}" alt="${w.title}" loading="lazy" /><span>${w.sceneLabel || w.title}</span>`;
      btn.addEventListener("click", () => loadScene(w, idx));
      strip.appendChild(btn);
    });

    inspectBtn.addEventListener("click", () => {
      if (!activeLabWork) return;
      const idx = DATA.works.findIndex((x) => x.id === activeLabWork.id);
      openModal(idx >= 0 ? idx : 0);
    });

    if (seriesWorks.length) loadScene(seriesWorks[0], 0);
  }

  /* 4. Workflow Notes */
  function initWorkflow() {
    const listEl = document.getElementById("stepList");
    const detailEl = document.getElementById("stepDetail");

    function renderStep(item) {
      detailEl.innerHTML = `
        <div>
          <h3>${item.title}</h3>
          <p>${item.summary}</p>
          <div class="tool-row">
            ${item.tools.map((t) => `<span class="tool-chip">${t}</span>`).join("")}
          </div>
          <ul class="note-list">
            ${item.notes.map((n) => `<li>${n}</li>`).join("")}
          </ul>
        </div>
        <div>
          <button class="btn-secondary" id="jumpCatBtn" style="padding:8px 16px;font-size:13px;">看这一类代表短片 →</button>
        </div>
      `;
      document.getElementById("jumpCatBtn").addEventListener("click", () => {
        setCategoryFilter(item.filterCategory);
        document.getElementById("works").scrollIntoView({ behavior: "smooth" });
      });
    }

    DATA.workflowSteps.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.className = "step-btn" + (idx === 0 ? " active" : "");
      btn.innerHTML = `
        <span class="step-num">${item.step}</span>
        <span class="step-title">${item.title}</span>
      `;
      btn.addEventListener("click", () => {
        listEl.querySelectorAll(".step-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderStep(item);
      });
      listEl.appendChild(btn);
    });

    renderStep(DATA.workflowSteps[0]);
  }

  /* 5. Video Modal */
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

    document.getElementById("modalSub").textContent = `${work.categoryLabel} · ${work.subtitle}`;
    document.getElementById("modalTitle").textContent = work.title;
    document.getElementById("modalSpecs").innerHTML = `
      <span class="spec-pill">时长 ${work.duration}</span>
      <span class="spec-pill">${work.aspectRatio}</span>
      <span class="spec-pill">${work.resolution}</span>
    `;
    document.getElementById("modalTools").innerHTML = work.tools.map((t) => `<span class="tool-chip">${t}</span>`).join("");
    document.getElementById("modalSummary").textContent = work.summary;
    document.getElementById("modalNotes").textContent = work.notes;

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

  function initModal() {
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

  /* 6. Copy Contact */
  function initContact() {
    const btn = document.getElementById("copyContactBtn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const text = `肖杭沂 | 电话: ${DATA.creator.phone} | 邮箱: ${DATA.creator.email}`;
      navigator.clipboard?.writeText(text).then(() => {
        btn.textContent = "已复制联系方式";
        setTimeout(() => (btn.textContent = "复制联系方式"), 1800);
      });
    });
  }

  initHeroReel();
  initFilters();
  initSeries();
  initWorkflow();
  initModal();
  initContact();
})();
