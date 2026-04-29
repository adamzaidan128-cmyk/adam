import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../contexts/AuthContext";
import { Loader2, Plus, Clock } from "lucide-react";

type Exam = {
  id: string;
  title: string;
  duration: number;
  created_at: string;
};

export default function ManageExams() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { user } = useAuth();

  // Form State
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(60);
  const [questions, setQuestions] = useState<any[]>([]); // ALL available
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    setLoading(true);
    const { data } = await supabase.from('exams').select('*').order('created_at', { ascending: false });
    if (data) setExams(data);
    setLoading(false);
  };

  const handleOpenModal = async () => {
    // Fetch bank soal to select
    const { data } = await supabase.from('questions').select('*');
    if (data) setQuestions(data);
    setShowModal(true);
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (selectedQuestions.length === 0) return alert("Pilih minimal 1 soal.");

    try {
      // Create Exam
      const { data: examData, error: examError } = await supabase.from('exams').insert([{
        title,
        duration,
        created_by: user.id
      }]).select().single();

      if (examError) throw examError;

      // Link Questions
      const eqPayload = selectedQuestions.map(qid => ({
        exam_id: examData.id,
        question_id: qid
      }));

      const { error: eqError } = await supabase.from('exam_questions').insert(eqPayload);
      if (eqError) throw eqError;

      setShowModal(false);
      resetForm();
      fetchExams();
    } catch (err: any) {
      console.error("Full error from exam mapping: ", err);
      alert(`Gagal membuat ujian: ${err.message}${err.details ? ` \nDetails: ${err.details}`:''}${err.hint ? ` \nHint: ${err.hint}`:''}`);
    }
  };

  const resetForm = () => {
    setTitle(""); setDuration(60); setSelectedQuestions([]);
  };

  const toggleQuestion = (id: string) => {
    setSelectedQuestions(prev => 
      prev.includes(id) ? prev.filter(q => q !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Ujian</h1>
        <button
          onClick={handleOpenModal}
          className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Buat Ujian Baru
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
           <div className="col-span-full flex justify-center p-8"><Loader2 className="animate-spin text-primary" /></div>
        ) : exams.length === 0 ? (
          <div className="col-span-full text-center p-8 bg-white border border-gray-200 rounded-xl text-gray-500">
            Belum ada ujian yang dibuat.
          </div>
        ) : exams.map(e => (
          <div key={e.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
            <h3 className="font-bold text-lg text-gray-900 mb-2">{e.title}</h3>
            <div className="flex items-center text-gray-500 text-sm mb-4">
              <Clock className="w-4 h-4 mr-1" /> {e.duration} Menit
            </div>
            {/* View Result button would go here */}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold">Buat Ujian Baru</h2>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <form id="createExamForm" onSubmit={handleCreateExam} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Judul Ujian</label>
                    <input required type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Durasi (Menit)</label>
                    <input required type="number" min="1" value={duration} onChange={(e) => setDuration(parseInt(e.target.value))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pilih Soal ({selectedQuestions.length} dipilih)</label>
                  <div className="space-y-2 max-h-64 overflow-y-auto border border-gray-200 rounded-md p-2">
                    {questions.map((q, idx) => (
                      <label key={q.id} className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                        <input type="checkbox" checked={selectedQuestions.includes(q.id)} onChange={() => toggleQuestion(q.id)} className="mt-1" />
                        <span className="text-sm text-gray-800">{idx + 1}. {q.question}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </form>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
               <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Batal</button>
               <button type="submit" form="createExamForm" className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover">Simpan Ujian</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
