import { useAuth } from "../../contexts/AuthContext";

export default function Overview() {
  const { profile } = useAuth();
  
  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Selamat Datang, {profile?.name || 'Pengguna'}!
        </h1>
        <p className="mt-2 text-gray-600">
          Anda login sebagai <span className="font-semibold capitalize text-primary">{profile?.role || 'Siswa'}</span>.
        </p>
        
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Stats placeholder */}
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500">Aktivitas Ujian</h3>
            <p className="mt-2 text-3xl font-bold text-gray-900">0</p>
          </div>
        </div>
      </div>
    </div>
  );
}
