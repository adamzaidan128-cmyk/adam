import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../contexts/AuthContext";
import { Loader2, CheckCircle2 } from "lucide-react";

type Result = {
  id: string;
  score: number;
  created_at: string;
  exams: {
    title: string;
  }
};

export default function HasilUjian() {
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    if (!user) return;
    setLoading(true);
    
    // Using simple join syntax for Supabase
    const { data, error } = await supabase
      .from('results')
      .select('id, score, created_at, exams(title)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setResults(data as any);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Hasil Ujian</h1>

      {loading ? (
         <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary" /></div>
      ) : results.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-xl border border-gray-200">
           <p className="text-gray-500 text-lg">Anda belum memiliki hasil ujian.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map(res => (
            <div key={res.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <h3 className="font-bold text-lg text-gray-900 line-clamp-2 pr-4">{res.exams?.title}</h3>
                <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
              </div>
              
              <div className="mt-4 flex items-end justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Nilai Akhir</p>
                  <p className={`text-4xl font-extrabold ${res.score >= 75 ? 'text-green-600' : 'text-primary'}`}>
                    {res.score}
                  </p>
                </div>
                <div className="text-xs text-gray-400">
                  {new Date(res.created_at).toLocaleDateString('id-ID')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
