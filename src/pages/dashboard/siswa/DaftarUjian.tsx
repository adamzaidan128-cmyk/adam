import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../contexts/AuthContext";
import { Loader2, PlayCircle, Clock, CheckCircle } from "lucide-react";

type ExamWithStatus = {
  id: string;
  title: string;
  duration: number;
  hasTaken: boolean;
  score?: number;
};

export default function DaftarUjian() {
  const [exams, setExams] = useState<ExamWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    if (!user) return;
    setLoading(true);

    // Get all exams
    const { data: allExams } = await supabase.from('exams').select('*');
    // Get user's results
    const { data: results } = await supabase.from('results').select('*').eq('user_id', user.id);

    if (allExams) {
      const examsWithStatus = allExams.map(exam => {
        const result = results?.find(r => r.exam_id === exam.id);
        return {
          id: exam.id,
          title: exam.title,
          duration: exam.duration,
          hasTaken: !!result,
          score: result?.score
        };
      });
      setExams(examsWithStatus);
    }
    
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Daftar Ujian</h1>

      {loading ? (
        <div className="flex justify-center p-8"><Loader2 className="animate-spin text-red-600 w-8 h-8" /></div>
      ) : exams.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-2xl border border-slate-200">
           <p className="text-slate-500 text-lg">Belum ada ujian yang tersedia saat ini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exams.map(exam => (
            <div key={exam.id} className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col group hover:border-red-300 transition-colors">
              <h3 className="font-bold text-lg text-slate-800 mb-2">{exam.title}</h3>
              <div className="flex items-center text-slate-500 text-sm mb-6">
                <Clock className="w-4 h-4 mr-1" /> {exam.duration} Menit
              </div>
              
              <div className="mt-auto">
                {exam.hasTaken ? (
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center text-green-600 font-bold text-sm">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Selesai
                    </div>
                    <div className="font-bold text-slate-900 text-sm">Nilai: {exam.score}</div>
                  </div>
                ) : (
                  <Link
                    to={`/app/kerjakan/${exam.id}`}
                    className="w-full flex justify-center items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-xl text-sm font-bold shadow shadow-red-200 transition-all group-hover:shadow-md group-hover:shadow-red-200"
                  >
                    <PlayCircle className="w-4 h-4" /> Mulai Ujian
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
