(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Loader ---------- */
  const loader = $("#loader");
  const loaderPct = $("#loaderPct");
  const loaderBar = $("#loaderBar");
  let progress = 0;
  let loaderDone = false;

  const finishLoader = () => {
    if (loaderDone) return;
    loaderDone = true;
    progress = 100;
    if (loaderPct) loaderPct.textContent = "100";
    if (loaderBar) loaderBar.style.width = "100%";
    setTimeout(() => {
      loader?.classList.add("is-done");
      document.body.classList.add("is-loaded");
    }, 320);
  };

  const loaderTimer = setInterval(() => {
    progress = Math.min(100, progress + Math.random() * 16 + 5);
    if (loaderPct) loaderPct.textContent = String(Math.floor(progress));
    if (loaderBar) loaderBar.style.width = progress + "%";
    if (progress >= 100) {
      clearInterval(loaderTimer);
      finishLoader();
    }
  }, 110);

  window.addEventListener("load", () => setTimeout(finishLoader, 500));
  setTimeout(finishLoader, 5000);

  /* ---------- Header, scroll progress, back to top ---------- */
  const header = $("#siteHeader");
  const scrollProgress = $("#scrollProgress");
  const toTop = $("#toTop");

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle("is-scrolled", y > 16);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress) scrollProgress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    toTop?.classList.toggle("is-visible", y > 640);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- Mobile menu ---------- */
  const menuToggle = $("#menuToggle");
  const mobileMenu = $("#mobileMenu");
  let menuOpen = false;

  const setMenu = (open) => {
    menuOpen = open;
    menuToggle?.setAttribute("aria-expanded", String(open));
    menuToggle?.setAttribute("aria-label", open ? "Tutup menu navigasi" : "Buka menu navigasi");
    mobileMenu?.classList.toggle("is-open", open);
    mobileMenu?.setAttribute("aria-hidden", String(!open));
  };

  menuToggle?.addEventListener("click", () => setMenu(!menuOpen));
  $$("#mobileMenu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && menuOpen) setMenu(false);
  });

  /* ---------- Active nav ---------- */
  const navLinks = $$(".desktop-nav .nav-link");
  const observedSections = ["home", "about", "portfolio", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );
    observedSections.forEach((s) => navObserver.observe(s));
  }

  /* ---------- Hero spotlight ---------- */
  const hero = $(".hero");
  if (hero && !reduceMotion) {
    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty("--sx", `${e.clientX - rect.left}px`);
      hero.style.setProperty("--sy", `${e.clientY - rect.top}px`);
    });
  }

  /* ---------- Typewriter ---------- */
  const typewriter = $("#typewriter");
  const phrases = [
    "Creative Fullstack Developer",
    "3D Web Enthusiast",
    "UI Motion Tinkerer",
    "Problem Solver",
  ];

  if (typewriter) {
    if (reduceMotion) {
      typewriter.textContent = phrases[0];
    } else {
      let index = 0;
      let char = 0;
      let deleting = false;

      const step = () => {
        const word = phrases[index];
        char += deleting ? -1 : 1;
        typewriter.textContent = word.slice(0, char);
        let delay = deleting ? 38 : 72;
        if (!deleting && char === word.length) {
          delay = 2100;
          deleting = true;
        } else if (deleting && char === 0) {
          deleting = false;
          index = (index + 1) % phrases.length;
          delay = 360;
        }
        setTimeout(step, delay);
      };

      setTimeout(step, 900);
    }
  }

  /* ---------- Lanyard physics ---------- */
  const stage = $("#lanyardStage");
  const swing = $("#lanyardSwing");
  const card = $("#lanyardCard");

  if (stage && swing && card && !reduceMotion) {
    let angle = 16;
    let velocity = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let tiltX = 0;
    let tiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;

    card.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      card.setPointerCapture?.(e.pointerId);
      card.style.cursor = "grabbing";
    });

    card.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      angle = clamp(angle + dx * 0.3, -34, 34);
      velocity = clamp(dx * 0.16, -3, 3);
      targetTiltY = clamp(targetTiltY + dx * 0.3, -16, 16);
      targetTiltX = clamp(targetTiltX - dy * 0.24, -12, 12);
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      card.style.cursor = "";
      if (e.pointerId !== undefined && card.hasPointerCapture?.(e.pointerId)) {
        card.releasePointerCapture(e.pointerId);
      }
    };

    card.addEventListener("pointerup", endDrag);
    card.addEventListener("pointercancel", endDrag);

    stage.addEventListener("pointermove", (e) => {
      if (dragging) return;
      const rect = stage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetTiltY = clamp(nx * 16, -14, 14);
      targetTiltX = clamp(-ny * 12, -10, 10);
    });

    stage.addEventListener("pointerleave", () => {
      if (dragging) return;
      targetTiltX = 0;
      targetTiltY = 0;
    });

    const tick = (time) => {
      if (!dragging) {
        const idleTarget = Math.sin(time / 1150) * 1.3;
        velocity += (idleTarget - angle) * 0.012 - velocity * 0.045;
        angle += velocity;
      }
      tiltX += (targetTiltX - tiltX) * 0.08;
      tiltY += (targetTiltY - tiltY) * 0.08;
      swing.style.transform = `rotate(${angle.toFixed(2)}deg)`;
      card.style.transform = `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  /* ---------- Portrait hover mask ---------- */
  const portraitStage = $("#portraitStage");
  if (portraitStage && !reduceMotion) {
    portraitStage.addEventListener("pointermove", (e) => {
      const rect = portraitStage.getBoundingClientRect();
      portraitStage.style.setProperty("--mx", ((e.clientX - rect.left) / rect.width) * 100 + "%");
      portraitStage.style.setProperty("--my", ((e.clientY - rect.top) / rect.height) * 100 + "%");
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Stat counters ---------- */
  const counters = $$("[data-count]");
  const runCounter = (el) => {
    const target = Number(el.dataset.count || 0);
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (counters.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      counters.forEach((el) => (el.textContent = el.dataset.count));
    } else {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            runCounter(entry.target);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach((el) => counterObserver.observe(el));
    }
  }

  /* ---------- Portfolio tabs ---------- */
  const tabs = $$(".tab-btn");
  const panels = $$(".tab-panel");

  const activateTab = (name) => {
    tabs.forEach((tab) => {
      const active = tab.dataset.tab === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach((panel) => {
      const active = panel.dataset.panel === name;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
      if (active) {
        $$(".reveal", panel).forEach((el) => el.classList.add("is-visible"));
      }
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tab));
  });

  tabs.forEach((tab, index) => {
    tab.tabIndex = tab.classList.contains("is-active") ? 0 : -1;
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (e.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      if (next === null) return;
      e.preventDefault();
      tabs[next].focus();
      activateTab(tabs[next].dataset.tab);
    });
  });

  /* ---------- Project modal ---------- */
  const projects = {
    nebula: {
      kicker: "PROJECT · 2025",
      title: "Nebula Dashboard",
      desc: "Dashboard analitik untuk memantau performa produk secara real-time. Data dari beberapa sumber digabung ke satu tampilan yang ringan, dengan filter periode dan visualisasi yang mudah dibaca.",
      features: [
        "Komponen chart interaktif dengan Chart.js",
        "Integrasi Supabase Realtime untuk update data langsung",
        "Filter periode, perbandingan metrik, dan ekspor CSV",
        "Optimasi render agar tetap halus di perangkat menengah",
      ],
      role: "Frontend Developer",
      year: "2025",
      tech: ["React", "TypeScript", "Chart.js", "Supabase"],
    },
    articlebot: {
      kicker: "PROJECT · 2025",
      title: "AI Article Bot",
      desc: "Alat bantu konten yang mengubah brief singkat menjadi draft artikel siap edit, lengkap dengan judul alternatif, meta description, dan penjadwalan publikasi.",
      features: [
        "Alur generate artikel dengan OpenAI API dan prompt terstruktur",
        "Editor draft dengan riwayat versi sederhana",
        "Manajemen status konten: draft, review, publish",
        "Autentikasi dan penyimpanan data dengan Prisma + PostgreSQL",
      ],
      role: "Fullstack Developer",
      year: "2025",
      tech: ["Next.js", "OpenAI API", "Tailwind CSS", "Prisma"],
    },
    datahub: {
      kicker: "PROJECT · 2024",
      title: "School Data Hub",
      desc: "Platform internal untuk mengelola data siswa: pendaftaran, pembagian kelas, pencarian cepat, dan laporan yang bisa diekspor. Akses dibatasi berdasarkan peran pengguna.",
      features: [
        "CRUD data siswa dengan validasi dan pencarian instan",
        "Role-based access untuk admin, guru, dan operator",
        "Ekspor laporan ke Excel dan PDF",
        "Dashboard ringkas untuk statistik per kelas",
      ],
      role: "Fullstack Developer",
      year: "2024",
      tech: ["Laravel", "MySQL", "Alpine.js", "Tailwind CSS"],
    },
  };

  const modal = $("#projectModal");
  const modalTitle = $("#modalTitle");
  const modalKicker = $("#modalKicker");
  const modalDesc = $("#modalDesc");
  const modalFeatures = $("#modalFeatures");
  const modalRole = $("#modalRole");
  const modalYear = $("#modalYear");
  const modalTech = $("#modalTech");
  let lastFocused = null;
  let modalOpen = false;

  const openProject = (id) => {
    const data = projects[id];
    if (!data || !modal) return;
    lastFocused = document.activeElement;
    modalKicker.textContent = data.kicker;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modalRole.textContent = data.role;
    modalYear.textContent = data.year;
    modalFeatures.replaceChildren(
      ...data.features.map((feature) => {
        const li = document.createElement("li");
        li.textContent = feature;
        return li;
      })
    );
    modalTech.replaceChildren(
      ...data.tech.map((tech) => {
        const span = document.createElement("span");
        span.textContent = tech;
        return span;
      })
    );
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modalOpen = true;
    $(".modal-close", modal)?.focus();
  };

  const closeModal = () => {
    if (!modal || !modalOpen) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    modalOpen = false;
    if (lastFocused instanceof HTMLElement) lastFocused.focus();
  };

  $$("[data-project]").forEach((btn) => {
    btn.addEventListener("click", () => openProject(btn.dataset.project));
  });

  $$("[data-close-modal]").forEach((el) => el.addEventListener("click", closeModal));

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeModal();
    if (menuOpen) setMenu(false);
  });

  /* ---------- Toast ---------- */
  const toast = $("#toast");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3600);
  };

  /* ---------- Contact form ---------- */
  const contactForm = $("#contactForm");
  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!contactForm.reportValidity()) return;
    const name = ($("#contactName")?.value || "").trim();
    showToast(`Terima kasih${name ? ", " + name : ""}! Pesanmu tersimpan (demo).`);
    contactForm.reset();
  });

  /* ---------- Comments ---------- */
  const seedNow = Date.now();
  const seedComments = [
    { name: "Dimas", text: "Keren banget webnya, animasinya halus dan enak dilihat.", createdAt: seedNow - 5 * 3600e3 },
    { name: "Sinta", text: "Suka banget bagian lanyard-nya, interaktif tapi nggak bikin berat.", createdAt: seedNow - 11 * 3600e3 },
    { name: "Bagas", text: "Gas terus, makin rapi tiap update.", createdAt: seedNow - 20 * 3600e3 },
    { name: "Nadia", text: "Jadi inspirasi buat aku bikin portofolio sendiri. Mantap!", createdAt: seedNow - 30 * 3600e3 },
    { name: "Fajar", text: "Ringan dan nyaman dibuka di HP. Detail kecilnya dapet.", createdAt: seedNow - 46 * 3600e3 },
    { name: "Ayu", text: "Form komentarnya seru, semoga makin banyak karya barunya.", createdAt: seedNow - 70 * 3600e3 },
    { name: "Rizky", text: "Konsep dark dan neon-nya pas, nggak norak.", createdAt: seedNow - 96 * 3600e3 },
    { name: "Tami", text: "Bagian portfolio-nya rapi banget, gampang dicari.", createdAt: seedNow - 130 * 3600e3 },
  ];

  const COMMENT_KEY = "azka.portfolio.comments.v1";
  const MAX_PHOTO = 5 * 1024 * 1024;

  const loadStored = () => {
    try {
      const raw = localStorage.getItem(COMMENT_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((c) => c && c.name && c.text && c.createdAt) : [];
    } catch {
      return [];
    }
  };

  let storedComments = loadStored();
  let visibleCount = 5;
  let pendingPhoto = "";

  const commentList = $("#commentList");
  const commentCount = $("#commentCount");
  const loadMore = $("#loadMore");
  const commentForm = $("#commentForm");
  const photoInput = $("#commentPhoto");
  const fileLabel = $("#fileLabel");
  const fileNote = $("#fileNote");

  const avatarGradients = [
    ["#2563eb", "#38bdf8"],
    ["#7c3aed", "#ec4899"],
    ["#059669", "#34d399"],
    ["#d97706", "#fbbf24"],
    ["#db2777", "#f472b6"],
  ];

  const hashName = (name) => {
    let hash = 0;
    for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    return hash;
  };

  const timeAgo = (ts) => {
    const diff = Date.now() - ts;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "baru saja";
    if (minutes < 60) return `${minutes} menit lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam lalu`;
    return `${Math.floor(hours / 24)} hari lalu`;
  };

  const allComments = () =>
    [...storedComments, ...seedComments].sort((a, b) => b.createdAt - a.createdAt);

  const buildComment = (comment) => {
    const item = document.createElement("article");
    item.className = "comment-item";

    const avatar = document.createElement("span");
    avatar.className = "comment-avatar";
    if (comment.photo) {
      const img = document.createElement("img");
      img.src = comment.photo;
      img.alt = `Foto profil ${comment.name}`;
      avatar.appendChild(img);
    } else {
      const [from, to] = avatarGradients[hashName(comment.name) % avatarGradients.length];
      avatar.style.background = `linear-gradient(135deg, ${from}, ${to})`;
      avatar.textContent = comment.name.trim().charAt(0).toUpperCase() || "?";
    }

    const main = document.createElement("div");
    main.className = "comment-main";

    const meta = document.createElement("div");
    meta.className = "comment-meta";
    const name = document.createElement("strong");
    name.className = "comment-name";
    name.textContent = comment.name;
    const time = document.createElement("time");
    time.className = "comment-time";
    time.textContent = timeAgo(comment.createdAt);
    meta.append(name, time);

    const text = document.createElement("p");
    text.className = "comment-text";
    text.textContent = comment.text;

    main.append(meta, text);
    item.append(avatar, main);
    return item;
  };

  const renderComments = () => {
    if (!commentList) return;
    const comments = allComments();
    commentList.replaceChildren(...comments.slice(0, visibleCount).map(buildComment));
    if (commentCount) commentCount.textContent = `(${comments.length})`;
    if (loadMore) loadMore.hidden = visibleCount >= comments.length;
  };

  const saveStored = () => {
    try {
      localStorage.setItem(COMMENT_KEY, JSON.stringify(storedComments.slice(0, 60)));
    } catch {
      // storage penuh atau diblokir — komentar tetap tampil untuk sesi ini
    }
  };

  loadMore?.addEventListener("click", () => {
    visibleCount += 5;
    renderComments();
  });

  photoInput?.addEventListener("change", () => {
    const file = photoInput.files?.[0];
    if (!file) {
      pendingPhoto = "";
      if (fileLabel) fileLabel.textContent = "Pilih Foto Profil";
      if (fileNote) fileNote.textContent = "Ukuran file maksimal 5 MB";
      return;
    }
    if (!file.type.startsWith("image/")) {
      showToast("File harus berupa gambar.");
      photoInput.value = "";
      return;
    }
    if (file.size > MAX_PHOTO) {
      showToast("Ukuran foto melebihi 5 MB.");
      photoInput.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      pendingPhoto = typeof reader.result === "string" ? reader.result : "";
      if (fileLabel) fileLabel.textContent = file.name;
      if (fileNote) fileNote.textContent = "Foto siap digunakan.";
    };
    reader.readAsDataURL(file);
  });

  commentForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = $("#commentName");
    const textInput = $("#commentText");
    const name = (nameInput?.value || "").trim();
    const text = (textInput?.value || "").trim();

    if (!name || !text) {
      showToast("Nama dan komentar wajib diisi.");
      return;
    }

    storedComments.unshift({
      name: name.slice(0, 40),
      text: text.slice(0, 500),
      photo: pendingPhoto,
      createdAt: Date.now(),
    });
    saveStored();
    visibleCount = Math.max(visibleCount, 5);
    renderComments();
    commentForm.reset();
    pendingPhoto = "";
    if (fileLabel) fileLabel.textContent = "Pilih Foto Profil";
    if (fileNote) fileNote.textContent = "Ukuran file maksimal 5 MB";
    showToast("Komentar terkirim. Terima kasih!");
  });

  renderComments();

  /* ---------- UI sound ---------- */
  const soundToggle = $("#soundToggle");
  let audioCtx = null;
  let sfxOn = false;

  try {
    sfxOn = localStorage.getItem("azka.sfx") === "on";
  } catch {
    sfxOn = false;
  }

  const applySfxState = () => {
    soundToggle?.classList.toggle("is-muted", !sfxOn);
    soundToggle?.setAttribute("aria-pressed", String(sfxOn));
    soundToggle?.setAttribute("aria-label", sfxOn ? "Matikan suara antarmuka" : "Nyalakan suara antarmuka");
  };

  const playClick = () => {
    if (!sfxOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.08);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } catch {
      // audio tidak tersedia
    }
  };

  applySfxState();

  soundToggle?.addEventListener("click", () => {
    sfxOn = !sfxOn;
    try {
      localStorage.setItem("azka.sfx", sfxOn ? "on" : "off");
    } catch {
      // abaikan
    }
    applySfxState();
    if (sfxOn) playClick();
  });

  document.addEventListener("click", (e) => {
    const target = e.target.closest("a, button");
    if (!target || target === soundToggle) return;
    playClick();
  });

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();