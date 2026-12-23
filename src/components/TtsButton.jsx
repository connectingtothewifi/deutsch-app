import React, { useState } from 'react';
import { IconSpeaker } from './Icons.jsx';
import { speakGerman } from '../lib/tts.js';

export default function TtsButton({ text, label = '', rate = 0.92, className = '' }) {
  const [speaking, setSpeaking] = useState(false);

  const handleClick = (e) => {
    e.stopPropagation();
    if (!text) return;
    setSpeaking(true);
    speakGerman(text, {
      rate,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false)
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`tts-btn ${speaking ? 'speaking' : ''} ${className}`}
      aria-label={`Nghe phát âm ${text}`}
      title="Nghe phát âm"
    >
      <IconSpeaker />
      {label ? <span>{label}</span> : null}
    </button>
  );
}
