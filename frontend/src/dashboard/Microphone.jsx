import { useEffect } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import style from './Microphone.module.css';

export default function Microphone({ children, onTranscriptChange }) {
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable
  } = useSpeechRecognition();

  useEffect(() => {
    if (onTranscriptChange) {
      onTranscriptChange(transcript);
    }
  }, [transcript, onTranscriptChange]);

  useEffect(() => {
    return () => {
      SpeechRecognition.abortListening();
    };
  }, []);

  if (!browserSupportsSpeechRecognition) {
    return (
      <>
        {children}
        alert(Your browser does not support speech recognition);
      </>
    );
  }

  function handleStart() {
    if (listening) {
      SpeechRecognition.stopListening();
      return;
    }

    SpeechRecognition.startListening({ continuous: true, language: 'en-US' });
  }

  function handleClear() {
    resetTranscript();
    if (onTranscriptChange) {
      onTranscriptChange('');
    }
  }

  return (
    <>
      {children}
      <div className={style.controls}>
        <button
          className={`${style.button} ${listening ? style.stopButton : style.micButton}`}
          type="button"
          onClick={handleStart}
          disabled={isMicrophoneAvailable === false}
          aria-pressed={listening}
        >
          {listening ? 'Stop Mic' : 'Start Mic'}
        </button>
        <button className={`${style.button} ${style.clearButton}`} type="button" onClick={handleClear}>
          Clear
        </button>
        {isMicrophoneAvailable === false && (
          <p className={style.status}>Microphone access is unavailable. Check your browser permissions.</p>
        )}
      </div>
    </>
  );
}