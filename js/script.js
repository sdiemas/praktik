/* ========== HELPER FUNCTIONS ========== */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => context.querySelectorAll(selector);
const on = (element, event, handler) => element && element.addEventListener(event, handler);

/* ========== PROTEKSI LOGIN ========== */
(() => {
  const currentPage = document.body.dataset.page;
  const protectedPages = ["dashboard", "tracking", "stok"];
  
  if (protectedPages.includes(currentPage) && !localStorage.getItem("currentUser")) {
    sessionStorage.setItem("needLogin", "true");
    window.location.replace("index.html");
  }
})();

/* ========== NAVBAR FUNCTIONALITY ========== */
(() => {
  const toggleBtn = $("#navToggle");
  const menu = $("#primaryMenu");
  const laporanItem = $("#laporanItem");
  const laporanToggle = $("#laporanToggle");
  
  on(toggleBtn, "click", () => {
    const isOpen = menu.classList.toggle("open");
    toggleBtn.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
  
  on(laporanToggle, "click", (e) => {
    e.preventDefault();
    laporanItem.classList.toggle("show");
  });
  
  document.addEventListener("click", (e) => {
    if (menu && toggleBtn && !menu.contains(e.target) && !toggleBtn.contains(e.target)) {
      menu.classList.remove("open");
      toggleBtn.classList.remove("open");
      toggleBtn.setAttribute("aria-expanded", "false");
    }
    
    if (laporanItem && !laporanItem.contains(e.target)) {
      laporanItem.classList.remove("show");
    }
  });
  
  const logoutBtn = $("#logoutBtn");
  on(logoutBtn, "click", () => {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
  });
  
  const currentPath = location.pathname.split("/").pop() || "index.html";
  $$(".nav-link[href]").forEach(link => {
    if (link.getAttribute("href") === currentPath) {
      link.classList.add("active");
    }
  });
})();

/* ========== LOGIN PAGE ========== */
if (document.body.dataset.page === "login") {
  const noticePanel = $("#loginNotice");
  
  if (sessionStorage.getItem("needLogin") === "true") {
    noticePanel.textContent = "Anda harus login terlebih dahulu.";
    noticePanel.classList.remove("hidden");
    sessionStorage.removeItem("needLogin");
  }
  
  $$("[data-open]").forEach(btn => {
    on(btn, "click", () => {
      const modalId = btn.dataset.open;
      const modal = $("#" + modalId);
      if (modal) modal.showModal();
    });
  });
  
  $$("[data-close]").forEach(btn => {
    on(btn, "click", () => {
      const modalId = btn.dataset.close;
      const modal = $("#" + modalId);
      if (modal) modal.close();
    });
  });
  
  const loginForm = $("#loginForm");
  const loginMsg = $("#loginMsg");
  
  on(loginForm, "submit", (e) => {
    e.preventDefault();
    loginMsg.classList.add("hidden");
    
    const email = $("#email").value.trim().toLowerCase();
    const password = $("#password").value.trim();
    
    const users = (Array.isArray(window.dataPengguna) ? window.dataPengguna : [])
      .concat(JSON.parse(localStorage.getItem("users") || "[]"));
    
    const user = users.find(u => 
      u.email.toLowerCase() === email && u.password === password
    );
    
    if (!user) {
      loginMsg.textContent = "Email atau password salah.";
      loginMsg.classList.remove("hidden");
      return;
    }
    
    localStorage.setItem("currentUser", JSON.stringify(user));
    window.location.href = "dashboard.html";
  });
}

/* ========== DASHBOARD PAGE ========== */
if (document.body.dataset.page === "dashboard") {
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const greetingText = $("#greetingText");
  
  const updateGreeting = () => {
    const hour = new Date().getHours();
    let greeting = "Selamat Malam";
    
    if (hour >= 5 && hour < 11) {
      greeting = "Selamat Pagi";
    } else if (hour >= 11 && hour < 15) {
      greeting = "Selamat Siang";
    } else if (hour >= 15 && hour < 18) {
      greeting = "Selamat Sore";
    }
    
    greetingText.textContent = currentUser 
      ? `${greeting}, ${currentUser.nama}` 
      : greeting;
  };
  
  updateGreeting();
}

/* ========== TRACKING PAGE ========== */
if (document.body.dataset.page === "tracking") {
  const input = $("#doInput");
  const searchBtn = $("#doSearch");
  const resultCard = $("#doResult");
  const messagePanel = $("#doMsg");
  
  const elements = {
    nomor: $("#resNomor"),
    nama: $("#resNama"),
    status: $("#resStatus"),
    bar: $("#resBar"),
    ekspedisi: $("#resEkspedisi"),
    tanggal: $("#resTanggal"),
    paket: $("#resPaket"),
    total: $("#resTotal"),
    timeline: $("#resTimeline")
  };
  
  const getStatusMeta = (status) => {
    const statusLower = (status || "").toLowerCase();
    
    if (statusLower.includes("selesai")) {
      return { percent: 100, label: "Selesai" };
    }
    if (statusLower.includes("dalam")) {
      return { percent: 70, label: "Dalam Perjalanan" };
    }
    if (statusLower.includes("dikirim")) {
      return { percent: 40, label: "Dikirim" };
    }
    if (statusLower.includes("proses")) {
      return { percent: 25, label: "Proses" };
    }
    if (statusLower.includes("gagal")) {
      return { percent: 100, label: "Gagal" };
    }
    
    return { percent: 10, label: status || "Tidak diketahui" };
  };
  
  const formatDate = (isoDate) => {
    if (!isoDate) return "-";
    return new Date(isoDate).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };
  
  const clearResult = () => {
    resultCard.style.display = "none";
    elements.timeline.innerHTML = "";
    elements.bar.style.width = "0%";
  };
  
  const renderResult = (data) => {
    messagePanel.classList.add("hidden");
    resultCard.style.display = "block";
    
    elements.nomor.textContent = `Nomor DO: ${data.nomorDO}`;
    elements.nama.textContent = data.nama;
    
    const statusMeta = getStatusMeta(data.status);
    elements.status.textContent = statusMeta.label;
    elements.bar.style.width = statusMeta.percent + "%";
    
    elements.ekspedisi.textContent = data.ekspedisi || "-";
    elements.tanggal.textContent = formatDate(data.tanggalKirim);
    elements.paket.textContent = data.paket || "-";
    elements.total.textContent = data.total || "-";
    
    elements.timeline.innerHTML = "";
    (data.perjalanan || []).forEach(item => {
      const li = document.createElement("li");
      li.innerHTML = `
        <span class="time">${item.waktu}</span>
        <span class="ket">${item.keterangan}</span>
      `;
      elements.timeline.appendChild(li);
    });
  };
  
  const searchTracking = () => {
    const searchKey = (input.value || "").trim();
    
    if (!searchKey) {
      clearResult();
      messagePanel.textContent = "Masukkan nomor DO terlebih dahulu.";
      messagePanel.className = "panel error";
      messagePanel.classList.remove("hidden");
      return;
    }
    
    const trackingData = (window.dataTracking || {})[searchKey];
    
    if (!trackingData) {
      clearResult();
      messagePanel.textContent = "Data tidak ditemukan.";
      messagePanel.className = "panel error";
      messagePanel.classList.remove("hidden");
      return;
    }
    
    renderResult(trackingData);
  };
  
  on(searchBtn, "click", searchTracking);
  
  on(input, "keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      searchTracking();
    }
  });
  
  clearResult();
}

/* ========== STOK PAGE ========== */
if (document.body.dataset.page === "stok") {
  const tbody = $("#stok-body");
  const form = $("#stok-form");
  const searchInput = $("#stok-q");
  const messagePanel = $("#stokMsg");
  const coverFileInput = $("#stok-inCoverFile");
  
  let stokData = Array.isArray(window.dataBahanAjar) 
    ? [...window.dataBahanAjar] 
    : [];
  
  const createTableRow = (item) => {
    return `
      <td>
        ${item.cover 
          ? `<img class="stok-thumb" src="${item.cover}" alt="${item.namaBarang || ''}" onclick="openLightbox('${item.cover}')">` 
          : ''}
      </td>
      <td>${item.kodeLokasi}</td>
      <td>${item.kodeBarang}</td>
      <td>${item.namaBarang}</td>
      <td>${item.jenisBarang}</td>
      <td>${item.edisi}</td>
      <td>${item.stok}</td>
    `;
  };
  
  const renderTable = (dataList) => {
    tbody.innerHTML = "";
    
    // JIKA DATA KOSONG - TAMPILKAN NOTIFIKASI
    if (!dataList || dataList.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 60px 20px; background: linear-gradient(135deg, #f9fafb 0%, #eff6ff 100%);">
            <div style="font-size: 48px; margin-bottom: 16px;">📦</div>
            <div style="font-size: 18px; font-weight: 600; color: #374151; margin-bottom: 8px;">
              Stok Tidak Ditemukan
            </div>
            <div style="font-size: 14px; color: #6b7280;">
              Tidak ada data yang sesuai dengan pencarian Anda
            </div>
          </td>
        </tr>
      `;
      return;
    }
    
    // RENDER DATA NORMAL
    dataList.forEach(item => {
      const tr = document.createElement("tr");
      tr.innerHTML = createTableRow(item);
      tbody.appendChild(tr);
    });
  };
  
  renderTable(stokData);
  
  on(searchInput, "input", () => {
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    if (searchTerm === "") {
      renderTable(stokData);
      return;
    }
    
    const filteredData = stokData.filter(item => {
      return item.namaBarang.toLowerCase().includes(searchTerm) ||
             item.kodeBarang.toLowerCase().includes(searchTerm) ||
             item.kodeLokasi.toLowerCase().includes(searchTerm) ||
             item.jenisBarang.toLowerCase().includes(searchTerm);
    });
    
    renderTable(filteredData);
  });
  
  on(form, "submit", (e) => {
    e.preventDefault();
    messagePanel.classList.add("hidden");
    
    const getValue = (id) => $(id).value.trim();
    
    const kodeLokasi = getValue("#stok-inLokasi");
    const kodeBarang = getValue("#stok-inKode");
    const namaBarang = getValue("#stok-inNama");
    const jenisBarang = getValue("#stok-inJenis");
    const edisiStr = getValue("#stok-inEdisi");
    const stokStr = getValue("#stok-inStok");
    
    const edisi = Number(edisiStr);
    const stok = Number(stokStr);
    
    if (!kodeLokasi || !kodeBarang || !namaBarang || !jenisBarang || !edisiStr || !stokStr) {
      messagePanel.textContent = "Lengkapi semua field.";
      messagePanel.className = "panel error";
      messagePanel.classList.remove("hidden");
      return;
    }
    
    if (!Number.isFinite(edisi) || edisi < 1) {
      messagePanel.textContent = "Edisi harus angka valid ≥ 1.";
      messagePanel.className = "panel error";
      messagePanel.classList.remove("hidden");
      return;
    }
    
    if (!Number.isFinite(stok) || stok < 0) {
      messagePanel.textContent = "Stok harus angka valid ≥ 0.";
      messagePanel.className = "panel error";
      messagePanel.classList.remove("hidden");
      return;
    }
    
    if (stokData.some(item => item.kodeBarang.toLowerCase() === kodeBarang.toLowerCase())) {
      messagePanel.textContent = "Kode barang sudah ada.";
      messagePanel.className = "panel error";
      messagePanel.classList.remove("hidden");
      return;
    }
    
    let coverUrl = "";
    if (coverFileInput.files[0]) {
      coverUrl = URL.createObjectURL(coverFileInput.files[0]);
    }
    
    const newItem = {
      kodeLokasi: kodeLokasi,
      kodeBarang: kodeBarang,
      namaBarang: namaBarang,
      jenisBarang: jenisBarang,
      edisi: String(edisi),
      stok: stok,
      cover: coverUrl
    };
    
    stokData.unshift(newItem);
    if (window.dataBahanAjar) {
      window.dataBahanAjar.unshift(newItem);
    }
    
    renderTable(stokData);
    form.reset();
    searchInput.value = "";
    
    messagePanel.textContent = "Stok berhasil ditambahkan!";
    messagePanel.className = "panel success";
    messagePanel.classList.remove("hidden");
    
    setTimeout(() => {
      messagePanel.classList.add("hidden");
    }, 3000);
  });
  
  // LIGHTBOX FUNCTIONALITY
  const lightbox = $("#lb");
  const lightboxImg = $("#lbImg");
  const lightboxClose = $("#lbClose");
  
  // Global function untuk onclick di HTML
  window.openLightbox = (src) => {
    if (lightbox && lightboxImg) {
      lightboxImg.src = src;
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    }
  };
  
  on(lightboxClose, "click", () => {
    if (lightbox) {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
      
      if (lightboxImg.src.startsWith("blob:")) {
        try {
          URL.revokeObjectURL(lightboxImg.src);
        } catch (error) {
          /* Ignore error */
        }
      }
      
      lightboxImg.src = "";
    }
  });
  
  on(lightbox, "click", (e) => {
    if (e.target === lightbox) {
      lightboxClose.click();
    }
  });
  
  // Close with ESC key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && lightbox.classList.contains("open")) {
      lightboxClose.click();
    }
  });
}

console.log('✅ SITTA App initialized successfully');