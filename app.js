// Data awal video contoh (bisa ditambah lewat tombol FAB +)
let videos = JSON.parse(localStorage.getItem('pnvk1_videos')) || [
  {
    id: 1,
    title: 'Alam Pegunungan HD',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-tree-with-yellow-flowers-1173-large.mp4',
    liked: false,
    likes: 12,
    saved: false
  },
  {
    id: 2,
    title: 'Ombak Pantai Santai',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4',
    liked: true,
    likes: 28,
    saved: true
  }
];

let currentTab = 'home';
let activeNavIndex = 0;
let searchQuery = '';

// Elemen DOM
const videoGrid = document.getElementById('videoGrid');
const videoCount = document.getElementById('videoCount');
const sectionTitle = document.getElementById('sectionTitle');
const emptyState = document.getElementById('emptyState');
const emptyText = document.getElementById('emptyText');
const searchInput = document.getElementById('searchInput');
const clearSearch = document.getElementById('clearSearch');
const bottomNav = document.querySelector('.bottom-nav');
const navIndicator = document.getElementById('navIndicator');
const navItems = document.querySelectorAll('.nav-item');
const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const toast = document.getElementById('toast');

// Efek suara klik halus (Web Audio API)
function playPopSound(freq = 540) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(190, ctx.currentTime + 0.065);
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.065);
  } catch (e) {}
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function saveData() {
  localStorage.setItem('pnvk1_videos', JSON.stringify(videos));
}

// Render Daftar Video ke Grid Horizontal
function renderVideos() {
  let filtered = videos.filter(v =>
    v.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (currentTab === 'simpan') {
    filtered = filtered.filter(v => v.saved);
    sectionTitle.textContent = 'Video Tersimpan';
  } else if (currentTab === 'search') {
    sectionTitle.textContent = 'Hasil Pencarian';
  } else {
    sectionTitle.textContent = 'List Video';
  }

  videoCount.textContent = `${filtered.length} Video`;
  videoGrid.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    emptyText.textContent = currentTab === 'simpan'
      ? 'Belum ada video yang disimpan.'
      : 'Video tidak ditemukan. Tekan tombol + hijau untuk menambah!';
    return;
  }

  emptyState.classList.add('hidden');

  filtered.forEach((video, idx) => {
    const card = document.createElement('div');
    card.className = 'video-card';
    card.style.animationDelay = `${idx * 0.05}s`;
    card.innerHTML = `
      <div class="video-preview-box" onclick="openVideoPlayer(${video.id})">
        <video src="${video.url}" muted preload="metadata" playsinline></video>
        <div class="play-badge">
          <div class="play-circle">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white" style="margin-left:2px;">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </div>
        </div>
      </div>
      <div class="card-info">
        <div class="video-title" title="${video.title}">${video.title}</div>
        <div class="card-actions">
          <button class="action-pill bubble-btn ${video.liked ? 'liked' : ''}" onclick="toggleLike(${video.id})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="${video.liked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.3">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <span>${video.likes}</span>
          </button>
          <button class="action-pill bubble-btn ${video.saved ? 'saved' : ''}" onclick="toggleSave(${video.id})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="${video.saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.3">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
            <span>${video.saved ? 'Disimpan' : 'Simpan'}</span>
          </button>
        </div>
      </div>
    `;
    videoGrid.appendChild(card);
  });
}

// Like & Simpan
window.toggleLike = function(id) {
  playPopSound(620);
  const vid = videos.find(v => v.id === id);
  if (vid) {
    vid.liked = !vid.liked;
    vid.likes += vid.liked ? 1 : -1;
    saveData();
    renderVideos();
  }
};

window.toggleSave = function(id) {
  playPopSound(580);
  const vid = videos.find(v => v.id === id);
  if (vid) {
    vid.saved = !vid.saved;
    saveData();
    renderVideos();
    showToast(vid.saved ? 'Video berhasil disimpan!' : 'Dihapus dari simpanan');
  }
};

// Preview Pemutar Video di Modal
window.openVideoPlayer = function(id) {
  playPopSound(500);
  const vid = videos.find(v => v.id === id);
  if (!vid) return;
  openModal(vid.title, `
    <video src="${vid.url}" controls autoplay playsinline style="width:100%; border-radius:16px; background:#000; max-height:320px;"></video>
    <div style="display:flex; gap:10px; margin-top:14px;">
      <button class="btn-green-full bubble-btn" onclick="deleteVideo(${vid.id})" style="background:linear-gradient(135deg,#ef4444,#dc2626); box-shadow:0 6px 18px rgba(239,68,68,0.3);">Hapus Video</button>
    </div>
  `);
};

window.deleteVideo = function(id) {
  videos = videos.filter(v => v.id !== id);
  saveData();
  closeModal();
  renderVideos();
  showToast('Video dihapus');
};

// Modal Helper
function openModal(title, htmlContent) {
  modalTitle.textContent = title;
  modalBody.innerHTML = htmlContent;
  modalOverlay.classList.remove('hidden');
}

function closeModal() {
  modalOverlay.classList.add('hidden');
  modalBody.innerHTML = '';
}

document.getElementById('modalClose').addEventListener('click', () => {
  playPopSound(440);
  closeModal();
});

modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Tambah Video (FAB +)
document.getElementById('fabAdd').addEventListener('click', () => {
  playPopSound(600);
  openModal('Tambah Video Baru', `
    <div class="form-group">
      <label>Judul Video</label>
      <input type="text" id="newVidTitle" class="form-input" placeholder="Contoh: Gameplay Seru">
    </div>
    <div class="form-group">
      <label>Pilih File Video dari HP (opsional)</label>
      <input type="file" id="newVidFile" class="form-input" accept="video/*">
    </div>
    <div class="form-group">
      <label>Atau Masukkan Link Video (.mp4)</label>
      <input type="url" id="newVidUrl" class="form-input" placeholder="https://.../video.mp4">
    </div>
    <button class="btn-green-full bubble-btn" id="btnSubmitVideo">Tambahkan ke Grid</button>
  `);

  document.getElementById('btnSubmitVideo').addEventListener('click', () => {
    const title = document.getElementById('newVidTitle').value.trim() || 'Video Baru PNVK1';
    const fileInput = document.getElementById('newVidFile');
    const urlInput = document.getElementById('newVidUrl').value.trim();

    let finalUrl = urlInput;
    if (fileInput.files && fileInput.files[0]) {
      finalUrl = URL.createObjectURL(fileInput.files[0]);
    }

    if (!finalUrl) {
      showToast('Pilih file video atau isi URL dulu!');
      return;
    }

    videos.unshift({
      id: Date.now(),
      title: title,
      url: finalUrl,
      liked: false,
      likes: 0,
      saved: false
    });

    saveData();
    closeModal();
    renderVideos();
    showToast('Video ditambahkan ke grid!');
  });
});

// Light / Dark Mode Toggle
const btnTheme = document.getElementById('btnTheme');
const themeIcon = document.getElementById('themeIcon');

btnTheme.addEventListener('click', () => {
  playPopSound(520);
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  themeIcon.innerHTML = isDark
    ? '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>'
    : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
  showToast(isDark ? 'Mode Gelap Aktif' : 'Mode Terang Aktif');
});

// Tombol Notifikasi
document.getElementById('btnNotif').addEventListener('click', () => {
  playPopSound(560);
  document.getElementById('notifDot').style.display = 'none';
  openModal('Notifikasi', `
    <p style="font-size:0.9rem; color:var(--text-secondary); line-height:1.55;">
      Selamat datang di <strong>PNVK1</strong>! Kamu bisa menggeser atau menekan tombol menu navigasi Liquid Glass di bawah.
    </p>
  `);
});

// Tombol Detail
document.getElementById('btnDetail').addEventListener('click', () => {
  playPopSound(560);
  openModal('Detail PNVK1', `
    <p style="font-size:0.9rem; color:var(--text-secondary); line-height:1.6;">
      <strong>PNVK1</strong> adalah portal koleksi video ringan dengan desain modern, navigasi <em>Liquid Glass</em> interaktif, dan penyimpanan lokal otomatis.
    </p>
  `);
});

// Pencarian Real-time
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  clearSearch.classList.toggle('hidden', searchQuery.length === 0);
  renderVideos();
});

clearSearch.addEventListener('click', () => {
  searchQuery = '';
  searchInput.value = '';
  clearSearch.classList.add('hidden');
  renderVideos();
});

// ==========================================
// NAVIGATOR LIQUID GLASS (Bisa Dipencet & Digeser)
// ==========================================
function activateNavTab(index, triggerSound = true) {
  if (index < 0) index = 0;
  if (index >= navItems.length) index = navItems.length - 1;

  const targetBtn = navItems[index];
  const tab = targetBtn.getAttribute('data-tab');

  if (triggerSound && index !== activeNavIndex) {
    playPopSound(520 + index * 40);
  }

  activeNavIndex = index;

  navItems.forEach((item, i) => {
    item.classList.toggle('active', i === index);
  });

  // Reset stretch dan geser indikator kapsul ke posisi tab
  navIndicator.classList.remove('dragging');
  navIndicator.style.transform = `translateX(${index * 100}%) scaleX(1) scaleY(1)`;

  if (tab === 'akun') {
    openModal('Profil Akun', `
      <div style="text-align:center; padding:10px 0;">
        <div style="width:68px; height:68px; border-radius:50%; background:var(--green-soft); color:var(--green-primary); display:flex; align-items:center; justify-content:center; margin:0 auto 12px; font-weight:900; font-size:1.5rem; border:2px solid var(--green-primary);">P1</div>
        <h4 style="margin-bottom:4px; font-size:1.05rem;">Pengguna PNVK1</h4>
        <p style="font-size:0.84rem; color:var(--text-secondary);">Total Video: <strong>${videos.length}</strong> &bull; Disimpan: <strong>${videos.filter(v => v.saved).length}</strong></p>
      </div>
    `);
    return;
  }

  currentTab = tab;
  if (tab === 'search') {
    searchInput.focus();
  }
  renderVideos();
}

// 1. Klik langsung pada item navigasi
navItems.forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    if (!isDraggingNav) {
      activateNavTab(idx, true);
    }
  });
});

// 2. Geser (Touch & Mouse Drag) pada Liquid Glass Bar
let isPointerDown = false;
let isDraggingNav = false;
let startX = 0;

function handleDragStart(clientX) {
  isPointerDown = true;
  isDraggingNav = false;
  startX = clientX;
}

function handleDragMove(clientX) {
  if (!isPointerDown) return;
  const diffX = clientX - startX;

  // Mulai mode geser jika gerakan lebih dari 6px
  if (Math.abs(diffX) > 6) {
    isDraggingNav = true;
    navIndicator.classList.add('dragging');
  }

  if (!isDraggingNav) return;

  const navRect = bottomNav.getBoundingClientRect();
  const innerWidth = navRect.width - 10; // dikurangi padding kiri-kanan (5px * 2)
  const itemWidth = innerWidth / 4;

  // Hitung posisi relatif indikator dalam persentase terhadap lebar 1 item
  const relX = clientX - navRect.left - 5 - (itemWidth / 2);
  const clampedX = Math.max(0, Math.min(relX, innerWidth - itemWidth));
  const percentX = (clampedX / itemWidth) * 100;

  // Efek cairan memanjang (liquid stretch) saat digeser cepat
  const stretchX = 1.12;
  const squashY = 0.92;
  navIndicator.style.transform = `translateX(${percentX}%) scaleX(${stretchX}) scaleY(${squashY})`;

  // Sorot teks ikon yang sedang dilewati kapsul secara real-time
  const hoverIndex = Math.round(clampedX / itemWidth);
  navItems.forEach((item, i) => {
    item.classList.toggle('active', i === hoverIndex);
  });
}

function handleDragEnd(clientX) {
  if (!isPointerDown) return;
  isPointerDown = false;

  if (isDraggingNav) {
    const navRect = bottomNav.getBoundingClientRect();
    const innerWidth = navRect.width - 10;
    const itemWidth = innerWidth / 4;
    const relX = clientX - navRect.left - 5;
    const targetIndex = Math.floor(relX / itemWidth);

    activateNavTab(targetIndex, true);

    // Tunda reset flag agar tidak memicu event click setelah melepas jari
    setTimeout(() => {
      isDraggingNav = false;
    }, 50);
  }
}

// Event Touch (HP)
bottomNav.addEventListener('touchstart', (e) => {
  handleDragStart(e.touches[0].clientX);
}, { passive: true });

bottomNav.addEventListener('touchmove', (e) => {
  handleDragMove(e.touches[0].clientX);
}, { passive: true });

bottomNav.addEventListener('touchend', (e) => {
  const endX = e.changedTouches[0] ? e.changedTouches[0].clientX : startX;
  handleDragEnd(endX);
});

// Event Mouse (Desktop / Emulator)
bottomNav.addEventListener('mousedown', (e) => {
  handleDragStart(e.clientX);
});

window.addEventListener('mousemove', (e) => {
  if (isPointerDown) handleDragMove(e.clientX);
});

window.addEventListener('mouseup', (e) => {
  if (isPointerDown) handleDragEnd(e.clientX);
});

// Jalankan pertama kali
renderVideos();
