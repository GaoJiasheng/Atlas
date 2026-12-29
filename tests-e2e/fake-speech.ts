/** A device voice like Chrome's: each utterance ends 20 ms per character after it starts (at least 600 ms). */
export const FAKE_SPEECH = `
  class U { constructor(text) { this.text = text; this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; this.onstart = null; this.onend = null; this.onerror = null; } }
  window.SpeechSynthesisUtterance = U;
  window.__spoken = [];
  let cur = null;
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => [{ name: 'Daniel', lang: 'en-GB', localService: true }, { name: 'Tingting', lang: 'zh-CN', localService: true }],
    speak(u) {
      cur = u;
      window.__spoken.push(u.text);
      setTimeout(() => { if (cur === u) { u.onstart && u.onstart({}); u.__t = setTimeout(() => { if (cur === u) { cur = null; u.onend && u.onend({}); } }, Math.max(600, u.text.length * 20)); } }, 0);
    },
    cancel() { if (cur) { const u = cur; cur = null; clearTimeout(u.__t); u.onerror && u.onerror({ error: 'interrupted' }); } },
    pause() {}, resume() {}, speaking: false, addEventListener() {}, removeEventListener() {},
  } });
`;
