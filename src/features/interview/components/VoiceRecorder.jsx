import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, Square, Play, Pause } from 'lucide-react';
import { Button } from '../../../components/ui';

export default function VoiceRecorder({ onRecordingComplete, onCancel, disabled, autoStart, onLiveTranscriptChange }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');
  
  const isRecordingRef = useRef(isRecording);
  const isPausedRef = useRef(isPaused);
  const hasAutoStartedRef = useRef(false);

  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = useCallback(async () => {
    try {
      transcriptRef.current = '';
      setLiveTranscript('');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      // Setup Web Speech API for live transcription feedback
      try {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
          const recognition = new SpeechRecognition();
          recognition.continuous = true;
          recognition.interimResults = true;
          
          let finalTranscript = '';
          
          recognition.onresult = (event) => {
            let interimTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
              if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
              } else {
                interimTranscript += event.results[i][0].transcript;
              }
            }
            const fullTranscript = finalTranscript + interimTranscript;
            transcriptRef.current = fullTranscript;
            setLiveTranscript(fullTranscript);
            if (onLiveTranscriptChange) {
              onLiveTranscriptChange(fullTranscript);
            }
          };

          // If it stops unexpectedly, try to restart unless we explicitly stopped it
          recognition.onend = () => {
            if (isRecordingRef.current && !isPausedRef.current) {
              try { recognition.start(); } catch { /* ignore restart error */ }
            }
          };

          recognitionRef.current = recognition;
          recognition.start();
        }
      } catch (speechError) {
        console.warn('Speech recognition failed to start (may be unsupported or blocked):', speechError);
      }

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        // Safe to stop audio tracks now that MediaRecorder has completely gathered all chunks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const finalSpokenText = (transcriptRef.current || liveTranscript || '').trim();
        onRecordingComplete(audioBlob, recordingTime, finalSpokenText);
      };

      mediaRecorder.start(200); // gather chunks every 200ms
      setIsRecording(true);
      setIsPaused(false);
      startTimer();
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert(`Microphone Error: ${error?.message || error}. (If you are on a phone/network, ensure you are using HTTPS. Otherwise, check if another app is using the mic)`);
    }
  }, [liveTranscript, onLiveTranscriptChange, onRecordingComplete, recordingTime, startTimer]);

  useEffect(() => {
    isRecordingRef.current = isRecording;
    isPausedRef.current = isPaused;
  }, [isRecording, isPaused]);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      stopTimer();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [stopTimer]);

  useEffect(() => {
    if (!autoStart) {
      hasAutoStartedRef.current = false;
    } else if (autoStart && !isRecording && !isPaused && !hasAutoStartedRef.current) {
      hasAutoStartedRef.current = true;
      startRecording();
    }
  }, [autoStart, isRecording, isPaused, startRecording]);

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      stopTimer();
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      startTimer();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch { /* ignore stop error */ }
      }
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      stopTimer();
    }
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Live Transcription Bar (if available) */}
      {liveTranscript && isRecording && (
        <div className="p-3 bg-surface-900 border border-primary-500/30 rounded-xl text-sm text-surface-200 animate-fade-in flex items-start gap-2 shadow-inner">
          <span className="flex h-2 w-2 relative top-1.5 flex-shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
          </span>
          <div className="flex-1 max-h-24 overflow-y-auto">
            <span className="text-xs font-semibold text-primary-400 block mb-0.5 uppercase tracking-wider">Live Speech to Text:</span>
            <p className="italic text-surface-300 select-text">"{liveTranscript}"</p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between p-4 bg-surface-900 border border-surface-800 rounded-xl">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-full ${isRecording && !isPaused ? 'bg-red-500/10 text-red-500 animate-pulse' : 'bg-surface-800 text-surface-400'}`}>
            <Mic size={20} />
          </div>
          <div>
            <div className="text-sm font-medium text-surface-100">
              {isRecording 
                ? (isPaused ? 'Recording Paused' : 'Listening to your response...') 
                : 'Ready to Record'}
            </div>
            <div className="text-xs text-surface-400">
              {isRecording ? formatTime(recordingTime) : 'Click Start to record your answer with voice'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isRecording ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={startRecording}
              disabled={disabled}
              icon={<Mic size={16} />}
            >
              Start Speaking
            </Button>
          ) : (
            <>
              {isPaused ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resumeRecording}
                  icon={<Play size={16} />}
                >
                  Resume
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={pauseRecording}
                  icon={<Pause size={16} />}
                >
                  Pause
                </Button>
              )}
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={stopRecording}
                icon={<Square size={16} />}
              >
                Finish & Submit
              </Button>
            </>
          )}

          {onCancel && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onCancel}
              disabled={disabled || isRecording}
            >
              Cancel
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
