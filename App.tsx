import React, { useState, useCallback } from 'react';
import { DifficultyLevel, Question, QuizSettings, QuizSession, UserAnswer } from './types';
import { generateQuiz } from './services/geminiService';
import QuizScreen from './components/QuizScreen';
import ResultScreen from './components/ResultScreen';
import { BookOpen, Brain, Loader2, Sparkles, Settings as SettingsIcon } from 'lucide-react';

const App: React.FC = () => {
  const [session, setSession] = useState<QuizSession>({
    questions: [],
    answers: [],
    status: 'loading',
    startTime: 0
  });
  
  const [appState, setAppState] = useState<'welcome' | 'generating' | 'playing' | 'results'>('welcome');
  const [settings, setSettings] = useState<QuizSettings>({
    level: DifficultyLevel.CET4,
    count: 20
  });

  const handleStartQuiz = async () => {
    setAppState('generating');
    try {
      const questions = await generateQuiz(settings.level, settings.count);
      setSession({
        questions,
        answers: [],
        status: 'playing',
        startTime: Date.now()
      });
      setAppState('playing');
    } catch (error) {
      console.error("Failed to generate quiz", error);
      alert("AI 服务繁忙，请检查 API Key 或稍后重试。");
      setAppState('welcome');
    }
  };

  const handleQuizComplete = useCallback((answers: UserAnswer[]) => {
    setSession(prev => ({
      ...prev,
      answers,
      status: 'completed'
    }));
    setAppState('results');
  }, []);

  const handleRestart = () => {
    setAppState('welcome');
    setSession({ questions: [], answers: [], status: 'loading', startTime: 0 });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      
      {/* Top Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-200">
              <Brain size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">LingoQuest AI <span className="text-indigo-600">单词大师</span></span>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-slate-500">
             {appState !== 'welcome' && (
               <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
                 <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                 当前模式: {settings.level.split(' ')[0]}
               </div>
             )}
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8">
        
        {/* WELCOME SCREEN */}
        {appState === 'welcome' && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in">
            <div className="text-center max-w-2xl">
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 leading-tight">
                AI 驱动，<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">精准掌握</span>每一个单词
              </h1>
              <p className="text-lg text-slate-600 mb-10 leading-relaxed">
                选择适合您的词库，挑战 AI 生成的自适应题库。<br/>
                答错即刻获得详细解析与 AI 口语纠音，让记忆更牢固。
              </p>

              <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 w-full max-w-lg mx-auto">
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                      <BookOpen size={18} className="text-indigo-500" /> 选择词库难度
                    </label>
                    <div className="grid grid-cols-1 gap-2.5">
                      {Object.values(DifficultyLevel).map((lvl) => (
                        <button
                          key={lvl}
                          onClick={() => setSettings({ ...settings, level: lvl })}
                          className={`p-3.5 rounded-xl border text-left transition-all font-medium ${
                            settings.level === lvl 
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-600' 
                              : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-600'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                     <label className="block text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                      <SettingsIcon size={18} className="text-indigo-500" /> 每组单词数量
                    </label>
                    <div className="flex gap-4">
                      {[20, 50, 100].map(count => (
                        <button
                          key={count}
                          onClick={() => setSettings({ ...settings, count })}
                          className={`flex-1 py-2.5 rounded-xl border font-bold transition-all ${
                            settings.count === count
                            ? 'bg-slate-800 text-white border-slate-800 shadow-lg'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {count}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleStartQuiz}
                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-lg font-bold rounded-2xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                  >
                    <Sparkles size={20} /> 开始学习之旅
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LOADING STATE */}
        {appState === 'generating' && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 rounded-full animate-pulse"></div>
              <div className="bg-white p-4 rounded-2xl shadow-lg relative z-10">
                 <Loader2 size={48} className="text-indigo-600 animate-spin" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3">正在为您生成专属词库...</h2>
            <p className="text-slate-500 max-w-md">
              AI 正在根据 {settings.level} 标准挑选单词、<br/>生成混淆选项并编写地道例句。
            </p>
          </div>
        )}

        {/* QUIZ SCREEN */}
        {appState === 'playing' && (
          <QuizScreen 
            questions={session.questions}
            onComplete={handleQuizComplete}
            onExit={handleRestart}
          />
        )}

        {/* RESULTS SCREEN */}
        {appState === 'results' && (
          <ResultScreen 
            questions={session.questions}
            answers={session.answers}
            onRestart={handleRestart}
            onHome={handleRestart}
          />
        )}
      </main>
    </div>
  );
};

export default App;
