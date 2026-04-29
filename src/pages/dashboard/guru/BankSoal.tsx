import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../contexts/AuthContext";
import { Loader2, Plus, Trash2 } from "lucide-react";

type Question = {
  id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
};

export default function BankSoal() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { user } = useAuth();

  // Form State
  const [questionText, setQuestionText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correct, setCorrect] = useState("A");

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    setLoading(true);
    const { data } = await supabase.from('questions').select('*').order('id', { ascending: false });
    if (data) setQuestions(data);
    setLoading(false);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const { error } = await supabase.from('questions').insert([{
      question: questionText,
      option_a: optA,
      option_b: optB,
      option_c: optC,
      option_d: optD,
      correct_answer: correct,
      created_by: user.id
    }]);

    if (error) {
      console.error("Full error from supabase insert: ", error);
      alert("Gagal menyimpan soal! Pesan: " + error.message + (error.details ? ` \nDetails: ${error.details}` : '') + (error.hint ? ` \nHint: ${error.hint}` : ''));
    } else {
      setShowModal(false);
      resetForm();
      fetchQuestions();
    }
  };

  const handleDelete = async (id: string) => {
    if(!confirm("Yakin ingin menghapus soal ini?")) return;
    await supabase.from('questions').delete().eq('id', id);
    fetchQuestions();
  };

  const resetForm = () => {
    setQuestionText(""); setOptA(""); setOptB(""); setOptC(""); setOptD(""); setCorrect("A");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Bank Soal</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Tambah Soal
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary" /></div>
        ) : questions.length === 0 ? (
          <div className="text-center p-8 bg-white border border-gray-200 rounded-xl text-gray-500">
            Belum ada soal di bank soal.
          </div>
        ) : (
          questions.map((q, idx) => (
            <div key={q.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm relative">
              <button 
                onClick={() => handleDelete(q.id)}
                className="absolute top-4 right-4 text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="font-semibold text-gray-900 mb-4 whitespace-pre-wrap">
                {idx + 1}. {q.question}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-700 cursor-default">
                <div className={`p-2 rounded border ${q.correct_answer === 'A' ? 'bg-green-50 border-green-200 font-medium' : 'border-transparent'}`}>A. {q.option_a}</div>
                <div className={`p-2 rounded border ${q.correct_answer === 'B' ? 'bg-green-50 border-green-200 font-medium' : 'border-transparent'}`}>B. {q.option_b}</div>
                <div className={`p-2 rounded border ${q.correct_answer === 'C' ? 'bg-green-50 border-green-200 font-medium' : 'border-transparent'}`}>C. {q.option_c}</div>
                <div className={`p-2 rounded border ${q.correct_answer === 'D' ? 'bg-green-50 border-green-200 font-medium' : 'border-transparent'}`}>D. {q.option_d}</div>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 my-8">
            <h2 className="text-xl font-bold mb-4">Tambah Soal Pilihan Ganda</h2>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Pertanyaan</label>
                <textarea required rows={4} value={questionText} onChange={(e) => setQuestionText(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pilihan A</label>
                  <input required type="text" value={optA} onChange={(e) => setOptA(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pilihan B</label>
                  <input required type="text" value={optB} onChange={(e) => setOptB(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pilihan C</label>
                  <input required type="text" value={optC} onChange={(e) => setOptC(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pilihan D</label>
                  <input required type="text" value={optD} onChange={(e) => setOptD(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Jawaban Benar</label>
                <select value={correct} onChange={(e) => setCorrect(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Batal</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover">Simpan Soal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
