/* ============================================================================
   BAGIAN 1: BASIS DATA BUDAYA MADURA & ARTEFAK PUSAKA
   ============================================================================ */
const HERITAGE_ROOMS = [
  {
    id: 'room1',
    number: 1,
    name: 'Ruang 1: Busana Adat Madura',
    shortName: 'Busana Adat',
    icon: '👘',
    pos: { x: -16, z: -12 },
    doorPos: { x: -11, z: -12 },
    color: '#b91c1c',
    artifact: {
      id: 'art_odheng',
      name: 'Odheng Pusaka Bangkalan',
      icon: '👑',
      weight: 2,
      value: 280,
      room: 'Busana Adat Madura',
      desc: 'Ikat kepala tradisional bermotif batik tulis yang melambangkan keluhuran budi, ketegasan sikap, dan kehormatan pria Madura.'
    },
    summary: 'Pakaian adat Madura mencerminkan karakter masyarakatnya yang tegas, berani, pekerja keras, dan menjunjung harga diri (marwah).',
    items: [
      {
        title: "Baju Pesa'an & Kaos Loreng Merah-Putih",
        detail: "Setelan hitam serba longgar (Pesa'an) yang melambangkan kebebasan dan keterbukaan, dipadukan dengan kaos bergaris merah-putih sebagai simbol keberanian serta kejujuran sikap."
      },
      {
        title: "Odheng (Santapan & Tongkosan)",
        detail: "Penutup kepala dari kain batik Madura dengan simpul khusus di bagian belakang yang mencerminkan derajat serta kearifan pemakainya."
      },
      {
        title: "Kebaya Rancongan & Samper Batik",
        detail: "Busana wanita Madura yang anggun dengan potongan mengikuti bentuk tubuh, dipadukan kain batik bermotif tajam dan perhiasan sisir emas (cucuk)."
      }
    ]
  },
  {
    id: 'room2',
    number: 2,
    name: 'Ruang 2: Rumah Adat & Arsitektur',
    shortName: 'Rumah Adat',
    icon: '🏘️',
    pos: { x: -16, z: 4 },
    doorPos: { x: -11, z: 4 },
    color: '#b45309',
    artifact: {
      id: 'art_maket',
      name: 'Maket Emas Tanean Lanjhang',
      icon: '🏛️',
      weight: 3,
      value: 340,
      room: 'Rumah Adat & Arsitektur',
      desc: 'Miniatur emas tata ruang pemukiman tradisional Tanean Lanjhang yang menegaskan ikatan kekerabatan matrilokal dan nilai religius.'
    },
    summary: 'Tanean Lanjhang adalah pola pemukiman tradisional Madura berupa kumpulan rumah keluarga besar yang mengelilingi halaman panjang.',
    items: [
      {
        title: "Tata Ruang Matrilokal Tanean Lanjhang",
        detail: "Rumah anak perempuan dibangun berjajar dari barat ke timur di sisi utara halaman, membentuk garis kekerabatan ibu yang erat."
      },
      {
        title: "Langgar (Surau) di Ujung Barat",
        detail: "Selalu ditempatkan di sisi paling barat menghadap kiblat sebagai pusat ibadah, pendidikan agama, dan penerimaan tamu."
      },
      {
        title: "Atap Pegun & Ornamen Tanduk",
        detail: "Bentuk atap menjulang dengan bubungan melengkung yang melambangkan ketangguhan serta penghormatan terhadap budaya agraris."
      }
    ]
  },
  {
    id: 'room3',
    number: 3,
    name: 'Ruang 3: Cagar Budaya & Sejarah',
    shortName: 'Cagar Sejarah',
    icon: '🏰',
    pos: { x: -16, z: 20 },
    doorPos: { x: -11, z: 20 },
    color: '#92400e',
    artifact: {
      id: 'art_segel',
      name: 'Segel Kerajaan Sumenep',
      icon: '📜',
      weight: 2,
      value: 310,
      room: 'Cagar Budaya & Sejarah',
      desc: 'Cap pusaka bersejarah peninggalan Kadipaten Sumenep yang berdiri sejak penobatan Arya Wiraraja pada 31 Oktober 1269.'
    },
    summary: 'Madura memiliki jejak sejarah maritim dan kerajaan yang megah, berpusat di Kadipaten Sumenep dengan akulturasi budaya Nusantara, Arab, dan Tionghoa.',
    items: [
      {
        title: "Keraton Sumenep & Gerbang Labang Mesem",
        detail: "Dibangun pada masa Panembahan Somala (1781) dengan arsitek Lauw Piango. Gerbang Labang Mesem (Pintu Tersenyum) melambangkan keramahan keraton."
      },
      {
        title: "Masjid Jami' Sumenep",
        detail: "Salah satu masjid tertua di Nusantara dengan arsitektur akulturasi Tionghoa, Eropa, Jawa, dan Madura yang sangat harmonis."
      },
      {
        title: "Museum Keraton & Asta Tinggi",
        detail: "Kompleks pemakaman raja-raja Sumenep di bukit Kebonagung yang menyimpan nilai seni ukir batu putih yang tinggi."
      }
    ]
  },
  {
    id: 'room4',
    number: 4,
    name: 'Ruang 4: Kesenian & Tradisi',
    shortName: 'Kesenian & Tradisi',
    icon: '🎺',
    pos: { x: 16, z: -12 },
    doorPos: { x: 11, z: -12 },
    color: '#991b1b',
    artifact: {
      id: 'art_saronen',
      name: 'Seruling Emas Saronen',
      icon: '🎶',
      weight: 2,
      value: 290,
      room: 'Kesenian & Tradisi',
      desc: 'Instrumen tiup kayu jati berukir sayap burung dengan suara melengking khas yang mengiringi pesta rakyat dan Karapan Sapi.'
    },
    summary: 'Kesenian Madura dikenal dinamis, ekspresif, dan penuh semangat kebersamaan dalam setiap perayaan adat.',
    items: [
      {
        title: "Musik Saronen & Gamelan Madura",
        detail: "Saronen menggunakan sistem tangga nada pentatonis dengan teknik tiup tanpa putus (circular breathing) yang memukau."
      },
      {
        title: "Karapan Sapi",
        detail: "Tradisi pacuan sepasang sapi menarik kaleles kayu yang lahir dari kearifan mengolah lahan pertanian dan menjadi kebanggaan masyarakat."
      },
      {
        title: "Tari Muang Sangkal & Topeng Gethak",
        detail: "Tarian sakral penolak bala dari Sumenep serta seni teater topeng yang sarat petuah moral."
      }
    ]
  },
  {
    id: 'room5',
    number: 5,
    name: 'Ruang 5: Kuliner Khas Madura',
    shortName: 'Kuliner Khas',
    icon: '🍢',
    pos: { x: 16, z: 4 },
    doorPos: { x: 11, z: 4 },
    color: '#c2410c',
    artifact: {
      id: 'art_kendil',
      name: 'Kendil Pusaka Kaldu Kokot',
      icon: '🍲',
      weight: 3,
      value: 330,
      room: 'Kuliner Khas Madura',
      desc: 'Periuk tanah liat warisan kuliner Sumenep yang melambangkan kehangatan jamuan dan kekayaan rempah pesisir.'
    },
    summary: 'Kuliner Madura terkenal dengan cita rasa rempah yang berani, gurih, dan teknik pengolahan tradisional yang diwariskan turun-temurun.',
    items: [
      {
        title: "Sate Madura",
        detail: "Sate ayam atau kambing dengan bumbu kacang kental berpadu petis/kecap manis, disajikan bersama lontong dan irisan bawang merah."
      },
      {
        title: "Kaldu Kokot (Sumenep)",
        detail: "Sup kacang hijau berbumbu rempah khas yang dimasak bersama kokot (kikil/tulang kaki sapi) nan gurih."
      },
      {
        title: "Bebek Songkem & Nasi Jagung",
        detail: "Bebek kukus rempah terbungkus daun pisang dari Sampang (simbol penghormatan/songkem) dan Nasi Jagung makanan pokok agraris."
      }
    ]
  },
  {
    id: 'room6',
    number: 6,
    name: 'Ruang 6: Bahasa & Kearifan Lokal',
    shortName: 'Bahasa & Kearifan',
    icon: '📖',
    pos: { x: 16, z: 20 },
    doorPos: { x: 11, z: 20 },
    color: '#a16207',
    artifact: {
      id: 'art_lontar',
      name: 'Lontar Carakan Madhurâ',
      icon: '🪶',
      weight: 1,
      value: 260,
      room: 'Bahasa & Kearifan Lokal',
      desc: 'Naskah lontar kuno berisi falsafah tata krama (ondhâgghâ bhâsa) dan pedoman kehormatan masyarakat Madura.'
    },
    summary: 'Bahasa Madura memiliki tingkatan tutur (ondhâgghâ bhâsa) yang mengajarkan rasa hormat kepada sesama, orang tua, guru, dan pemimpin.',
    items: [
      {
        title: "Ondhâgghâ Bhâsa (Tingkatan Tutur)",
        detail: "Terdiri dari Enjâ'-Iyâ (akrab/sebaya), Engghi-Enten (menengah), dan Engghi-Bhunten (halus untuk menghormati orang tua/tamu)."
      },
      {
        title: "Falsafah Bhuppa' Bhâbhu' Ghuru Rato",
        detail: "Hierarki kepatuhan dan bakti utama masyarakat Madura: Ayah, Ibu, Guru, dan Pemimpin."
      },
      {
        title: "Mator Sakalangkong & Taretan Dhibi'",
        detail: "Ungkapan terima kasih mendalam serta semangat persaudaraan bahwa sesama adalah saudara sendiri."
      }
    ]
  }
];

/* ============================================================================
   BAGIAN 2: STATE PERMAINAN TERPUSAT & MEMOISASI DP
   ============================================================================ */
const GameState = {
  mode: 'MENU', // MENU, TRANSITION, PLAYING, MODAL, VICTORY
  score: 0,
  gender: 'sakera', // 'sakera' (Laki-laki) atau 'marlena' (Perempuan)
  playerName: 'Sakera',
  rank: 'Penjelajah Muda',
  visitedRooms: new Set(),
  completedRooms: new Set(),
  inventory: [],
  selectedBagIds: new Set(),
  maxBagCapacity: 10,
  dpMemoCache: {},
  finalMissionUnlocked: false,
  finalMissionCompleted: false,
  finalStage: 0,
  currentRoomId: 'courtyard',
  nearbyInteractable: null,
  audioMuted: false,
  bgmVolume: 0.6,
  sfxVolume: 0.75,
  forceVirtualJoysticks: false,
  garmentRotationY: 0.4,
  garmentSelectedIdx: 0
};