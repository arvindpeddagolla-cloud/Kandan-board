import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, CheckCircle2, ChevronRight } from 'lucide-react';

export const Signup: React.FC = () => {
  const { signup } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: '', color: 'bg-slate-800' });

  // Calculate password strength
  useEffect(() => {
    if (!password) {
      setPasswordStrength({ score: 0, label: '', color: 'bg-slate-800' });
      return;
    }

    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    let label = 'Weak';
    let color = 'bg-red-500';

    if (score >= 4) {
      label = 'Strong';
      color = 'bg-emerald-500';
    } else if (score >= 2) {
      label = 'Fair';
      color = 'bg-amber-500';
    }

    setPasswordStrength({ score, label, color });
  }, [password]);

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!name.trim()) tempErrors.name = 'Full Name is required';
    if (!email) {
      tempErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Please enter a valid email address';
    }
    
    if (!password) {
      tempErrors.password = 'Password is required';
    } else if (password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters';
    }

    if (password !== confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1200)); // Simulating premium feel loading
      
      const success = await signup(name, email, password);
      if (success) {
        setIsSuccess(true);
        showSuccess('Account created successfully! Logging you in...');
        setTimeout(() => {
          navigate('/');
        }, 1200);
      }
    } catch (err: any) {
      showError(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-900 overflow-hidden font-sans">
      {/* Background blobs */}
      <div className="absolute top-0 -left-40 w-96 h-96 bg-accent-500 rounded-full mix-blend-multiply filter blur-3xl opacity-25 animate-pulse" />
      <div className="absolute bottom-0 -right-40 w-96 h-96 bg-primary-500 rounded-full mix-blend-multiply filter blur-3xl opacity-25 animate-pulse delay-75" />
      
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md p-8 m-4 rounded-3xl border border-slate-800 bg-slate-950/80 backdrop-blur-xl shadow-2xl relative z-10"
      >
        {isSuccess ? (
          /* SUCCESS STATE */
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center"
          >
            <motion.div
              initial={{ rotate: -45, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-emerald-400 mb-6"
            >
              <CheckCircle2 className="w-10 h-10" />
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-2 font-display">Account Created</h2>
            <p className="text-slate-400">Bootstrapping your Kanban workspaces...</p>
            <div className="mt-8 flex justify-center">
              <div className="flex space-x-1">
                <span className="w-2 h-2 rounded-full bg-accent-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-accent-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-accent-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </motion.div>
        ) : (
          /* FORM STATE */
          <>
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
                  <span className="text-white font-bold text-xl font-display">B</span>
                </div>
                <span className="text-2xl font-bold text-white tracking-wide font-display">
                  BuildFlow <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-accent-500">Kanban</span>
                </span>
              </div>
              <h2 className="text-xl font-semibold text-slate-200">Create Account</h2>
              <p className="text-sm text-slate-400 mt-1">Get started with professional project tracking</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name Input */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => { const c = { ...prev }; delete c.name; return c; });
                    }}
                    placeholder="John Doe"
                    className={`w-full pl-11 pr-4 py-2.5 rounded-xl border bg-slate-900/60 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all ${
                      errors.name ? 'border-red-500/60 ring-2 ring-red-500/10' : 'border-slate-800 focus:border-slate-700'
                    }`}
                  />
                </div>
                {errors.name && <p className="text-xs text-red-400 mt-1 font-medium">{errors.name}</p>}
              </div>

              {/* Email Input */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => { const c = { ...prev }; delete c.email; return c; });
                    }}
                    placeholder="name@company.com"
                    className={`w-full pl-11 pr-4 py-2.5 rounded-xl border bg-slate-900/60 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all ${
                      errors.email ? 'border-red-500/60 ring-2 ring-red-500/10' : 'border-slate-800 focus:border-slate-700'
                    }`}
                  />
                </div>
                {errors.email && <p className="text-xs text-red-400 mt-1 font-medium">{errors.email}</p>}
              </div>

              {/* Password Input */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => { const c = { ...prev }; delete c.password; return c; });
                    }}
                    placeholder="••••••••"
                    className={`w-full pl-11 pr-11 py-2.5 rounded-xl border bg-slate-900/60 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all ${
                      errors.password ? 'border-red-500/60 ring-2 ring-red-500/10' : 'border-slate-800 focus:border-slate-700'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {/* Password Strength Meter */}
                {password && (
                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span>Strength: <span className="font-semibold text-white">{passwordStrength.label}</span></span>
                      <span>{passwordStrength.score}/5</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <div
                          key={level}
                          className={`h-full flex-1 rounded-full transition-colors duration-300 ${
                            level <= passwordStrength.score ? passwordStrength.color : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {errors.password && <p className="text-xs text-red-400 mt-1 font-medium">{errors.password}</p>}
              </div>

              {/* Confirm Password Input */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword) setErrors((prev) => { const c = { ...prev }; delete c.confirmPassword; return c; });
                    }}
                    placeholder="••••••••"
                    className={`w-full pl-11 pr-4 py-2.5 rounded-xl border bg-slate-900/60 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all ${
                      errors.confirmPassword ? 'border-red-500/60 ring-2 ring-red-500/10' : 'border-slate-800 focus:border-slate-700'
                    }`}
                  />
                </div>
                {errors.confirmPassword && <p className="text-xs text-red-400 mt-1 font-medium">{errors.confirmPassword}</p>}
              </div>

              {/* Signup Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 mt-2 rounded-xl font-semibold text-white bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 shadow-lg shadow-primary-500/25 transition-all flex items-center justify-center gap-2 group disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <>
                    Sign Up
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="text-center mt-6">
              <p className="text-sm text-slate-400">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-primary-400 hover:text-primary-300 transition-colors"
                >
                  Sign in instead
                </Link>
              </p>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};
