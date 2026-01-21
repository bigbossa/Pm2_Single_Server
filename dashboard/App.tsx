import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  LayoutGrid, 
  ShieldCheck, 
  Activity, 
  LogOut, 
  Search, 
  MoreVertical, 
  Plus, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  BrainCircuit, 
  Lock,
  Globe,
  Server,
  X,
  Check,
  ExternalLink,
  Play
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { User as UserType, Application, UserRole, UserStatus, AppStatus, ViewState } from './types';
import { analyzeSystemHealth } from './services/geminiService';

// --- Mock Data ---
const INITIAL_APPS: Application[] = [
  { id: 'app-1', name: 'CRM Dashboard', description: 'Customer resource management', status: AppStatus.ONLINE, icon: 'briefcase', url: 'https://crm.internal' },
  { id: 'app-2', name: 'HR Portal', description: 'Employee benefits and leave', status: AppStatus.ONLINE, icon: 'users', url: 'https://hr.internal' },
  { id: 'app-3', name: 'Finance Suite', description: 'Accounting and payroll', status: AppStatus.MAINTENANCE, icon: 'dollar-sign', url: 'https://finance.internal' },
  { id: 'app-4', name: 'DevOps Console', description: 'CI/CD pipelines', status: AppStatus.OFFLINE, icon: 'terminal', url: 'https://ops.internal' },
];

const INITIAL_USERS: UserType[] = [
  { id: 'u-1', name: 'Alice Johnson', email: 'alice@company.com', role: UserRole.ADMIN, status: UserStatus.ACTIVE, avatar: 'https://picsum.photos/100/100?random=1', allowedApps: ['app-1', 'app-2', 'app-3', 'app-4'], lastLogin: '2024-05-10 09:30' },
  { id: 'u-2', name: 'Bob Smith', email: 'bob@company.com', role: UserRole.EDITOR, status: UserStatus.ACTIVE, avatar: 'https://picsum.photos/100/100?random=2', allowedApps: ['app-1'], lastLogin: '2024-05-09 14:15' },
  { id: 'u-3', name: 'Charlie Davis', email: 'charlie@company.com', role: UserRole.VIEWER, status: UserStatus.SUSPENDED, avatar: 'https://picsum.photos/100/100?random=3', allowedApps: ['app-2'], lastLogin: '2024-04-20 10:00' },
  { id: 'u-4', name: 'Diana Prince', email: 'diana@company.com', role: UserRole.EDITOR, status: UserStatus.ACTIVE, avatar: 'https://picsum.photos/100/100?random=4', allowedApps: ['app-1', 'app-3'], lastLogin: '2024-05-10 08:45' },
  { id: 'u-5', name: 'Evan Wright', email: 'evan@company.com', role: UserRole.VIEWER, status: UserStatus.PENDING, avatar: 'https://picsum.photos/100/100?random=5', allowedApps: [], lastLogin: 'Never' },
];

// --- Components ---

const Badge = ({ children, color }: { children?: React.ReactNode; color: 'green' | 'red' | 'yellow' | 'blue' | 'gray' }) => {
  const colorClasses = {
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    blue: 'bg-blue-100 text-blue-800',
    gray: 'bg-slate-100 text-slate-800',
  };
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClasses[color]}`}>{children}</span>;
};

const Toggle = ({ enabled, onChange, label }: { enabled: boolean; onChange: (val: boolean) => void; label?: string }) => (
  <button
    type="button"
    onClick={() => onChange(!enabled)}
    className={`${enabled ? 'bg-indigo-600' : 'bg-slate-200'} relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2`}
  >
    <span className="sr-only">Use setting</span>
    <span
      aria-hidden="true"
      className={`${enabled ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
    />
  </button>
);

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children?: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-slate-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div className="hidden sm:block absolute top-0 right-0 pt-4 pr-4">
            <button type="button" className="bg-white rounded-md text-slate-400 hover:text-slate-500 focus:outline-none" onClick={onClose}>
              <span className="sr-only">Close</span>
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <div className="sm:flex sm:items-start">
            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
              <h3 className="text-lg leading-6 font-medium text-slate-900" id="modal-title">{title}</h3>
              <div className="mt-4">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Toast = ({ message, type, onClose }: { message: string, type: 'success' | 'error' | 'info', onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-indigo-500'
  };

  return (
    <div className={`fixed bottom-4 right-4 ${bgColors[type]} text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-3 transition-opacity duration-300 z-50`}>
      {type === 'success' && <CheckCircle className="h-5 w-5" />}
      {type === 'error' && <AlertTriangle className="h-5 w-5" />}
      {type === 'info' && <Check className="h-5 w-5" />}
      <span>{message}</span>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [users, setUsers] = useState<UserType[]>(INITIAL_USERS);
  const [apps, setApps] = useState<Application[]>(INITIAL_APPS);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddAppOpen, setIsAddAppOpen] = useState(false);
  
  // Notification State
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' | 'info' } | null>(null);
  
  // AI Insight State
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  // Stats for Charts
  const stats = useMemo(() => {
    return {
      activeUsers: users.filter(u => u.status === UserStatus.ACTIVE).length,
      suspendedUsers: users.filter(u => u.status === UserStatus.SUSPENDED).length,
      pendingUsers: users.filter(u => u.status === UserStatus.PENDING).length,
      appsOnline: apps.filter(a => a.status === AppStatus.ONLINE).length,
      appsMaintenance: apps.filter(a => a.status === AppStatus.MAINTENANCE).length,
      appsOffline: apps.filter(a => a.status === AppStatus.OFFLINE).length,
    };
  }, [users, apps]);

  const appUsageData = useMemo(() => {
    return apps.map(app => ({
      name: app.name,
      users: users.filter(u => u.allowedApps.includes(app.id)).length
    }));
  }, [apps, users]);

  // Handlers
  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;

    // Admin Login
    if (email === 'admin@nexus.com') {
      const adminUser: UserType = {
        id: 'admin',
        name: 'Super Admin',
        email: 'admin@nexus.com',
        role: UserRole.ADMIN,
        status: UserStatus.ACTIVE,
        avatar: 'https://picsum.photos/100/100?random=99',
        allowedApps: [],
        lastLogin: new Date().toISOString()
      };
      setCurrentUser(adminUser);
      setIsAuthenticated(true);
      showToast('Welcome back, Admin', 'success');
      return;
    }

    // User Login
    const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (foundUser) {
      if (foundUser.status === UserStatus.SUSPENDED) {
        showToast('Account suspended. Please contact support.', 'error');
        return;
      }
      if (foundUser.status === UserStatus.PENDING) {
        showToast('Account pending approval.', 'info');
        return;
      }
      setCurrentUser(foundUser);
      setIsAuthenticated(true);
      showToast(`Welcome back, ${foundUser.name}`, 'success');
    } else {
      showToast('Invalid credentials.', 'error');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setCurrentView('dashboard');
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  };

  const toggleUserStatus = (userId: string) => {
    setUsers(users.map(u => {
      if (u.id !== userId) return u;
      const newStatus = u.status === UserStatus.ACTIVE ? UserStatus.SUSPENDED : UserStatus.ACTIVE;
      showToast(`User ${u.name} is now ${newStatus.toLowerCase()}`, 'info');
      return { ...u, status: newStatus };
    }));
  };

  const toggleAppStatus = (appId: string) => {
    setApps(apps.map(a => {
      if (a.id !== appId) return a;
      const newStatus = a.status === AppStatus.ONLINE ? AppStatus.MAINTENANCE : AppStatus.ONLINE;
      showToast(`Application ${a.name} is now ${newStatus.toLowerCase()}`, 'info');
      return { ...a, status: newStatus };
    }));
  };

  const toggleAppAccess = (userId: string, appId: string) => {
    setUsers(users.map(u => {
      if (u.id !== userId) return u;
      const hasAccess = u.allowedApps.includes(appId);
      const updatedApps = hasAccess 
        ? u.allowedApps.filter(id => id !== appId)
        : [...u.allowedApps, appId];
      
      const appName = apps.find(a => a.id === appId)?.name;
      showToast(hasAccess ? `Removed access to ${appName}` : `Granted access to ${appName}`, 'info');
      
      return { ...u, allowedApps: updatedApps };
    }));
  };

  const handleAddUser = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newUser = {
      id: `u-${users.length + 1}`,
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      role: formData.get('role') as UserRole,
      status: UserStatus.ACTIVE,
      avatar: `https://picsum.photos/100/100?random=${Date.now()}`,
      allowedApps: [],
      lastLogin: 'Never'
    };
    setUsers([...users, newUser]);
    setIsAddUserOpen(false);
    showToast('User created successfully');
  };

  const handleAddApp = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newApp = {
      id: `app-${apps.length + 1}`,
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      url: formData.get('url') as string,
      status: AppStatus.ONLINE,
      icon: 'box'
    };
    setApps([...apps, newApp]);
    setIsAddAppOpen(false);
    showToast('Application added successfully');
  };

  const generateReport = async () => {
    setIsGeneratingAi(true);
    const report = await analyzeSystemHealth(users, apps);
    setAiReport(report);
    setIsGeneratingAi(false);
    showToast('Security analysis generated', 'success');
  };

  // --- Views ---

  const LoginView = () => (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-slate-100">
          <div className="flex justify-center mb-6">
            <div className="h-12 w-12 bg-indigo-600 rounded-xl flex items-center justify-center">
              <ShieldCheck className="text-white h-8 w-8" />
            </div>
          </div>
          <h2 className="mt-2 text-center text-3xl font-extrabold text-slate-900 mb-8">NexusAdmin</h2>
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email address</label>
              <div className="mt-1">
                <input id="email" name="email" type="email" required className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" placeholder="admin@nexus.com" />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">Password</label>
              <div className="mt-1">
                <input id="password" name="password" type="password" required className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" placeholder="••••••••" />
              </div>
            </div>
            <div>
              <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors">
                Sign in
              </button>
            </div>
          </form>
          <div className="mt-6 border-t border-slate-100 pt-4">
             <p className="text-xs text-center text-slate-400 font-semibold mb-2">TRY THESE ACCOUNTS:</p>
             <div className="text-xs text-slate-500 space-y-1 text-center">
                <p><span className="font-medium text-indigo-600">Admin:</span> admin@nexus.com</p>
                <p><span className="font-medium text-slate-600">User (Active):</span> bob@company.com</p>
                <p><span className="font-medium text-red-500">User (Suspended):</span> charlie@company.com</p>
             </div>
          </div>
          <div className="mt-6 text-center text-xs text-slate-500">
            Powered by Gemini AI Security Analysis
          </div>
        </div>
      </div>
    </div>
  );

  const UserPortal = () => {
    const assignedApps = apps.filter(app => currentUser?.allowedApps.includes(app.id));

    return (
      <div className="min-h-screen bg-slate-50">
        {/* Navbar */}
        <nav className="bg-white shadow-sm border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex">
                <div className="flex-shrink-0 flex items-center">
                   <ShieldCheck className="h-8 w-8 text-indigo-600 mr-2" />
                   <span className="text-xl font-bold text-slate-900 tracking-tight">NexusPortal</span>
                </div>
              </div>
              <div className="flex items-center">
                 <div className="flex items-center space-x-3">
                    <img className="h-8 w-8 rounded-full" src={currentUser?.avatar} alt="" />
                    <div className="hidden md:block text-sm">
                       <p className="font-medium text-slate-700">{currentUser?.name}</p>
                       <p className="text-xs text-slate-500">{currentUser?.email}</p>
                    </div>
                 </div>
                 <div className="ml-4 h-6 w-px bg-slate-300" aria-hidden="true" />
                 <button onClick={handleLogout} className="ml-4 p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                    <LogOut className="h-5 w-5" />
                 </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Header */}
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-slate-900">My Applications</h1>
            <p className="mt-1 text-sm text-slate-500">Access your assigned tools and services.</p>
          </div>
        </header>

        {/* Content */}
        <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          {assignedApps.length === 0 ? (
             <div className="text-center py-12 bg-white rounded-lg shadow border border-dashed border-slate-300">
                <div className="mx-auto h-12 w-12 text-slate-300 flex items-center justify-center rounded-full bg-slate-50 mb-4">
                   <AlertTriangle className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-medium text-slate-900">No Applications Assigned</h3>
                <p className="mt-1 text-sm text-slate-500">Contact your administrator to request access to applications.</p>
             </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {assignedApps.map((app) => (
                <div key={app.id} className="flex flex-col bg-white overflow-hidden shadow-sm rounded-lg border border-slate-200 hover:shadow-md transition-shadow">
                  <div className="p-6 flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-lg ${app.status === AppStatus.ONLINE ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                         <Globe className="h-6 w-6" />
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        app.status === AppStatus.ONLINE ? 'bg-green-100 text-green-800' : 
                        app.status === AppStatus.MAINTENANCE ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{app.name}</h3>
                    <p className="mt-2 text-sm text-slate-500 line-clamp-2">{app.description}</p>
                  </div>
                  <div className="bg-slate-50 px-6 py-4 border-t border-slate-100">
                    <button 
                      className={`w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                        app.status === AppStatus.OFFLINE 
                        ? 'bg-slate-400 cursor-not-allowed' 
                        : 'bg-indigo-600 hover:bg-indigo-700'
                      } transition-colors`}
                      disabled={app.status === AppStatus.OFFLINE}
                      onClick={() => app.status !== AppStatus.OFFLINE && showToast(`Launching ${app.name}...`)}
                    >
                      {app.status === AppStatus.OFFLINE ? (
                         <>Offline <XCircle className="ml-2 h-4 w-4" /></>
                      ) : (
                         <>Launch Application <ExternalLink className="ml-2 h-4 w-4" /></>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    );
  };

  if (!isAuthenticated) return <LoginView />;

  // Render User Portal if not Admin
  if (currentUser?.role !== UserRole.ADMIN) {
    return (
      <>
        <UserPortal />
        {toast && (
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        )}
      </>
    );
  }

  // Render Admin Dashboard
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <div className="flex flex-col h-0 flex-1 bg-slate-900">
            <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
              <div className="flex items-center flex-shrink-0 px-4 mb-8">
                <ShieldCheck className="h-8 w-8 text-indigo-400 mr-2" />
                <span className="text-xl font-bold text-white tracking-wide">NexusAdmin</span>
              </div>
              <nav className="mt-5 flex-1 px-2 space-y-1">
                {[
                  { name: 'Dashboard', icon: LayoutGrid, id: 'dashboard' },
                  { name: 'User Management', icon: Users, id: 'users' },
                  { name: 'Applications', icon: Server, id: 'apps' },
                  { name: 'AI Security Insights', icon: BrainCircuit, id: 'ai-insights' },
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => setCurrentView(item.id as ViewState)}
                    className={`${
                      currentView === item.id ? 'bg-indigo-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    } group flex w-full items-center px-2 py-2 text-sm font-medium rounded-md transition-colors`}
                  >
                    <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                    {item.name}
                  </button>
                ))}
              </nav>
            </div>
            <div className="flex-shrink-0 flex bg-slate-800 p-4">
              <div className="flex items-center w-full">
                <div>
                  <img className="inline-block h-9 w-9 rounded-full" src={currentUser?.avatar} alt="" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-white">{currentUser?.name}</p>
                  <p className="text-xs font-medium text-slate-300">Administrator</p>
                </div>
                <button onClick={handleLogout} className="ml-auto text-slate-400 hover:text-white">
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-6">
            
            {/* Header */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mb-6">
              <h1 className="text-2xl font-bold text-slate-900 capitalize">{currentView.replace('-', ' ')}</h1>
              <p className="text-sm text-slate-500 mt-1">Manage system access, users, and security.</p>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              
              {/* Dashboard View */}
              {currentView === 'dashboard' && (
                <div className="space-y-6">
                  {/* KPI Cards */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="bg-white overflow-hidden shadow rounded-lg p-5 border-l-4 border-indigo-500">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <Users className="h-6 w-6 text-slate-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-slate-500 truncate">Total Users</dt>
                            <dd className="text-lg font-medium text-slate-900">{users.length}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg p-5 border-l-4 border-green-500">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <CheckCircle className="h-6 w-6 text-slate-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-slate-500 truncate">Active Users</dt>
                            <dd className="text-lg font-medium text-slate-900">{stats.activeUsers}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg p-5 border-l-4 border-blue-500">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <Globe className="h-6 w-6 text-slate-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-slate-500 truncate">Apps Online</dt>
                            <dd className="text-lg font-medium text-slate-900">{stats.appsOnline} / {apps.length}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg p-5 border-l-4 border-yellow-500">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <AlertTriangle className="h-6 w-6 text-slate-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-slate-500 truncate">Maintenance</dt>
                            <dd className="text-lg font-medium text-slate-900">{stats.appsMaintenance}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white shadow rounded-lg p-6">
                      <h3 className="text-lg leading-6 font-medium text-slate-900 mb-4">User Allocation per App</h3>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={appUsageData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" tick={{fontSize: 12}} />
                            <YAxis tick={{fontSize: 12}} />
                            <Tooltip />
                            <Bar dataKey="users" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="bg-white shadow rounded-lg p-6">
                      <h3 className="text-lg leading-6 font-medium text-slate-900 mb-4">User Status Distribution</h3>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                { name: 'Active', value: stats.activeUsers },
                                { name: 'Suspended', value: stats.suspendedUsers },
                                { name: 'Pending', value: stats.pendingUsers }
                              ]}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              <Cell fill="#22c55e" />
                              <Cell fill="#ef4444" />
                              <Cell fill="#fbbf24" />
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="flex justify-center space-x-6 mt-4">
                        <div className="flex items-center"><span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span><span className="text-sm text-slate-600">Active</span></div>
                        <div className="flex items-center"><span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span><span className="text-sm text-slate-600">Suspended</span></div>
                        <div className="flex items-center"><span className="w-3 h-3 bg-yellow-400 rounded-full mr-2"></span><span className="text-sm text-slate-600">Pending</span></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* User Management View */}
              {currentView === 'users' && (
                <div className="bg-white shadow rounded-lg overflow-hidden">
                  <div className="px-4 py-5 border-b border-slate-200 sm:px-6 flex justify-between items-center">
                    <div className="w-full max-w-lg lg:max-w-xs relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md leading-5 bg-white placeholder-slate-500 focus:outline-none focus:placeholder-slate-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        placeholder="Search users..."
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <button 
                      onClick={() => setIsAddUserOpen(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add User
                    </button>
                  </div>
                  <ul className="divide-y divide-slate-200">
                    {users
                      .filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.includes(searchQuery.toLowerCase()))
                      .map((user) => (
                      <li key={user.id} className="p-4 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center flex-1 min-w-0">
                            <img className="h-10 w-10 rounded-full" src={user.avatar} alt="" />
                            <div className="ml-4">
                              <div className="flex items-center">
                                <p className="text-sm font-medium text-indigo-600 truncate">{user.name}</p>
                                <span className="ml-2">
                                  {user.status === UserStatus.ACTIVE && <Badge color="green">Active</Badge>}
                                  {user.status === UserStatus.SUSPENDED && <Badge color="red">Suspended</Badge>}
                                  {user.status === UserStatus.PENDING && <Badge color="yellow">Pending</Badge>}
                                </span>
                                <span className="ml-2">
                                  <Badge color="blue">{user.role}</Badge>
                                </span>
                              </div>
                              <p className="text-sm text-slate-500 truncate">{user.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            {/* App Permission Toggles */}
                            <div className="hidden md:flex flex-col items-end mr-6">
                              <span className="text-xs text-slate-400 uppercase font-semibold mb-1">App Access</span>
                              <div className="flex space-x-1">
                                {apps.map(app => (
                                  <button
                                    key={app.id}
                                    onClick={() => toggleAppAccess(user.id, app.id)}
                                    className={`p-1 rounded transition-all ${user.allowedApps.includes(app.id) ? 'bg-indigo-100 text-indigo-600 ring-1 ring-indigo-400' : 'bg-slate-100 text-slate-300 hover:text-slate-400'}`}
                                    title={`Toggle access to ${app.name}`}
                                  >
                                    <div className="w-6 h-6 flex items-center justify-center text-xs font-bold">
                                      {app.name.charAt(0)}
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Enable/Disable User Toggle */}
                            <div className="flex flex-col items-center">
                                <span className="text-xs text-slate-400 mb-1">Enable</span>
                                <Toggle 
                                  enabled={user.status === UserStatus.ACTIVE} 
                                  onChange={() => toggleUserStatus(user.id)} 
                                />
                            </div>
                            
                            <button className="text-slate-400 hover:text-slate-500">
                              <MoreVertical className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

               {/* App Management View */}
               {currentView === 'apps' && (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {apps.map(app => (
                    <div key={app.id} className="bg-white overflow-hidden shadow rounded-lg border border-slate-200 hover:shadow-md transition-shadow">
                      <div className="px-4 py-5 sm:p-6">
                        <div className="flex items-center">
                          <div className={`flex-shrink-0 rounded-md p-3 ${app.status === AppStatus.ONLINE ? 'bg-indigo-500' : 'bg-slate-500'}`}>
                            <Globe className="h-6 w-6 text-white" />
                          </div>
                          <div className="ml-5 w-0 flex-1">
                            <h3 className="text-lg leading-6 font-medium text-slate-900">{app.name}</h3>
                            <p className="text-sm text-slate-500 truncate">{app.url}</p>
                          </div>
                        </div>
                        <div className="mt-4">
                          <p className="text-sm text-slate-500">{app.description}</p>
                        </div>
                        <div className="mt-6 flex justify-between items-center border-t border-slate-100 pt-4">
                          <div className="flex items-center">
                            <span className={`h-2.5 w-2.5 rounded-full mr-2 ${
                              app.status === AppStatus.ONLINE ? 'bg-green-400' : 
                              app.status === AppStatus.MAINTENANCE ? 'bg-yellow-400' : 'bg-red-400'
                            }`}></span>
                            <span className="text-sm font-medium text-slate-700 capitalize">{app.status.toLowerCase()}</span>
                          </div>
                          <div className="flex items-center">
                            <span className="mr-3 text-sm text-slate-500">Active</span>
                            <Toggle 
                              enabled={app.status === AppStatus.ONLINE}
                              onChange={() => toggleAppStatus(app.id)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div 
                    onClick={() => setIsAddAppOpen(true)}
                    className="bg-slate-50 overflow-hidden shadow rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center p-6 cursor-pointer hover:border-indigo-400 hover:bg-slate-100 transition-colors"
                  >
                    <div className="text-center">
                      <Plus className="mx-auto h-12 w-12 text-slate-400" />
                      <h3 className="mt-2 text-sm font-medium text-slate-900">Add Application</h3>
                    </div>
                  </div>
                </div>
              )}

              {/* AI Insights View */}
              {currentView === 'ai-insights' && (
                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg shadow-lg p-6 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold flex items-center">
                          <BrainCircuit className="mr-2 h-6 w-6" /> Gemini Security Audit
                        </h2>
                        <p className="mt-2 opacity-90">
                          Use Google's Gemini AI to analyze your user permissions and application configurations for potential security vulnerabilities.
                        </p>
                      </div>
                      <button 
                        onClick={generateReport}
                        disabled={isGeneratingAi}
                        className={`px-6 py-3 bg-white text-indigo-600 font-bold rounded-lg shadow hover:bg-slate-100 transition-colors flex items-center ${isGeneratingAi ? 'opacity-70 cursor-not-allowed' : ''}`}
                      >
                        {isGeneratingAi ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Activity className="mr-2 h-5 w-5" /> Run Analysis
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="bg-white shadow rounded-lg p-6 min-h-[400px]">
                    {aiReport ? (
                      <div className="prose prose-indigo max-w-none">
                        <div dangerouslySetInnerHTML={{ __html: aiReport }} />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                        <Lock className="h-12 w-12 mb-4 opacity-50" />
                        <p className="text-lg">No analysis generated yet.</p>
                        <p className="text-sm">Click "Run Analysis" to generate a security report.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>
        </main>
      </div>

      {/* Add User Modal */}
      <Modal isOpen={isAddUserOpen} onClose={() => setIsAddUserOpen(false)} title="Add New User">
        <form onSubmit={handleAddUser} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">Full Name</label>
            <input type="text" name="name" id="name" required className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email Address</label>
            <input type="email" name="email" id="email" required className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-slate-700">Role</label>
            <select name="role" id="role" className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
              <option value={UserRole.VIEWER}>Viewer</option>
              <option value={UserRole.EDITOR}>Editor</option>
              <option value={UserRole.ADMIN}>Admin</option>
            </select>
          </div>
          <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
            <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm">
              Create User
            </button>
            <button type="button" onClick={() => setIsAddUserOpen(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-slate-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-slate-700 hover:bg-slate-50 focus:outline-none sm:mt-0 sm:w-auto sm:text-sm">
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Add App Modal */}
      <Modal isOpen={isAddAppOpen} onClose={() => setIsAddAppOpen(false)} title="Add New Application">
        <form onSubmit={handleAddApp} className="space-y-4">
          <div>
            <label htmlFor="appName" className="block text-sm font-medium text-slate-700">Application Name</label>
            <input type="text" name="name" id="appName" required className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700">Description</label>
            <input type="text" name="description" id="description" required className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="url" className="block text-sm font-medium text-slate-700">Application URL</label>
            <input type="url" name="url" id="url" required placeholder="https://" className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
          <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
            <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm">
              Add Application
            </button>
            <button type="button" onClick={() => setIsAddAppOpen(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-slate-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-slate-700 hover:bg-slate-50 focus:outline-none sm:mt-0 sm:w-auto sm:text-sm">
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Toast Notification */}
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

    </div>
  );
}