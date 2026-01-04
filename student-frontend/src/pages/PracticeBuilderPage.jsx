import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  Target,
  BookOpen,
  Clock,
  CheckCircle2,
  Zap,
  Atom,
  FlaskConical,
  Calculator,
  Dna,
  ChevronRight,
  ChevronDown,
  Loader2,
  Cpu,
  ShieldCheck,
  BrainCircuit,
  Settings2,
  GraduationCap
} from 'lucide-react';
import api from '../services/api';
import { syllabusData, examTypes, getSubjectsForExam, getChaptersForSubject } from '../data/syllabusData';

const PracticeBuilderPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    examType: 'jee',
    classLevel: '12', // For boards
    subjects: [],
    chapters: {},  // { physics: ['Chapter 1', ...], chemistry: [...] }
    difficulty: 'mixed',
    numQuestions: 15,
    duration: 60,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedSubject, setExpandedSubject] = useState(null);

  // Get available subjects based on exam type and class
  const availableSubjects = formData.examType === 'boards'
    ? getSubjectsForExam('boards', formData.classLevel)
    : getSubjectsForExam(formData.examType);

  // Reset subjects and chapters when exam type changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      subjects: [],
      chapters: {}
    }));
    setExpandedSubject(null);
  }, [formData.examType, formData.classLevel]);

  const handleExamChange = (exam) => {
    setFormData(prev => ({
      ...prev,
      examType: exam,
      classLevel: exam === 'boards' ? '12' : prev.classLevel,
      subjects: [],
      chapters: {}
    }));
  };

  const handleSubjectToggle = (subject) => {
    setFormData(prev => {
      const isSelected = prev.subjects.includes(subject);
      const newSubjects = isSelected
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject];

      // Remove chapters for deselected subject
      const newChapters = { ...prev.chapters };
      if (isSelected) {
        delete newChapters[subject];
      }

      return { ...prev, subjects: newSubjects, chapters: newChapters };
    });
  };

  const handleChapterToggle = (subject, chapter) => {
    setFormData(prev => {
      const subjectChapters = prev.chapters[subject] || [];
      const newSubjectChapters = subjectChapters.includes(chapter)
        ? subjectChapters.filter(c => c !== chapter)
        : [...subjectChapters, chapter];

      return {
        ...prev,
        chapters: {
          ...prev.chapters,
          [subject]: newSubjectChapters
        }
      };
    });
  };

  const selectAllChapters = (subject) => {
    const allChapters = formData.examType === 'boards'
      ? getChaptersForSubject('boards', subject, formData.classLevel)
      : getChaptersForSubject(formData.examType, subject);

    setFormData(prev => ({
      ...prev,
      chapters: {
        ...prev.chapters,
        [subject]: allChapters
      }
    }));
  };

  const clearChapters = (subject) => {
    setFormData(prev => ({
      ...prev,
      chapters: {
        ...prev.chapters,
        [subject]: []
      }
    }));
  };

  const handleGenerateTest = async () => {
    if (formData.numQuestions < 15) {
      setError('Minimum 15 questions required for a test');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Flatten chapters for API
      const allChapters = Object.values(formData.chapters).flat();

      const payload = {
        examType: formData.examType,
        subjects: formData.subjects,
        chapters: allChapters.length > 0 ? allChapters : undefined,
        difficulty: formData.difficulty,
        numQuestions: formData.numQuestions,
        duration: formData.duration,
        classLevel: formData.examType === 'boards' ? formData.classLevel : undefined
      };

      const response = await api.post('/practice/generate', payload);
      const practiceId = response.data.test._id;
      navigate(`/practice-attempt/${practiceId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate practice test');
    } finally {
      setLoading(false);
    }
  };

  const SubjectIcon = ({ subject }) => {
    const icons = {
      physics: <Atom size={20} />,
      chemistry: <FlaskConical size={20} />,
      mathematics: <Calculator size={20} />,
      biology: <Dna size={20} />,
    };
    return icons[subject.toLowerCase()] || <BookOpen size={20} />;
  };

  const getChaptersForCurrentSubject = (subject) => {
    return formData.examType === 'boards'
      ? getChaptersForSubject('boards', subject, formData.classLevel)
      : getChaptersForSubject(formData.examType, subject);
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-6 lg:px-8 bg-slate-50 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-100/30 rounded-full blur-3xl -mr-64 -mt-64"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-100/30 rounded-full blur-3xl -ml-48 -mb-48"></div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Navigation */}
        <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold mb-10 transition-colors group w-fit">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Dashboard
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8 mb-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-widest mb-6 border border-indigo-100">
              <Cpu size={14} fill="currentColor" />
              AI-Powered Practice
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-4">
              Practice <span className="text-indigo-600">Architect</span>
            </h1>
            <p className="text-slate-500 font-medium text-lg leading-relaxed">
              Build customized practice sessions from official syllabi - CBSE, JEE, NEET, or WBJEE.
            </p>
          </div>
        </div>

        {/* Builder Sections */}
        <div className="space-y-8">

          {/* Step 1: Exam Type */}
          <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
                <Target size={20} />
              </div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Select Exam Type</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {examTypes.map((exam) => (
                <button
                  key={exam.id}
                  onClick={() => handleExamChange(exam.id)}
                  className={`group relative p-6 rounded-[2rem] border-2 transition-all duration-300 text-center ${formData.examType === exam.id
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-lg shadow-indigo-50'
                    : 'border-slate-50 bg-slate-50 hover:border-slate-200'
                    }`}
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 transition-all ${formData.examType === exam.id ? 'bg-indigo-600 text-white' : 'bg-white text-slate-400 shadow-sm'
                    }`}>
                    <BrainCircuit size={24} />
                  </div>
                  <p className={`text-sm font-black uppercase tracking-wide ${formData.examType === exam.id ? 'text-indigo-900' : 'text-slate-500'
                    }`}>{exam.label}</p>
                  <p className="text-[10px] font-medium text-slate-400 mt-1">{exam.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Class Selection (Only for Boards) */}
          {formData.examType === 'boards' && (
            <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                  <GraduationCap size={20} />
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Select Class</h3>
              </div>
              <div className="flex flex-wrap gap-4">
                {['9', '10', '11', '12'].map((cls) => (
                  <button
                    key={cls}
                    onClick={() => setFormData(prev => ({ ...prev, classLevel: cls, subjects: [], chapters: {} }))}
                    className={`px-8 py-4 rounded-2xl font-black text-lg border-2 transition-all ${formData.classLevel === cls
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700 shadow-lg shadow-emerald-50'
                      : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                      }`}
                  >
                    Class {cls}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Subject & Chapter Selection */}
          <div className="bg-indigo-600 rounded-[3rem] p-10 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,#ffffff15,transparent)]"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-xl font-black tracking-tight">Subjects & Chapters</h3>
                <BookOpen size={24} />
              </div>

              <div className="space-y-4">
                {availableSubjects.map((subject) => {
                  const isSelected = formData.subjects.includes(subject);
                  const chapters = getChaptersForCurrentSubject(subject);
                  const selectedChapters = formData.chapters[subject] || [];
                  const isExpanded = expandedSubject === subject;

                  return (
                    <div key={subject} className="bg-white/10 rounded-[2rem] backdrop-blur-md border border-white/20 overflow-hidden">
                      {/* Subject Header */}
                      <div
                        className={`flex items-center justify-between p-6 cursor-pointer transition-all ${isSelected ? 'bg-white/10' : 'hover:bg-white/5'
                          }`}
                        onClick={() => handleSubjectToggle(subject)}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isSelected ? 'bg-white text-indigo-600' : 'bg-white/10 text-white'
                            }`}>
                            <SubjectIcon subject={subject} />
                          </div>
                          <div>
                            <span className="font-black capitalize text-lg">{subject}</span>
                            {isSelected && selectedChapters.length > 0 && (
                              <p className="text-[10px] font-bold text-white/60 uppercase mt-1">
                                {selectedChapters.length} of {chapters.length} chapters selected
                              </p>
                            )}
                            {isSelected && selectedChapters.length === 0 && (
                              <p className="text-[10px] font-bold text-amber-300 uppercase mt-1">
                                All chapters (mixed)
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {isSelected && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedSubject(isExpanded ? null : subject);
                              }}
                              className="px-4 py-2 bg-white/20 rounded-xl text-xs font-bold hover:bg-white/30 transition-all flex items-center gap-2"
                            >
                              Chapters
                              <ChevronDown size={14} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            </button>
                          )}
                          {isSelected && <CheckCircle2 size={24} className="text-emerald-400" />}
                        </div>
                      </div>

                      {/* Chapter Selection (Expandable) */}
                      {isSelected && isExpanded && (
                        <div className="px-6 pb-6 bg-white/5">
                          <div className="flex items-center justify-between mb-4 pt-4 border-t border-white/10">
                            <span className="text-xs font-bold text-white/60 uppercase tracking-widest">
                              Select Chapters (leave empty for all)
                            </span>
                            <div className="flex gap-2">
                              <button
                                onClick={() => selectAllChapters(subject)}
                                className="px-3 py-1 bg-white/20 rounded-lg text-[10px] font-bold hover:bg-white/30"
                              >
                                Select All
                              </button>
                              <button
                                onClick={() => clearChapters(subject)}
                                className="px-3 py-1 bg-white/10 rounded-lg text-[10px] font-bold hover:bg-white/20"
                              >
                                Clear
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-2">
                            {chapters.map((chapter) => (
                              <button
                                key={chapter}
                                onClick={() => handleChapterToggle(subject, chapter)}
                                className={`text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${selectedChapters.includes(chapter)
                                  ? 'bg-white text-indigo-600'
                                  : 'bg-white/10 text-white/80 hover:bg-white/20'
                                  }`}
                              >
                                {chapter}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step 4: Difficulty */}
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Difficulty</h3>
                <Settings2 className="text-slate-400" size={24} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {['Easy', 'Medium', 'Hard', 'Mixed'].map((level) => (
                  <button
                    key={level}
                    onClick={() => setFormData({ ...formData, difficulty: level.toLowerCase() })}
                    className={`flex items-center justify-center p-5 rounded-2xl border-2 transition-all font-bold ${formData.difficulty === level.toLowerCase()
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-md'
                      : 'border-slate-50 bg-slate-50 text-slate-500 hover:bg-white hover:border-slate-200'
                      }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Questions & Duration */}
            <div className="space-y-6">
              <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-black text-slate-900">Questions</h3>
                  <span className="text-2xl font-black text-indigo-600">{formData.numQuestions}</span>
                </div>
                <input
                  type="range" min="15" max="90" step="5"
                  value={formData.numQuestions}
                  onChange={(e) => setFormData({ ...formData, numQuestions: Number(e.target.value) })}
                  className="w-full accent-indigo-600 h-2 bg-slate-100 rounded-full"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase mt-3">
                  <span>15</span>
                  <span>90</span>
                </div>
              </div>

              <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-black text-slate-900">Duration</h3>
                  <span className="text-2xl font-black text-indigo-600">{formData.duration} <span className="text-sm">min</span></span>
                </div>
                <input
                  type="range" min="10" max="120" step="10"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                  className="w-full accent-indigo-600 h-2 bg-slate-100 rounded-full"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase mt-3">
                  <span>10 min</span>
                  <span>120 min</span>
                </div>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-rose-600 font-medium">
              {error}
            </div>
          )}

          {/* Generate Button */}
          <div className="bg-indigo-600 rounded-[3rem] p-10 md:p-14 relative overflow-hidden shadow-2xl shadow-indigo-200">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/10 rounded-full blur-3xl -mr-64 -mt-64"></div>

            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
              <div className="text-center lg:text-left">
                <h3 className="text-3xl font-black text-white mb-4 tracking-tight">Ready to Practice?</h3>
                <p className="text-indigo-100/70 font-medium max-w-lg">
                  {formData.subjects.length > 0
                    ? `${formData.numQuestions} questions from ${formData.subjects.join(', ')} • ${formData.difficulty} difficulty`
                    : 'Select subjects to continue'
                  }
                </p>
              </div>

              <button
                onClick={handleGenerateTest}
                disabled={loading || formData.subjects.length === 0}
                className="relative py-6 px-12 rounded-[2rem] bg-white text-indigo-600 font-black text-xl shadow-2xl transition-all active:scale-95 disabled:opacity-50 min-w-[280px] flex items-center justify-center gap-4 hover:shadow-xl"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={24} />
                    Generating...
                  </>
                ) : (
                  <>
                    Start Practice
                    <ChevronRight size={24} />
                  </>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PracticeBuilderPage;