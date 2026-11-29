/* ============================================================================
   BAGIAN 7–11: AKTIVITAS 6 RUANGAN, BUKU BUDAYA, TAS DP, MISI AKHIR, & UI
   ============================================================================ */
function openRoomActivity(roomId) {
  const room = HERITAGE_ROOMS.find(r => r.id === roomId);
  if (!room) return;
  playSfx('chime');

  if (roomId === 'room1') renderRoom1ClothingActivity(room);
  else if (roomId === 'room2') renderRoom2ArchitectureRecursive(room);
  else if (roomId === 'room3') renderRoom3HistoryChallenge(room);
  else if (roomId === 'room4') renderRoom4ArtsActivity(room);
  else if (roomId === 'room5') renderRoom5CulinaryGreedy(room);
  else if (roomId === 'room6') renderRoom6LanguageMatching(room);
}

/* --- RUANG 1: BUSANA ADAT --- */
function renderRoom1ClothingActivity(room) {
  const garments = [
    {
      name: "Baju Pesa'an & Kaos Loreng",
      badge: 'Busana Pria Madura',
      desc: "Setelan baju hitam serba longgar yang melambangkan kebebasan dan keterbukaan, dipadukan kaos loreng merah-putih sebagai lambang keberanian serta kejujuran.",
      svg: `<svg viewBox="0 0 180 180" class="w-36 h-36 mx-auto"><rect x="45" y="45" width="90" height="85" rx="12" fill="#171717" stroke="#fbbf24" stroke-width="3"/><rect x="65" y="48" width="50" height="78" fill="#dc2626"/><rect x="65" y="60" width="50" height="10" fill="#fff"/><rect x="65" y="80" width="50" height="10" fill="#fff"/><rect x="65" y="100" width="50" height="10" fill="#fff"/><circle cx="90" cy="28" r="16" fill="#e0a97c"/></svg>`
    },
    {
      name: "Odheng Santapan / Tongkosan",
      badge: 'Ikat Kepala Kehormatan',
      desc: "Penutup kepala dari kain batik tulis Madura yang dilipat membentuk segitiga simetris, melambangkan keluhuran akal budi dan wibawa.",
      svg: `<svg viewBox="0 0 180 180" class="w-36 h-36 mx-auto"><polygon points="90,35 150,115 30,115" fill="#7c2d12" stroke="#fbbf24" stroke-width="4"/><circle cx="90" cy="88" r="14" fill="#f59e0b"/><path d="M55 115 Q90 135 125 115" stroke="#fef3c7" stroke-width="4" fill="none"/></svg>`
    },
    {
      name: "Kebaya Rancongan & Samper",
      badge: 'Busana Wanita Madura',
      desc: "Kebaya berpotongan anggun yang dipadukan kain batik bermotif tegas serta perhiasan emas, mencerminkan keanggunan dan keteguhan wanita Madura.",
      svg: `<svg viewBox="0 0 180 180" class="w-36 h-36 mx-auto"><path d="M60 45 L120 45 L132 105 L48 105 Z" fill="#dc2626" stroke="#fbbf24" stroke-width="3"/><rect x="52" y="105" width="76" height="50" rx="6" fill="#451a03" stroke="#f59e0b" stroke-width="2"/><circle cx="90" cy="28" r="15" fill="#e0a97c"/></svg>`
    }
  ];

  const isDone = GameState.completedRooms.has(room.id);
  showInteractionModal({
    icon: room.icon,
    category: 'Galeri Interaktif 3D • Ruang 1',
    title: room.name,
    algoBadge: 'Mekanika: IF-ELSE (Evaluasi Busana) + DEF',
    bodyHTML: `
      <p>${room.summary}</p>
      <div class="p-4 rounded-2xl bg-stone-900/90 border border-amber-500/30 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-bold uppercase tracking-wider text-amber-400">Inspeksi Model Busana (Putar 360°)</span>
          <div class="flex gap-1.5">
            ${garments.map((g, i) => `
              <button onclick="selectGarmentPreview(${i})" class="px-2.5 py-1 rounded-lg text-xs font-semibold ${i === 0 ? 'bg-amber-600 text-white' : 'bg-stone-800 text-amber-200'} garment-tab cursor-pointer">
                ${g.name.split(' ')[1] || g.name.split(' ')[0]}
              </button>
            `).join('')}
          </div>
        </div>
        <div class="flex flex-col sm:flex-row items-center gap-4">
          <div class="w-full sm:w-44 py-3 rounded-xl bg-black/40 border border-amber-500/20 text-center">
            <div id="garment-stage" style="transition: transform 0.3s ease; transform: rotateY(0deg);">${garments[0].svg}</div>
            <div class="mt-2 flex justify-center gap-2">
              <button onclick="rotateGarmentPreview(-45)" class="px-2.5 py-1 rounded bg-stone-800 hover:bg-amber-700 text-xs cursor-pointer">↺ Putar Kiri</button>
              <button onclick="rotateGarmentPreview(45)" class="px-2.5 py-1 rounded bg-stone-800 hover:bg-amber-700 text-xs cursor-pointer">Putar Kanan ↻</button>
            </div>
          </div>
          <div id="garment-info" class="flex-1 space-y-1.5">
            <span class="text-xs px-2 py-0.5 rounded bg-red-900/70 text-amber-200">${garments[0].badge}</span>
            <h4 class="text-lg font-bold text-amber-200">${garments[0].name}</h4>
            <p class="text-xs sm:text-sm text-amber-100/85">${garments[0].desc}</p>
          </div>
        </div>
      </div>
      <div class="p-4 rounded-2xl bg-red-950/35 border border-amber-400/35 space-y-3">
        <h4 class="font-bold text-amber-300">🎯 Tantangan Budaya: Cocokkan Busana & Maknanya</h4>
        <p class="text-xs sm:text-sm">Bagian pakaian adat Madura manakah yang dikenakan di kepala dari kain batik bermotif tegas dan melambangkan keluhuran budi serta kehormatan?</p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button onclick="submitRoom1Answer(0)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold text-amber-100 cursor-pointer">A. Baju Pesa'an</button>
          <button onclick="submitRoom1Answer(1)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold text-amber-100 cursor-pointer">B. Odheng</button>
          <button onclick="submitRoom1Answer(2)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold text-amber-100 cursor-pointer">C. Kebaya Rancongan</button>
        </div>
        <div id="room1-feedback" class="text-xs sm:text-sm font-medium ${isDone ? 'text-emerald-300' : 'text-amber-200'}">
          ${isDone ? '✅ Tantangan selesai! Artefak Odheng Pusaka Bangkalan telah berada di tasmu.' : 'Pilih jawaban yang tepat untuk meraih Artefak Odheng Pusaka Bangkalan.'}
        </div>
      </div>
    `
  });

  window._room1Garments = garments;
  window._garmentAngle = 0;
}

function selectGarmentPreview(idx) {
  const g = window._room1Garments[idx];
  if (!g) return;
  document.getElementById('garment-stage').innerHTML = g.svg;
  document.getElementById('garment-info').innerHTML = `
    <span class="text-xs px-2 py-0.5 rounded bg-red-900/70 text-amber-200">${g.badge}</span>
    <h4 class="text-lg font-bold text-amber-200">${g.name}</h4>
    <p class="text-xs sm:text-sm text-amber-100/85">${g.desc}</p>
  `;
  document.querySelectorAll('.garment-tab').forEach((btn, i) => {
    btn.className = `px-2.5 py-1 rounded-lg text-xs font-semibold garment-tab cursor-pointer ${i === idx ? 'bg-amber-600 text-white' : 'bg-stone-800 text-amber-200'}`;
  });
}

function rotateGarmentPreview(deg) {
  window._garmentAngle = (window._garmentAngle || 0) + deg;
  const stage = document.getElementById('garment-stage');
  if (stage) stage.style.transform = `rotateY(${window._garmentAngle}deg)`;
}

function submitRoom1Answer(choiceIdx) {
  const hints = [
    "Baju Pesa'an adalah baju hitam longgar untuk badan, bukan ikat kepala.",
    "",
    "Kebaya Rancongan adalah busana atasan wanita Madura."
  ];
  const res = evaluateCulturalAnswer(choiceIdx, 1, hints, () => def_collectArtifact('room1'));
  const fb = document.getElementById('room1-feedback');
  if (fb) {
    fb.className = `text-xs sm:text-sm font-semibold ${res.isCorrect ? 'text-emerald-300' : 'text-amber-300'}`;
    fb.textContent = res.message;
  }
}

/* --- RUANG 2: ARSITEKTUR (RECURSIVE) --- */
const architectureClueTree = {
  level: 1,
  title: 'Lapisan 1: Orientasi Arah Ibadah',
  question: 'Di ujung sebelah manakah bangunan Langgar (surau) selalu ditempatkan dalam kompleks Tanean Lanjhang?',
  options: ['Sisi Timur (Arah Matahari Terbit)', 'Sisi Barat (Menghadap Kiblat)', 'Tepat di Tengah Halaman'],
  correct: 1,
  solved: false,
  nextLayer: {
    level: 2,
    title: 'Lapisan 2: Struktur Kekerabatan Matrilokal',
    question: 'Urutan pembangunan rumah anak perempuan di sisi utara Tanean Lanjhang berjajar dari arah...',
    options: ['Barat ke Timur (Anak Sulung di Barat)', 'Utara ke Selatan', 'Acak sesuai luas tanah'],
    correct: 0,
    solved: false,
    nextLayer: {
      level: 3,
      title: 'Inti Rahasia Arsitektur Madura',
      solved: true,
      secretText: 'Tanean Lanjhang menyatukan Iman (Langgar di Barat), Kekerabatan Ibu (Rumah berjajar), dan Ruang Sosial (Halaman Tengah) dalam satu harmoni!'
    }
  }
};

function renderRoom2ArchitectureRecursive(room) {
  const status = resolveRecursiveClue(architectureClueTree);
  const isDone = GameState.completedRooms.has(room.id);

  const recursiveHTML = (status.complete || isDone)
    ? `<div class="p-4 rounded-2xl bg-emerald-950/50 border border-emerald-400/40 space-y-2">
         <div class="text-xs font-bold uppercase text-emerald-300">🔓 Rekursi Mencapai Base Case (Kedalaman 3)</div>
         <p class="text-sm text-emerald-100 font-medium">${architectureClueTree.nextLayer.nextLayer.secretText}</p>
       </div>`
    : `<div class="p-4 rounded-2xl bg-amber-950/45 border border-amber-400/40 space-y-3">
         <div class="flex items-center justify-between">
           <span class="text-xs font-bold text-amber-300">🔁 ${status.currentClue.title}</span>
           <span class="text-[11px] px-2 py-0.5 rounded bg-black/50 text-amber-200 font-mono">Depth: ${status.depth} / 3</span>
         </div>
         <p class="text-sm font-medium">${status.currentClue.question}</p>
         <div class="grid grid-cols-1 gap-2">
           ${status.currentClue.options.map((opt, idx) => `
             <button onclick="solveArchitectureLayer(${idx})" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold text-amber-100 cursor-pointer">${opt}</button>
           `).join('')}
         </div>
         <div id="room2-feedback" class="text-xs text-amber-300"></div>
       </div>`;

  showInteractionModal({
    icon: room.icon,
    category: 'Galeri Arsitektur • Ruang 2',
    title: room.name,
    algoBadge: 'Mekanika: RECURSIVE (resolveRecursiveClue)',
    bodyHTML: `
      <p>${room.summary}</p>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        ${room.items.map(it => `
          <div class="p-3 rounded-xl bg-stone-900/90 border border-amber-500/25">
            <div class="font-bold text-amber-300 text-xs sm:text-sm">${it.title}</div>
            <p class="mt-1 text-xs text-amber-100/80">${it.detail}</p>
          </div>
        `).join('')}
      </div>
      ${recursiveHTML}
    `
  });
}

function solveArchitectureLayer(choiceIdx) {
  const status = resolveRecursiveClue(architectureClueTree);
  if (status.complete) return;
  const node = status.currentClue;

  const res = evaluateCulturalAnswer(
    choiceIdx,
    node.correct,
    ['Perhatikan arah kiblat umat Islam di Indonesia.', 'Anak tertua ditempatkan paling dekat dengan Langgar di sisi barat.', 'Pola Tanean Lanjhang memiliki aturan adat yang teratur.'],
    () => {
      node.solved = true;
      if (resolveRecursiveClue(architectureClueTree).complete) def_collectArtifact('room2');
      renderRoom2ArchitectureRecursive(HERITAGE_ROOMS[1]);
    }
  );
  const fb = document.getElementById('room2-feedback');
  if (fb && !res.isCorrect) fb.textContent = res.message;
}

/* --- RUANG 3: SEJARAH --- */
function renderRoom3HistoryChallenge(room) {
  const isDone = GameState.completedRooms.has(room.id);
  showInteractionModal({
    icon: room.icon,
    category: 'Galeri Sejarah Sumenep • Ruang 3',
    title: room.name,
    algoBadge: 'Mekanika: IF-ELSE + DEF',
    bodyHTML: `
      <p>${room.summary}</p>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        ${room.items.map(it => `
          <div class="p-3 rounded-xl bg-stone-900/90 border border-amber-500/25">
            <div class="font-bold text-amber-300 text-xs sm:text-sm">${it.title}</div>
            <p class="mt-1 text-xs text-amber-100/80">${it.detail}</p>
          </div>
        `).join('')}
      </div>
      <div class="p-4 rounded-2xl bg-red-950/35 border border-amber-400/35 space-y-3">
        <h4 class="font-bold text-amber-300">🏰 Misi Sejarah Kadipaten Sumenep</h4>
        <p class="text-xs sm:text-sm">Gerbang utama Keraton Sumenep berwarna kuning-hijau yang melambangkan keramahan penguasa keraton terhadap rakyat dan tamu disebut...</p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button onclick="submitRoom3Answer(0)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold cursor-pointer">A. Labang Mesem</button>
          <button onclick="submitRoom3Answer(1)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold cursor-pointer">B. Asta Tinggi</button>
          <button onclick="submitRoom3Answer(2)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold cursor-pointer">C. Candi Bajang Ratu</button>
        </div>
        <div id="room3-feedback" class="text-xs sm:text-sm font-medium ${isDone ? 'text-emerald-300' : 'text-amber-200'}">
          ${isDone ? '✅ Artefak Segel Kerajaan Sumenep telah berhasil diamankan!' : 'Selesaikan teka-teki sejarah untuk memperoleh Segel Kerajaan Sumenep.'}
        </div>
      </div>
    `
  });
}

function submitRoom3Answer(idx) {
  const res = evaluateCulturalAnswer(
    idx, 0,
    ['', 'Asta Tinggi adalah kompleks pemakaman raja-raja Sumenep.', 'Candi Bajang Ratu berada di Trowulan, Jawa Timur.'],
    () => def_collectArtifact('room3')
  );
  const fb = document.getElementById('room3-feedback');
  if (fb) {
    fb.className = `text-xs sm:text-sm font-semibold ${res.isCorrect ? 'text-emerald-300' : 'text-amber-300'}`;
    fb.textContent = res.message;
  }
}

/* --- RUANG 4: KESENIAN --- */
function renderRoom4ArtsActivity(room) {
  const isDone = GameState.completedRooms.has(room.id);
  showInteractionModal({
    icon: room.icon,
    category: 'Sanggar Seni & Tradisi • Ruang 4',
    title: room.name,
    algoBadge: 'Mekanika: Audio Sintesis Saronen + IF-ELSE',
    bodyHTML: `
      <p>${room.summary}</p>
      <div class="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-amber-950/50 border border-amber-400/35">
        <div>
          <div class="font-bold text-amber-300 text-sm">🎺 Uji Nada Alat Musik Saronen</div>
          <div class="text-xs text-amber-100/80">Dengarkan langsung alunan nada pentatonis khas Saronen Madura!</div>
        </div>
        <button onclick="playSfx('saronen')" class="px-4 py-2 rounded-xl madura-btn-gold text-white font-bold text-xs sm:text-sm cursor-pointer">🎵 Tiup Saronen</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        ${room.items.map(it => `
          <div class="p-3 rounded-xl bg-stone-900/90 border border-amber-500/25">
            <div class="font-bold text-amber-300 text-xs sm:text-sm">${it.title}</div>
            <p class="mt-1 text-xs text-amber-100/80">${it.detail}</p>
          </div>
        `).join('')}
      </div>
      <div class="p-4 rounded-2xl bg-red-950/35 border border-amber-400/35 space-y-3">
        <h4 class="font-bold text-amber-300">🐂 Tantangan Seni & Tradisi</h4>
        <p class="text-xs sm:text-sm">Apa nama kereta kayu tradisional yang dikendarai joki di belakang sepasang sapi dalam perlombaan Karapan Sapi?</p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button onclick="submitRoom4Answer(0)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold cursor-pointer">A. Kaleles</button>
          <button onclick="submitRoom4Answer(1)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold cursor-pointer">B. Pedati</button>
          <button onclick="submitRoom4Answer(2)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold cursor-pointer">C. Andong</button>
        </div>
        <div id="room4-feedback" class="text-xs sm:text-sm font-medium ${isDone ? 'text-emerald-300' : 'text-amber-200'}">
          ${isDone ? '✅ Artefak Seruling Emas Saronen sudah kamu miliki!' : 'Jawab tantangan untuk mengklaim Seruling Emas Saronen.'}
        </div>
      </div>
    `
  });
}

function submitRoom4Answer(idx) {
  const res = evaluateCulturalAnswer(
    idx, 0,
    ['', 'Pedati adalah gerobak barang besar beroda dua.', 'Andong adalah kereta kuda beroda empat.'],
    () => def_collectArtifact('room4')
  );
  const fb = document.getElementById('room4-feedback');
  if (fb) {
    fb.className = `text-xs sm:text-sm font-semibold ${res.isCorrect ? 'text-emerald-300' : 'text-amber-300'}`;
    fb.textContent = res.message;
  }
}

/* --- RUANG 5: KULINER (GREEDY) --- */
const CULINARY_GREEDY_ITEMS = [
  { id: 'c1', name: 'Sate Madura Bumbu Kacang', origin: 'Bangkalan & Pamekasan', timeCost: 20, points: 140 },
  { id: 'c2', name: 'Kaldu Kokot Sumenep', origin: 'Sumenep', timeCost: 35, points: 210 },
  { id: 'c3', name: 'Bebek Songkem Sampang', origin: 'Sampang', timeCost: 30, points: 195 },
  { id: 'c4', name: 'Nasi Jagung (Nasek Empog)', origin: 'Seluruh Madura', timeCost: 15, points: 115 },
  { id: 'c5', name: 'Lorjuk & Rengginang Lorjuk', origin: 'Pamekasan', timeCost: 25, points: 130 }
];
let selectedCulinaryIds = new Set();

function renderRoom5CulinaryGreedy(room) {
  selectedCulinaryIds = new Set();
  const optimal = solveGreedyExpedition(CULINARY_GREEDY_ITEMS, 70);
  const isDone = GameState.completedRooms.has(room.id);

  showInteractionModal({
    icon: room.icon,
    category: 'Dapor & Kuliner Nusantara • Ruang 5',
    title: room.name,
    algoBadge: 'Mekanika: GREEDY ALGORITHM (Rasio Poin/Waktu)',
    bodyHTML: `
      <p>${room.summary}</p>
      <div class="p-4 rounded-2xl bg-amber-950/45 border border-amber-400/35 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="font-bold text-amber-300">⚡ Misi Festival Kuliner (Batas Waktu: 70 Menit)</h4>
          <span id="greedy-status-pill" class="text-xs px-2.5 py-1 rounded-full bg-black/50 text-amber-200 font-bold">Waktu Terpakai: 0 / 70 mnt • Poin: 0</span>
        </div>
        <p class="text-xs text-amber-100/85">Gunakan strategi <strong>Greedy Algorithm</strong>: pilih kombinasi hidangan khas Madura dengan rasio <em>Poin per Menit</em> tertinggi tanpa melebihi batas <strong>70 menit</strong> (Target Optimal: ≥ ${optimal.totalPoints - 30} Poin).</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${CULINARY_GREEDY_ITEMS.map(item => `
            <button id="cul-btn-${item.id}" onclick="toggleCulinaryGreedyItem('${item.id}')" class="p-3 rounded-xl madura-btn-ghost text-left text-xs space-y-1 cursor-pointer">
              <div class="flex justify-between font-bold text-amber-200">
                <span>🍲 ${item.name}</span>
                <span class="text-amber-400">+${item.points} Poin</span>
              </div>
              <div class="flex justify-between text-amber-100/70">
                <span>Asal: ${item.origin}</span>
                <span>⏱️ ${item.timeCost} mnt (Rasio: ${(item.points / item.timeCost).toFixed(1)})</span>
              </div>
            </button>
          `).join('')}
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button onclick="evaluateCulinaryGreedySubmission()" class="px-4 py-2 rounded-xl madura-btn text-white font-bold text-xs sm:text-sm cursor-pointer">✅ Sajikan Pilihan Kuliner</button>
          <span id="room5-feedback" class="text-xs font-semibold ${isDone ? 'text-emerald-300' : 'text-amber-200'}">
            ${isDone ? '✅ Artefak Kendil Pusaka Kaldu Kokot sudah diraih!' : ''}
          </span>
        </div>
      </div>
    `
  });
}

function toggleCulinaryGreedyItem(id) {
  const item = CULINARY_GREEDY_ITEMS.find(c => c.id === id);
  if (!item) return;

  if (selectedCulinaryIds.has(id)) {
    selectedCulinaryIds.delete(id);
  } else {
    let usedTime = 0;
    selectedCulinaryIds.forEach(cid => {
      const found = CULINARY_GREEDY_ITEMS.find(x => x.id === cid);
      if (found) usedTime += found.timeCost;
    });
    if (usedTime + item.timeCost > 70) {
      playSfx('wrong');
      showToast('⏱️ Waktu 70 menit tidak mencukupi! Lepas salah satu menu terlebih dahulu.');
      return;
    }
    selectedCulinaryIds.add(id);
    playSfx('step');
  }

  let totalT = 0, totalP = 0;
  CULINARY_GREEDY_ITEMS.forEach(c => {
    const btn = document.getElementById(`cul-btn-${c.id}`);
    if (selectedCulinaryIds.has(c.id)) {
      totalT += c.timeCost;
      totalP += c.points;
      if (btn) btn.classList.add('border-amber-400', 'bg-amber-900/50');
    } else if (btn) {
      btn.classList.remove('border-amber-400', 'bg-amber-900/50');
    }
  });

  const pill = document.getElementById('greedy-status-pill');
  if (pill) pill.textContent = `Waktu Terpakai: ${totalT} / 70 mnt • Poin: ${totalP}`;
}

function evaluateCulinaryGreedySubmission() {
  const optimal = solveGreedyExpedition(CULINARY_GREEDY_ITEMS, 70);
  let playerPoints = 0;
  selectedCulinaryIds.forEach(cid => {
    const found = CULINARY_GREEDY_ITEMS.find(x => x.id === cid);
    if (found) playerPoints += found.points;
  });

  const fb = document.getElementById('room5-feedback');
  if (playerPoints >= optimal.totalPoints - 30) {
    def_collectArtifact('room5');
    if (fb) {
      fb.className = 'text-xs font-semibold text-emerald-300';
      fb.textContent = `Luar biasa! Skor Greedy kamu ${playerPoints} Poin (Optimal sistem: ${optimal.totalPoints} Poin). Kendil Pusaka diraih!`;
    }
  } else {
    playSfx('wrong');
    if (fb) {
      fb.className = 'text-xs font-semibold text-amber-300';
      fb.textContent = `Skor baru ${playerPoints} Poin. Petunjuk Greedy: Prioritaskan menu dengan rasio Poin/Menit tertinggi!`;
    }
  }
}

/* --- RUANG 6: BAHASA --- */
function renderRoom6LanguageMatching(room) {
  const isDone = GameState.completedRooms.has(room.id);
  const vocabPairs = [
    { madura: 'Mator Sakalangkong', indo: 'Terima kasih banyak (Halus / Engghi-Bhunten)' },
    { madura: "Bhuppa' Bhâbhu' Ghuru Rato", indo: 'Penghormatan kepada Ayah, Ibu, Guru, dan Pemimpin' },
    { madura: "Taretan Dhibi'", indo: 'Saudara sendiri (Persaudaraan erat masyarakat Madura)' }
  ];

  showInteractionModal({
    icon: room.icon,
    category: 'Balai Sastra & Abhâsa Madhurâ • Ruang 6',
    title: room.name,
    algoBadge: 'Mekanika: FOR Loop Verifikasi + IF-ELSE',
    bodyHTML: `
      <p>${room.summary}</p>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        ${vocabPairs.map(v => `
          <div class="p-3 rounded-xl bg-stone-900/90 border border-amber-500/25">
            <div class="font-bold text-amber-300 text-xs sm:text-sm">"${v.madura}"</div>
            <p class="mt-1 text-xs text-amber-100/80">${v.indo}</p>
          </div>
        `).join('')}
      </div>
      <div class="p-4 rounded-2xl bg-red-950/35 border border-amber-400/35 space-y-3">
        <h4 class="font-bold text-amber-300">📖 Uji Pemahaman Kearifan Lokal</h4>
        <p class="text-xs sm:text-sm">Ungkapan halus bahasa Madura (<em>Engghi-Bhunten</em>) yang diucapkan sebagai rasa terima kasih yang tulus kepada orang lain adalah...</p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button onclick="submitRoom6Answer(0)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold cursor-pointer">A. Saporana</button>
          <button onclick="submitRoom6Answer(1)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold cursor-pointer">B. Mator Sakalangkong</button>
          <button onclick="submitRoom6Answer(2)" class="p-3 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold cursor-pointer">C. Kamma'a</button>
        </div>
        <div id="room6-feedback" class="text-xs sm:text-sm font-medium ${isDone ? 'text-emerald-300' : 'text-amber-200'}">
          ${isDone ? '✅ Artefak Lontar Carakan Madhurâ sudah tersimpan di tasmu!' : 'Pilih arti yang tepat untuk meraih Lontar Carakan Madhurâ.'}
        </div>
      </div>
    `
  });
}

function submitRoom6Answer(idx) {
  const res = evaluateCulturalAnswer(
    idx, 1,
    ['Saporana berarti permohonan maaf.', '', "Kamma'a berarti hendak ke mana."],
    () => def_collectArtifact('room6')
  );
  const fb = document.getElementById('room6-feedback');
  if (fb) {
    fb.className = `text-xs sm:text-sm font-semibold ${res.isCorrect ? 'text-emerald-300' : 'text-amber-300'}`;
    fb.textContent = res.message;
  }
}

/* --- BUKU BUDAYA & TAS PUSAKA DP --- */
function openCultureBook() {
  playSfx('chime');
  const audit = for_auditHeritageProgress();
  document.getElementById('book-content').innerHTML = `
    <div class="p-4 rounded-2xl bg-amber-950/45 border border-amber-400/35 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="text-xs uppercase text-amber-400 font-bold">Ringkasan Audit Eksplorasi (FOR Loop)</div>
        <div class="text-lg font-bold text-amber-100">${audit.completedCount} dari ${audit.totalRooms} Galeri Budaya Selesai (${audit.percentage}%)</div>
      </div>
      <div class="px-3.5 py-1.5 rounded-xl bg-black/50 text-amber-300 font-bold text-sm">Total Nilai Warisan: ${audit.totalValue} Poin</div>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
      ${HERITAGE_ROOMS.map(room => {
        const unlocked = GameState.completedRooms.has(room.id);
        return `
          <div class="p-4 rounded-2xl border ${unlocked ? 'bg-stone-900/95 border-amber-400/45' : 'bg-stone-950/70 border-stone-700/50 opacity-80'} space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-bold text-amber-300 text-sm">${room.icon} ${room.name}</span>
              <span class="text-xs px-2 py-0.5 rounded-full ${unlocked ? 'bg-emerald-900/70 text-emerald-200' : 'bg-stone-800 text-stone-400'}">${unlocked ? '✅ Terbuka' : '🔒 Terkunci'}</span>
            </div>
            <p class="text-xs text-amber-100/85">${room.summary}</p>
            ${unlocked
              ? `<div class="pt-2 border-t border-amber-500/20 text-xs text-amber-200"><strong>Artefak:</strong> ${room.artifact.icon} ${room.artifact.name} — <em>${room.artifact.desc}</em></div>`
              : `<div class="pt-1 text-[11px] text-amber-400/80 italic">Kunjungi paviliun ini dan selesaikan tantangannya untuk membuka catatan lengkap.</div>`}
          </div>
        `;
      }).join('')}
    </div>
  `;
  openModal('modal-book');
}

function getSelectedBagWeight() {
  let w = 0;
  GameState.inventory.forEach(art => { if (GameState.selectedBagIds.has(art.id)) w += art.weight; });
  return w;
}

function getSelectedBagValue() {
  let v = 0;
  GameState.inventory.forEach(art => { if (GameState.selectedBagIds.has(art.id)) v += art.value; });
  return v;
}

function openInventoryDP() {
  playSfx('chime');
  renderInventoryDPContent();
  openModal('modal-inventory');
}

function renderInventoryDPContent() {
  const container = document.getElementById('inventory-content');
  const items = GameState.inventory;

  if (items.length === 0) {
    container.innerHTML = `
      <div class="p-8 text-center space-y-3">
        <div class="text-4xl">🎒</div>
        <h3 class="text-lg font-bold text-amber-200">Tas Pusaka Masih Kosong</h3>
        <p class="text-sm text-amber-100/80">Jelajahi ke-6 ruangan budaya di sekitar Tanean Lanjhang untuk mengumpulkan artefak warisan Madura!</p>
      </div>
    `;
    return;
  }

  const dpResult = solveKnapsackDP(items, GameState.maxBagCapacity);
  const curWeight = getSelectedBagWeight();
  const curValue = getSelectedBagValue();

  container.innerHTML = `
    <div class="p-4 rounded-2xl bg-amber-950/45 border border-amber-400/35 space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-xs uppercase font-bold text-amber-400">Kapasitas Beban Tas Pusaka: Maksimal ${GameState.maxBagCapacity} kg</div>
          <div class="text-base sm:text-lg font-bold text-amber-100">
            Terpilih: ${curWeight} / ${GameState.maxBagCapacity} kg • Nilai Warisan Aktif: <span class="text-amber-300">${curValue}</span>
          </div>
        </div>
        <button onclick="applyOptimalKnapsackDP()" class="px-4 py-2 rounded-xl madura-btn-gold text-white font-bold text-xs cursor-pointer">
          ⚡ Terapkan Kombinasi Optimal DP (${dpResult.maxHeritageValue})
        </button>
      </div>
      <p class="text-xs text-amber-100/80">Sistem menggunakan <strong>0/1 Knapsack Dynamic Programming</strong> untuk menghitung kombinasi artefak bernilai spiritual tertinggi.</p>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      ${items.map(art => {
        const isEquipped = GameState.selectedBagIds.has(art.id);
        return `
          <div onclick="toggleArtifactInBag('${art.id}')" class="p-4 rounded-2xl border cursor-pointer transition-all ${isEquipped ? 'bg-amber-900/45 border-amber-400' : 'bg-stone-900/85 border-stone-700 hover:border-amber-500/40'}">
            <div class="flex items-center justify-between">
              <span class="font-bold text-amber-200 text-sm">${art.icon} ${art.name}</span>
              <span class="text-xs font-bold px-2 py-0.5 rounded ${isEquipped ? 'bg-emerald-700 text-white' : 'bg-stone-800 text-stone-300'}">${isEquipped ? 'Dipasang' : 'Disimpan'}</span>
            </div>
            <div class="mt-2 flex items-center gap-3 text-xs text-amber-300 font-semibold">
              <span>⚖️ Beban: ${art.weight} kg</span>
              <span>✨ Nilai: ${art.value} Poin</span>
            </div>
            <p class="mt-1.5 text-xs text-amber-100/80">${art.desc}</p>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function toggleArtifactInBag(artId) {
  const art = GameState.inventory.find(a => a.id === artId);
  if (!art) return;
  if (GameState.selectedBagIds.has(artId)) {
    GameState.selectedBagIds.delete(artId);
    playSfx('step');
  } else {
    if (getSelectedBagWeight() + art.weight > GameState.maxBagCapacity) {
      playSfx('wrong');
      showToast(`⚖️ Kapasitas maksimal ${GameState.maxBagCapacity} kg terlampaui!`);
      return;
    }
    GameState.selectedBagIds.add(artId);
    playSfx('chime');
  }
  renderInventoryDPContent();
}

function applyOptimalKnapsackDP() {
  const dpResult = solveKnapsackDP(GameState.inventory, GameState.maxBagCapacity);
  GameState.selectedBagIds = new Set(dpResult.optimalItems.map(a => a.id));
  playSfx('correct');
  showToast(`⚡ Kombinasi Optimal DP diterapkan! Nilai Warisan: ${dpResult.maxHeritageValue}`);
  renderInventoryDPContent();
}

/* --- MISI AKHIR --- */
const finalRecursiveTree = {
  question: 'Segel Rekursif I: Apa makna falsafah utama masyarakat Madura "Bhuppa\' Bhâbhu\' Ghuru Rato"?',
  options: ['Kepatuhan kepada Ayah, Ibu, Guru, dan Pemimpin', 'Keberanian melaut di Selat Madura', 'Seni ukir keraton'],
  correct: 0,
  solved: false,
  nextLayer: {
    question: 'Segel Rekursif II: Mengapa gerbang Keraton Sumenep dinamakan "Labang Mesem"?',
    options: ['Gerbang Terkunci', 'Pintu Tersenyum sebagai lambang keramahan', 'Menara Pengawas'],
    correct: 1,
    solved: false,
    nextLayer: {
      solved: true,
      secretText: 'SELURUH SEGEL WARISAN MADURA TELAH TERBUKA! Engkau resmi diakui sebagai Penjaga Warisan Madura!'
    }
  }
};

function openFinalMissionModal() {
  playSfx('chime');
  if (GameState.finalMissionCompleted) {
    showFinalVictorySummary();
    return;
  }

  const dpOpt = solveKnapsackDP(GameState.inventory, GameState.maxBagCapacity);
  const curBagVal = getSelectedBagValue();
  const isBagOptimal = curBagVal >= dpOpt.maxHeritageValue;
  const recState = resolveRecursiveClue(finalRecursiveTree);

  showInteractionModal({
    icon: '👑',
    category: 'Misi Puncak • The Lost Heritage',
    title: 'THE LAST HERITAGE: PENJAGA WARISAN MADURA',
    algoBadge: 'Integrasi Penuh: DP + GREEDY + RECURSIVE + IF-ELSE',
    bodyHTML: `
      <div class="p-4 rounded-2xl bg-gradient-to-r from-red-950/70 to-amber-950/70 border border-amber-400/50 space-y-2">
        <p class="text-sm text-amber-100">Keenam artefak pusaka telah berkumpul di hadapan <strong>Altar Warisan Madura</strong>. Selesaikan dua ujian penentu di bawah ini:</p>
      </div>
      <div class="p-4 rounded-2xl bg-stone-900/90 border ${isBagOptimal ? 'border-emerald-500/45' : 'border-amber-500/35'} space-y-2">
        <div class="flex items-center justify-between">
          <span class="font-bold text-amber-300 text-sm">1. Ujian Keseimbangan Pusaka (Dynamic Programming)</span>
          <span class="text-xs px-2 py-0.5 rounded ${isBagOptimal ? 'bg-emerald-900 text-emerald-200' : 'bg-amber-900 text-amber-200'}">Nilai Tas: ${curBagVal} / Target Optimal: ${dpOpt.maxHeritageValue}</span>
        </div>
        ${!isBagOptimal
          ? `<button onclick="applyOptimalKnapsackDP(); openFinalMissionModal();" class="px-3.5 py-1.5 rounded-xl madura-btn-gold text-white font-bold text-xs cursor-pointer">⚡ Optimalkan Tas Pusaka Sekarang</button>`
          : `<div class="text-xs font-bold text-emerald-300">✅ Kombinasi Pusaka Optimal Terpenuhi!</div>`}
      </div>
      <div class="p-4 rounded-2xl bg-stone-900/90 border border-amber-500/35 space-y-3">
        <div class="font-bold text-amber-300 text-sm">2. Ujian Segel Leluhur Bertingkat (Recursive)</div>
        ${!recState.complete
          ? `<p class="text-xs sm:text-sm font-medium">${recState.currentClue.question}</p>
             <div class="grid grid-cols-1 gap-2">
               ${recState.currentClue.options.map((opt, idx) => `<button onclick="solveFinalRecursiveStep(${idx})" class="p-2.5 rounded-xl madura-btn-ghost text-left text-xs sm:text-sm font-semibold cursor-pointer">${opt}</button>`).join('')}
             </div>
             <div id="final-rec-feedback" class="text-xs text-amber-300"></div>`
          : `<div class="text-xs font-bold text-emerald-300">✅ Segel Rekursif Terbuka Sempurna!</div>`}
      </div>
      ${isBagOptimal && recState.complete
        ? `<div class="pt-2 text-center"><button onclick="completeFinalHeritageMission()" class="w-full py-3.5 rounded-2xl madura-btn text-white font-extrabold text-base tracking-wide cursor-pointer pulse-glow">🏆 AKTIFKAN CAHAYA WARISAN MADURA</button></div>`
        : ''}
    `
  });
}

function solveFinalRecursiveStep(idx) {
  const recState = resolveRecursiveClue(finalRecursiveTree);
  if (recState.complete) return;
  const node = recState.currentClue;

  const res = evaluateCulturalAnswer(
    idx, node.correct,
    ['Ingat empat pilar penghormatan utama masyarakat Madura.', 'Labang berarti pintu, sedangkan Mesem berarti tersenyum.', 'Periksa kembali catatan di Ruang 3 & Ruang 6.'],
    () => { node.solved = true; openFinalMissionModal(); }
  );
  const fb = document.getElementById('final-rec-feedback');
  if (fb && !res.isCorrect) fb.textContent = res.message;
}

function completeFinalHeritageMission() {
  GameState.finalMissionCompleted = true;
  GameState.rank = 'Penjaga Warisan Madura';
  def_completeMission('The Lost Heritage: Penjaga Warisan Madura', 500);
  updateQuestText('MISI SELESAI! Engkau adalah Penjaga Warisan Madura!');
  showFinalVictorySummary();
}

function showFinalVictorySummary() {
  showInteractionModal({
    icon: '🏆',
    category: 'Penghargaan Tertinggi Nusantara',
    title: 'SELAMAT! PENJAGA WARISAN MADURA',
    algoBadge: 'Status: 100% Warisan Terselamatkan',
    bodyHTML: `
      <div class="p-5 rounded-2xl bg-gradient-to-b from-amber-900/60 to-red-950/70 border-2 border-amber-400 text-center space-y-2">
        <div class="text-4xl">👑✨🏛️</div>
        <h3 class="font-heritage text-xl sm:text-2xl font-extrabold text-amber-200">SERTIFIKAT PENJAGA WARISAN MADURA</h3>
        <p class="text-xs sm:text-sm text-amber-100">Dianugerahkan kepada <strong>${GameState.playerName}</strong> atas keberhasilan menyelamatkan 6 Artefak Pusaka Madura.</p>
        <div class="inline-block px-4 py-1.5 rounded-full bg-black/50 text-amber-300 font-bold text-sm">Total Skor Akhir: ⭐ ${GameState.score} Poin</div>
      </div>
    `
  });
}

/* --- PETA, UI, MODAL, TOAST, & SIKLUS MENU --- */
function openMapModal() {
  playSfx('chime');
  document.getElementById('map-content').innerHTML = `
    <div onclick="teleportPlayerTo(0, 28, 'Halaman Tanean Lanjhang')" class="p-3.5 rounded-2xl madura-btn-ghost cursor-pointer flex items-center gap-3">
      <span class="text-2xl">🌳</span>
      <div><div class="font-bold text-amber-300 text-sm">Gerbang Utama Tanean Lanjhang</div><div class="text-xs text-amber-100/75">Titik awal eksplorasi halaman tengah</div></div>
    </div>
    <div onclick="teleportPlayerTo(0, -2, 'Altar Warisan & Tetua Adat')" class="p-3.5 rounded-2xl madura-btn-ghost cursor-pointer flex items-center gap-3">
      <span class="text-2xl">🔱</span>
      <div><div class="font-bold text-amber-300 text-sm">Altar Warisan & Kiai R. Ahmad</div><div class="text-xs text-amber-100/75">Pusat misi & Tetua Adat Madura</div></div>
    </div>
    ${HERITAGE_ROOMS.map(r => {
      const done = GameState.completedRooms.has(r.id);
      return `
        <div onclick="teleportPlayerTo(${r.doorPos.x}, ${r.doorPos.z}, '${r.name}')" class="p-3.5 rounded-2xl madura-btn-ghost cursor-pointer flex items-center justify-between gap-2">
          <div class="flex items-center gap-3">
            <span class="text-2xl">${r.icon}</span>
            <div><div class="font-bold text-amber-200 text-sm">${r.name}</div><div class="text-xs text-amber-100/75">Artefak: ${r.artifact.name}</div></div>
          </div>
          <span class="text-xs font-bold ${done ? 'text-emerald-400' : 'text-amber-400'}">${done ? '✅' : '➔'}</span>
        </div>
      `;
    }).join('')}
  `;
  openModal('modal-map');
}

function teleportPlayerTo(x, z, label) {
  closeModal('modal-map');
  playerGroup.position.set(x, 0, z);
  playSfx('step');
  showToast(`🧭 Menuju ${label}`);
}

function showInteractionModal({ icon, category, title, algoBadge, bodyHTML }) {
  resetAllMovementInputs();
  GameState.mode = 'MODAL';
  document.getElementById('inter-icon').textContent = icon;
  document.getElementById('inter-category').textContent = category;
  document.getElementById('inter-title').textContent = title;
  document.getElementById('inter-algo-badge').textContent = algoBadge;
  document.getElementById('inter-body').innerHTML = bodyHTML;
  const modal = document.getElementById('modal-interaction');
  modal.classList.remove('hidden'); modal.classList.add('flex');
}

function closeInteractionModal() {
  const modal = document.getElementById('modal-interaction');
  modal.classList.add('hidden'); modal.classList.remove('flex');
  if (GameState.mode === 'MODAL') GameState.mode = 'PLAYING';
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('hidden'); el.classList.add('flex'); }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.add('hidden'); el.classList.remove('flex'); }
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'madura-panel px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-amber-100 shadow-xl transition-all duration-300 transform translate-y-0 opacity-100 text-center';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    setTimeout(() => toast.remove(), 350);
  }, 3200);
}

function updateHUD() {
  const audit = for_auditHeritageProgress();
  const avatarEl = document.getElementById('hud-avatar-icon');
  if (avatarEl) avatarEl.textContent = GameState.gender === 'marlena' ? '👩🏽' : '🧔🏽';
  document.getElementById('hud-score').textContent = GameState.score;
  document.getElementById('hud-rank').textContent = `${GameState.playerName} • ${GameState.rank}`;
  document.getElementById('hud-progress-bar').style.width = `${audit.percentage}%`;
  document.getElementById('hud-progress-text').textContent = `${audit.completedCount}/${audit.totalRooms} Artefak`;
  document.getElementById('hud-inv-count').textContent = GameState.inventory.length;
}

function updateQuestText(text) {
  const el = document.getElementById('hud-quest-text');
  if (el) el.textContent = text;
}

function toggleVirtualJoysticks() {
  GameState.forceVirtualJoysticks = !GameState.forceVirtualJoysticks;
  document.getElementById('btn-toggle-touch').textContent = GameState.forceVirtualJoysticks ? 'Selalu Aktif' : 'Otomatis';
  applyResponsiveControlVisibility();
}

function toggleFullScreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

function startGame() {
  initAudio();
  playSfx('unlock');
  const menu = document.getElementById('main-menu');
  menu.style.opacity = '0';
  setTimeout(() => menu.classList.add('hidden'), 650);

  playerGroup.position.set(0, 0, 29);
  playerGroup.rotation.y = Math.PI;
  cameraYaw = Math.PI;
  transitionProgress = 0;
  GameState.mode = 'TRANSITION';
  updateHUD();
}

function returnToMainMenu() {
  closeModal('modal-settings');
  closeInteractionModal();
  const hud = document.getElementById('game-hud');
  hud.classList.add('hidden'); hud.classList.remove('flex');
  const menu = document.getElementById('main-menu');
  menu.classList.remove('hidden');
  setTimeout(() => { menu.style.opacity = '1'; }, 20);
  GameState.mode = 'MENU';
}

function confirmFarewell() {
  closeModal('modal-exit');
  showToast('🙏 Mator Sakalangkong! Sampai jumpa di Jelajah Warisan Madura.');
}

window.onload = function () {
  init3DWorld();
  animate();
};