let currentUtterance = null;

export function isTtsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
    currentUtterance = null;
  } catch {
    // ignore
  }
}

export function speakGerman(text, { rate = 0.92, onStart, onEnd } = {}) {
  if (!isTtsSupported() || !text) {
    if (onEnd) onEnd();
    return false;
  }
  stopSpeaking();
  try {
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.lang = 'de-DE';
    utter.rate = rate;
    utter.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const deVoice =
      voices.find((v) => v.lang && v.lang.toLowerCase() === 'de-de') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
    if (deVoice) utter.voice = deVoice;

    utter.onstart = () => onStart && onStart();
    utter.onend = () => {
      currentUtterance = null;
      if (onEnd) onEnd();
    };
    utter.onerror = () => {
      currentUtterance = null;
      if (onEnd) onEnd();
    };

    currentUtterance = utter;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    if (onEnd) onEnd();
    return false;
  }
}

export function speakSequence(lines, { rate = 0.92, onLineChange, onDone } = {}) {
  if (!isTtsSupported() || !lines.length) {
    if (onDone) onDone();
    return;
  }
  let cancelled = false;
  let index = 0;

  const next = () => {
    if (cancelled || index >= lines.length) {
      if (onLineChange) onLineChange(-1);
      if (onDone) onDone();
      return;
    }
    if (onLineChange) onLineChange(index);
    const line = lines[index];
    index += 1;
    speakGerman(line, {
      rate,
      onEnd: () => {
        if (!cancelled) setTimeout(next, 220);
      }
    });
  };

  next();

  return () => {
    cancelled = true;
    stopSpeaking();
    if (onLineChange) onLineChange(-1);
  };
}
