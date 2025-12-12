import React, { useEffect, useState } from 'react';
import { AnalysisResult, Question, UserAnswer } from '../types';
import { analyzePerformance } from '../services/geminiService';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Check, X, RefreshCw, Home, Loader2, Star, TrendingUp, AlertTriangle, BookOpen } from 'lucide-react';

interface ResultScreenProps {
  questions: Question[];
  answers: UserAnswer[];
  onRestart: () => void;
  onHome: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({ questions, answers, onRestart, onHome }) => {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const result = await analyzePerformance(questions, answers);
        setAnalysis(result);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, [questions, answers]);

  const correctCount = answers.filter(a => a.isCorrect).length;
  const total = answers.length;
  const rawScore = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const chartData = [
    { name: '正确', value: correctCount, color: '#22c55e' },
    { name: '错误', value: total - correctCount, color: '#ef4444' },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-indigo-600">
        <Loader2 size={48} className="animate-spin mb-6" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">正在分析您的表现...</h2>
        <p className="text-slate-500">AI 正在生成个性化反馈与建议</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto w-full pb-10">
      
      {/* Score Header */}
      <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden mb-8 border border-slate-100">
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-10 text-center text-white relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-sm font-bold opacity-90 uppercase tracking-widest mb-2">实力评分</h1>
            <div className="text-8xl font-black mb-4 tracking-tighter">{analysis?.score ?? rawScore}</div>
            <div className="inline-flex items-center gap-2 px-5 py-1.5 bg-white/20 rounded-full text-base font-semibold backdrop-blur-md border border-white/10">
              <Star size={16} className="text-yellow-300 fill-yellow-300" />
              等级评价: {analysis?.grade || '计算中...'}
            </div>
          </div>
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        </div>
        
        <div className="p-8">
          <div className="grid md:grid-cols-2 gap-10">
            <div>
              <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Star className="text-yellow-500 fill-yellow-500" size={24} /> AI 智能点评
              </h3>
              <p className="text-slate-600 leading-relaxed mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                {analysis?.feedback || "恭喜完成本组练习！"}
              </p>
              
              <div className="space-y-4">
                 <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                    <div className="flex items-center gap-2 text-green-800 font-bold text-base mb-2">
                      <TrendingUp size={18} /> 优势分析
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {analysis?.strengths?.map((s, i) => (
                        <span key={i} className="text-xs bg-white px-3 py-1.5 rounded-md border border-green-200 text-green-700 font-medium shadow-sm">{s}</span>
                      )) || <span className="text-xs text-slate-500">暂无数据</span>}
                    </div>
                 </div>

                 <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                    <div className="flex items-center gap-2 text-red-800 font-bold text-base mb-2">
                      <AlertTriangle size={18} /> 待提升项
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {analysis?.weaknesses?.map((s, i) => (
                        <span key={i} className="text-xs bg-white px-3 py-1.5 rounded-md border border-red-200 text-red-700 font-medium shadow-sm">{s}</span>
                      )) || <span className="text-xs text-slate-500">暂无数据</span>}
                    </div>
                 </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center bg-slate-50 rounded-2xl p-6 border border-slate-100">
               <h4 className="text-slate-500 font-bold mb-6 uppercase text-sm tracking-wider">答题统计</h4>
               <div className="w-full h-56">
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={chartData}>
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 14, fontWeight: 600}} dy={10} />
                     <Tooltip 
                        cursor={{fill: 'transparent'}} 
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                     />
                     <Bar dataKey="value" radius={[8, 8, 8, 8]} barSize={50}>
                       {chartData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                     </Bar>
                   </BarChart>
                 </ResponsiveContainer>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review List */}
      <div className="bg-white rounded-[2rem] shadow-lg p-8 border border-slate-100">
        <h3 className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-3">
          <BookOpen size={28} className="text-indigo-600" /> 错题回顾与详解
        </h3>
        <div className="space-y-4">
          {answers.map((ans, idx) => {
            const question = questions.find(q => q.id === ans.questionId);
            if (!question) return null;
            return (
              <div key={idx} className={`border rounded-2xl p-5 transition-all group ${ans.isCorrect ? 'border-slate-100 hover:border-green-200 hover:bg-green-50/30' : 'border-red-100 bg-red-50/20 hover:border-red-200'}`}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-baseline gap-3">
                    <span className="font-bold text-xl text-slate-900">{question.word}</span>
                    <span className="font-mono text-sm text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{question.phonetic}</span>
                  </div>
                  {ans.isCorrect ? <Check className="text-green-500" /> : <X className="text-red-500" />}
                </div>
                
                <div className="grid md:grid-cols-2 gap-6 mt-3 text-sm">
                  <div>
                    <div className="text-xs text-slate-400 uppercase font-bold mb-1">正确释义</div>
                    <div className="text-green-700 font-bold text-base">{question.correctMeaning}</div>
                  </div>
                  {!ans.isCorrect && (
                     <div>
                       <div className="text-xs text-slate-400 uppercase font-bold mb-1">您的选择</div>
                       <div className="text-red-600 font-bold text-base line-through opacity-70">{ans.selectedOption}</div>
                     </div>
                  )}
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-100/50 text-sm">
                   <p className="text-slate-600 italic">"{question.exampleSentence}"</p>
                   <p className="text-slate-400 text-xs mt-1">{question.exampleTranslation}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-6 mt-10">
         <button onClick={onHome} className="flex items-center gap-2 px-8 py-4 bg-white border border-slate-200 rounded-full font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-sm transition-all hover:-translate-y-1">
           <Home size={20} /> 返回主页
         </button>
         <button onClick={onRestart} className="flex items-center gap-2 px-8 py-4 bg-indigo-600 rounded-full font-bold text-white hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all hover:-translate-y-1 hover:shadow-2xl">
           <RefreshCw size={20} /> 再来一组
         </button>
      </div>

    </div>
  );
};

export default ResultScreen;