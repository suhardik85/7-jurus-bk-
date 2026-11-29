import { Difficulty, GradeLevel, InteractiveTarget3D, StageDefinition, StageId } from '../types/game';

export const STAGES_DATA: Record<StageId, StageDefinition> = {
  1: {
    id: 1,
    jurus: 'Jurus 1: Kenali Potensi',
    caseTitle: 'Potensi yang Tersembunyi',
    miniGameTitle: 'Eksplorasi Lapangan Basket & Arena Bakat',
    locationName: 'Lapangan Basket & Arena Bakat',
    badgeName: 'MASTER POTENSI',
    badgeIcon: 'Compass',
    color: 'sky',
    accentHex: '#0EA5E9',
    goalBK:
      'Membantu siswa mengenali minat, bakat, kelebihan, potensi diri, serta aktivitas pengembangan diri melalui eksplorasi, asesmen, dan refleksi.',
    storyline:
      'Lima benda penting yang melambangkan bakat siswa tersebar di Lapangan Basket & Arena Bakat! Gerakkan detektifmu menghampiri setiap ikon benda, kumpulkan petunjuknya, kelompokkan potensinya, lalu temui Profesor BK.',
    briefingQuote:
      'Detektif, lima benda bakat tersebar di Lapangan Basket! Jalanilah lapangan, dekati tiap ikon benda untuk menyelidiki potensinya, lalu lapor padaku!',
    bkMaterialSummary: [
      'Potensi diri mencakup minat (hal yang disukai), bakat (kemampuan alami), dan kekuatan karakter.',
      'Potensi berkembang melalui eksplorasi, latihan rutin, asesmen, pengalaman, dan refleksi.',
      'Setiap siswa dapat memiliki banyak potensi: olahraga, seni, akademik/sains, komunikasi, teknologi, sosial, maupun kepemimpinan.',
    ],
    hints: [
      'Lihat ikon-ikon melayang di sekitar lapangan basket, pojok seni, dan panggung mini.',
      'Klik langsung ikonnya atau gerakkan detektifmu mendekat lalu tekan E untuk memeriksa.',
      'Setelah 5 benda selesai dikelompokkan, temui Profesor BK di pinggir lapangan!',
    ],
    reflections: [
      {
        id: 's1_r1',
        question: 'Apa kelebihan atau hal yang paling kamu nikmati saat melakukannya?',
        placeholder: 'Contoh: Aku senang menggambar, membantu teman memahami pelajaran, atau bermain basket...',
      },
      {
        id: 's1_r2',
        question: 'Potensi apa yang ingin kamu kembangkan lebih jauh mulai minggu ini?',
        placeholder: 'Contoh: Aku ingin melatih kemampuan presentasi atau bergabung di klub sains...',
      },
    ],
  },
  2: {
    id: 2,
    jurus: 'Jurus 2: Kelola Emosi',
    caseTitle: 'Misteri Emosi yang Meledak',
    miniGameTitle: 'Zona Laboratorium Emosi',
    locationName: 'Laboratorium Emosi',
    badgeName: 'EMOTION CONTROLLER',
    badgeIcon: 'HeartHandshake',
    color: 'coral',
    accentHex: '#FB7185',
    goalBK:
      'Siswa mampu mengenali, memahami, dan mengekspresikan emosi secara sehat serta memilih strategi pengelolaan emosi (teknik STOP).',
    storyline:
      'Laboratorium Emosi sedang kacau! Kunjungi 5 tabung zona emosi di dalam laboratorium 3D, selidiki pemicunya, dan lakukan latihan napas STOP di sudut tenang.',
    briefingQuote:
      'Laboratorium Emosi sedang bergejolak! Datangi tiap ikon zona emosi di lab untuk memilah situasi, lalu lakukan teknik napas STOP di sudut tenang!',
    bkMaterialSummary: [
      'Semua emosi (bahagia, sedih, marah, takut/cemas, tenang) wajar dirasakan oleh manusia.',
      'Rantai emosi: Situasi → Pikiran → Emosi → Respons. Kita bisa memilih respons yang sehat.',
      'Teknik STOP: Stop, Take a breath, Observe, Proceed membantu meredakan emosi sebelum bertindak.',
    ],
    hints: [
      'Masuklah ke tiap lingkaran warna di laboratorium: Kuning, Biru, Koral, Ungu, dan Hijau.',
      'Selesaikan sortir situasi pada 4 zona emosi terlebih dahulu.',
      'Kunjungi Sudut Tenang (Hijau) terakhir untuk latihan pernapasan STOP dan keputusan akhir!',
    ],
    reflections: [
      {
        id: 's2_r1',
        question: 'Emosi apa yang paling sering muncul saat kamu menghadapi tantangan di sekolah?',
        placeholder: 'Contoh: Cemas saat presentasi atau kesal saat rencana tidak berjalan mulus...',
      },
      {
        id: 's2_r2',
        question: 'Cara sehat apa yang akan kamu gunakan saat emosi terasa memuncak?',
        placeholder: 'Contoh: Melakukan teknik napas STOP selama 1 menit sebelum berbicara...',
      },
    ],
  },
  3: {
    id: 3,
    jurus: 'Jurus 3: Tumbuhkan Resiliensi',
    caseTitle: 'Jejak Kegagalan',
    miniGameTitle: 'Membangun Jembatan Ketangguhan',
    locationName: 'Sungai & Tebing Resiliensi',
    badgeName: 'RESILIENCE HERO',
    badgeIcon: 'ShieldCheck',
    color: 'amber',
    accentHex: '#F59E0B',
    goalBK:
      'Siswa mampu menghadapi kesulitan, bangkit dari kegagalan, belajar dari pengalaman, meminta bantuan, mencoba strategi baru, dan membangun growth mindset.',
    storyline:
      'Jembatan penyeberangan di atas Sungai Resiliensi terputus! Hampirilah 4 ikon petunjuk di tebing untuk mengumpulkan material jembatan, bangun kembali jembatannya secara langsung di 3D, lalu seberangi!',
    briefingQuote:
      'Jembatan ini runtuh karena strategi lama gagal. Kunjungi 4 pos di tepi sungai, atasi tantangannya, lihat jembatannya tersambung, lalu seberangi menuju sisi seberang!',
    bkMaterialSummary: [
      'Kegagalan adalah umpan balik untuk mengevaluasi rencana dan strategi, bukan akhir segalanya.',
      'Resiliensi berarti bangkit, membagi tugas menjadi langkah kecil, dan berani meminta bantuan.',
      'Growth Mindset: "Aku belum bisa, tetapi aku dapat belajar, berlatih, dan mencoba strategi lain."',
    ],
    hints: [
      'Temukan 4 ikon pos di tepi sungai sebelah kiri sebelum jembatan.',
      'Setiap pos yang selesai akan memunculkan bagian jembatan 3D baru di atas sungai!',
      'Setelah 4 pos selesai, klik ikon Jembatan / Profesor di seberang untuk menyeberang dan mengunci Growth Mindset.',
    ],
    reflections: [
      {
        id: 's3_r1',
        question: 'Apa yang biasanya kamu lakukan ketika mengalami kegagalan atau nilai kurang memuaskan?',
        placeholder: 'Contoh: Awalnya kecewa, lalu memeriksa bagian mana yang perlu diperbaiki...',
      },
      {
        id: 's3_r2',
        question: 'Strategi baru apa yang bisa kamu coba jika cara pertama belum berhasil?',
        placeholder: 'Contoh: Bertanya pada guru/teman, membuat catatan ringkas, atau berlatih bertahap...',
      },
    ],
  },
  4: {
    id: 4,
    jurus: 'Jurus 4: Jaga Konsistensi',
    caseTitle: 'Hilangnya Kebiasaan Baik',
    miniGameTitle: 'Pos Rutinitas Lapangan Bola',
    locationName: 'Lapangan Sepak Bola & Lintasan Lari',
    badgeName: 'CONSISTENCY CHAMPION',
    badgeIcon: 'Clock',
    color: 'indigo',
    accentHex: '#6366F1',
    goalBK:
      'Siswa mengembangkan disiplin diri, tanggung jawab, skala prioritas, pengelolaan waktu, dan kebiasaan positif yang berkelanjutan.',
    storyline:
      'Ardi kehilangan stamina dan sering terlambat latihan di Lapangan Sepak Bola karena jadwalnya kacau. Kunjungi 5 pos pelatihan kebiasaan di sekeliling lapangan bola untuk menyusun rutinitas disiplin Ardi!',
    briefingQuote:
      'Disiplin itu seperti latihan rutin di lapangan bola! Datangi 5 pos kebiasaan di lapangan ini untuk mendiagnosis masalah Ardi dan menyusun jadwal hariannya.',
    bkMaterialSummary: [
      'Konsistensi lahir dari kebiasaan kecil yang diulang setiap hari.',
      'Jadwal harian sehat menyeimbangkan belajar, sekolah, istirahat, bermain, dan persiapan malam.',
      'Menyiapkan tas di malam hari mencegah keterlambatan dan lupa tugas esok pagi.',
    ],
    hints: [
      'Berlarilah mengelilingi lapangan sepak bola untuk mengunjungi semua 5 pos ikon.',
      'Setiap pos membahas satu bagian jadwal: Pagi, Siang, Sore, Malam, dan Tracker 7 Hari.',
      'Selesaikan seluruh 5 pos untuk menuntaskan Jurus Konsistensi!',
    ],
    reflections: [
      {
        id: 's4_r1',
        question: 'Satu kebiasaan positif sederhana apa yang ingin kamu mulai secara rutin?',
        placeholder: 'Contoh: Menyiapkan buku pelajaran setiap jam 20.00 atau membaca 15 menit sehari...',
      },
      {
        id: 's4_r2',
        question: 'Bagaimana caramu menjaga konsistensi saat mulai merasa malas atau terdistraksi gadget?',
        placeholder: 'Contoh: Meletakkan ponsel jauh dari meja belajar dan memulai dari target 10 menit...',
      },
    ],
  },
  5: {
    id: 5,
    jurus: 'Jurus 5: Jalin Koneksi',
    caseTitle: 'Misteri Kesalahpahaman',
    miniGameTitle: 'Dialog Empati Taman Sekolah',
    locationName: 'Taman Sekolah & Air Mancur',
    badgeName: 'EMPATHY DETECTIVE',
    badgeIcon: 'MessageCircleHeart',
    color: 'emerald',
    accentHex: '#10B981',
    goalBK:
      'Siswa membangun komunikasi empatik, mendengarkan aktif, hubungan sosial yang hangat, saling menghargai, serta menyelesaikan kesalahpahaman secara sehat.',
    storyline:
      'Tiga teman sedang berselisih paham di Taman Sekolah. Jalanilah taman, hampiri langsung Rina, Bagas, dan Tari untuk mendengarkan aktif, lalu selesaikan misteri chat di Air Mancur Taman!',
    briefingQuote:
      'Temui Rina, Bagas, dan Tari langsung di Taman Koneksi! Dengarkan cerita mereka dengan empati, lalu selesaikan klarifikasi akhir di Air Mancur tengah taman.',
    bkMaterialSummary: [
      'Mendengarkan aktif berarti menangkap kejadian, perasaan, dan kebutuhan teman tanpa menghakimi.',
      'Kalimat empatik mengakui perasaan teman dan mengajak bicara dengan aman.',
      'Pada pesan chat, selalu klarifikasi langsung secara sopan sebelum menyimpulkan.',
    ],
    hints: [
      'Hampiri ketiga karakter NPC teman di sekitar taman untuk berdialog langsung.',
      'Setelah mendengarkan ketiganya, datangi ikon Air Mancur di tengah taman.',
      'Pilih respons yang menaikkan empati dan menghindari tuduhan tergesa-gesa.',
    ],
    reflections: [
      {
        id: 's5_r1',
        question: 'Apa kebiasaan mendengarkan aktif yang paling membantu saat teman sedang bercerita?',
        placeholder: 'Contoh: Tidak memotong pembicaraan, menatap dengan ramah, dan tidak langsung menghakimi...',
      },
      {
        id: 's5_r2',
        question: 'Jika terjadi salah paham di grup chat, langkah bijak apa yang akan kamu lakukan?',
        placeholder: 'Contoh: Menghubungi secara pribadi dengan sopan untuk klarifikasi sebelum mengambil kesimpulan...',
      },
    ],
  },
  6: {
    id: 6,
    jurus: 'Jurus 6: Bangun Kolaborasi',
    caseTitle: 'Misi Kerja Sama',
    miniGameTitle: 'Jaringan Tim Observatorium',
    locationName: 'Observatorium Kolaborasi',
    badgeName: 'TEAMWORK MASTER',
    badgeIcon: 'Network',
    color: 'purple',
    accentHex: '#8B5CF6',
    goalBK:
      'Siswa memahami bahwa dukungan terhadap perkembangan murid dapat melibatkan Guru BK, guru mapel, wali kelas, orang tua, siswa, dan teman secara tepat sasaran.',
    storyline:
      'Di Observatorium Kolaborasi, 4 pihak pendukung siap membantu 3 kasus siswa. Temui masing-masing tokoh di posnya untuk memahami peran mereka, lalu aktifkan Meja Jaringan di tengah ruangan!',
    briefingQuote:
      'Kunjungi ke-4 tokoh pendukung di Observatorium Kolaborasi untuk mempelajari peran mereka, lalu hubungkan tim yang paling tepat di Meja Jaringan Tengah!',
    bkMaterialSummary: [
      'Kolaborasi melibatkan pihak yang relevan dengan kebutuhan siswa (tidak selalu semua pihak sekaligus).',
      'Pembagian peran yang jelas antara Siswa, Guru BK, Guru Mapel, Wali Kelas, dan Orang Tua mempercepat solusi.',
      'Kerahasiaan dan komunikasi saling menghargai adalah kunci kerja sama.',
    ],
    hints: [
      'Ajak bicara keempat tokoh: Guru BK, Guru Mapel, Wali Kelas, dan Orang Tua.',
      'Setelah mengenal peran mereka, kunjungi Meja Jaringan di tengah Observatorium.',
      'Hubungkan hanya pihak yang relevan untuk tiap kasus siswa!',
    ],
    reflections: [
      {
        id: 's6_r1',
        question: 'Siapa saja pihak di sekolah atau rumah yang dapat membantumu saat menghadapi kendala belajar atau pribadi?',
        placeholder: 'Contoh: Guru BK, wali kelas, guru mata pelajaran, orang tua, dan sahabat tepercaya...',
      },
      {
        id: 's6_r2',
        question: 'Bagaimana caramu berkomunikasi dan bekerja sama agar kolaborasi berjalan nyaman dan efektif?',
        placeholder: 'Contoh: Menyampaikan kebutuhan dengan jujur, menghargai peran tiap orang, dan menepati kesepakatan...',
      },
    ],
  },
  7: {
    id: 7,
    jurus: 'Jurus 7: Menata Situasi',
    caseTitle: 'Sekolah Tidak Kondusif',
    miniGameTitle: 'Makeover Ruang Kelas 3D',
    locationName: 'Ruang Kelas 3D',
    badgeName: 'ENVIRONMENT GUARDIAN',
    badgeIcon: 'Sparkles',
    color: 'teal',
    accentHex: '#14B8A6',
    goalBK:
      'Siswa memahami pentingnya mengelola situasi dan lingkungan belajar agar aman, nyaman, tertib, bersih, dan menggembirakan.',
    storyline:
      'Ruang Kelas 3D ini sedang berantakan dan berbahaya! Berjalanlah mengelilingi kelas dan periksa langsung ke-5 ikon masalah (Meja, Sampah, Kursi Rusak, Kabel Bahaya, Buku) untuk menata kelas secara nyata!',
    briefingQuote:
      'Kelas ini tidak kondusif! Hampiri langsung ke-5 titik masalah di ruang kelas, tangani bahaya listrik & kursi rusak secara aman, dan saksikan kelas berubah rapi!',
    bkMaterialSummary: [
      'Lingkungan belajar kondusif meliputi keamanan, kebersihan, kerapian, kenyamanan, dan suasana saling peduli.',
      'Bahaya fisik seperti kabel listrik dan kursi patah harus ditandai dan dilaporkan ke guru—jangan ditangani sendiri secara berisiko.',
      'Semua warga kelas berperan menjaga kelas tetap tertib dengan saling mengingatkan secara sopan.',
    ],
    hints: [
      'Hampiri semua 5 ikon masalah di dalam ruang kelas 3D satu per satu.',
      'Ingat prosedur aman: untuk kabel berbahaya, tandai & laporkan kepada guru!',
      'Setelah ke-5 titik ditangani, kelas 3D akan berubah bersih & nyaman dan siswa bisa masuk belajar.',
    ],
    reflections: [
      {
        id: 's7_r1',
        question: 'Hal apa yang membuat ruang kelas atau area belajarmu terasa paling aman dan nyaman?',
        placeholder: 'Contoh: Meja rapi, jalur jalan lega, udara segar, tidak ada sampah, dan teman saling menghargai...',
      },
      {
        id: 's7_r2',
        question: 'Kontribusi nyata apa yang bisa kamu lakukan setiap hari untuk menjaga lingkungan belajarmu?',
        placeholder: 'Contoh: Merapikan meja sebelum pulang, membuang sampah pada tempatnya, dan menegur teman dengan sopan...',
      },
    ],
  },
};

export const STAGE_ORDER: StageId[] = [1, 2, 3, 4, 5, 6, 7];

// 3D interactive targets placed inside each stage's unique 3D environment
export function getStage3DTargets(stageId: StageId, difficulty: Difficulty): InteractiveTarget3D[] {
  switch (stageId) {
    case 1: {
      // Lapangan Basket & Arena Bakat
      const base: InteractiveTarget3D[] = [
        { id: 's1_ball', label: '🏀 Bola Basket', subtitle: 'Di tengah lapangan basket', type: 'clue', position: [-1.5, 0.45, 0.2], color: '#F97316' },
        { id: 's1_camera', label: '📷 Kamera', subtitle: 'Dekat tribun penonton', type: 'clue', position: [5.4, 0.75, -3.6], color: '#38BDF8' },
        { id: 's1_book', label: '📖 Buku', subtitle: 'Bangku tepi lapangan', type: 'clue', position: [-5.6, 0.75, 3.0], color: '#8B5CF6' },
        { id: 's1_mic', label: '🎤 Mikrofon', subtitle: 'Panggung mini pojok', type: 'clue', position: [5.0, 0.85, 3.2], color: '#F59E0B' },
        { id: 's1_brush', label: '🎨 Kuas Seni', subtitle: 'Area melukis outdoor', type: 'clue', position: [-5.0, 0.85, -4.0], color: '#EC4899' },
        { id: 's1_prof_final', label: '👨‍🏫 Profesor BK', subtitle: 'Lapor & Kesimpulan Kasus', type: 'npc', position: [0.5, 0, -5.2], color: '#0EA5E9' },
      ];
      if (difficulty === 'hard') {
        base[1].position = [5.9, 0.75, -4.8];
      }
      return base;
    }
    case 2:
      // Laboratorium Emosi
      return [
        { id: 's2_zone_happy', label: '😄 Tabung Bahagia', subtitle: 'Zona Kuning', type: 'clue', position: [-4.6, 0.75, -3.4], color: '#FACC15' },
        { id: 's2_zone_sad', label: '😢 Tabung Sedih', subtitle: 'Zona Biru', type: 'clue', position: [4.6, 0.75, -3.4], color: '#38BDF8' },
        { id: 's2_zone_angry', label: '😠 Tabung Marah', subtitle: 'Zona Koral', type: 'clue', position: [-4.8, 0.75, 2.8], color: '#FB7185' },
        { id: 's2_zone_anxious', label: '😰 Tabung Cemas', subtitle: 'Zona Ungu', type: 'clue', position: [4.8, 0.75, 2.8], color: '#A78BFA' },
        { id: 's2_zone_calm', label: '🧘 Sudut STOP Tenang', subtitle: 'Latihan Napas & Keputusan', type: 'station', position: [0, 0.65, -4.8], color: '#10B981' },
      ];
    case 3:
      // Sungai & Tebing Resiliensi
      return [
        { id: 's3_clue_blueprint', label: '📐 Blueprint Rusak', subtitle: 'Tepi Tebing Selatan', type: 'clue', position: [-5.2, 0.55, 3.8], color: '#38BDF8' },
        { id: 's3_clue_material', label: '🪵 Peti Material', subtitle: 'Gudang Tebing Utara', type: 'clue', position: [-4.8, 0.55, -3.8], color: '#F59E0B' },
        { id: 's3_clue_strategy', label: '📝 Catatan Strategi', subtitle: 'Pangkal Jembatan', type: 'clue', position: [-1.8, 0.6, -1.6], color: '#FB7185' },
        { id: 's3_clue_team', label: '🚩 Bendera Tim', subtitle: 'Batu Pengamatan', type: 'clue', position: [-2.4, 0.6, 2.6], color: '#8B5CF6' },
        { id: 's3_bridge_cross', label: '🌉 Seberangi Jembatan', subtitle: 'Menuju Tebing Seberang', type: 'station', position: [-0.8, 0.65, 0.0], color: '#10B981' },
      ];
    case 4:
      // Lapangan Sepak Bola & Lintasan Lari
      return [
        { id: 's4_clock', label: '⏰ Pos Pagi (Jam)', subtitle: 'Gawang Barat', type: 'clue', position: [-5.6, 0.8, 0.0], color: '#FB7185' },
        { id: 's4_books', label: '📚 Pos Sore (Tugas)', subtitle: 'Tengah Lapangan Bola', type: 'clue', position: [0.0, 0.65, -1.2], color: '#F59E0B' },
        { id: 's4_bag', label: '🎒 Pos Malam (Tas)', subtitle: 'Gawang Timur', type: 'clue', position: [5.6, 0.8, 0.0], color: '#38BDF8' },
        { id: 's4_gadget', label: '📱 Pos Kendali Gadget', subtitle: 'Lintasan Lari Selatan', type: 'clue', position: [-2.5, 0.7, 4.4], color: '#8B5CF6' },
        { id: 's4_calendar', label: '📅 Pos Tracker 7 Hari', subtitle: 'Papan Skor Utara', type: 'station', position: [2.5, 0.85, -4.6], color: '#10B981' },
      ];
    case 5:
      // Taman Sekolah & Air Mancur
      return [
        { id: 's5_npc_rina', label: '💬 Rina', subtitle: 'Bangku Taman Barat', type: 'npc', position: [-4.6, 0, -2.5], color: '#FB7185' },
        { id: 's5_npc_bagas', label: '💬 Bagas', subtitle: 'Dekat Pohon Sakura', type: 'npc', position: [4.6, 0, -2.2], color: '#38BDF8' },
        { id: 's5_npc_tari', label: '💬 Tari', subtitle: 'Gazebo Selatan', type: 'npc', position: [-2.4, 0, 4.2], color: '#10B981' },
        { id: 's5_fountain', label: '⛲ Air Mancur Klarifikasi', subtitle: 'Selesaikan Misteri Chat', type: 'station', position: [0.2, 0.7, 0.2], color: '#F59E0B' },
      ];
    case 6:
      // Observatorium Kolaborasi
      return [
        { id: 's6_npc_gurubk', label: '👩‍🏫 Guru BK', subtitle: 'Pos Konseling', type: 'npc', position: [-4.6, 0, -3.0], color: '#0EA5E9' },
        { id: 's6_npc_gurumapel', label: '👨‍🏫 Guru Mapel', subtitle: 'Pos Akademik', type: 'npc', position: [4.6, 0, -3.0], color: '#8B5CF6' },
        { id: 's6_npc_walikelas', label: '👩‍💼 Wali Kelas', subtitle: 'Pos Koordinasi', type: 'npc', position: [-4.6, 0, 3.2], color: '#10B981' },
        { id: 's6_npc_ortu', label: '👪 Orang Tua', subtitle: 'Pos Keluarga', type: 'npc', position: [4.6, 0, 3.2], color: '#F59E0B' },
        { id: 's6_hub', label: '🌐 Meja Jaringan Tim', subtitle: 'Hubungkan 3 Kasus Siswa', type: 'station', position: [0, 0.85, 0], color: '#6366F1' },
      ];
    case 7:
      // Ruang Kelas 3D
      return [
        { id: 's7_desk', label: '🪑 Meja Melintang', subtitle: 'Tengah Lorong Kelas', type: 'clue', position: [-1.4, 0.65, 1.2], color: '#F59E0B' },
        { id: 's7_trash', label: '🗑️ Sampah Berserakan', subtitle: 'Sudut Papan Tulis', type: 'clue', position: [4.4, 0.45, -3.2], color: '#10B981' },
        { id: 's7_chair', label: '⚠️ Kursi Rusak', subtitle: 'Baris Belakang', type: 'clue', position: [-4.5, 0.65, 3.4], color: '#FB7185' },
        { id: 's7_cable', label: '⚡ Kabel Berbahaya', subtitle: 'Dekat Proyektor', type: 'clue', position: [3.6, 0.4, 3.2], color: '#EF4444' },
        { id: 's7_books', label: '📚 Buku Berantakan', subtitle: 'Rak Belakang Kelas', type: 'clue', position: [-4.6, 0.85, -3.6], color: '#38BDF8' },
      ];
  }
}

export function getGradeAdaptationNote(grade: GradeLevel): string {
  if (grade === 'VII') {
    return 'Mode Kelas VII: Situasi konkret, petunjuk visual jelas, dan bahasa praktis sehari-hari.';
  }
  if (grade === 'VIII') {
    return 'Mode Kelas VIII: Tantangan analisis situasi sosial dan strategi pengelolaan diri menengah.';
  }
  return 'Mode Kelas XI: Analisis mendalam, pengambilan keputusan kompleks, dan perencanaan masa depan.';
}

export function getDifficultyLabel(difficulty: Difficulty): string {
  if (difficulty === 'easy') return 'Easy · Detektif Pemula';
  if (difficulty === 'medium') return 'Medium · Detektif Andal';
  return 'Hard · Detektif Master';
}
