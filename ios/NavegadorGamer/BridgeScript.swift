/// JavaScript injected before the web app loads. It swaps the browser's GPS, speech and
/// screen wake lock for the iPhone's own, so the web code itself doesn't change.
enum BridgeScript {
    static let source = #"""
    (() => {
      const post = (msg) => window.webkit.messageHandlers.native.postMessage(msg);
      window.__nativeApp = true;

      // --- Errors and warnings go to the iPhone's log (for debugging) ---
      const report = (level, args) => {
        try { post({ cmd: 'log', level, text: args.map((a) => (a && a.stack) || String(a)).join(' ') }); } catch (e) {}
      };
      for (const level of ['error', 'warn', 'info']) {
        const orig = console[level].bind(console);
        console[level] = (...args) => { report(level, args); orig(...args); };
      }
      window.addEventListener('error', (e) => report('error', [e.message, (e.filename || '') + ':' + e.lineno]));
      window.addEventListener('unhandledrejection', (e) => report('error', ['Unhandled:', e.reason]));

      // --- GPS (CoreLocation) ---
      const watchers = new Map();
      let nextId = 1, last = null;
      const toPosition = (f) => ({
        coords: { latitude: f.lat, longitude: f.lon, accuracy: f.acc, heading: f.heading, speed: f.speed,
          altitude: null, altitudeAccuracy: null },
        timestamp: f.t,
      });
      window.__native = {
        fix(f) { last = toPosition(f); watchers.forEach((w) => w.ok && w.ok(last)); },
        error(code, message) {
          const err = { code, message, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 };
          watchers.forEach((w) => w.err && w.err(err));
        },
      };
      const geo = {
        watchPosition(ok, err) {
          const id = nextId++;
          watchers.set(id, { ok, err });
          post({ cmd: 'geoWatch' });
          if (last) setTimeout(() => ok(last), 0);
          return id;
        },
        clearWatch(id) {
          watchers.delete(id);
          if (!watchers.size) post({ cmd: 'geoStop' });
        },
        getCurrentPosition(ok, err) {
          if (last) { setTimeout(() => ok(last), 0); return; }
          const id = geo.watchPosition((p) => { geo.clearWatch(id); ok(p); }, (e) => { geo.clearWatch(id); if (err) err(e); });
        },
      };
      Object.defineProperty(navigator, 'geolocation', { value: geo, configurable: true });

      // --- Voice (AVSpeechSynthesizer) ---
      class Utterance {
        constructor(text) { this.text = text; this.lang = 'es-ES'; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null; }
      }
      window.SpeechSynthesisUtterance = Utterance;
      const synth = {
        onvoiceschanged: null,
        getVoices: () => [],
        speak(u) {
          if (!u || !u.text || !u.text.trim() || u.volume === 0) return;
          post({ cmd: 'speak', text: u.text, rate: u.rate, pitch: u.pitch });
        },
        cancel() { post({ cmd: 'speakCancel' }); },
      };
      Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });

      // --- Wake lock: screen stays on and GPS keeps running in the background while navigating ---
      const wakeLock = {
        async request() {
          post({ cmd: 'keepAwake', on: true });
          return {
            released: false,
            async release() { this.released = true; post({ cmd: 'keepAwake', on: false }); },
          };
        },
      };
      Object.defineProperty(navigator, 'wakeLock', { value: wakeLock, configurable: true });
    })();
    """#
}
