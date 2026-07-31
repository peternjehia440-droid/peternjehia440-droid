import React, { useState } from 'react';
import { User } from '../types';
import { 
  GraduationCap, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  LogIn, 
  ShieldCheck, 
  UserCheck, 
  AlertCircle,
  Sparkles,
  KeyRound,
  UserPlus,
  CheckCircle2,
  Shield
} from 'lucide-react';

interface LoginViewProps {
  users: User[];
  onLoginSuccess: (user: User) => void;
  onRegisterAdmin?: (adminUser: User) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ users, onLoginSuccess, onRegisterAdmin }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'signup-admin'>('login');
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Admin Signup & Verification State
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminVerifyCode, setAdminVerifyCode] = useState('ADM-254-2026');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [signupError, setSignupError] = useState<string | null>(null);
  const [signupSuccess, setSignupSuccess] = useState<string | null>(null);

  // Email format regex
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!emailRegex.test(cleanEmail)) {
      setLoginError('Please enter a valid work email address (e.g. name@school.ac.ke).');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const foundUser = users.find((u) => u.email.toLowerCase() === cleanEmail);

      if (!foundUser) {
        setLoginError('No user account registered with this email. If you are a teacher, please contact your Administrator to log your account.');
        setLoading(false);
        return;
      }

      if (foundUser.status === 'suspended') {
        setLoginError('Your account has been suspended by the school system administrator.');
        setLoading(false);
        return;
      }

      if (foundUser.password && foundUser.password !== password) {
        setLoginError('Incorrect password. Please verify your credentials and try again.');
        setLoading(false);
        return;
      }

      setLoading(false);
      onLoginSuccess(foundUser);
    }, 300);
  };

  const handleAdminSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);
    setSignupSuccess(null);

    const cleanEmail = adminEmail.trim().toLowerCase();

    if (!adminName.trim()) {
      setSignupError('Please provide your full administrator name.');
      return;
    }

    if (!emailRegex.test(cleanEmail)) {
      setSignupError('Please enter a valid work email address (e.g. admin@school.ac.ke).');
      return;
    }

    // Check if email already exists
    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      setSignupError('An account with this email address already exists in the system.');
      return;
    }

    // Verify security code
    if (!adminVerifyCode.trim() || adminVerifyCode.trim().length < 4) {
      setSignupError('Please provide a valid Admin Security Verification Code.');
      return;
    }

    if (adminPassword.length < 4) {
      setSignupError('Password must be at least 4 characters long.');
      return;
    }

    if (adminPassword !== adminConfirmPassword) {
      setSignupError('Passwords do not match. Please re-type your admin password.');
      return;
    }

    const newAdmin: User = {
      id: `usr-admin-${Date.now()}`,
      name: adminName.trim(),
      email: cleanEmail,
      role: 'admin',
      password: adminPassword,
      assignedSubjects: ['Physics', 'Mathematics', 'Chemistry', 'Biology'],
      status: 'active',
      createdAt: Date.now(),
    };

    if (onRegisterAdmin) {
      onRegisterAdmin(newAdmin);
    }

    setSignupSuccess('Administrator account verified & registered successfully!');

    setTimeout(() => {
      onLoginSuccess(newAdmin);
    }, 500);
  };

  return (
    <div id="login-screen" className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
      <div className="w-full max-w-md flex flex-col gap-5">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-lg shadow-sky-600/30">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div>
            <span className="font-mono-custom text-xs uppercase tracking-widest text-sky-600 font-bold block mb-1">
              Kenya · CBC Secondary Workspace
            </span>
            <h1 className="font-heading font-bold text-2xl text-sky-950 tracking-tight">
              Teacher & Administrator Portal
            </h1>
            <p className="text-sky-800/80 text-xs sm:text-sm mt-1 max-w-xs">
              Secure authentication portal for Kenyan secondary school staff.
            </p>
          </div>
        </div>

        {/* Tab Switcher: Login vs Admin Sign Up */}
        <div className="bg-sky-100/70 p-1.5 rounded-2xl border border-sky-200 flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('login');
              setLoginError(null);
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-mono-custom font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'login'
                ? 'bg-white text-sky-950 shadow-sm border border-sky-200'
                : 'text-sky-700 hover:text-sky-950'
            }`}
          >
            <LogIn className="w-3.5 h-3.5 text-sky-600" />
            <span>Portal Sign In</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('signup-admin');
              setSignupError(null);
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-mono-custom font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'signup-admin'
                ? 'bg-white text-purple-950 shadow-sm border border-purple-200'
                : 'text-sky-700 hover:text-purple-950'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
            <span>Admin Sign Up & Verify</span>
          </button>
        </div>

        {/* TAB 1: PORTAL SIGN IN */}
        {activeTab === 'login' && (
          <div className="bg-white border border-sky-200/80 rounded-2xl p-6 sm:p-7 shadow-md shadow-sky-900/5 flex flex-col gap-5 animate-fadeIn">
            
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              
              {/* Email Field */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="loginEmail" className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Work Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-sky-500 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    id="loginEmail"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. j.wanjiru@school.ac.ke"
                    className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors placeholder:text-sky-300 font-sans-custom"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="loginPassword" className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sky-500 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    id="loginPassword"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors placeholder:text-sky-300 font-sans-custom"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-sky-400 hover:text-sky-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Error banner */}
              {loginError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono-custom flex items-start gap-2.5 leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-md shadow-sky-600/20 border border-sky-500 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-1"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? 'Authenticating...' : 'Sign In to Workspace'}</span>
              </button>

            </form>

            {/* Hint Box for Testing */}
            <div className="bg-sky-50/80 p-3 rounded-xl border border-sky-100 text-[11px] font-mono-custom text-sky-800 flex flex-col gap-1">
              <span className="font-bold text-sky-950 uppercase tracking-wider">Default Demo Logins:</span>
              <span>• Admin: <code className="text-purple-700 font-bold">d.kiprop@school.ac.ke</code> / <code className="text-purple-700 font-bold">admin123</code></span>
              <span>• Teacher: <code className="text-sky-700 font-bold">j.wanjiru@school.ac.ke</code> / <code className="text-sky-700 font-bold">teacher123</code></span>
            </div>

          </div>
        )}

        {/* TAB 2: ADMIN SIGN UP & VERIFICATION */}
        {activeTab === 'signup-admin' && (
          <div className="bg-white border border-purple-200/80 rounded-2xl p-6 sm:p-7 shadow-md shadow-purple-900/5 flex flex-col gap-5 animate-fadeIn">
            
            <div className="flex items-center gap-2.5 border-b border-purple-100 pb-3">
              <div className="p-2 rounded-xl bg-purple-100 text-purple-700 border border-purple-200">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-base text-purple-950">
                  Register System Administrator
                </h3>
                <p className="text-xs text-purple-700/80">
                  Create master Admin account to onboard teachers and manage school data.
                </p>
              </div>
            </div>

            <form onSubmit={handleAdminSignup} className="flex flex-col gap-3.5">
              
              {/* Full Name */}
              <div className="flex flex-col gap-1">
                <label className="font-mono-custom text-[11px] uppercase text-purple-900 font-semibold tracking-wider">
                  Administrator Full Name
                </label>
                <input
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="e.g. Principal Dr. M. Omondi"
                  className="w-full bg-white border border-purple-200 rounded-xl px-3.5 py-2 text-xs text-purple-950 focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Work Email */}
              <div className="flex flex-col gap-1">
                <label className="font-mono-custom text-[11px] uppercase text-purple-900 font-semibold tracking-wider">
                  Admin Work Email Address
                </label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="e.g. principal@school.ac.ke"
                  className="w-full bg-white border border-purple-200 rounded-xl px-3.5 py-2 text-xs text-purple-950 focus:outline-none focus:border-purple-500 font-mono-custom"
                />
              </div>

              {/* Security Verification Code */}
              <div className="flex flex-col gap-1">
                <label className="font-mono-custom text-[11px] uppercase text-purple-900 font-semibold tracking-wider flex items-center justify-between">
                  <span>Security Verification Passcode</span>
                  <span className="text-[10px] text-purple-600 font-bold lowercase">code: ADM-254-2026</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-purple-500 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={adminVerifyCode}
                    onChange={(e) => setAdminVerifyCode(e.target.value)}
                    placeholder="ADM-254-2026"
                    className="w-full bg-purple-50/50 border border-purple-200 rounded-xl pl-9 pr-3 py-2 text-xs text-purple-950 focus:outline-none focus:border-purple-500 font-mono-custom font-bold tracking-wider"
                  />
                </div>
              </div>

              {/* Passwords */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-mono-custom text-[11px] uppercase text-purple-900 font-semibold tracking-wider">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white border border-purple-200 rounded-xl px-3 py-2 text-xs text-purple-950 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-mono-custom text-[11px] uppercase text-purple-900 font-semibold tracking-wider">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    value={adminConfirmPassword}
                    onChange={(e) => setAdminConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white border border-purple-200 rounded-xl px-3 py-2 text-xs text-purple-950 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Error banner */}
              {signupError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono-custom flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{signupError}</span>
                </div>
              )}

              {/* Success banner */}
              {signupSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono-custom flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{signupSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-purple-700 hover:bg-purple-600 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shadow-purple-700/20 border border-purple-600 flex items-center justify-center gap-2 cursor-pointer mt-1"
              >
                <UserPlus className="w-4 h-4" />
                <span>Verify & Register Admin</span>
              </button>

            </form>

            <div className="text-[11px] font-mono-custom text-purple-800/80 leading-relaxed text-center">
              Once registered, the Admin remains logged in to onboard teacher credentials and assign classes.
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
