/* =========================================================================
   KutaiVoice AI — app.js  (LAYER 3 / dimuat terakhir)
   Tanggung jawab: logika antarmuka & aplikasi.
   Konstanta UI (MODELS, CHARACTERS, PRESETS, I18N), state UI, helper UI,
   render preset & riwayat, validasi API Key, aksi generate & preview,
   tema & lokalisasi UI, serta seluruh event listener + inisialisasi
   pada DOMContentLoaded. Memakai fungsi dari storage.js & gemini.js
   (global scope classic script, urutan muat: storage -> gemini -> app).
   ========================================================================= */
    const MODELS = [
      { id: 'gemini-3.8-flash-tts', label: 'Gemini 3.8 Flash TTS (Paling Ekspresif)', shortName: '3.8 Flash' },
      { id: 'gemini-3.8-flash-lite-tts', label: 'Gemini 3.8 Flash Lite TTS (Cepat & Ringan)', shortName: '3.8 Lite' },
      { id: 'gemini-3.1-flash-tts', label: 'Gemini 3.1 Flash TTS (Stabil)', shortName: '3.1 Flash' },
      { id: 'gemini-2.5-flash-preview-tts', label: 'Gemini 2.5 Flash TTS (Standar)', shortName: '2.5 Flash' },
    ];

    const CHARACTERS = {
      male: [
        { voice: 'Charon', label: 'Charon (Berat & Tegas)' },
        { voice: 'Fenrir', label: 'Fenrir (Berenergi & Berwibawa)' },
        { voice: 'Puck', label: 'Puck (Ceria & Muda)' },
        { voice: 'Orus', label: 'Orus (Tenang & Dewasa)' },
        { voice: 'Iapetus', label: 'Iapetus (Dalam & Narator)' },
      ],
      female: [
        { voice: 'Kore', label: 'Kore (Jernih & Ramah)' },
        { voice: 'Aoede', label: 'Aoede (Melodis & Lembut)' },
        { voice: 'Leda', label: 'Leda (Cerah & Ekspresif)' },
        { voice: 'Zephyr', label: 'Zephyr (Hangat & Natural)' },
      ],
    };

    // 20 Preset Lengkap Sesuai Urutan Spesifikasi
    const PRESETS = [
      {
        code: 'kutai',
        label: 'Kutai',
        dialect: 'Bahasa Kutai (Tenggarong/Kaltim)',
        emotion: 'Ceria',
        langCode: 'id-ID',
        text: 'Halo busu dengsanak seberataan, apa habar etam hari ini? Jangan lupa singgah ke Tenggarong, makan nasi bekepor sambil menikmati angin Sungai Mahakam.',
      },
      {
        code: 'banjar',
        label: 'Banjar',
        dialect: 'Bahasa Banjar (Kalsel)',
        emotion: 'Ceria',
        langCode: 'id-ID',
        text: 'Halo pian barataan, apa habar hari ini? Lakasi kita tulak ka pasar tarapung, minum kupi panas lawan wadai khas Banjar nang nyaman banar.',
      },
      {
        code: 'samarinda',
        label: 'Samarinda',
        dialect: 'Logat Samarinda / Balikpapan (Kaltim)',
        emotion: 'Natural',
        langCode: 'id-ID',
        text: 'Apa kabar bubuhan Samarinda lawan Balikpapan? Sore ini enak banar santai di Tepian Mahakam sambil minum es kelapa muda bah.',
      },
      {
        code: 'dayak',
        label: 'Dayak',
        dialect: 'Bahasa Dayak Ngaju (Kalteng/Kalimantan)',
        emotion: 'Berwibawa',
        langCode: 'id-ID',
        text: 'Tabe salam lingu nalatai, salam sujud karendem malempang. Selamat datang di tanah Borneo yang indah dan penuh kedamaian.',
      },
      {
        code: 'pontianak',
        label: 'Pontianak',
        dialect: 'Melayu Pontianak (Kalbar)',
        emotion: 'Ceria',
        langCode: 'id-ID',
        text: 'Apa kabar kitak semue di Pontianak? Jom kite singgah ke Tugu Khatulistiwa, minum kopi panas sambil makan pengkang yang sedap bebenor.',
      },
      {
        code: 'medan',
        label: 'Medan',
        dialect: 'Logat Medan (Sumut)',
        emotion: 'Ceria',
        langCode: 'id-ID',
        text: 'Horas bah! Apa kabar kau kawan? Jangan lupa mampir ke Danau Toba ya, pemandangannya mantap kali, bikin hati senang!',
      },
      {
        code: 'minang',
        label: 'Minang',
        dialect: 'Bahasa Minang (Padang)',
        emotion: 'Natural',
        langCode: 'id-ID',
        text: 'Baa kaba dunsanak sadonyo? Kok pulang ka kampuang di Ranah Minang, jan lupo singgah makan randang jo teh talua nan lamak bana.',
      },
      {
        code: 'betawi',
        label: 'Betawi',
        dialect: 'Logat Betawi (Jakarta)',
        emotion: 'Ceria',
        langCode: 'id-ID',
        text: 'Assalamualaikum, ape kabarnye nih encang encing nyak babeh? Yuk ah kite ngumpul sambil makan kerak telor di Setu Babakan.',
      },
      {
        code: 'sunda',
        label: 'Sunda',
        dialect: 'Bahasa Sunda (Jabar)',
        emotion: 'Natural',
        langCode: 'id-ID',
        text: 'Wilujeng enjing sadayana, kumaha damang? Hayu urang ngariung di Bandung bari ngopi sareng tuang surabi haneut.',
      },
      {
        code: 'jawa_halus',
        label: 'Jawa Halus',
        dialect: 'Jawa Halus (Krama/Mataraman)',
        emotion: 'Natural',
        langCode: 'id-ID',
        text: 'Sugeng rawuh poro sederek sedoyo, mugi-mugi tansah pinaringan sehat lan rahayu. Monggo pinarak rumiyin ngunjuk wedang jahe.',
      },
      {
        code: 'suroboyo',
        label: 'Suroboyo',
        dialect: 'Jawa Suroboyo (Jatim)',
        emotion: 'Ceria',
        langCode: 'id-ID',
        text: 'Piye kabare rek? Suroboyo dino iki panas pol, enak-e ngombe es degan karo mangan rujak cingur sing pedes mantep!',
      },
      {
        code: 'ngapak',
        label: 'Ngapak',
        dialect: 'Jawa Ngapak (Banyumasan)',
        emotion: 'Ceria',
        langCode: 'id-ID',
        text: 'Kepriwe kabare rika pada? Inyong lagi kangen banget karo mendoan anget lan es badeg khas Banyumas kiye.',
      },
      {
        code: 'madura',
        label: 'Madura',
        dialect: 'Bahasa Madura',
        emotion: 'Ceria',
        langCode: 'id-ID',
        text: 'Arapa kabarra taretan sadaja? Tore mampir ka Madura, dhahar sate ajam sareng soto Madura se nyaman ongghu.',
      },
      {
        code: 'bali',
        label: 'Bali',
        dialect: 'Logat Bali',
        emotion: 'Natural',
        langCode: 'id-ID',
        text: 'Om Swastiastu, punapi gatra semeton sareng sami? Ngiring melali ke Pulau Dewata, nyingakin keindahan pantai ring Bali.',
      },
      {
        code: 'makassar',
        label: 'Makassar',
        dialect: 'Logat Makassar / Bugis (Sulsel)',
        emotion: 'Ceria',
        langCode: 'id-ID',
        text: 'Apa kareba daeng? Ayo maki singgah di Pantai Losari sore-sore, makan pisang epe sambil minum sarabba hangat, mantap ji!',
      },
      {
        code: 'ambon',
        label: 'Ambon',
        dialect: 'Logat Ambon (Maluku)',
        emotion: 'Ceria',
        langCode: 'id-ID',
        text: 'Selamat pagi basudara samua, apa kabar lai? Mari katong jalan-jalan ka pantai Natsepa, makan rujak natsepa yang paling sedap.',
      },
      {
        code: 'papua',
        label: 'Papua',
        dialect: 'Logat Papua',
        emotion: 'Ceria',
        langCode: 'id-ID',
        text: 'Selamat pagi kaka dong semua, apa kabar? Mari tong jalan-jalan lihat keindahan Raja Ampat di tanah Papua yang luar biasa indah.',
      },
      {
        code: 'puisi',
        label: 'Puisi',
        dialect: 'Indonesia Standar',
        emotion: 'Puitis',
        langCode: 'id-ID',
        text: 'Di bawah langit senja yang perlahan memudar, angin berbisik lembut membawa rindu yang tak pernah padam di dasar hati.',
      },
      {
        code: 'eng_us',
        label: 'Eng US',
        dialect: 'English (US)',
        emotion: 'Ceria',
        langCode: 'en-US',
        text: 'Hey there! Welcome to KutaiVoice AI, your ultimate studio for creating realistic and expressive voiceovers in seconds.',
      },
      {
        code: 'eng_uk',
        label: 'Eng UK',
        dialect: 'English (UK)',
        emotion: 'Berwibawa',
        langCode: 'en-GB',
        text: 'Good afternoon. It is an absolute pleasure to welcome you to KutaiVoice AI, crafted for refined and natural storytelling.',
      },
    ];

    // Kamus Bahasa Antarmuka (ID / EN)
    const I18N = {
      id: {
        navSubtitle: 'Studio Suara AI Nusantara & Multibahasa',
        apiHeaderTitle: 'Konfigurasi Gemini API Key',
        apiNotConnected: 'Belum Terhubung',
        apiConnected: 'API Key Valid & Tersimpan',
        apiHelperDesc: 'Masukkan Google Gemini API Key Anda. Kunci divalidasi langsung (0 kredit) dan disimpan aman di browser lokal Anda.',
        apiPlaceholder: 'Tempel Gemini API Key di sini...',
        saveBtn: 'Simpan',
        checkingBtn: 'Memeriksa...',
        apiErrShort: 'API Key tidak boleh kosong atau kurang dari 15 karakter.',
        apiErrInvalid: 'API Key ditolak oleh Google Gemini (400/403). Periksa kembali kunci Anda.',
        apiErrNetwork: 'Gagal menghubungi server Google. Periksa koneksi internet Anda.',
        quotaCardTitle: 'Status Kuota Harian',
        checkLimitLabel: 'Cek Limit AI Studio',
        paidTierSub: 'Terdeteksi otomatis • Batas tinggi & Preview Suara AI aktif',
        resetCountdownLabel: 'Reset:',
        labelModel: 'Model Mesin AI',
        labelGender: 'Gender Suara',
        genderMale: 'Pria',
        genderFemale: 'Wanita',
        labelCharacter: 'Tipe Karakter Suara',
        labelDialect: 'Bahasa & Logat Daerah',
        labelEmotion: 'Nuansa Emosi',
        presetToolbarLabel: 'Contoh Naskah Nusantara & Dunia',
        presetHintLabel: 'Klik nama untuk muat teks • Klik 🔊 untuk dengar sampel',
        scriptEditorLabel: 'Naskah Suara (Teks)',
        clearTextLabel: 'Bersihkan Teks',
        scriptPlaceholder: 'Ketik atau tempel naskah yang ingin diubah menjadi suara di sini...',
        safeLimitOk: 'Aman untuk Free Tier (≤ 2.500 karakter)',
        safeLimitWarn: 'Melebihi 2.500 karakter (Disarankan untuk Paid Tier / potong naskah)',
        charUnit: 'karakter',
        previewFreeBtn: 'Tes Baca (Gratis)',
        previewPaidBtn: 'Preview Suara AI',
        generateBtn: 'Generate Suara',
        loadingText: 'Sabar, AI lagi mikir...',
        loadingSubText: 'Merangkai intonasi & logat Nusantara secara natural',
        resultReady: 'Audio Siap Diputar',
        resultPreviewReady: 'Pratinjau Audio AI (120 Karakter Pertama)',
        downloadBtn: 'Download Audio (.WAV)',
        clearAllHistory: 'Hapus Semua',
        historyEmpty: 'Belum ada riwayat audio tersimpan. Hasil suara Anda akan otomatis muncul di sini.',
        errNoApiKey: 'Silakan masukkan dan simpan Gemini API Key terlebih dahulu di panel kiri.',
        errEmptyScript: 'Naskah suara masih kosong. Silakan ketik teks atau pilih contoh preset di atas.',
        errModelUnsupported: 'Model Mesin AI ini tidak tersedia atau belum didukung di endpoint saat ini. Silakan pilih Model Mesin AI lainnya pada dropdown di panel kiri.',
        errRateLimit429: 'Batas kuota harian/menit model ini telah tercapai (Error 429). Silakan ganti ke Model Mesin AI lain di panel kiri atau tunggu reset harian.',
      },
      en: {
        navSubtitle: 'Indonesian Archipelago & Multilingual AI Voice Studio',
        apiHeaderTitle: 'Gemini API Key Configuration',
        apiNotConnected: 'Not Connected',
        apiConnected: 'Valid & Saved API Key',
        apiHelperDesc: 'Enter your Google Gemini API Key. Validated directly (0 credits) and stored securely in your local browser.',
        apiPlaceholder: 'Paste your Gemini API Key here...',
        saveBtn: 'Save',
        checkingBtn: 'Verifying...',
        apiErrShort: 'API Key cannot be empty or shorter than 15 characters.',
        apiErrInvalid: 'API Key rejected by Google Gemini (400/403). Please check your key.',
        apiErrNetwork: 'Failed to reach Google servers. Check your internet connection.',
        quotaCardTitle: 'Daily Quota Status',
        checkLimitLabel: 'Check AI Studio Limits',
        paidTierSub: 'Auto-detected • High limits & AI Voice Preview enabled',
        resetCountdownLabel: 'Reset:',
        labelModel: 'AI Engine Model',
        labelGender: 'Voice Gender',
        genderMale: 'Male',
        genderFemale: 'Female',
        labelCharacter: 'Voice Character',
        labelDialect: 'Language & Regional Accent',
        labelEmotion: 'Emotional Tone',
        presetToolbarLabel: 'Indonesian & Global Script Presets',
        presetHintLabel: 'Click name to load text • Click 🔊 to hear sample',
        scriptEditorLabel: 'Voice Script (Text)',
        clearTextLabel: 'Clear Text',
        scriptPlaceholder: 'Type or paste the script you want to convert to speech here...',
        safeLimitOk: 'Safe for Free Tier (≤ 2,500 chars)',
        safeLimitWarn: 'Exceeds 2,500 chars (Recommended for Paid Tier / split text)',
        charUnit: 'chars',
        previewFreeBtn: 'Test Read (Free)',
        previewPaidBtn: 'AI Voice Preview',
        generateBtn: 'Generate Voice',
        loadingText: 'Hold on, AI is thinking...',
        loadingSubText: 'Crafting natural regional accent & intonation',
        resultReady: 'Audio Ready to Play',
        resultPreviewReady: 'AI Audio Preview (First 120 Characters)',
        downloadBtn: 'Download Audio (.WAV)',
        clearAllHistory: 'Clear All',
        historyEmpty: 'No saved audio history yet. Your generated voices will automatically appear here.',
        errNoApiKey: 'Please enter and save your Gemini API Key in the left panel first.',
        errEmptyScript: 'The voice script is empty. Please type text or choose a preset above.',
        errModelUnsupported: 'This AI Engine Model is unavailable or unsupported at the current endpoint. Please select another AI Engine Model from the left panel.',
        errRateLimit429: 'Daily/minute quota limit reached for this model (Error 429). Please switch to another AI Engine Model on the left or wait for daily reset.',
      },
    };
    let currentUiLang = safeGetStorage(STORAGE_KEYS.UI_LANG, 'id');
    let currentTheme = safeGetStorage(STORAGE_KEYS.THEME, 'light');
    let activePresetCode = 'kutai';
    let activeResultId = null;
    let currentResultBlobUrl = null;
    let isApiCollapsed = false;
    let sampleAudioEl = null;
    // Cache Memori untuk Preview Paid Tier (Map)
    const paidPreviewCache = new Map();
    function updateQuotaUI() {
      const apiKey = safeGetStorage(STORAGE_KEYS.API_KEY);
      const quotaCard = document.getElementById('quotaCard');

      if (!apiKey) {
        quotaCard.classList.add('hidden');
        updatePreviewButtonMode();
        return;
      }

      quotaCard.classList.remove('hidden');
      const paid = isPaidTierActive();
      const freeTierBox = document.getElementById('freeTierBox');
      const paidTierBox = document.getElementById('paidTierBox');

      if (paid) {
        freeTierBox.classList.add('hidden');
        paidTierBox.classList.remove('hidden');
      } else {
        paidTierBox.classList.add('hidden');
        freeTierBox.classList.remove('hidden');

        const state = getQuotaState();
        const selectedModel = document.getElementById('modelSelect').value;

        let totalRemaining = 0;
        for (const m of MODELS) {
          const used = Math.min(10, state.usage[m.id] || 0);
          totalRemaining += Math.max(0, 10 - used);
        }

        const activeUsed = Math.min(10, state.usage[selectedModel] || 0);
        const activeRemaining = Math.max(0, 10 - activeUsed);

        const totalText =
          currentUiLang === 'id'
            ? `Sisa Kuota Hari Ini: ${totalRemaining} / 40 Kredit`
            : `Remaining Quota Today: ${totalRemaining} / 40 Credits`;
        const activeText =
          currentUiLang === 'id'
            ? `Model Aktif: ${activeRemaining} / 10 tersisa`
            : `Active Model: ${activeRemaining} / 10 left`;

        document.getElementById('totalQuotaText').textContent = totalText;
        document.getElementById('activeModelQuotaText').textContent = activeText;

        const pct = Math.round((totalRemaining / 40) * 100);
        document.getElementById('quotaProgressBar').style.width = `${pct}%`;
      }

      updatePreviewButtonMode();
    }

    function updatePreviewButtonMode() {
      const paid = isPaidTierActive();
      const icon = document.getElementById('previewBtnIcon');
      const label = document.getElementById('previewBtnText');
      const t = I18N[currentUiLang];

      if (paid) {
        icon.className = 'fa-solid fa-headphones';
        label.textContent = t.previewPaidBtn;
      } else {
        icon.className = 'fa-solid fa-volume-high';
        label.textContent = t.previewFreeBtn;
      }
    }

    // Timer hitung mundur real-time menuju 16:00 WITA / 00:00 PST (08:00 UTC)
    function startResetCountdownTimer() {
      const timerEl = document.getElementById('quotaResetTimer');
      function tick() {
        const now = new Date();
        const nextReset = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 8, 0, 0, 0));
        if (now.getTime() >= nextReset.getTime()) {
          nextReset.setUTCDate(nextReset.getUTCDate() + 1);
        }
        const diffMs = nextReset.getTime() - now.getTime();
        const hrs = Math.floor(diffMs / 3600000);
        const mins = Math.floor((diffMs % 3600000) / 60000);
        const secs = Math.floor((diffMs % 60000) / 1000);
        timerEl.textContent = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      }
      tick();
      setInterval(tick, 1000);
    }
    // --- 7. UI HELPERS & INTERAKSI ---
    function showGlobalAlert(message) {
      const banner = document.getElementById('globalAlertBanner');
      const textEl = document.getElementById('globalAlertText');
      textEl.textContent = message;
      banner.classList.remove('hidden');
      banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function hideGlobalAlert() {
      document.getElementById('globalAlertBanner').classList.add('hidden');
    }

    function setLoading(show) {
      const overlay = document.getElementById('loadingOverlay');
      const genBtn = document.getElementById('generateBtn');
      const prevBtn = document.getElementById('previewActionBtn');
      if (show) {
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        genBtn.disabled = true;
        prevBtn.disabled = true;
      } else {
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
        genBtn.disabled = false;
        prevBtn.disabled = false;
      }
    }

    function setApiPanelCollapsed(collapsed) {
      isApiCollapsed = collapsed;
      const body = document.getElementById('apiPanelBody');
      const chevron = document.getElementById('apiChevronIcon');
      if (collapsed) {
        body.classList.add('hidden');
        chevron.classList.remove('fa-chevron-up');
        chevron.classList.add('fa-chevron-down');
      } else {
        body.classList.remove('hidden');
        chevron.classList.remove('fa-chevron-down');
        chevron.classList.add('fa-chevron-up');
      }
    }

    function setApiConnectedUI(connected) {
      const dot = document.getElementById('apiStatusDot');
      const badge = document.getElementById('apiStatusBadge');
      const t = I18N[currentUiLang];

      if (connected) {
        dot.className = 'w-3 h-3 rounded-full bg-emerald-500 shrink-0 shadow-sm shadow-emerald-400';
        badge.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200';
        badge.textContent = t.apiConnected;
      } else {
        dot.className = 'w-3 h-3 rounded-full bg-amber-500 shrink-0';
        badge.className = 'text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200';
        badge.textContent = t.apiNotConnected;
      }
    }

    function updateCharacterDropdown(gender) {
      const select = document.getElementById('characterSelect');
      const list = CHARACTERS[gender] || CHARACTERS.male;
      select.innerHTML = list
        .map((c) => `<option value="${c.voice}">${c.label}</option>`)
        .join('');
    }

    function updateGenderCardsUI(gender) {
      const maleCard = document.getElementById('genderCardMale');
      const femaleCard = document.getElementById('genderCardFemale');

      const activeClasses = [
        'border-[#fbbf24]',
        'bg-amber-50/70',
        'dark:bg-amber-900/25',
        'font-bold',
        'text-[#1e3a8a]',
        'dark:text-amber-300',
        'shadow-sm',
      ];
      const inactiveClasses = [
        'border-gray-200',
        'dark:border-gray-600',
        'bg-gray-50',
        'dark:bg-gray-800',
        'font-semibold',
        'text-gray-600',
        'dark:text-gray-300',
      ];

      if (gender === 'male') {
        maleCard.classList.remove(...inactiveClasses);
        maleCard.classList.add(...activeClasses);
        femaleCard.classList.remove(...activeClasses);
        femaleCard.classList.add(...inactiveClasses);
      } else {
        femaleCard.classList.remove(...inactiveClasses);
        femaleCard.classList.add(...activeClasses);
        maleCard.classList.remove(...activeClasses);
        maleCard.classList.add(...inactiveClasses);
      }
    }

    function updateCharCounter() {
      const textarea = document.getElementById('scriptTextarea');
      const len = textarea.value.length;
      document.getElementById('charCount').textContent = len.toLocaleString('id-ID');

      const indicator = document.getElementById('charLimitIndicator');
      const textEl = document.getElementById('charLimitText');
      const t = I18N[currentUiLang];

      if (len <= 2500) {
        indicator.className =
          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-medium transition-all';
        indicator.innerHTML = `<i class="fa-solid fa-circle-check"></i><span>${t.safeLimitOk}</span>`;
      } else {
        indicator.className =
          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 font-medium transition-all';
        indicator.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i><span>${t.safeLimitWarn}</span>`;
      }
    }

    // --- 8. RENDER & SINKRONISASI PRESET TOOLBAR ---
    function renderPresets() {
      const container = document.getElementById('presetContainer');
      container.innerHTML = PRESETS.map((p) => {
        const isActive = p.code === activePresetCode;
        const btnBase = isActive
          ? 'border-[#fbbf24] bg-amber-50 dark:bg-amber-900/30 text-[#1e3a8a] dark:text-amber-300 font-bold shadow-sm'
          : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:border-amber-300 font-medium';

        return `
          <div class="shrink-0 inline-flex items-center rounded-xl border ${btnBase} transition-all overflow-hidden">
            <button
              type="button"
              data-preset-code="${p.code}"
              class="preset-select-btn min-h-[44px] pl-3.5 pr-2 py-2 text-xs sm:text-sm whitespace-nowrap transition-all"
            >
              ${p.label}
            </button>
            <button
              type="button"
              data-preset-speak="${p.code}"
              title="Muat preset & dengar sampel suara ${p.label}"
              class="preset-speak-btn min-h-[44px] px-2.5 py-2 text-xs hover:bg-amber-200/60 dark:hover:bg-gray-700 border-l border-gray-200/70 dark:border-gray-600/70 transition-all"
            >
              🔊
            </button>
          </div>
        `;
      }).join('');
    }

    function applyPreset(code) {
      const preset = PRESETS.find((item) => item.code === code);
      if (!preset) return null;

      activePresetCode = preset.code;
      const textarea = document.getElementById('scriptTextarea');
      textarea.value = preset.text;
      updateCharCounter();

      const dialectSelect = document.getElementById('dialectSelect');
      dialectSelect.value = preset.dialect;

      const emotionSelect = document.getElementById('emotionSelect');
      emotionSelect.value = preset.emotion;

      renderPresets();
      return preset;
    }

    function speakWithBrowserTTS(text, langCode = 'id-ID') {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      utterance.rate = 0.98;
      window.speechSynthesis.speak(utterance);
    }

    function playPresetSample(code) {
      // WAJIB jalankan pengisian preset terlebih dahulu
      const preset = applyPreset(code);
      if (!preset) return;

      // Hentikan audio sampel sebelumnya jika ada
      if (sampleAudioEl) {
        sampleAudioEl.pause();
        sampleAudioEl = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      // Putar ./samples/[kode_preset].wav dengan fallback diam-diam ke speechSynthesis 0 Kredit
      const audio = new Audio(`./samples/${preset.code}.wav`);
      sampleAudioEl = audio;
      audio.onerror = () => {
        speakWithBrowserTTS(preset.text, preset.langCode || 'id-ID');
      };
      audio.play().catch(() => {
        speakWithBrowserTTS(preset.text, preset.langCode || 'id-ID');
      });
    }

    // --- 9. AREA HASIL & RIWAYAT AUDIO (INDEXEDDB SYNC) ---
    function formatFileName(character, emotion, timestamp) {
      const cleanChar = String(character || 'Voice').replace(/[^a-zA-Z0-9]/g, '');
      const cleanEmo = String(emotion || 'Natural').replace(/[^a-zA-Z0-9]/g, '');
      return `KutaiVoiceAI_${cleanChar}_${cleanEmo}_${timestamp}.wav`;
    }

    function formatTimeAgo(timestamp) {
      const d = new Date(timestamp);
      const pad = (n) => String(n).padStart(2, '0');
      return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function displayAudioInResultArea(item, { autoPlay = false, isPreview = false } = {}) {
      const container = document.getElementById('resultContainer');
      const player = document.getElementById('mainAudioPlayer');
      const metaEl = document.getElementById('resultMetaInfo');
      const statusTitleEl = document.getElementById('resultStatusTitle').querySelector('span');
      const previewBadge = document.getElementById('previewModeBadge');
      const downloadWrapper = document.getElementById('downloadActionWrapper');
      const downloadBtn = document.getElementById('downloadWavBtn');
      const t = I18N[currentUiLang];

      if (currentResultBlobUrl) {
        URL.revokeObjectURL(currentResultBlobUrl);
        currentResultBlobUrl = null;
      }

      const blobUrl = URL.createObjectURL(item.blob);
      currentResultBlobUrl = blobUrl;
      activeResultId = item.id || null;

      container.classList.remove('hidden');
      player.src = blobUrl;

      metaEl.textContent = `Karakter: ${item.character} • Model: ${item.modelLabel} • Logat: ${item.dialect}`;

      if (isPreview) {
        statusTitleEl.textContent = t.resultPreviewReady;
        previewBadge.classList.remove('hidden');
        downloadWrapper.classList.add('hidden');
      } else {
        statusTitleEl.textContent = t.resultReady;
        previewBadge.classList.add('hidden');
        downloadWrapper.classList.remove('hidden');
        downloadBtn.href = blobUrl;
        downloadBtn.download = formatFileName(item.character, item.emotion, item.createdAt);
      }

      if (autoPlay) {
        player.play().catch(() => {});
      }
    }

    async function renderHistoryList(autoLoadLatestOnInit = false) {
      const items = await getAllHistoryItems();
      const headerTitle = document.getElementById('historyHeaderTitle').querySelector('span');
      const clearAllBtn = document.getElementById('clearAllHistoryBtn');
      const emptyState = document.getElementById('historyEmptyState');
      const listContainer = document.getElementById('historyListContainer');

      const labelPrefix = currentUiLang === 'id' ? 'Riwayat Audio' : 'Audio History';
      headerTitle.textContent = `${labelPrefix} (${items.length}/${MAX_HISTORY_ITEMS})`;

      if (items.length === 0) {
        clearAllBtn.classList.add('hidden');
        emptyState.classList.remove('hidden');
        listContainer.classList.add('hidden');
        listContainer.innerHTML = '';

        // Sembunyikan Area Hasil jika riwayat kosong dan bukan mode preview aktif
        if (!activeResultId) {
          document.getElementById('resultContainer').classList.add('hidden');
        }
        return;
      }

      clearAllBtn.classList.remove('hidden');
      emptyState.classList.add('hidden');
      listContainer.classList.remove('hidden');

      listContainer.innerHTML = items
        .map((item) => {
          const isCurrent = item.id === activeResultId;
          const borderClass = isCurrent
            ? 'border-[#fbbf24] bg-amber-50/60 dark:bg-amber-900/20'
            : 'border-gray-200 dark:border-gray-600 bg-gray-50/80 dark:bg-gray-800/80';

          return `
            <div class="rounded-xl border ${borderClass} p-3 flex items-center justify-between gap-3 transition-all">
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-1.5 mb-1">
                  <span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#1e3a8a] text-white dark:bg-blue-900 dark:text-amber-300">
                    ${item.modelShort || '3.8 Flash'}
                  </span>
                  <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">
                    ${item.character} • ${item.dialect}
                  </span>
                  <span class="text-[10px] text-gray-400 font-mono">
                    ${formatTimeAgo(item.createdAt)}
                  </span>
                </div>
                <p class="text-xs text-gray-700 dark:text-gray-200 truncate">
                  ${escapeHtml(item.text)}
                </p>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  data-history-play="${item.id}"
                  title="Putar di Pemutar Utama"
                  class="min-h-[40px] w-10 rounded-lg bg-[#1e3a8a] hover:bg-blue-900 text-[#fbbf24] flex items-center justify-center shadow-sm transition-all"
                >
                  <i class="fa-solid fa-play text-xs"></i>
                </button>
                <button
                  type="button"
                  data-history-download="${item.id}"
                  title="Download WAV"
                  class="min-h-[40px] w-10 rounded-lg bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 flex items-center justify-center transition-all"
                >
                  <i class="fa-solid fa-download text-xs"></i>
                </button>
                <button
                  type="button"
                  data-history-delete="${item.id}"
                  title="Hapus Riwayat"
                  class="min-h-[40px] w-10 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/60 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 flex items-center justify-center transition-all"
                >
                  <i class="fa-solid fa-trash text-xs"></i>
                </button>
              </div>
            </div>
          `;
        })
        .join('');

      // Aturan (a): Saat halaman pertama kali dibuka, jika ada data riwayat, otomatis muat item terbaru
      if (autoLoadLatestOnInit && items.length > 0) {
        displayAudioInResultArea(items[0], { autoPlay: false, isPreview: false });
        // Re-render highlight border aktif
        await renderHistoryList(false);
      }
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    // --- 10. VALIDASI API KEY NYATA (0 KREDIT) ---
    async function handleSaveApiKey() {
      const input = document.getElementById('apiKeyInput');
      const saveBtn = document.getElementById('saveApiKeyBtn');
      const errBox = document.getElementById('apiErrorMsg');
      const errText = document.getElementById('apiErrorText');
      const t = I18N[currentUiLang];

      errBox.classList.add('hidden');
      const cleanKey = input.value.trim();

      if (!cleanKey || cleanKey.length < 15) {
        errText.textContent = t.apiErrShort;
        errBox.classList.remove('hidden');
        return;
      }

      saveBtn.disabled = true;
      saveBtn.textContent = t.checkingBtn;

      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`,
          { method: 'GET' }
        );

        if (res.status === 200) {
          const prevSavedKey = safeGetStorage(STORAGE_KEYS.API_KEY, '');
          safeSetStorage(STORAGE_KEYS.API_KEY, cleanKey);
          // Bersihkan flag global lama jika ada agar tidak mencemari API Key baru
          try {
            localStorage.removeItem(STORAGE_KEYS.PAID_TIER);
            localStorage.removeItem(STORAGE_KEYS.QUOTA_STATE);
          } catch (_) {}
          // Jika user mengganti ke API Key yang berbeda, pastikan dimulai sebagai FREE TIER bersih
          if (prevSavedKey !== cleanKey) {
            setPaidTierActive(false);
          }
          input.value = cleanKey;
          errBox.classList.add('hidden');
          setApiConnectedUI(true);
          setApiPanelCollapsed(true);
          updateQuotaUI();
        } else {
          errText.textContent = t.apiErrInvalid;
          errBox.classList.remove('hidden');
          if (!safeGetStorage(STORAGE_KEYS.API_KEY)) {
            document.getElementById('quotaCard').classList.add('hidden');
          }
        }
      } catch (_) {
        errText.textContent = t.apiErrNetwork;
        errBox.classList.remove('hidden');
        if (!safeGetStorage(STORAGE_KEYS.API_KEY)) {
          document.getElementById('quotaCard').classList.add('hidden');
        }
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = t.saveBtn;
      }
    }

    // --- 11. AKSI GENERATE & PREVIEW SUARA ---
    async function handleGenerateVoice() {
      hideGlobalAlert();
      const t = I18N[currentUiLang];
      const apiKey = safeGetStorage(STORAGE_KEYS.API_KEY);

      if (!apiKey) {
        setApiPanelCollapsed(false);
        showGlobalAlert(t.errNoApiKey);
        return;
      }

      const rawText = document.getElementById('scriptTextarea').value.trim();
      if (!rawText) {
        showGlobalAlert(t.errEmptyScript);
        return;
      }

      const modelSelect = document.getElementById('modelSelect');
      const modelId = modelSelect.value;
      const modelObj = MODELS.find((m) => m.id === modelId) || MODELS[0];
      const voiceName = document.getElementById('characterSelect').value;
      const selectedDialect = document.getElementById('dialectSelect').value;
      const selectedEmotion = document.getElementById('emotionSelect').value;

      // Format tag arahan singkat di dalam kurung siku agar model versi Lite tidak membacakan instruksi
      const promptText = `[Arahan vokal: Logat ${selectedDialect}, Emosi ${selectedEmotion}, bicara secara natural] ${rawText}`;

      setLoading(true);
      try {
        const wavBlob = await callGeminiTTS({
          apiKey,
          modelId,
          voiceName,
          promptText,
        });

        // Catat kuota berhasil (tidak dikurangi jika error)
        recordSuccessfulGeneration(modelId);

        const newItem = {
          id: `kv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          createdAt: Date.now(),
          text: rawText,
          character: voiceName,
          dialect: selectedDialect,
          emotion: selectedEmotion,
          modelId: modelObj.id,
          modelLabel: modelObj.label,
          modelShort: modelObj.shortName,
          blob: wavBlob,
        };

        await saveHistoryItem(newItem);
        displayAudioInResultArea(newItem, { autoPlay: true, isPreview: false });
        await renderHistoryList(false);
      } catch (err) {
        if (err.status === 429) {
          recordRateLimit429(modelId);
          showGlobalAlert(t.errRateLimit429);
        } else if (err.status === 404 || err.status === 400) {
          // Jangan kurangi kuota model ini; tampilkan banner peringatan merah
          showGlobalAlert(t.errModelUnsupported);
        } else {
          showGlobalAlert(`Terjadi kesalahan API (${err.status || 'Network'}): ${err.message}`);
        }
      } finally {
        setLoading(false);
      }
    }

    async function handlePreviewAction() {
      hideGlobalAlert();
      const t = I18N[currentUiLang];
      const paid = isPaidTierActive();
      const rawText = document.getElementById('scriptTextarea').value.trim();
      const selectedDialect = document.getElementById('dialectSelect').value;
      const selectedEmotion = document.getElementById('emotionSelect').value;

      // Kalimat fallback jika textarea kosong
      const fallbackIntro =
        selectedDialect.startsWith('English')
          ? `Hello! This is a voice sample using ${selectedDialect} accent with a ${selectedEmotion} tone.`
          : `Halo! Ini adalah contoh pengujian suara menggunakan ${selectedDialect} dengan nuansa ${selectedEmotion}.`;

      if (!paid) {
        // FREE TIER: 0 Kredit menggunakan browser speechSynthesis
        const textToSpeak = rawText || fallbackIntro;
        const langCode = selectedDialect.startsWith('English') ? 'en-US' : 'id-ID';
        speakWithBrowserTTS(textToSpeak, langCode);
        return;
      }

      // PAID TIER AKTIF: Preview Suara AI (120 karakter pertama + Cache Map)
      const apiKey = safeGetStorage(STORAGE_KEYS.API_KEY);
      if (!apiKey) {
        setApiPanelCollapsed(false);
        showGlobalAlert(t.errNoApiKey);
        return;
      }

      const snippetText = (rawText || fallbackIntro).slice(0, 120);
      const modelId = document.getElementById('modelSelect').value;
      const modelObj = MODELS.find((m) => m.id === modelId) || MODELS[0];
      const voiceName = document.getElementById('characterSelect').value;

      const cacheKey = `${modelId}|${voiceName}|${selectedDialect}|${selectedEmotion}|${snippetText}`;
      if (paidPreviewCache.has(cacheKey)) {
        const cachedBlob = paidPreviewCache.get(cacheKey);
        displayAudioInResultArea(
          {
            id: null,
            createdAt: Date.now(),
            text: snippetText,
            character: voiceName,
            dialect: selectedDialect,
            emotion: selectedEmotion,
            modelLabel: modelObj.label,
            blob: cachedBlob,
          },
          { autoPlay: true, isPreview: true }
        );
        return;
      }

      const promptText = `[Arahan vokal: Logat ${selectedDialect}, Emosi ${selectedEmotion}, bicara secara natural] ${snippetText}`;

      setLoading(true);
      try {
        const wavBlob = await callGeminiTTS({
          apiKey,
          modelId,
          voiceName,
          promptText,
        });

        paidPreviewCache.set(cacheKey, wavBlob);
        displayAudioInResultArea(
          {
            id: null,
            createdAt: Date.now(),
            text: snippetText,
            character: voiceName,
            dialect: selectedDialect,
            emotion: selectedEmotion,
            modelLabel: modelObj.label,
            blob: wavBlob,
          },
          { autoPlay: true, isPreview: true }
        );
      } catch (err) {
        if (err.status === 429) {
          showGlobalAlert(t.errRateLimit429);
        } else if (err.status === 404 || err.status === 400) {
          showGlobalAlert(t.errModelUnsupported);
        } else {
          showGlobalAlert(`Gagal memuat Preview AI: ${err.message}`);
        }
      } finally {
        setLoading(false);
      }
    }

    // --- 12. TEMA & LOKALISASI UI ---
    function applyTheme(theme) {
      currentTheme = theme;
      safeSetStorage(STORAGE_KEYS.THEME, theme);
      const htmlEl = document.documentElement;
      const iconEl = document.getElementById('themeIcon');

      if (theme === 'dark') {
        htmlEl.classList.add('dark');
        iconEl.className = 'fa-solid fa-sun text-base';
      } else {
        htmlEl.classList.remove('dark');
        iconEl.className = 'fa-solid fa-moon text-base';
      }
    }

    function applyUiLanguage(lang, refreshHistory = true) {
      currentUiLang = lang;
      safeSetStorage(STORAGE_KEYS.UI_LANG, lang);
      document.getElementById('langLabel').textContent = lang.toUpperCase();
      const t = I18N[lang];

      document.getElementById('navSubtitle').textContent = t.navSubtitle;
      document.getElementById('apiHeaderTitle').textContent = t.apiHeaderTitle;
      document.getElementById('apiHelperDesc').textContent = t.apiHelperDesc;
      document.getElementById('apiKeyInput').placeholder = t.apiPlaceholder;
      document.getElementById('saveApiKeyBtn').textContent = t.saveBtn;
      document.getElementById('quotaCardTitle').textContent = t.quotaCardTitle;
      document.getElementById('checkLimitLabel').textContent = t.checkLimitLabel;
      document.getElementById('paidTierSub').textContent = t.paidTierSub;
      document.getElementById('resetCountdownLabel').textContent = t.resetCountdownLabel;

      document.getElementById('labelModel').innerHTML = `<i class="fa-solid fa-microchip text-[#d97706] dark:text-[#fbbf24] mr-1"></i> ${t.labelModel}`;
      document.getElementById('labelGender').innerHTML = `<i class="fa-solid fa-venus-mars text-[#d97706] dark:text-[#fbbf24] mr-1"></i> ${t.labelGender}`;
      document.getElementById('genderMaleText').textContent = t.genderMale;
      document.getElementById('genderFemaleText').textContent = t.genderFemale;
      document.getElementById('labelCharacter').innerHTML = `<i class="fa-solid fa-user-astronaut text-[#d97706] dark:text-[#fbbf24] mr-1"></i> ${t.labelCharacter}`;
      document.getElementById('labelDialect').innerHTML = `<i class="fa-solid fa-map-location-dot text-[#d97706] dark:text-[#fbbf24] mr-1"></i> ${t.labelDialect}`;
      document.getElementById('labelEmotion').innerHTML = `<i class="fa-solid fa-masks-theater text-[#d97706] dark:text-[#fbbf24] mr-1"></i> ${t.labelEmotion}`;

      document.getElementById('presetToolbarLabel').innerHTML = `<i class="fa-solid fa-compass text-[#d97706] dark:text-[#fbbf24]"></i> ${t.presetToolbarLabel}`;
      document.getElementById('presetHintLabel').textContent = t.presetHintLabel;
      document.getElementById('scriptEditorLabel').textContent = t.scriptEditorLabel;
      document.getElementById('clearTextLabel').textContent = t.clearTextLabel;
      document.getElementById('scriptTextarea').placeholder = t.scriptPlaceholder;
      document.getElementById('charUnitLabel').textContent = t.charUnit;
      document.getElementById('generateBtnText').textContent = t.generateBtn;
      document.getElementById('loadingText').textContent = t.loadingText;
      document.getElementById('loadingSubText').textContent = t.loadingSubText;
      document.getElementById('downloadBtnText').textContent = t.downloadBtn;
      document.getElementById('clearAllHistoryLabel').textContent = t.clearAllHistory;
      document.getElementById('historyEmptyText').textContent = t.historyEmpty;

      const hasKey = Boolean(safeGetStorage(STORAGE_KEYS.API_KEY));
      setApiConnectedUI(hasKey);
      updateQuotaUI();
      updateCharCounter();
      if (refreshHistory) {
        renderHistoryList(false).catch(() => {});
      }
    }

    // --- 13. INISIALISASI SAAT DOMCONTENTLOADED ---
    document.addEventListener('DOMContentLoaded', async () => {
      // 1. Terapkan Tema & Bahasa UI tersimpan (tanpa memicu renderHistoryList ganda)
      applyTheme(currentTheme);
      applyUiLanguage(currentUiLang, false);

      // 2. Muat Karakter Default (Pria -> Charon) & Render Preset (Kutai Default)
      updateCharacterDropdown('male');
      renderPresets();
      updateCharCounter();

      // 3. Cek API Key Tersimpan di localStorage
      const savedKey = safeGetStorage(STORAGE_KEYS.API_KEY);
      if (savedKey) {
        document.getElementById('apiKeyInput').value = savedKey;
        setApiConnectedUI(true);
        setApiPanelCollapsed(true);
        updateQuotaUI();
      } else {
        setApiConnectedUI(false);
        setApiPanelCollapsed(false);
        document.getElementById('quotaCard').classList.add('hidden');
      }

      // 4. Jalankan Timer Hitung Mundur Reset Harian
      startResetCountdownTimer();

      // 5. Pasang seluruh EVENT LISTENERS terlebih dahulu sebelum proses async IndexedDB
      document.getElementById('themeToggleBtn').addEventListener('click', () => {
        applyTheme(currentTheme === 'light' ? 'dark' : 'light');
      });

      document.getElementById('langToggleBtn').addEventListener('click', () => {
        applyUiLanguage(currentUiLang === 'id' ? 'en' : 'id', true);
      });

      document.getElementById('apiCollapseHeader').addEventListener('click', () => {
        setApiPanelCollapsed(!isApiCollapsed);
      });

      document.getElementById('toggleApiVisibilityBtn').addEventListener('click', () => {
        const input = document.getElementById('apiKeyInput');
        const eye = document.getElementById('eyeIcon');
        if (input.type === 'password') {
          input.type = 'text';
          eye.className = 'fa-solid fa-eye-slash text-sm';
        } else {
          input.type = 'password';
          eye.className = 'fa-solid fa-eye text-sm';
        }
      });

      document.getElementById('saveApiKeyBtn').addEventListener('click', handleSaveApiKey);

      document.getElementById('modelSelect').addEventListener('change', () => {
        hideGlobalAlert();
        updateQuotaUI();
      });

      document.querySelectorAll('input[name="voiceGender"]').forEach((radio) => {
        radio.addEventListener('change', (e) => {
          const gender = e.target.value;
          updateGenderCardsUI(gender);
          updateCharacterDropdown(gender);
        });
      });

      const presetContainer = document.getElementById('presetContainer');
      document.getElementById('presetScrollLeftBtn').addEventListener('click', () => {
        presetContainer.scrollBy({ left: -240, behavior: 'smooth' });
      });
      document.getElementById('presetScrollRightBtn').addEventListener('click', () => {
        presetContainer.scrollBy({ left: 240, behavior: 'smooth' });
      });
      presetContainer.addEventListener(
        'wheel',
        (e) => {
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            e.preventDefault();
            presetContainer.scrollLeft += e.deltaY;
          }
        },
        { passive: false }
      );

      presetContainer.addEventListener('click', (e) => {
        const speakBtn = e.target.closest('.preset-speak-btn');
        if (speakBtn) {
          const code = speakBtn.getAttribute('data-preset-speak');
          playPresetSample(code);
          return;
        }
        const selectBtn = e.target.closest('.preset-select-btn');
        if (selectBtn) {
          const code = selectBtn.getAttribute('data-preset-code');
          applyPreset(code);
        }
      });

      document.getElementById('scriptTextarea').addEventListener('input', updateCharCounter);
      document.getElementById('clearTextBtn').addEventListener('click', () => {
        const ta = document.getElementById('scriptTextarea');
        ta.value = '';
        ta.focus();
        updateCharCounter();
      });

      document.getElementById('previewActionBtn').addEventListener('click', handlePreviewAction);
      document.getElementById('generateBtn').addEventListener('click', handleGenerateVoice);
      document.getElementById('closeAlertBtn').addEventListener('click', hideGlobalAlert);

      document.getElementById('historyListContainer').addEventListener('click', async (e) => {
        const playBtn = e.target.closest('[data-history-play]');
        const dlBtn = e.target.closest('[data-history-download]');
        const delBtn = e.target.closest('[data-history-delete]');

        if (playBtn) {
          const id = playBtn.getAttribute('data-history-play');
          const items = await getAllHistoryItems();
          const target = items.find((item) => item.id === id);
          if (target) {
            displayAudioInResultArea(target, { autoPlay: true, isPreview: false });
            await renderHistoryList(false);
            document.getElementById('resultContainer').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          return;
        }

        if (dlBtn) {
          const id = dlBtn.getAttribute('data-history-download');
          const items = await getAllHistoryItems();
          const target = items.find((item) => item.id === id);
          if (target) {
            const tempUrl = URL.createObjectURL(target.blob);
            const a = document.createElement('a');
            a.href = tempUrl;
            a.download = formatFileName(target.character, target.emotion, target.createdAt);
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(tempUrl), 2000);
          }
          return;
        }

        if (delBtn) {
          const id = delBtn.getAttribute('data-history-delete');
          const wasActive = id === activeResultId;
          await deleteHistoryItemById(id);

          const remaining = await getAllHistoryItems();
          if (wasActive) {
            if (remaining.length > 0) {
              displayAudioInResultArea(remaining[0], { autoPlay: false, isPreview: false });
            } else {
              activeResultId = null;
              document.getElementById('resultContainer').classList.add('hidden');
            }
          }
          await renderHistoryList(false);
        }
      });

      document.getElementById('clearAllHistoryBtn').addEventListener('click', async () => {
        await clearAllHistoryDB();
        activeResultId = null;
        if (currentResultBlobUrl) {
          URL.revokeObjectURL(currentResultBlobUrl);
          currentResultBlobUrl = null;
        }
        document.getElementById('resultContainer').classList.add('hidden');
        await renderHistoryList(false);
      });

      // 6. Muat Riwayat Audio IndexedDB & Otomatis Tampilkan Item Terakhir di Area Hasil
      try {
        await renderHistoryList(true);
      } catch (_) {}
    });
