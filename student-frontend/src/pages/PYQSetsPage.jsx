
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import api from '../services/api';
import { BookOpen, Clock, FileText, ChevronRight, AlertCircle } from 'lucide-react';

const PYQSetsPage = () => {
    const navigate = useNavigate();
    const [sets, setSets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('jee'); // jee, neet, wbjee

    useEffect(() => {
        fetchSets();
    }, [activeTab]);

    const fetchSets = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/pyq-sets?examType=${activeTab}`);
            if (res.data.success) {
                setSets(res.data.data);
            }
        } catch (error) {
            console.error('Error fetching sets:', error);
        } finally {
            setLoading(false);
        }
    };

    const startTest = (setId) => {
        navigate(`/practice/attempt/${setId}?mode=pyq-set`);
    };

    return (
        <div className="min-h-screen bg-slate-50 pt-20 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">Previous Year Papers</h1>
                    <p className="mt-2 text-slate-600">Practice with authentic exam questions from past years.</p>
                </div>

                {/* Tabs */}
                <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-fit mb-8">
                    {['jee', 'neet', 'wbjee'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 capitalize
                ${activeTab === tab
                                    ? 'bg-white text-indigo-600 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
                        >
                            {tab === 'jee' ? 'JEE Mains' : tab.toUpperCase()}
                        </button>
                    ))}
                </div>

                {/* Content */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="h-48 bg-slate-100 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : sets.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 rounded-3xl border border-slate-100">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <BookOpen className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900">No papers found</h3>
                        <p className="text-slate-500 mt-1">Check back later for {activeTab.toUpperCase()} papers.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {sets.map((set) => (
                            <div
                                key={set._id}
                                className="group bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-xl hover:border-indigo-100 transition-all duration-300 cursor-pointer"
                                onClick={() => startTest(set._id)}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center group-hover:bg-indigo-600 group-hover:scale-110 transition-all duration-300">
                                        <span className="font-bold text-indigo-600 group-hover:text-white transition-colors">
                                            {set.year}
                                        </span>
                                    </div>
                                    {set.totalQuestions < 10 && (
                                        <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" /> Partial
                                        </span>
                                    )}
                                </div>

                                <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">
                                    {set.name}
                                </h3>

                                <div className="space-y-2 mb-6">
                                    <div className="flex items-center text-sm text-slate-500">
                                        <FileText className="w-4 h-4 mr-2" />
                                        {set.totalQuestions} Questions
                                    </div>
                                    <div className="flex items-center text-sm text-slate-500">
                                        <Clock className="w-4 h-4 mr-2" />
                                        {set.durationMinutes} Minutes
                                    </div>
                                </div>

                                <button className="w-full py-2.5 bg-slate-50 text-slate-600 font-medium rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all flex items-center justify-center gap-2">
                                    Start Paper
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PYQSetsPage;
