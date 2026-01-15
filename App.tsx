
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, X, Sparkles, Moon, Sun, CalendarDays } from 'lucide-react';
import { Reminder, Category, DayInsight } from './types';
import { MONTH_NAMES, DAY_NAMES, CATEGORY_COLORS } from './constants';
import AbstractDot from './components/AbstractDot';
import { categorizeInput, generateDaySummary } from './services/geminiService';

type ViewMode = 'month' | 'year';
type Theme = 'dark' | 'light';

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('dotmind_theme');
    return (saved as Theme) || 'dark';
  });
  
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem('dotmind_reminders');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [selectedDate, setSelectedDate] = useState<string | null>(new Date().toISOString().split('T')[0]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [loadingCategory, setLoadingCategory] = useState(false);
  const [dayInsights, setDayInsights] = useState<Record<string, DayInsight>>({});

  useEffect(() => {
    localStorage.setItem('dotmind_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('dotmind_theme', theme);
    const body = document.body;
    if (theme === 'dark') {
      body.classList.remove('bg-[#f8f9fa]', 'text-[#1a1a1a]');
      body.classList.add('bg-[#060606]', 'text-[#e5e5e5]');
    } else {
      body.classList.remove('bg-[#060606]', 'text-[#e5e5e5]');
      body.classList.add('bg-[#f8f9fa]', 'text-[#1a1a1a]');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const todayStr = new Date().toISOString().split('T')[0];
  const viewMonth = currentDate.getMonth();
  const viewYear = currentDate.getFullYear();

  const daysInMonth = useMemo(() => {
    const date = new Date(viewYear, viewMonth, 1);
    const days = [];
    const firstDay = date.getDay();
    for (let i = 0; i < firstDay; i++) days.push(null);
    const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
    for (let i = 1; i <= lastDay; i++) {
      days.push(new Date(viewYear, viewMonth, i).toISOString().split('T')[0]);
    }
    return days;
  }, [viewMonth, viewYear]);

  const daysInYear = useMemo(() => {
    const months = [];
    let globalDayIndex = 0;
    for (let m = 0; m < 12; m++) {
      const monthDays = [];
      const firstDay = new Date(viewYear, m, 1).getDay();
      for (let i = 0; i < firstDay; i++) monthDays.push({ date: null, globalIndex: -1 });
      const daysCount = new Date(viewYear, m + 1, 0).getDate();
      for (let d = 1; d <= daysCount; d++) {
        monthDays.push({ 
          date: new Date(viewYear, m, d).toISOString().split('T')[0],
          globalIndex: globalDayIndex++
        });
      }
      months.push({ name: MONTH_NAMES[m], days: monthDays, monthIndex: m });
    }
    return months;
  }, [viewYear]);

  const changeMonth = (offset: number) => {
    const newDate = new Date(viewYear, viewMonth + offset, 1);
    setCurrentDate(newDate);
  };

  const jumpToMonth = (monthIndex: number) => {
    setCurrentDate(new Date(viewYear, monthIndex, 1));
    setViewMode('month');
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !selectedDate) return;

    setLoadingCategory(true);
    const category = await categorizeInput(newTitle);
    
    const newReminder: Reminder = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTitle,
      description: '',
      date: selectedDate,
      category: category as Category,
    };

    const updated = [...reminders, newReminder];
    setReminders(updated);
    setNewTitle('');
    setIsAdding(false);
    setLoadingCategory(false);

    const dayReminders = updated.filter(r => r.date === selectedDate);
    const insight = await generateDaySummary(dayReminders);
    if (insight) {
      setDayInsights(prev => ({ ...prev, [selectedDate]: insight }));
    }
  };

  const deleteReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const selectedDayReminders = reminders.filter(r => r.date === selectedDate);

  const getDayColor = (dateStr: string) => {
    const dayReminders = reminders.filter(r => r.date === dateStr);
    if (dayReminders.length > 0) {
      return CATEGORY_COLORS[dayReminders[0].category];
    }
    return theme === 'dark' ? '#262626' : '#e5e7eb';
  };

  const textPrimary = theme === 'dark' ? 'text-white' : 'text-neutral-900';
  const textSecondary = theme === 'dark' ? 'text-neutral-500' : 'text-neutral-400';
  const panelBg = theme === 'dark' ? 'bg-white/[0.03]' : 'bg-black/[0.03]';
  const panelBorder = theme === 'dark' ? 'border-white/5' : 'border-black/5';

  return (
    <div className={`min-h-screen flex flex-col items-center justify-start p-4 md:p-8 pt-12`}>
      <header className="w-full max-w-6xl flex flex-col md:flex-row justify-between items-center mb-16 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1 }}
        >
          <h1 className={`text-4xl font-display font-light tracking-[0.4em] ${textPrimary}`}>DOTMIND</h1>
          <p className={`${textSecondary} text-[10px] tracking-[0.5em] mt-3 uppercase font-medium`}>The Abstract Chronicle</p>
        </motion.div>
        
        <div className="flex items-center gap-6">
          <div className={`flex items-center glass-panel rounded-full p-1.5 gap-1 relative overflow-hidden ${panelBg} ${panelBorder} border`}>
            <motion.div 
              layout
              className={`absolute h-[calc(100%-12px)] rounded-full z-0 top-[6px] shadow-sm ${theme === 'dark' ? 'bg-white' : 'bg-neutral-900'}`}
              animate={{ 
                left: viewMode === 'month' ? 6 : '52%',
                width: '45%'
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
            <button 
              onClick={() => setViewMode('month')}
              className={`relative z-10 px-8 py-2 rounded-full text-[10px] tracking-widest transition-colors duration-500 font-bold ${viewMode === 'month' ? (theme === 'dark' ? 'text-black' : 'text-white') : textSecondary}`}
            >
              MONTH
            </button>
            <button 
              onClick={() => setViewMode('year')}
              className={`relative z-10 px-8 py-2 rounded-full text-[10px] tracking-widest transition-colors duration-500 font-bold ${viewMode === 'year' ? (theme === 'dark' ? 'text-black' : 'text-white') : textSecondary}`}
            >
              YEAR
            </button>
          </div>

          <motion.button
            whileHover={{ scale: 1.1, rotate: 15 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className={`p-4 rounded-full glass-panel border shadow-sm ${panelBg} ${panelBorder} ${textPrimary}`}
          >
            {theme === 'dark' ? <Sun size={20} strokeWidth={1.5} /> : <Moon size={20} strokeWidth={1.5} />}
          </motion.button>
        </div>

        <div className="flex items-center gap-8">
          <button onClick={() => changeMonth(-1)} className={`${textSecondary} hover:text-indigo-500 transition-colors duration-300`}><ChevronLeft size={22}/></button>
          <AnimatePresence mode="wait">
            <motion.h2 
              key={viewMode === 'month' ? `${viewMonth}-${viewYear}` : viewYear}
              initial={{ opacity: 0, filter: 'blur(8px)', y: 5 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              exit={{ opacity: 0, filter: 'blur(8px)', y: -5 }}
              className={`text-2xl font-display font-light min-w-[200px] text-center ${theme === 'dark' ? 'text-neutral-200' : 'text-neutral-800'}`}
            >
              {viewMode === 'month' ? `${MONTH_NAMES[viewMonth]} ${viewYear}` : viewYear}
            </motion.h2>
          </AnimatePresence>
          <button onClick={() => changeMonth(1)} className={`${textSecondary} hover:text-indigo-500 transition-colors duration-300`}><ChevronRight size={22}/></button>
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
        <div className="lg:col-span-8 overflow-hidden min-h-[600px]">
          <AnimatePresence mode="wait">
            {viewMode === 'month' ? (
              <motion.div 
                key="month-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-7 gap-4"
              >
                {DAY_NAMES.map(d => (
                  <div key={d} className={`h-10 flex items-center justify-center text-[10px] font-bold tracking-widest ${textSecondary}`}>
                    {d}
                  </div>
                ))}
                {daysInMonth.map((dateStr, idx) => {
                  if (!dateStr) return <div key={`empty-${idx}`} className="h-28" />;
                  const dayReminders = reminders.filter(r => r.date === dateStr);
                  const isToday = todayStr === dateStr;
                  const isSelected = selectedDate === dateStr;
                  const isPast = dateStr <= todayStr;
                  const day = dateStr.split('-')[2];

                  return (
                    <motion.button
                      key={dateStr}
                      whileHover={{ y: -5, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedDate(dateStr)}
                      className={`
                        relative h-28 rounded-3xl glass-panel transition-all duration-500 flex flex-col items-center justify-center gap-1 border
                        ${isSelected ? (theme === 'dark' ? 'border-neutral-400 bg-white/10' : 'border-neutral-500 bg-black/[0.05]') : panelBorder}
                        ${isToday ? 'ring-1 ring-indigo-500/50' : ''}
                        ${!isPast ? 'opacity-30' : 'opacity-100'}
                        ${panelBg}
                      `}
                    >
                      <span className={`text-[10px] absolute top-4 right-5 font-medium ${isSelected ? textPrimary : textSecondary}`}>
                        {day}
                      </span>
                      {isToday && <div className="absolute top-4 left-5 w-1 h-1 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_8px_#6366f1]" />}
                      
                      <div className="flex flex-wrap gap-2 justify-center px-3">
                        {dayReminders.slice(0, 3).map(r => (
                          <AbstractDot 
                            key={r.id} 
                            color={CATEGORY_COLORS[r.category]} 
                            size="sm" 
                          />
                        ))}
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div 
                key="year-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-3 gap-x-12 gap-y-16"
              >
                {daysInYear.map((month, mIdx) => (
                  <motion.div 
                    key={month.name} 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: mIdx * 0.08, duration: 0.6 }}
                    className="flex flex-col gap-5"
                  >
                    <motion.button 
                      whileHover={{ x: 5 }}
                      onClick={() => jumpToMonth(month.monthIndex)}
                      className="flex justify-between items-baseline border-b border-black/[0.03] dark:border-white/[0.03] pb-2 group transition-all"
                    >
                      <h4 className={`text-[10px] tracking-[0.4em] font-bold uppercase ${textSecondary} group-hover:text-indigo-500`}>{month.name}</h4>
                      <span className="text-[8px] text-neutral-600 dark:text-neutral-700 tracking-widest">{viewYear}</span>
                    </motion.button>
                    <div className="grid grid-cols-7 gap-2.5">
                      {month.days.map((dayData, dIdx) => {
                        const { date: dateStr, globalIndex } = dayData;
                        if (!dateStr) return <div key={`y-empty-${mIdx}-${dIdx}`} className="w-2.5 h-2.5" />;

                        const isPast = dateStr < todayStr;
                        const isToday = dateStr === todayStr;
                        const isFuture = dateStr > todayStr;
                        const isSelected = selectedDate === dateStr;
                        
                        const color = getDayColor(dateStr);
                        const isNeutral = (color === '#262626' || color === '#e5e7eb');
                        
                        // Refined Temporal Opacity Logic
                        let opacity = 1;
                        if (isToday) opacity = 1;
                        else if (isPast) opacity = isNeutral ? 0.4 : 0.85;
                        else if (isFuture) opacity = isNeutral ? 0.06 : 0.25;

                        return (
                          <motion.button
                            key={dateStr}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ 
                              delay: (globalIndex * 0.001) + (mIdx * 0.01),
                              type: "spring",
                              stiffness: 260,
                              damping: 20
                            }}
                            whileHover={{ scale: 2.5, zIndex: 10, opacity: 1 }}
                            onClick={() => setSelectedDate(dateStr)}
                            className={`
                              w-2.5 h-2.5 rounded-full relative transition-all duration-300
                              ${isSelected ? `ring-2 ${theme === 'dark' ? 'ring-white' : 'ring-black'} ring-offset-2 ${theme === 'dark' ? 'ring-offset-black' : 'ring-offset-white'}` : ''}
                              ${isToday ? 'active-pulse' : ''}
                            `}
                            style={{ 
                              backgroundColor: color,
                              opacity: opacity,
                              boxShadow: !isNeutral && (isPast || isToday) ? `0 0 10px ${color}88` : 'none'
                            }}
                          />
                        );
                      })}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-8 sticky top-12">
          <motion.div 
            layout
            className={`glass-panel p-10 rounded-[2.5rem] min-h-[550px] flex flex-col relative overflow-hidden border shadow-xl ${panelBg} ${panelBorder}`}
          >
            {selectedDate ? (
              <>
                <div className="flex justify-between items-start mb-10 relative z-10">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                      <motion.h3 
                        key={selectedDate}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`text-base font-medium tracking-widest uppercase ${theme === 'dark' ? 'text-neutral-200' : 'text-neutral-800'}`}
                      >
                        {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                      </motion.h3>
                      {viewMode === 'year' && (
                        <motion.button
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          whileHover={{ scale: 1.1, color: '#6366f1' }}
                          onClick={() => {
                            const date = new Date(selectedDate);
                            setCurrentDate(date);
                            setViewMode('month');
                          }}
                          title="Open in Month View"
                          className={`${textSecondary} hover:text-indigo-500 transition-colors`}
                        >
                          <CalendarDays size={18} />
                        </motion.button>
                      )}
                    </div>
                    <AnimatePresence>
                      {dayInsights[selectedDate] && (
                        <motion.p 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="text-neutral-500 text-[11px] italic mt-1 leading-relaxed flex items-start gap-2 max-w-[240px]"
                        >
                          <Sparkles size={14} className="text-indigo-400 shrink-0 mt-0.5" />
                          <span>"{dayInsights[selectedDate].abstractMood}"</span>
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsAdding(true)}
                    className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all shadow-sm ${theme === 'dark' ? 'border-neutral-800 text-neutral-400 hover:text-white bg-white/5' : 'border-neutral-200 text-neutral-500 hover:text-neutral-900 bg-black/5'}`}
                  >
                    <Plus size={24} strokeWidth={1.5} />
                  </motion.button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-5 pr-3 custom-scroll">
                  <AnimatePresence mode="popLayout">
                    {selectedDayReminders.length > 0 ? (
                      selectedDayReminders.map(r => (
                        <motion.div 
                          key={r.id} 
                          layout
                          initial={{ opacity: 0, filter: 'blur(5px)', y: 10 }}
                          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className={`group flex items-center gap-5 p-5 rounded-[1.5rem] transition-all border ${theme === 'dark' ? 'bg-white/[0.02] border-transparent hover:border-white/10 hover:bg-white/[0.04]' : 'bg-black/[0.02] border-transparent hover:border-black/5 hover:bg-black/[0.04]'}`}
                        >
                          <AbstractDot color={CATEGORY_COLORS[r.category]} size="md" />
                          <div className="flex-1">
                            <p className={`text-sm font-light tracking-wide leading-snug ${textPrimary}`}>{r.title}</p>
                            <p className="text-[10px] text-neutral-500 uppercase tracking-widest mt-1.5 font-bold">{r.category}</p>
                          </div>
                          <button 
                            onClick={() => deleteReminder(r.id)}
                            className="text-neutral-400 opacity-0 group-hover:opacity-100 hover:text-rose-500 transition-all p-1"
                          >
                            <X size={18} strokeWidth={1.5} />
                          </button>
                        </motion.div>
                      ))
                    ) : (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center h-full text-center py-24"
                      >
                        <AbstractDot color={theme === 'dark' ? '#222' : '#eee'} size="lg" pulse />
                        <p className={`text-[10px] mt-8 tracking-[0.5em] uppercase font-bold ${textSecondary}`}>Untouched Space</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <AnimatePresence>
                  {isAdding && (
                    <motion.form 
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      onSubmit={handleAddReminder} 
                      className={`mt-8 pt-8 border-t ${theme === 'dark' ? 'border-white/10' : 'border-black/5'}`}
                    >
                      <input 
                        autoFocus
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Define this point in time..."
                        className={`w-full bg-transparent border-none outline-none text-sm mb-6 font-light tracking-wide ${textPrimary} ${theme === 'dark' ? 'placeholder:text-neutral-700' : 'placeholder:text-neutral-400'}`}
                      />
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          {loadingCategory && (
                            <div className="flex gap-1.5">
                              <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1 h-1 bg-indigo-500 rounded-full" />
                              <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1 h-1 bg-indigo-500 rounded-full" />
                              <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1 h-1 bg-indigo-500 rounded-full" />
                            </div>
                          )}
                          <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">
                            {loadingCategory ? 'AI Dreaming' : 'Press Enter'}
                          </span>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => setIsAdding(false)} 
                          className="text-[10px] text-neutral-500 hover:text-indigo-500 uppercase tracking-widest transition-colors font-bold"
                        >
                          Cancel
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <AbstractDot color={theme === 'dark' ? '#1a1a1a' : '#f0f0f0'} size="xl" pulse />
                <p className={`${textSecondary} text-xs font-light tracking-[0.3em] mt-10 uppercase`}>
                  Select a pulse in the void
                </p>
              </div>
            )}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className={`glass-panel p-8 rounded-3xl border shadow-md ${panelBg} ${panelBorder}`}
          >
            <h4 className={`text-[10px] font-bold tracking-[0.4em] uppercase mb-6 ${textSecondary}`}>Vibe Spectrum</h4>
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
                <div key={cat} className="flex items-center gap-3 group">
                  <AbstractDot color={color} size="sm" />
                  <span className={`text-[9px] tracking-widest uppercase font-bold transition-colors ${textSecondary} group-hover:text-indigo-400`}>{cat}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>

      <footer className={`mt-24 mb-12 text-[10px] tracking-[0.8em] uppercase text-center w-full border-t pt-12 ${theme === 'dark' ? 'border-white/[0.03] text-neutral-800' : 'border-black/[0.03] text-neutral-400'}`}>
        Observation cycle {viewYear} • DotMind Abstract Intelligence
      </footer>
    </div>
  );
};

export default App;
