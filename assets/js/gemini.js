/* =========================================================================
   KutaiVoice AI — gemini.js  (LAYER 2 / dimuat kedua)
   Tanggung jawab: integrasi Google Gemini TTS API.
   - pcmBase64ToWavBlob(): DSP konversi PCM base64 24kHz mono -> Blob WAV
     44-byte header bersih (trim ujung + fade-out anti-noise).
   - callGeminiTTS(): panggilan POST ke endpoint generativelanguage
     v1beta :generateContent dengan responseModalities AUDIO.
   Tidak bergantung pada state DOM; murni fungsi pure terhadap argumen.
   ========================================================================= */
    // --- 5. KONVERSI PCM BASE64 KE WAV 44-BYTE BERSIH TANPA NOISE ---
    /**
     * Mengubah base64 PCM 16-bit 24kHz mono menjadi Blob WAV valid (44-byte header).
     * Memotong sekitar 3.840 byte (0.08 detik) di ujung akhir dan menerapkan
     * fade-out pada 1.200 sample (50ms) terakhir agar bebas bunyi kresek/noise.
     */
    function pcmBase64ToWavBlob(base64Pcm, sampleRate = 24000) {
      const binaryStr = atob(base64Pcm);
      const rawLen = binaryStr.length;
      const rawBytes = new Uint8Array(rawLen);
      for (let i = 0; i < rawLen; i++) {
        rawBytes[i] = binaryStr.charCodeAt(i);
      }

      // Pastikan panjang kelipatan 2 byte (16-bit PCM)
      const evenRawLen = rawLen - (rawLen % 2);

      // Potong ujung akhir ~3.840 byte (0.08 detik pada 24kHz 16-bit mono) jika durasi cukup panjang
      const trimBytes = 3840;
      const trimmedLen = evenRawLen > trimBytes + 4800 ? evenRawLen - trimBytes : evenRawLen;

      // Salin ke Int16Array untuk menerapkan fade-out 1.200 sample (50ms) terakhir
      const trimmedBuffer = rawBytes.buffer.slice(0, trimmedLen);
      const pcmSamples = new Int16Array(trimmedBuffer);
      const totalSamples = pcmSamples.length;
      const fadeSamples = Math.min(1200, totalSamples);

      for (let i = 0; i < fadeSamples; i++) {
        const idx = totalSamples - fadeSamples + i;
        const gain = 1 - i / fadeSamples; // Linear fade-out menuju 0
        pcmSamples[idx] = Math.round(pcmSamples[idx] * gain);
      }

      const dataByteLength = pcmSamples.byteLength;
      const wavBuffer = new ArrayBuffer(44 + dataByteLength);
      const view = new DataView(wavBuffer);

      function writeString(offset, str) {
        for (let i = 0; i < str.length; i++) {
          view.setUint8(offset + i, str.charCodeAt(i));
        }
      }

      const numChannels = 1;
      const bitsPerSample = 16;
      const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
      const blockAlign = (numChannels * bitsPerSample) / 8;

      // RIFF chunk descriptor
      writeString(0, 'RIFF');
      view.setUint32(4, 36 + dataByteLength, true);
      writeString(8, 'WAVE');

      // fmt sub-chunk
      writeString(12, 'fmt ');
      view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
      view.setUint16(20, 1, true); // AudioFormat (1 = PCM)
      view.setUint16(22, numChannels, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, byteRate, true);
      view.setUint16(32, blockAlign, true);
      view.setUint16(34, bitsPerSample, true);

      // data sub-chunk
      writeString(36, 'data');
      view.setUint32(40, dataByteLength, true);

      // Salin data PCM yang sudah di-trim dan di-fade-out
      const wavBytes = new Uint8Array(wavBuffer);
      wavBytes.set(new Uint8Array(pcmSamples.buffer), 44);

      return new Blob([wavBuffer], { type: 'audio/wav' });
    }

    // --- 6. FUNGSI PEMANGGILAN GEMINI TTS API (TANPA AUTO-FALLBACK DIAM-DIAM) ---
    async function callGeminiTTS({ apiKey, modelId, voiceName, promptText }) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const payload = {
        contents: [
          {
            parts: [{ text: promptText }],
          },
        ],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: voiceName,
              },
            },
          },
        },
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let errDetail = '';
        try {
          const errJson = await response.json();
          errDetail = errJson?.error?.message || '';
        } catch (_) {}

        const error = new Error(errDetail || `HTTP ${response.status}`);
        error.status = response.status;
        throw error;
      }

      const data = await response.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p) => p.inlineData && p.inlineData.data);

      if (!audioPart) {
        throw new Error('Respons Gemini tidak menyertakan data audio.');
      }

      const base64Audio = audioPart.inlineData.data;
      const mimeType = audioPart.inlineData.mimeType || 'audio/L16;rate=24000';
      const rateMatch = mimeType.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;

      return pcmBase64ToWavBlob(base64Audio, sampleRate);
    }
