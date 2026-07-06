import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';
import { User, Mail, Calendar, Sparkles, Check, RefreshCw } from 'lucide-react';

const SUGGESTED_SEEDS = [
  'Sophia',
  'Jackson',
  'Emma',
  'Aiden',
  'Olivia',
  'Lucas',
  'Ava',
  'Liam',
  'MIA',
  'Noah'
];

export const Profile: React.FC = () => {
  const { currentUser, updateProfile } = useAuth();
  const { showSuccess, showError } = useToast();

  const [name, setName] = useState(currentUser?.name || '');
  const [avatar, setAvatar] = useState(currentUser?.avatar || '');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showError('Name cannot be empty.');
      return;
    }

    setIsUpdating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800)); // Simulated lag for premium loading
      const success = await updateProfile(name.trim(), avatar);
      if (success) {
        showSuccess('Profile updated successfully!');
      }
    } catch (err: any) {
      showError(err.message || 'Failed to update profile.');
    } finally {
      setIsUpdating(false);
    }
  };

  const selectSuggestedAvatar = (seed: string) => {
    const newAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
    setAvatar(newAvatar);
  };

  const handleRandomizeAvatar = () => {
    const randomSeed = Math.random().toString(36).substring(2, 9);
    setAvatar(`https://api.dicebear.com/7.x/avataaars/svg?seed=${randomSeed}`);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto space-y-6"
    >
      {/* HEADER */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">User Profile Details</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Review your personal account information and custom avatars.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* AVATAR SELECTOR (Left Card) */}
        <div className="md:col-span-1 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-center flex flex-col items-center justify-between shadow-sm">
          <div className="space-y-4 w-full">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Profile Photo</span>
            <div className="relative inline-block">
              <img
                src={avatar}
                alt="avatar preview"
                className="w-24 h-24 rounded-2xl mx-auto object-cover ring-4 ring-primary-500/10 shadow-md bg-slate-50 dark:bg-slate-800"
              />
              <button
                type="button"
                onClick={handleRandomizeAvatar}
                className="absolute -bottom-1 -right-1 p-2 bg-gradient-to-tr from-primary-500 to-accent-500 text-white rounded-xl shadow-lg hover:scale-105 transition-all"
                title="Randomize Avatar"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-display truncate">{currentUser?.name}</h3>
              <span className="text-[10px] text-slate-450 truncate block mt-0.5">{currentUser?.email}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 w-full mt-4 text-[10px] text-slate-450 font-medium space-y-2">
            <div className="flex items-center justify-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-primary-500/80" />
              <span>Joined {formatDate(currentUser?.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* PROFILE EDIT FORM (Right Card) */}
        <div className="md:col-span-2 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 shadow-sm space-y-6">
          <form onSubmit={handleUpdate} className="space-y-4">
            
            {/* Full Name */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all text-sm"
              />
            </div>

            {/* Email (Read Only) */}
            <div className="space-y-1 opacity-70">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                Email Address
              </label>
              <input
                type="email"
                value={currentUser?.email || ''}
                readOnly
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 cursor-not-allowed text-sm focus:outline-none"
              />
              <p className="text-[10px] text-slate-450 mt-1">Email address cannot be changed in this storage environment.</p>
            </div>

            {/* Suggested Avatars Grid */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-accent-500" />
                Quick Avatars Selection
              </label>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                {SUGGESTED_SEEDS.map((seed) => {
                  const url = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
                  const isSelected = avatar === url;
                  return (
                    <button
                      key={seed}
                      type="button"
                      onClick={() => selectSuggestedAvatar(seed)}
                      className={`relative rounded-xl border overflow-hidden p-0.5 bg-slate-50 dark:bg-slate-800 hover:scale-105 transition-all ${
                        isSelected 
                          ? 'border-primary-500 ring-2 ring-primary-500/20' 
                          : 'border-slate-200 dark:border-slate-850'
                      }`}
                      title={seed}
                    >
                      <img src={url} alt={seed} className="w-full h-auto" />
                      {isSelected && (
                        <div className="absolute inset-0 bg-primary-500/10 flex items-center justify-center">
                          <div className="w-4 h-4 rounded-full bg-primary-500 text-white flex items-center justify-center shadow-md">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 flex justify-end">
              <button
                type="submit"
                disabled={isUpdating}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 shadow-md shadow-primary-500/20 transition-all flex items-center gap-1.5"
              >
                {isUpdating ? (
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  'Save Profile Details'
                )}
              </button>
            </div>

          </form>
        </div>

      </div>
    </motion.div>
  );
};
