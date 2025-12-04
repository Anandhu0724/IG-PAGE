import React, { useState, useEffect } from 'react';
import { IGData, IGSection } from './types';
import { INITIAL_DATA } from './constants';
import Preview from './components/Preview';
import Editor from './components/Editor';
import Auth from './components/Auth';
import { 
  Menu, 
  X, 
  Info, 
  Book, 
  Briefcase, 
  MonitorPlay, 
  FileText, 
  UserCheck, 
  Users, 
  Clock, 
  Layout,
  LogOut,
  Sparkles,
  ArrowLeft
} from 'lucide-react';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeSection, setActiveSection] = useState<IGSection>(IGSection.ABOUT);
  const [data, setData] = useState<IGData>(INITIAL_DATA);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showPreviewMobile, setShowPreviewMobile] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    const authStatus = localStorage.getItem('is_authenticated');
    if (authStatus === 'true') {
        setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = () => {
      setIsAuthenticated(true);
      localStorage.setItem('is_authenticated', 'true');
  };

  const handleLogout = () => {
      setIsAuthenticated(false);
      localStorage.removeItem('is_authenticated');
  };

  // Simulate "Live Update" notification
  const handleSave = () => {
    setLastSaved(new Date());
    // In a real app, this would POST to backend
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-6 right-6 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl transform transition-all duration-500 translate-y-20 opacity-0 z-50 font-bold flex items-center border border-slate-700';
    toast.innerHTML = '<span class="text-xl mr-2">🚀</span> Changes Published!';
    document.body.appendChild(toast);
    
    // Animate in
    requestAnimationFrame(() => {
        toast.style.transform = 'translateY(0)';
        toast.style.opacity = '1';
    });

    // Remove after 3s
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
  };

  const navItems = [
    { id: IGSection.ABOUT, icon: Info, label: 'About & Info' },
    { id: IGSection.PREREQUISITES, icon: Book, label: 'Prerequisites' },
    { id: IGSection.CAREERS, icon: Briefcase, label: 'Careers' },
    { id: IGSection.FOUNDATION, icon: MonitorPlay, label: 'Foundation Deck' },
    { id: IGSection.BLOGS, icon: FileText, label: 'Top Blogs' },
    { id: IGSection.PEOPLE, icon: UserCheck, label: 'People to Follow' },
    { id: IGSection.TEAM, icon: Users, label: 'Team (Leads)' },
    { id: IGSection.OFFICE_HOURS, icon: Clock, label: 'Office Hours' },
  ];

  if (!isAuthenticated) {
      return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 p-4 flex justify-between items-center z-40">
        <h1 className="font-extrabold text-slate-800 flex items-center text-lg">
            <span className="text-indigo-600 mr-2 flex items-center"><Sparkles className="w-5 h-5 mr-1"/> MuLearn</span> IG
        </h1>
        <div className="flex gap-2">
            <button 
                onClick={() => setShowPreviewMobile(!showPreviewMobile)}
                className={`p-2 rounded-lg transition-colors ${showPreviewMobile ? 'bg-indigo-100 text-indigo-600' : 'text-slate-600 hover:bg-slate-100'}`}
            >
                {showPreviewMobile ? <Layout className="w-5 h-5"/> : <MonitorPlay className="w-5 h-5"/>}
            </button>
            <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1) flex flex-col justify-between shadow-lg lg:shadow-none
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div>
            <div className="p-8 hidden lg:block">
               <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                     <Sparkles className="w-5 h-5" />
                  </div>
                  <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">MuLearn</h1>
               </div>
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-10">IG Manager</p>
            </div>

            <nav className="px-4 space-y-2 overflow-y-auto max-h-[calc(100vh-160px)]">
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                <button
                    key={item.id}
                    onClick={() => {
                    setActiveSection(item.id);
                    setIsMobileMenuOpen(false);
                    setShowPreviewMobile(false);
                    }}
                    className={`w-full flex items-center px-4 py-3.5 text-sm font-bold rounded-xl transition-all duration-200 group ${
                    isActive
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                >
                    <Icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-indigo-200' : 'text-slate-400 group-hover:text-slate-600'}`} />
                    {item.label}
                </button>
                );
            })}
            </nav>
        </div>
        
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
            <button 
                onClick={handleLogout}
                className="w-full flex items-center px-4 py-3 text-sm font-bold rounded-xl text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
                <LogOut className="w-5 h-5 mr-3" />
                Sign Out
            </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden pt-16 lg:pt-0 bg-slate-50 relative">
        {/* Background blobs */}
        <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none z-0">
             <div className="absolute top-10 right-10 w-64 h-64 bg-indigo-200/20 rounded-full blur-3xl"></div>
             <div className="absolute bottom-10 left-10 w-64 h-64 bg-purple-200/20 rounded-full blur-3xl"></div>
        </div>
        
        {/* Editor Pane */}
        <div className={`flex-1 p-4 lg:p-8 overflow-y-hidden z-10 ${showPreviewMobile ? 'hidden lg:block' : 'block'}`}>
           <div className="max-w-3xl mx-auto h-full flex flex-col">
              <div className="mb-8">
                 <h2 className="text-3xl font-extrabold text-slate-900">Content Studio</h2>
                 <p className="text-slate-500 font-medium">Craft your Interest Group's story.</p>
              </div>
              <div className="flex-1 min-h-0">
                <Editor 
                    section={activeSection} 
                    data={data} 
                    onChange={setData} 
                    onSave={handleSave} 
                />
              </div>
           </div>
        </div>

        {/* Preview Pane */}
        <div className={`
            flex-1 bg-slate-200/50 p-4 lg:p-8 border-l border-slate-200 overflow-y-hidden z-10 backdrop-blur-sm
            ${showPreviewMobile ? 'block fixed inset-0 z-50 pt-20 bg-slate-100' : 'hidden lg:block'}
        `}>
           <div className="max-w-4xl mx-auto h-full flex flex-col">
              <div className="mb-4 flex justify-between items-center">
                 <div className="flex items-center gap-3">
                    {/* Back button added here for Mobile View */}
                    {showPreviewMobile && (
                        <button 
                            onClick={() => setShowPreviewMobile(false)}
                            className="lg:hidden flex items-center bg-white border border-slate-200 text-slate-700 hover:text-indigo-600 hover:border-indigo-200 px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm transition-all"
                        >
                            <ArrowLeft className="w-3 h-3 mr-1" />
                            Back
                        </button>
                    )}
                    <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Live Preview</h2>
                    </div>
                 </div>
                 {lastSaved && <span className="text-xs text-indigo-600 font-bold bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100">Saved: {lastSaved.toLocaleTimeString()}</span>}
              </div>
              <div className="flex-1 min-h-0 relative shadow-2xl rounded-2xl overflow-hidden border-4 border-slate-900 bg-white">
                 <Preview data={data} />
              </div>
           </div>
        </div>

      </main>
    </div>
  );
};

export default App;