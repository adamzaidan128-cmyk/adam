import { Outlet, Navigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { 
  LogOut, 
  LayoutDashboard, 
  Users, 
  FileText, 
  ClipboardList, 
  GraduationCap,
  Loader2
} from "lucide-react";
import { cn } from "../lib/utils";

export default function DashboardLayout() {
  const { user, profile, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-red-600" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const role = profile?.role || "siswa"; // Default callback to siswa if none

  const menuItems = [
    { name: "Dashboard", path: "/app", icon: LayoutDashboard, roles: ["admin", "guru", "siswa"] },
    
    // Admin menus
    { name: "Manajemen User", path: "/app/users", icon: Users, roles: ["admin"] },
    { name: "Rekap Hasil", path: "/app/rekap", icon: ClipboardList, roles: ["admin"] },
    
    // Guru menus
    { name: "Bank Soal", path: "/app/soal", icon: FileText, roles: ["guru", "admin"] },
    { name: "Manajemen Ujian", path: "/app/ujian", icon: ClipboardList, roles: ["guru", "admin"] },
    
    // Siswa menus
    { name: "Daftar Ujian", path: "/app/daftar-ujian", icon: FileText, roles: ["siswa"] },
    { name: "Hasil Ujian", path: "/app/hasil", icon: ClipboardList, roles: ["siswa"] },
  ];

  const visibleMenus = menuItems.filter(item => item.roles.includes(role));

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">S</div>
          <div>
            <h1 className="text-sm font-bold leading-tight uppercase">SMK PRIMA<br/>UNGGUL</h1>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">CBT Dashboard</p>
          </div>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4">
          <div className="px-6 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Menu Utama</div>
          {visibleMenus.map((item) => {
            const isActive = location.pathname === item.path || 
                             (item.path !== '/app' && location.pathname.startsWith(item.path));
            const Icon = item.icon;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors group",
                  isActive 
                    ? "sidebar-item-active" 
                    : "text-slate-600 hover:bg-slate-50"
                )}
              >
                <Icon className={cn(
                  "flex-shrink-0 w-5 h-5",
                  isActive ? "" : "text-slate-400 group-hover:text-slate-500"
                )} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="p-6 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">{role === 'admin' ? 'Admin Aktif' : role === 'guru' ? 'Guru Aktif' : 'Siswa Aktif'}</p>
            <p className="text-xs font-semibold text-slate-900 truncate">
              {profile?.name || user.email}
            </p>
            {profile?.class && (
              <p className="text-[10px] text-slate-400 truncate">
                {profile.class}
              </p>
            )}
            <button
              onClick={signOut}
              className="mt-4 w-full py-2 bg-slate-200 hover:bg-red-50 hover:text-red-600 rounded-lg text-xs font-bold transition-colors uppercase tracking-tight"
            >
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-end px-4 sm:px-6 lg:px-8 md:hidden shrink-0">
          <button
            onClick={signOut}
            className="text-slate-500 hover:text-red-600 p-2 transition-colors"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
             <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
