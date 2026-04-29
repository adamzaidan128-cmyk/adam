import { Link } from "react-router-dom";
import { LogIn, BookOpen, GraduationCap, MonitorPlay } from "lucide-react";

export default function Landing() {
  const majors = [
    { id: "TKJ", name: "Teknik Komputer dan Jaringan", icon: MonitorPlay },
    { id: "DKV", name: "Desain Komunikasi Visual", icon: BookOpen },
    { id: "AK", name: "Akuntansi", icon: BookOpen },
    { id: "BC", name: "Broadcasting", icon: BookOpen },
    { id: "MPLB", name: "Manajemen Perkantoran dan Layanan Bisnis", icon: BookOpen },
    { id: "BD", name: "Bisnis Digital", icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="font-bold text-xl text-gray-900 tracking-tight">SMK Prima Unggul</span>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-md font-medium transition-colors"
          >
            <LogIn className="h-4 w-4" />
            Portal Ujian
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <div className="bg-primary text-white py-20 px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold">
              Computer Based Test (CBT)
            </h1>
            <p className="text-lg text-red-100 max-w-2xl mx-auto leading-relaxed">
              Selamat datang di portal ujian online terpadu SMK Prima Unggul. 
              Sistem yang dirancang untuk memudahkan proses evaluasi pembelajaran secara efisien, akurat, dan transparan.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Kompetensi Keahlian</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {majors.map((major) => {
              const Icon = major.icon;
              return (
                <div key={major.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="h-12 w-12 bg-primary-light text-primary rounded-lg flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{major.name}</h3>
                  <p className="text-sm text-gray-500 font-medium mt-1">{major.id}</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>
      
      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} SMK Prima Unggul. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
