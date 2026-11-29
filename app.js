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
let searchQuery = '';

// Elemen DOM
const videoGrid = document.getElementById('videoGrid');
const videoCount = document.getElementById('videoCount');
const sectionTitle = document.getElementById('sectionTitle');
const emptyState = document.getElementById('emptyState');
const emptyText = document.getElementById('emptyText');
const searchInput = document.getElementById('searchInput');
const clearSearch = document.getElementById('clearSearch');
const navIndicator = document.getElementById('navIndicator');
const navItems = document.querySelectorAll('.nav-item');
const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const toast = document.getElementById('toast');

// Efek suara klik halus (Web Audio API)
function playPopSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.07);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.07);
  } catch (e) {}
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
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

  filtered.forEach(video => {
    const card = document.createElement('div');
    card.className = 'video-card';
    card.innerHTML = `
      <div class="video-preview-box" onclick="openVideoPlayer(${video.id})">
        <video src="${video.url}" muted preload="metadata" playsinline></video>
        <div class="play-badge">
          <div class="play-circle">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </div>
        </div>
      </div>
      <div class="card-info">
        <div class="video-title" title="${video.title}">${video.title}</div>
        <div class="card-actions">
          <button class="action-pill bubble-btn ${video.liked ? 'liked' : ''}" onclick="toggleLike(${video.id})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="${video.liked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <span>${video.likes}</span>
          </button>
          <button class="action-pill bubble-btn ${video.saved ? 'saved' : ''}" onclick="toggleSave(${video.id})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="${video.saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2">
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
  playPopSound();
  const vid = videos.find(v => v.id === id);
  if (vid) {
    vid.liked = !vid.liked;
    vid.likes += vid.liked ? 1 : -1;
    saveData();
    renderVideos();
  }
};

window.toggleSave = function(id) {
  playPopSound();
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
  playPopSound();
  const vid = videos.find(v => v.id === id);
  if (!vid) return;
  openModal(vid.title, `
    <video src="${vid.url}" controls autoplay playsinline style="width:100%; border-radius:14px; background:#000; max-height:320px;"></video>
    <div style="display:flex; gap:10px; margin-top:12px;">
      <button class="btn-green-full bubble-btn" onclick="deleteVideo(${vid.id})" style="background:#ef4444;">Hapus Video</button>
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
  playPopSound();
  closeModal();
});

modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Tambah Video (FAB +)
document.getElementById('fabAdd').addEventListener('click', () => {
  playPopSound();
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
  playPopSound();
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  themeIcon.innerHTML = isDark
    ? '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>'
    : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
  showToast(isDark ? 'Mode Gelap Aktif' : 'Mode Terang Aktif');
});

// Tombol Notifikasi
document.getElementById('btnNotif').addEventListener('click', () => {
  playPopSound();
  document.getElementById('notifDot').style.display = 'none';
  openModal('Notifikasi', `
    <p style="font-size:0.9rem; color:var(--text-secondary); line-height:1.5;">
      Selamat datang di <strong>PNVK1</strong>! Semua video yang kamu tambahkan akan tersusun rapi di grid horizontal.
    </p>
  `);
});

// Tombol Detail
document.getElementById('btnDetail').addEventListener('click', () => {
  playPopSound();
  openModal('Detail PNVK1', `
    <p style="font-size:0.9rem; color:var(--text-secondary); line-height:1.6;">
      <strong>PNVK1</strong> adalah portal koleksi video ringan dengan tampilan bersih, navigasi animasi halus, dan fitur simpan lokal.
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

// Bottom Navigator Animasi Bergerak
navItems.forEach((btn) => {
  btn.addEventListener('click', () => {
    playPopSound();
    const index = parseInt(btn.getAttribute('data-index'));
    const tab = btn.getAttribute('data-tab');

    navItems.forEach(item => item.classList.remove('active'));
    btn.classList.add('active');

    // Geser indikator hijau secara mulus
    navIndicator.style.transform = `translateX(${index * 100}%)`;

    if (tab === 'akun') {
      openModal('Profil Akun', `
        <div style="text-align:center; padding:10px 0;">
          <div style="width:64px; height:64px; border-radius:50%; background:var(--green-soft); color:var(--green-primary); display:flex; align-items:center; justify-content:center; margin:0 auto 10px; font-weight:800; font-size:1.4rem;">P1</div>
          <h4 style="margin-bottom:4px;">Pengguna PNVK1</h4>
          <p style="font-size:0.82rem; color:var(--text-secondary);">Total Video: ${videos.length} | Disimpan: ${videos.filter(v => v.saved).length}</p>
        </div>
      `);
      return;
    }

    currentTab = tab;
    if (tab === 'search') {
      searchInput.focus();
    }
    renderVideos();
  });
});

// Jalankan pertama kali
renderVideos();