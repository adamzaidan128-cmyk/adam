import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../contexts/AuthContext";
import { Loader2, Timer, AlertCircle } from "lucide-react";

export default function KerjakanUjian() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [exam, setExam] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    initExam();
  }, [id]);

  useEffect(() => {
    if (timeLeft === null) return;
    
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => (prev ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const initExam = async () => {
    setLoading(true);
    if(!user || !id) return;

    // Check if already taken
    const { data: existing } = await supabase.from('results').select('*').eq('user_id', user.id).eq('exam_id', id).single();
    if (existing) {
      navigate("/app");
      return;
    }

    // Fetch exam
    const { data: examData } = await supabase.from('exams').select('*').eq('id', id).single();
    if (!examData) {
      navigate("/app/daftar-ujian");
      return;
    }
    setExam(examData);

    // Fetch questions mapped to this exam
    const { data: eqData } = await supabase.from('exam_questions').select('questions(*)').eq('exam_id', id);
    if (eqData) {
       // Flatten questions array
       const qs = eqData.map((eq: any) => eq.questions);
       setQuestions(qs);
    }
    
    setTimeLeft(examData.duration * 60);
    setLoading(false);
  };

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if(!user || !exam) return;
    setLoading(true);

    try {
      // Calculate score
      let correctCount = 0;
      const answerPayload = [];
      
      for (const q of questions) {
        const studentAns = answers[q.id];
        if (studentAns === q.correct_answer) correctCount++;
        
        if (studentAns) {
           answerPayload.push({
             user_id: user.id,
             exam_id: exam.id,
             question_id: q.id,
             answer: studentAns
           });
        }
      }

      const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

      // Save results
      const { error: resError } = await supabase.from('results').insert([{
        user_id: user.id,
        exam_id: exam.id,
        score
      }]);
      
      if (resError) throw resError;

      // Save answers optionally
      if (answerPayload.length > 0) {
         const { error: ansError } = await supabase.from('answers').insert(answerPayload);
         if (ansError) console.error("Gagal simpan jawaban:", ansError);
      }

      // alert("Ujian selesai! Nilai Anda: " + score);
      navigate("/app");
    } catch (e: any) {
      console.error("Full error submit:", e);
      // alert("Error submit: " + e.message + (e.details ? " \nDetails: " + e.details : ""));
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>;
  if (!exam || questions.length === 0) return <div>Data ujian tidak valid.</div>;

  const currentQuestion = questions[currentIdx];
  
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-0rem)] -m-6 sm:-m-6 lg:-m-8">
      {/* Header specifically for Ujian */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 lg:px-8 shrink-0">
        <div className="flex items-center gap-4">
          <span className="px-3 py-1 bg-red-100 text-red-600 text-[10px] font-bold rounded-full uppercase tracking-wider hidden sm:inline-block">Sedang Berlangsung</span>
          <h2 className="font-bold text-slate-700 max-w-xs sm:max-w-md truncate">{exam.title}</h2>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-red-600" />
            <span className="text-lg font-bold tabular-nums text-slate-800">
              {timeLeft !== null && formatTime(timeLeft)}
            </span>
          </div>
        </div>
      </header>
      
      <div className="flex-1 p-6 lg:p-8 flex flex-col lg:flex-row gap-8 overflow-y-auto">
        {/* Main Question Area */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pertanyaan {currentIdx + 1} dari {questions.length}</span>
            </div>

            <p className="text-lg text-slate-800 font-medium mb-8 leading-relaxed whitespace-pre-wrap">{currentQuestion.question}</p>

            <div className="space-y-3 flex-1">
               {['A', 'B', 'C', 'D'].map((opt) => {
                 const optionKey = `option_${opt.toLowerCase()}` as keyof typeof currentQuestion;
                 const text = currentQuestion[optionKey];
                 const isSelected = answers[currentQuestion.id] === opt;
                 
                 return (
                   <label 
                     key={opt}
                     className={`flex items-center gap-4 p-4 border rounded-xl cursor-pointer transition-colors group ${
                       isSelected ? 'border-2 border-red-500 bg-red-50' : 'border-slate-200 hover:border-red-300'
                     }`}
                   >
                     <input 
                       type="radio" 
                       name={`q-${currentQuestion.id}`} 
                       value={opt}
                       checked={isSelected}
                       onChange={() => handleAnswer(currentQuestion.id, opt)}
                       className="w-5 h-5 accent-red-600"
                     />
                     <span className={`text-sm ${isSelected ? 'font-bold text-red-700' : 'font-medium text-slate-700'}`}>
                       <span className="mr-1">{opt}.</span> {text}
                     </span>
                   </label>
                 )
               })}
            </div>
          </div>

          <div className="flex items-center justify-between mt-2">
            <button
              onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
              disabled={currentIdx === 0}
              className="px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              Sebelumnya
            </button>
            
            {currentIdx === questions.length - 1 ? (
               <button
                onClick={() => {
                   handleSubmit();
                }}
                disabled={loading}
                className="px-8 py-3 bg-green-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-green-200 hover:bg-green-700 transition-all disabled:opacity-50"
               >
                 {loading ? 'Menyimpan...' : 'Selesai & Kumpulkan'}
               </button>
            ) : (
              <button
                onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
                className="px-8 py-3 bg-red-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-red-200 hover:bg-red-700 transition-all"
              >
                Simpan & Lanjutkan
              </button>
            )}
          </div>
        </div>

        {/* Navigation Sidebar */}
        <div className="lg:w-80 flex flex-col gap-6 shrink-0">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Navigasi Soal</h3>
            
            <div className="exam-grid mb-6">
              {questions.map((q, idx) => {
                const answered = !!answers[q.id];
                const active = idx === currentIdx;
                
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-10 w-full rounded-md font-bold text-sm transition-colors border ${
                      active 
                        ? 'border-red-500 bg-red-50 text-red-600 active-ring' 
                        : answered 
                          ? 'bg-red-600 border-red-600 text-white shadow-sm' 
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                )
              })}
            </div>

            <div className="mt-auto pt-6 border-t border-slate-100 space-y-3">
               <div className="flex items-center text-sm font-medium text-slate-600 gap-3">
                 <div className="w-5 h-5 bg-red-600 rounded mr-1"></div> Sudah dijawab
               </div>
               <div className="flex items-center text-sm font-medium text-slate-600 gap-3">
                 <div className="w-5 h-5 bg-slate-50 border border-slate-200 rounded mr-1"></div> Belum dijawab
               </div>
               <div className="flex items-center text-sm font-medium text-slate-600 gap-3">
                 <div className="w-5 h-5 bg-red-50 border border-red-500 rounded mr-1"></div> Sedang dilihat
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
