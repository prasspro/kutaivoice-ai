/* =========================================================================
   KutaiVoice AI — storage.js  (LAYER 1 / dimuat pertama)
   Tanggung jawab: konstanta STORAGE_KEYS, helper aman localStorage
   (safeGetStorage/safeSetStorage), state memori fallback IndexedDB,
   lapisan penyimpanan IndexedDB (KutaiVoiceDB) dengan fallback memori,
   serta manajemen kuota harian & deteksi Paid Tier berbasis localStorage.
   Dimuat SEBELUM gemini.js & app.js karena menyediakan fondasi global.
   ========================================================================= */
    // --- 1. KONFIGURASI DATA & KONSTANTA ---
    const STORAGE_KEYS = {
      API_KEY: 'kutaivoice_gemini_apikey',
      THEME: 'kutaivoice_theme',
      UI_LANG: 'kutaivoice_ui_lang',
      QUOTA_STATE: 'kutaivoice_quota_state',
      PAID_TIER: 'kutaivoice_paid_tier_active',
    };
    // --- 2. STATE APLIKASI ---
    function safeGetStorage(key, fallback = null) {
      try {
        const val = localStorage.getItem(key);
        return val !== null ? val : fallback;
      } catch (_) {
        return fallback;
      }
    }

    function safeSetStorage(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (_) {}
    }
    // Fallback memori jika IndexedDB diblokir oleh sandbox/iframe/incognito
    let memoryHistoryFallback = [];
    let isIndexedDBAvailable = true;
    // --- 3. INDEXEDDB STORAGE (KutaiVoiceDB) DENGAN FALLBACK AMAN ---
    const DB_NAME = 'KutaiVoiceDB';
    const DB_VERSION = 1;
    const STORE_NAME = 'audio_history';
    const MAX_HISTORY_ITEMS = 15;

    function openDB() {
      return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
          isIndexedDBAvailable = false;
          reject(new Error('IndexedDB tidak didukung'));
          return;
        }
        try {
          const req = indexedDB.open(DB_NAME, DB_VERSION);
          req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
              store.createIndex('createdAt', 'createdAt', { unique: false });
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => {
            isIndexedDBAvailable = false;
            reject(req.error);
          };
        } catch (err) {
          isIndexedDBAvailable = false;
          reject(err);
        }
      });
    }

    async function getAllHistoryItems() {
      if (!isIndexedDBAvailable) {
        return [...memoryHistoryFallback].sort((a, b) => b.createdAt - a.createdAt);
      }
      try {
        const db = await openDB();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const store = tx.objectStore(STORE_NAME);
          const req = store.getAll();
          req.onsuccess = () => {
            const rawItems = req.result || [];
            // Rekonstruksi Blob WAV valid dari ArrayBuffer yang tersimpan agar 100% tahan refresh di semua browser
            const items = rawItems.map((item) => {
              let validBlob = null;
              if (item.wavBuffer instanceof ArrayBuffer) {
                validBlob = new Blob([item.wavBuffer], { type: 'audio/wav' });
              } else if (item.blob instanceof Blob) {
                validBlob = item.blob;
              }
              return { ...item, blob: validBlob };
            }).filter((item) => item.blob && item.blob.size > 44);

            items.sort((a, b) => b.createdAt - a.createdAt);
            resolve(items);
          };
          req.onerror = () => reject(req.error);
        });
      } catch (err) {
        console.warn('IndexedDB read fallback:', err);
        isIndexedDBAvailable = false;
        return [...memoryHistoryFallback].sort((a, b) => b.createdAt - a.createdAt);
      }
    }

    async function saveHistoryItem(item) {
      // Pastikan kita mengekstrak ArrayBuffer mentah dari Blob agar 100% serializable di IndexedDB
      let wavBuffer = item.wavBuffer;
      if (!wavBuffer && item.blob instanceof Blob) {
        wavBuffer = await item.blob.arrayBuffer();
      }
      const storableRecord = {
        id: item.id,
        createdAt: item.createdAt,
        text: item.text,
        character: item.character,
        dialect: item.dialect,
        emotion: item.emotion,
        modelId: item.modelId,
        modelLabel: item.modelLabel,
        modelShort: item.modelShort,
        wavBuffer: wavBuffer,
      };

      if (!isIndexedDBAvailable) {
        memoryHistoryFallback.unshift({ ...storableRecord, blob: item.blob });
        memoryHistoryFallback.sort((a, b) => b.createdAt - a.createdAt);
        if (memoryHistoryFallback.length > MAX_HISTORY_ITEMS) {
          memoryHistoryFallback = memoryHistoryFallback.slice(0, MAX_HISTORY_ITEMS);
        }
        return;
      }

      try {
        const db = await openDB();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          store.put(storableRecord);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });

        const all = await getAllHistoryItems();
        if (all.length > MAX_HISTORY_ITEMS) {
          const toDelete = all.slice(MAX_HISTORY_ITEMS);
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          for (const oldItem of toDelete) {
            store.delete(oldItem.id);
          }
          await new Promise((resolve) => {
            tx.oncomplete = () => resolve();
          });
        }
      } catch (err) {
        console.warn('IndexedDB write fallback:', err);
        isIndexedDBAvailable = false;
        memoryHistoryFallback.unshift({ ...storableRecord, blob: item.blob });
      }
    }

    async function deleteHistoryItemById(id) {
      if (!isIndexedDBAvailable) {
        memoryHistoryFallback = memoryHistoryFallback.filter((item) => item.id !== id);
        return;
      }
      try {
        const db = await openDB();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          store.delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (_) {
        isIndexedDBAvailable = false;
        memoryHistoryFallback = memoryHistoryFallback.filter((item) => item.id !== id);
      }
    }

    async function clearAllHistoryDB() {
      if (!isIndexedDBAvailable) {
        memoryHistoryFallback = [];
        return;
      }
      try {
        const db = await openDB();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          store.clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (_) {
        isIndexedDBAvailable = false;
        memoryHistoryFallback = [];
      }
    }

    // --- 4. MANAJEMEN KUOTA HARIAN & AUTO-DETECT PAID TIER (PER API KEY) ---
    function getApiKeyProfileId(apiKey) {
      const clean = String(apiKey || '').trim();
      if (!clean) return 'default';
      // Buat ID unik ringan dari prefix + suffix + panjang API Key agar terpisah tiap kunci
      let hash = 0;
      for (let i = 0; i < clean.length; i++) {
        hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
      }
      return `${clean.slice(0, 6)}_${clean.slice(-4)}_${hash.toString(36)}`;
    }

    function getActiveProfileStorageKeys() {
      const apiKey = safeGetStorage(STORAGE_KEYS.API_KEY, '');
      const pid = getApiKeyProfileId(apiKey);
      return {
        quotaKey: `${STORAGE_KEYS.QUOTA_STATE}_${pid}`,
        paidKey: `${STORAGE_KEYS.PAID_TIER}_${pid}`,
      };
    }

    function getQuotaCycleKey() {
      const now = new Date();
      const pstShifted = new Date(now.getTime() - 8 * 60 * 60 * 1000);
      return pstShifted.toISOString().slice(0, 10);
    }

    function getQuotaState() {
      const cycleKey = getQuotaCycleKey();
      const { quotaKey } = getActiveProfileStorageKeys();
      let raw = null;
      try {
        raw = JSON.parse(safeGetStorage(quotaKey, 'null'));
      } catch (_) {}

      if (!raw || raw.cycleKey !== cycleKey) {
        const fresh = {
          cycleKey,
          usage: {
            'gemini-3.8-flash-tts': 0,
            'gemini-3.8-flash-lite-tts': 0,
            'gemini-3.1-flash-tts': 0,
            'gemini-2.5-flash-preview-tts': 0,
          },
        };
        safeSetStorage(quotaKey, JSON.stringify(fresh));
        return fresh;
      }
      return raw;
    }

    function isPaidTierActive() {
      const { paidKey } = getActiveProfileStorageKeys();
      return safeGetStorage(paidKey, 'false') === 'true';
    }

    function setPaidTierActive(active) {
      const { paidKey } = getActiveProfileStorageKeys();
      safeSetStorage(paidKey, active ? 'true' : 'false');
    }

    function recordSuccessfulGeneration(modelId) {
      const state = getQuotaState();
      const { quotaKey } = getActiveProfileStorageKeys();
      const prevCount = state.usage[modelId] || 0;
      const newCount = prevCount + 1;
      state.usage[modelId] = newCount;
      safeSetStorage(quotaKey, JSON.stringify(state));

      if (newCount > 10) {
        setPaidTierActive(true);
      }
      updateQuotaUI();
    }

    function recordRateLimit429(modelId) {
      const state = getQuotaState();
      const { quotaKey } = getActiveProfileStorageKeys();
      // Jika terkena 429, pastikan status bukan Paid Tier palsu dan tandai limit model tercapai
      setPaidTierActive(false);
      if ((state.usage[modelId] || 0) < 10) {
        state.usage[modelId] = 10;
        safeSetStorage(quotaKey, JSON.stringify(state));
      }
      updateQuotaUI();
    }
