import React, { useState } from 'react';
import { User } from '../types';
import { Key, Lock, CheckCircle2, AlertCircle, X, Eye, EyeOff } from 'lucide-react';

interface ChangePasswordModalProps {
  currentUser: User;
  onClose: () => void;
  onUpdateUser: (user: User) => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  currentUser,
  onClose,
  onUpdateUser,
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanPassword = newPassword.trim();
    if (cleanPassword.length < 4) {
      setErrorMsg('Password must be at least 4 characters long.');
      return;
    }

    if (cleanPassword !== confirmPassword.trim()) {
      setErrorMsg('New password and confirmation password do not match.');
      return;
    }

    // Call update user
    onUpdateUser({
      ...currentUser,
      password: cleanPassword,
    });

    setSuccessMsg('Your password has been changed successfully!');
    setTimeout(() => {
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-md p-6 flex flex-col gap-5 shadow-2xl animate-fadeIn">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-sky-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
              <Key className="w-5 h-5 text-sky-600" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-sky-950">
                Change Password
              </h3>
              <p className="text-xs text-sky-800/80">Set a custom secure password for your account.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-sky-400 hover:text-sky-800 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Badge */}
        <div className="bg-sky-50/80 border border-sky-200/80 rounded-xl p-3.5 flex items-center justify-between">
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-sky-950">{currentUser.name}</span>
            <span className="text-[11px] font-mono-custom text-sky-700">{currentUser.email}</span>
          </div>
          <span className="font-mono-custom text-[10px] uppercase font-bold bg-sky-200 text-sky-900 px-2 py-0.5 rounded-md">
            {currentUser.role}
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          <div className="flex flex-col gap-1.5">
            <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
              New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-sky-500 absolute left-3.5 top-3.5 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter your new password"
                className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-sky-500 hover:text-sky-800 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-sky-500 absolute left-3.5 top-3.5 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono-custom flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono-custom flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-sky-100 pt-3 mt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 cursor-pointer font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-sky-600/20 border border-sky-500 cursor-pointer"
            >
              Update Password
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
