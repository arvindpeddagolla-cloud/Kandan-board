import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  RotateCcw, 
  Coffee, 
  Brain, 
  Clock, 
  Volume2,
  VolumeX
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

const MODE_CONFIGS = {
  work: { label: 'Focus Session', time: 1500, icon: Brain, color: 'text-primary-500 border-primary-500 bg-primary-500/5' },
  shortBreak: { label: 'Short Break', time: 300, icon: Coffee, color: 'text-emerald-500 border-emerald-500 bg-emerald-500/5' },
  longBreak: { label: 'Long Break', time: 900, icon: Coffee, color: 'text-blue-500 border-blue-500 bg-blue-500/5' },
};

export const Pomodoro: React.FC = () => {
  const { showSuccess, showInfo } = useToast();

  const [mode, setMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState(MODE_CONFIGS.work.time);
  const [isActive, setIsActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Settings values
  const [workDuration, setWorkDuration] = useState(25);
  const [shortBreakDuration, setShortBreakDuration] = useState(5);
  const [longBreakDuration, setLongBreakDuration] = useState(15);
  const [showSettings, setShowSettings] = useState(false);

  const timerRef = useRef<any>(null);

  // Sync mode times
  useEffect(() => {
    let t = 1500;
    if (mode === 'work') t = workDuration * 60;
    if (mode === 'shortBreak') t = shortBreakDuration * 60;
    if (mode === 'longBreak') t = longBreakDuration * 60;
    setTimeLeft(t);
    setIsActive(false);
  }, [mode, workDuration, shortBreakDuration, longBreakDuration]);

  // Interval ticker
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsActive(false);
            if (timerRef.current) clearInterval(timerRef.current);
            playAlertSound();
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const handleTimerComplete = () => {
    if (mode === 'work') {
      showSuccess("Focus Session Complete! Time to take a short break.");
      setMode('shortBreak');
    } else {
      showSuccess("Break over! Let's get back to work.");
      setMode('work');
    }
  };

  const playAlertSound = () => {
    if (!soundEnabled) return;
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav');
      audio.volume = 0.4;
      audio.play();
    } catch (e) {
      console.log('Audio playback block or failure:', e);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const currentModeInfo = MODE_CONFIGS[mode];
  const Icon = currentModeInfo.icon;

  // Calculate percentage for progress ring
  const totalTime = mode === 'work' ? workDuration * 60 : mode === 'shortBreak' ? shortBreakDuration * 60 : longBreakDuration * 60;
  const progressPercentage = ((totalTime - timeLeft) / totalTime) * 100;

  const handleApplySettings = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSettings(false);
    showInfo("Timer settings updated.");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 flex flex-col items-center">
      {/* HEADER */}
      <div className="text-center w-full">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-display">Pomodoro Focus Timer</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Boost your productivity using structured focus intervals.</p>
      </div>

      {/* MODE PICKER TABS */}
      <div className="flex gap-2 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 shadow-sm w-full max-w-sm">
        {(Object.keys(MODE_CONFIGS) as TimerMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
              mode === m
                ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md shadow-primary-500/20'
                : 'text-slate-650 dark:text-slate-400 hover:bg-slate-55 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {MODE_CONFIGS[m].label}
          </button>
        ))}
      </div>

      {/* DIAL AND TIMER */}
      <div className="relative w-72 h-72 flex items-center justify-center">
        
        {/* PROGRESS RING */}
        <svg className="w-full h-full transform -rotate-90 select-none">
          <circle
            cx="144"
            cy="144"
            r="130"
            className="stroke-slate-100 dark:stroke-slate-800/40 fill-none"
            strokeWidth="8"
          />
          <motion.circle
            cx="144"
            cy="144"
            r="130"
            className={`fill-none stroke-current ${
              mode === 'work' ? 'text-primary-500' : mode === 'shortBreak' ? 'text-emerald-500' : 'text-blue-500'
            }`}
            strokeWidth="8"
            strokeDasharray="816.8" // 2 * pi * r (130)
            strokeLinecap="round"
            initial={{ strokeDashoffset: 816.8 }}
            animate={{ strokeDashoffset: 816.8 - (816.8 * progressPercentage) / 100 }}
            transition={{ ease: 'easeInOut', duration: 0.5 }}
          />
        </svg>

        {/* TIME CONTENT CONTAINER */}
        <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 pointer-events-none">
          <div className={`p-2.5 rounded-full ${currentModeInfo.color}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="text-4xl font-black font-display text-slate-900 dark:text-white tracking-wider">
            {formatTime(timeLeft)}
          </div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{currentModeInfo.label}</span>
        </div>

      </div>

      {/* CONTROLS */}
      <div className="flex items-center gap-4">
        
        {/* Toggle Sound */}
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-850 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={soundEnabled ? "Mute Alert Sound" : "Enable Alert Sound"}
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-red-500" />}
        </button>

        {/* Start/Pause */}
        <button
          onClick={() => setIsActive(!isActive)}
          className={`px-8 py-3.5 rounded-xl font-bold text-sm text-white shadow-lg transition-all ${
            isActive 
              ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/25'
              : 'bg-primary-500 hover:bg-primary-600 shadow-primary-500/25'
          }`}
        >
          {isActive ? 'Pause Session' : 'Start Focus'}
        </button>

        {/* Reset */}
        <button
          onClick={() => {
            setIsActive(false);
            const duration = mode === 'work' ? workDuration : mode === 'shortBreak' ? shortBreakDuration : longBreakDuration;
            setTimeLeft(duration * 60);
          }}
          className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-850 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Reset Timer"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

      </div>

      {/* CUSTOMIZATION SETTINGS TOGGLE */}
      <div className="w-full max-w-sm">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold border border-slate-250 dark:border-slate-800 text-slate-600 dark:text-slate-400 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors bg-white dark:bg-slate-900/10"
        >
          <Clock className="w-4 h-4" />
          {showSettings ? 'Hide Timer Settings' : 'Configure Custom Intervals'}
        </button>

        {showSettings && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm"
          >
            <form onSubmit={handleApplySettings} className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                {/* Work interval */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-500 block">Focus (Mins)</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={workDuration}
                    onChange={(e) => setWorkDuration(Number(e.target.value))}
                    className="w-full text-center py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none"
                  />
                </div>
                {/* Short break */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-500 block">Short Break</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={shortBreakDuration}
                    onChange={(e) => setShortBreakDuration(Number(e.target.value))}
                    className="w-full text-center py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none"
                  />
                </div>
                {/* Long break */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-500 block">Long Break</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={longBreakDuration}
                    onChange={(e) => setLongBreakDuration(Number(e.target.value))}
                    className="w-full text-center py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-slate-900 dark:bg-slate-850 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                Apply Custom Times
              </button>
            </form>
          </motion.div>
        )}
      </div>

    </div>
  );
};
