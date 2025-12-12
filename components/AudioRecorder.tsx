import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Volume2, Loader2, Award } from 'lucide-react';
import { gradePronunciation } from '../services/geminiService';

interface AudioRecorderProps {
  word: string;
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ word }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [scoreData, setScoreData] = useState<{ score: number; feedback: string } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    // Reset state when word changes
    setAudioUrl(null);
    setScoreData(null);
  }, [word]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        analyzeAudio(blob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setScoreData(null);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("无法访问麦克风，请检查权限。");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      // Stop all tracks to release mic
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const analyzeAudio = async (blob: Blob) => {
    setAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        const base64Content = base64data.split(',')[1];
        
        const result = await gradePronunciation(word, base64Content);
        setScoreData(result);
        setAnalyzing(false);
      };
    } catch (error) {
      console.error("Analysis failed", error);
      setAnalyzing(false);
    }
  };

  const playRecording = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 mt-6 p-6 bg-slate-50/50 rounded-2xl border border-slate-200">
      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">AI 口语教练</h4>
      
      <div className="flex items-center gap-5">
        {!isRecording ? (
          <button
            onClick={startRecording}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition-all shadow-md hover:shadow-lg active:scale-95"
            title="开始录音"
          >
            <Mic size={18} />
            <span>开始跟读</span>
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="flex items-center gap-2 px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-full animate-pulse shadow-md"
            title="停止录音"
          >
            <Square size={18} />
            <span>停止</span>
          </button>
        )}

        {audioUrl && !isRecording && (
          <button
            onClick={playRecording}
            className="p-2.5 text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-full transition-colors shadow-sm"
            title="回放我的录音"
          >
            <Volume2 size={20} />
          </button>
        )}
      </div>

      {analyzing && (
        <div className="flex items-center gap-2 text-sm text-indigo-600 font-medium">
          <Loader2 size={16} className="animate-spin" />
          <span>AI 正在分析您的发音...</span>
        </div>
      )}

      {scoreData && (
        <div className={`flex flex-col items-center text-center mt-2 p-4 rounded-xl w-full border ${scoreData.score >= 80 ? 'bg-green-50 border-green-200 text-green-800' : 'bg-orange-50 border-orange-200 text-orange-800'}`}>
          <div className="flex items-center gap-2 font-black text-2xl mb-1">
            <Award size={24} />
            <span>{scoreData.score} <span className="text-sm font-normal opacity-70">/ 100</span></span>
          </div>
          <p className="text-sm font-medium opacity-90">{scoreData.feedback}</p>
        </div>
      )}
    </div>
  );
};

export default AudioRecorder;
