import React, { useState, useEffect } from 'react';
import { Question, UserAnswer } from '../types';
import { Volume2, ArrowRight, CheckCircle, XCircle, AlertCircle, BookOpen } from 'lucide-react';
import AudioRecorder from './AudioRecorder';

interface QuizScreenProps {
  questions: Question[];
  onComplete: (answers: UserAnswer[]) => void;
  onExit: () => void;
}

const QuizScreen: React.FC<QuizScreenProps> = ({ questions, onComplete, onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    // Reset for new question
    setStartTime(Date.now());
    setSelectedOption(null);
    setShowFeedback(false);
  }, [currentIndex]);

  const handleOptionClick = (option: string) => {
    if (showFeedback) return; 

    setSelectedOption(option);
    setShowFeedback(true);

    const isCorrect = option === currentQuestion.correctMeaning;
    const timeTaken = Date.now() - startTime;

    setAnswers(prev => [
      ...prev,
      {
        questionId: currentQuestion.id,
        selectedOption: option,
        isCorrect,
        timeTaken
      }
    ]);
    
    if (isCorrect) {
       setTimeout(() => {
         if (currentIndex < questions.length - 1) {
             handleNext();
         } else {
             finishQuiz([...answers, { questionId: currentQuestion.id, selectedOption: option, isCorrect, timeTaken }]);
         }
       }, 800);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      finishQuiz(answers);
    }
  };

  const finishQuiz = (finalAnswers: UserAnswer[]) => {
    onComplete(finalAnswers);
  };

  const playAudio = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const isCorrect = selectedOption === currentQuestion.correctMeaning;
  const progressPercentage = ((currentIndex) / questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto w-full">
      {/* Header / Progress */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex-1 bg-slate-200 h-2.5 rounded-full mr-6 overflow-hidden">
          <div 
            className="bg-indigo-600 h-full rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
        <div className="text-sm font-bold text-slate-500 whitespace-nowrap bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-sm">
          <span className="text-indigo-600">{currentIndex + 1}</span> / {questions.length}
        </div>
        <button 
          onClick={() => finishQuiz(answers)}
          className="ml-4 text-xs font-semibold text-slate-400 hover:text-indigo-600 hover:underline transition-colors"
        >
          提前交卷
        </button>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-6 border border-slate-100">
        <div className="p-10 text-center bg-gradient-to-b from-indigo-50/50 to-white">
          <h2 className="text-5xl font-extrabold text-slate-800 mb-3 tracking-tight">{currentQuestion.word}</h2>
          <div className="flex items-center justify-center gap-4 text-slate-600">
            <span className="font-mono text-lg bg-white px-4 py-1.5 rounded-full border border-slate-200 text-slate-500 shadow-sm">
              {currentQuestion.phonetic}
            </span>
            <button 
              onClick={() => playAudio(currentQuestion.word)}
              className="p-2.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-full transition-colors"
            >
              <Volume2 size={22} />
            </button>
          </div>
        </div>

        {/* Options */}
        <div className="p-8 pt-2 grid grid-cols-1 gap-3">
          {currentQuestion.options.map((option, idx) => {
            let buttonClass = "w-full p-4 text-left rounded-2xl border-2 transition-all font-medium text-lg ";
            
            if (showFeedback) {
              if (option === currentQuestion.correctMeaning) {
                buttonClass += "bg-green-50 border-green-500 text-green-800 shadow-md";
              } else if (selectedOption === option) {
                buttonClass += "bg-red-50 border-red-500 text-red-800 shadow-md";
              } else {
                buttonClass += "bg-slate-50 border-slate-100 opacity-40 grayscale";
              }
            } else {
              buttonClass += "bg-white border-slate-200 hover:border-indigo-400 hover:shadow-md hover:bg-slate-50 cursor-pointer text-slate-700";
            }

            return (
              <button
                key={idx}
                disabled={showFeedback}
                onClick={() => handleOptionClick(option)}
                className={buttonClass}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {showFeedback && option === currentQuestion.correctMeaning && <CheckCircle size={24} className="text-green-600" />}
                  {showFeedback && selectedOption === option && option !== currentQuestion.correctMeaning && <XCircle size={24} className="text-red-600" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback & Practice Section */}
      {showFeedback && !isCorrect && (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 mb-24 animate-fade-in-up">
           <div className="flex items-center gap-2 text-indigo-600 font-bold mb-6 text-lg border-b border-slate-100 pb-4">
             <BookOpen size={24} />
             <span>学习笔记</span>
           </div>
           
           <div className="space-y-6">
             <div className="p-5 bg-green-50 rounded-2xl border border-green-100">
                <h4 className="text-xs uppercase tracking-wider font-bold text-green-700 mb-2">正确释义</h4>
                <p className="text-xl font-bold text-green-900">{currentQuestion.correctMeaning}</p>
             </div>

             <div className="pl-2 border-l-4 border-indigo-200">
               <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-1 pl-2">例句</h4>
               <p className="text-lg text-slate-800 italic pl-2 mb-1">"{currentQuestion.exampleSentence}"</p>
               <p className="text-slate-500 pl-2">{currentQuestion.exampleTranslation}</p>
               <button 
                  onClick={() => playAudio(currentQuestion.exampleSentence)}
                  className="mt-3 ml-2 flex items-center gap-1.5 text-sm text-indigo-600 font-semibold hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-full w-fit transition-colors"
                >
                  <Volume2 size={16} /> 朗读例句
               </button>
             </div>

             <div className="border-t border-slate-100 pt-6">
                <AudioRecorder word={currentQuestion.word} />
             </div>
           </div>
        </div>
      )}

      {/* Sticky Footer for Navigation */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-lg border-t border-slate-200 shadow-2xl flex justify-between items-center z-10 md:static md:bg-transparent md:border-none md:shadow-none md:p-0 md:mt-8">
        <button 
          onClick={onExit}
          className="text-slate-500 hover:text-slate-800 font-medium px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          退出
        </button>
        
        {showFeedback && (
          <button 
            onClick={handleNext}
            className="flex items-center gap-2 bg-slate-900 text-white px-8 py-3.5 rounded-full font-bold hover:bg-slate-800 hover:scale-105 transition-all shadow-xl"
          >
            {currentIndex === questions.length - 1 ? '查看结果' : '下一个单词'}
            <ArrowRight size={20} />
          </button>
        )}
      </div>
    </div>
  );
};

export default QuizScreen;
