/* ============================================================================
   BAGIAN 3: INTEGRASI 6 KONSEP PEMROGRAMAN + KONEKSI BACKEND PYTHON FLASK
   ============================================================================ */

// Helper untuk mengirim data gameplay ke Backend Python (app.py) secara real-time
function syncToPythonBackend(endpoint, payload) {
  fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  .then(res => res.json())
  .then(data => console.log(`[Python Backend ${endpoint}]`, data))
  .catch(() => {}); // Tetap berjalan normal jika dibuka tanpa server Flask
}

// 1. DEF (Functions)
function def_interactNPC(npcId) {
  playSfx('chime');
  if (npcId === 'tetua_adat') {
    const collectedCount = GameState.inventory.length;
    if (GameState.finalMissionCompleted) {
      showFinalVictorySummary();
      return;
    }
    if (collectedCount >= 6) {
      GameState.finalMissionUnlocked = true;
      updateQuestText('Altar Warisan di depan Pendopo Utama telah aktif! Dekati Altar untuk memulai Misi Akhir.');
      openFinalMissionModal();
    } else {
      const remaining = 6 - collectedCount;
      showInteractionModal({
        icon: '👳🏽‍♂️',
        category: 'Tetua Adat Tanean Lanjhang',
        title: 'Kiai R. Ahmad — Penjaga Kawasan',
        algoBadge: 'Mekanika: DEF (def_interactNPC) + IF-ELSE',
        bodyHTML: `
          <div class="p-4 rounded-2xl bg-amber-950/50 border border-amber-400/30 space-y-2">
            <p class="italic text-amber-200">"Assalamu'alaikum, Nak. Selamat datang di Tanean Lanjhang, tanah warisan leluhur Madura."</p>
            <p>Di sekeliling halaman ini terdapat <strong>6 Paviliun Budaya</strong> yang menyimpan kebijaksanaan leluhur kita. Saat ini engkau telah mengumpulkan <strong>${collectedCount} dari 6 Artefak Pusaka</strong>.</p>
            <p class="text-amber-300 font-semibold">Selesaikan tantangan di ${remaining} ruangan tersisa untuk membuka segel <em>The Lost Heritage: Penjaga Warisan Madura</em>!</p>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
            ${HERITAGE_ROOMS.map(r => {
              const done = GameState.completedRooms.has(r.id);
              return `
                <div class="p-2.5 rounded-xl border ${done ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200' : 'bg-stone-900/80 border-amber-500/20 text-amber-200/80'} text-xs">
                  <div class="font-bold">${r.icon} ${r.shortName}</div>
                  <div class="mt-1">${done ? '✅ Artefak Diraih' : '⏳ Belum Selesai'}</div>
                </div>
              `;
            }).join('')}
          </div>
        `
      });
    }
  }
}

function def_collectArtifact(roomId) {
  const room = HERITAGE_ROOMS.find(r => r.id === roomId);
  if (!room) return;

  if (!GameState.completedRooms.has(roomId)) {
    GameState.completedRooms.add(roomId);
    GameState.inventory.push(room.artifact);
    const currentWeight = getSelectedBagWeight();
    if (currentWeight + room.artifact.weight <= GameState.maxBagCapacity) {
      GameState.selectedBagIds.add(room.artifact.id);
    }
    GameState.dpMemoCache = {};
    def_updateScore(200);
    playSfx('artifact');
    showToast(`✨ Artefak Baru Diraih: ${room.artifact.icon} ${room.artifact.name}! (+200 Poin)`);
  }

  const audit = for_auditHeritageProgress();
  updateHUD();

  if (audit.completedCount === 6 && !GameState.finalMissionUnlocked) {
    GameState.finalMissionUnlocked = true;
    def_unlockDoor('altar_pusaka');
    updateQuestText('SEMUA 6 ARTEFAK TERKUMPUL! Dekati Altar Warisan di tengah halaman untuk Misi Akhir!');
    showToast('🏆 Seluruh 6 Artefak terkumpul! Altar Warisan Madura telah terbuka!');
  }
}

function def_unlockDoor(gateId) {
  if (gateId === 'altar_pusaka' && window.altarBeacon) {
    window.altarBeacon.visible = true;
    playSfx('unlock');
  }
}

function def_completeMission(missionName, bonusPoints) {
  def_updateScore(bonusPoints);
  playSfx('fanfare');
  updateHUD();
}

function def_updateScore(delta) {
  GameState.score += delta;
  if (GameState.score >= 1800) {
    GameState.rank = 'Penjaga Warisan Madura';
  } else if (GameState.score >= 1000) {
    GameState.rank = 'Cendekiawan Budaya';
  } else if (GameState.score >= 400) {
    GameState.rank = 'Petualang Nusantara';
  }
  updateHUD();
}

// 2. IF-ELSE (Percabangan) + Sync Python
function evaluateCulturalAnswer(selectedIndex, correctIndex, hintsArray, onSuccessCallback) {
  syncToPythonBackend('/api/evaluate', { selectedIndex, correctIndex, hints: hintsArray });

  if (selectedIndex === correctIndex) {
    playSfx('correct');
    def_updateScore(100);
    onSuccessCallback();
    return { isCorrect: true, message: 'Tepat sekali! Pemahaman budayamu luar biasa (+100 Poin).' };
  } else if (selectedIndex >= 0 && selectedIndex < hintsArray.length) {
    playSfx('wrong');
    return {
      isCorrect: false,
      message: `Belum tepat. Petunjuk Tetua: ${hintsArray[selectedIndex]}`
    };
  } else {
    playSfx('wrong');
    return {
      isCorrect: false,
      message: 'Pilihan tidak valid. Coba amati kembali informasi di ruangan ini.'
    };
  }
}

// 3. FOR (Perulangan) + Sync Python
function for_auditHeritageProgress() {
  syncToPythonBackend('/api/audit', {
    rooms: HERITAGE_ROOMS,
    completedIds: Array.from(GameState.completedRooms)
  });

  let completedCount = 0;
  let totalValue = 0;
  const reportList = [];

  for (let i = 0; i < HERITAGE_ROOMS.length; i++) {
    const room = HERITAGE_ROOMS[i];
    const isCollected = GameState.completedRooms.has(room.id);
    if (isCollected) {
      completedCount++;
      totalValue += room.artifact.value;
    }
    reportList.push({
      roomName: room.name,
      artifactName: room.artifact.name,
      collected: isCollected,
      value: room.artifact.value
    });
  }

  const percentage = Math.round((completedCount / HERITAGE_ROOMS.length) * 100);
  return { completedCount, totalRooms: HERITAGE_ROOMS.length, percentage, totalValue, reportList };
}

// 4. GREEDY ALGORITHM + Sync Python
function solveGreedyExpedition(items, timeLimit) {
  syncToPythonBackend('/api/greedy', { items, timeLimit });

  const sorted = [...items].map(item => ({
    ...item,
    ratio: item.points / item.timeCost
  })).sort((a, b) => b.ratio - a.ratio);

  let remainingTime = timeLimit;
  let totalPoints = 0;
  const chosen = [];

  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].timeCost <= remainingTime) {
      chosen.push(sorted[i]);
      remainingTime -= sorted[i].timeCost;
      totalPoints += sorted[i].points;
    }
  }

  return { chosen, totalPoints, remainingTime };
}

// 5. RECURSIVE (Rekursif) + Sync Python
function resolveRecursiveClue(clueNode, depth = 1) {
  if (depth === 1) {
    syncToPythonBackend('/api/recursive', { clueTree: clueNode });
  }

  if (!clueNode.nextLayer) {
    return {
      depth,
      unlockedSecret: clueNode.secretText,
      complete: true
    };
  }
  if (clueNode.solved) {
    return resolveRecursiveClue(clueNode.nextLayer, depth + 1);
  }
  return {
    depth,
    currentClue: clueNode,
    complete: false
  };
}

// 6. DYNAMIC PROGRAMMING (0/1 Knapsack) + Sync Python
function solveKnapsackDP(artifacts, maxCapacity) {
  syncToPythonBackend('/api/knapsack', { artifacts, maxCapacity });

  const n = artifacts.length;
  const cacheKey = `${n}_${maxCapacity}_${artifacts.map(a => a.id).join(',')}`;
  if (GameState.dpMemoCache[cacheKey]) {
    return GameState.dpMemoCache[cacheKey];
  }

  const dp = Array.from({ length: n + 1 }, () => Array(maxCapacity + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const wt = artifacts[i - 1].weight;
    const val = artifacts[i - 1].value;
    for (let w = 0; w <= maxCapacity; w++) {
      if (wt <= w) {
        dp[i][w] = Math.max(dp[i - 1][w], val + dp[i - 1][w - wt]);
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  let w = maxCapacity;
  const optimalItems = [];
  for (let i = n; i > 0 && w > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      optimalItems.push(artifacts[i - 1]);
      w -= artifacts[i - 1].weight;
    }
  }

  const result = {
    maxHeritageValue: dp[n][maxCapacity],
    optimalItems: optimalItems.reverse(),
    dpTableSnapshot: dp
  };

  GameState.dpMemoCache[cacheKey] = result;
  return result;
}