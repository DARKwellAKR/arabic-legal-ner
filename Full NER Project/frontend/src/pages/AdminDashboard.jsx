import { useState, useEffect, useCallback, useRef } from 'react';
import notificationSound from '../assets/notification.mp3';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { FiUsers, FiSearch, FiActivity, FiMessageSquare, FiShield, FiRefreshCw } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

import AdminOverviewTab from '../components/Admin/AdminOverviewTab';
import AdminUsersTab from '../components/Admin/AdminUsersTab';
import AdminFeedbackTab from '../components/Admin/AdminFeedbackTab';
import AdminSearchTab from '../components/Admin/AdminSearchTab';

export default function AdminDashboard() {
    const location = useLocation();
    const { t } = useTranslation();
    const { user: currentUser } = useAuth();
    const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'overview');
    const [error, setError] = useState(null);

    // Users
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [usersLoading, setUsersLoading] = useState(true);
    const [usersPage, setUsersPage] = useState(1);
    const [editingUser, setEditingUser] = useState(null);
    const [editForm, setEditForm] = useState({ email: '', role: '' });

    // Stats
    const [stats, setStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(true);

    // Feedback
    const [feedbackItems, setFeedbackItems] = useState([]);
    const [feedbackLoading, setFeedbackLoading] = useState(false);
    const [pendingCount, setPendingCount] = useState(0);
    const [feedbackPage, setFeedbackPage] = useState(location.state?.feedbackPage || 1);
    const [feedbackFilter, setFeedbackFilter] = useState(location.state?.feedbackFilter || '');
    const [feedbackTotalPages, setFeedbackTotalPages] = useState(1);

    // Search
    const [searchQuery, setSearchQuery] = useState('');
    const [searchType, setSearchType] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [searchDone, setSearchDone] = useState(false);

    // Audio ref
    const audioRef = useRef(new Audio(notificationSound));
    const previousPendingRef = useRef(null);

    useEffect(() => {
        const checkNewFeedback = async () => {
            try {
                const res = await api.get('/feedback/count');
                if (res.data.success) {
                    const newCount = res.data.pendingCount;
                    if (previousPendingRef.current !== null && newCount > previousPendingRef.current) {
                        const playPromise = audioRef.current.play();
                        if (playPromise !== undefined) {
                            playPromise.catch(e => console.log('Audio autoplay blocked:', e));
                        }
                    }
                    previousPendingRef.current = newCount;
                    setPendingCount(newCount);
                }
            } catch (err) { }
        };

        const intervalId = setInterval(checkNewFeedback, 30000);
        return () => clearInterval(intervalId);
    }, []);

    const fetchUsers = useCallback(async () => {
        try {
            setUsersLoading(true);
            const res = await api.get('/admin/users');
            if (res.data.success) setUsers(res.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load users');
        } finally { setUsersLoading(false); }
    }, []);

    const fetchStats = useCallback(async () => {
        try {
            setStatsLoading(true);
            const res = await api.get('/admin/stats');
            if (res.data.success) setStats(res.data.data);
        } catch { } finally { setStatsLoading(false); }
    }, []);

    useEffect(() => { fetchUsers(); fetchStats(); }, [fetchUsers, fetchStats]);

    const fetchFeedback = useCallback(async () => {
        setFeedbackLoading(true);
        try {
            const params = `?page=${feedbackPage}${feedbackFilter ? '&status='+feedbackFilter : ''}`;
            const res = await api.get(`/feedback${params}`);
            if (res.data.success) {
                setFeedbackItems(res.data.data);
                setPendingCount(res.data.pendingCount);
                setFeedbackTotalPages(res.data.totalPages || 1);
                if (previousPendingRef.current === null) {
                    previousPendingRef.current = res.data.pendingCount;
                }
            }
        } catch { } finally { setFeedbackLoading(false); }
    }, [feedbackPage, feedbackFilter]);

    useEffect(() => { if (activeTab === 'feedback') fetchFeedback(); }, [activeTab, fetchFeedback]);

    // Handlers
    const handleReview = async (id, status, sendToTraining = false) => {
        try {
            await api.put(`/feedback/${id}/review`, { status, adminNote: '', sendToTraining });
            fetchFeedback();
        } catch { alert('Review failed'); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('admin.deleteConfirm'))) return;
        try {
            await api.delete(`/admin/users/${id}`);
            setUsers(u => u.filter(x => x._id !== id));
        } catch { alert(t('admin.deleteFailed')); }
    };

    const handleDeleteFeedback = async (id) => {
        if (!window.confirm(t('admin.deleteFeedbackConfirm') || 'Delete?')) return;
        try {
            await api.delete(`/feedback/${id}`);
            setFeedbackItems(p => p.filter(x => x._id !== id));
        } catch { alert('Delete failed'); }
    };

    const handleEditClick = (user) => {
        setEditingUser(user._id);
        setEditForm({ email: user.email, role: user.role });
    };

    const handleEditSave = async (id) => {
        try {
            const res = await api.put(`/admin/users/${id}`, editForm);
            if (res.data.success) {
                setUsers(u => u.map(x => x._id === id ? res.data.data : x));
                setEditingUser(null);
            }
        } catch { alert(t('admin.editFailed')); }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        setSearching(true);
        setSearchDone(false);
        try {
            const params = new URLSearchParams({ q: searchQuery });
            if (searchType) params.set('type', searchType);
            const res = await api.get(`/admin/search?${params}`);
            if (res.data.success) setSearchResults(res.data.data);
        } catch { setSearchResults([]); }
        finally { setSearching(false); setSearchDone(true); }
    };

    // Derived values
    const adminCount = users.filter(u => u.role !== 'user').length;
    const userCount = users.filter(u => u.role === 'user').length;
    const filteredUsers = users.filter(u =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
    );

    if (usersLoading && statsLoading) return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-blue-200 dark:border-blue-900/30 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-xs text-gray-400 dark:text-slate-500">{t('common.loading')}</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800">
                <div className="container mx-auto px-4 sm:px-6 lg:px-14 py-5 md:py-8">
                    <div className="flex items-center gap-2 mb-1">
                        <FiShield size={13} className="text-blue-600 dark:text-blue-400" />
                        <span className="text-xs font-semibold tracking-widest text-blue-600 dark:text-blue-400 uppercase">
                            {t('admin.permissions')}
                        </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1">
                                {t('admin.title')}
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-slate-400">{t('admin.subtitle')}</p>
                        </div>
                        <button onClick={() => { fetchUsers(); fetchStats(); }}
                            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-300 transition-colors">
                            <FiRefreshCw size={12} /> {t('admin.refresh')}
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-0 mt-6 border-b border-gray-100 dark:border-slate-800 -mb-[1px] overflow-x-auto">
                        {[
                            { key: 'overview', label: t('admin.tabOverview'), icon: FiActivity },
                            { key: 'users', label: t('admin.tabUsers'), icon: FiUsers },
                            { key: 'feedback', label: t('admin.tabFeedback'), icon: FiMessageSquare, badge: pendingCount },
                            { key: 'search', label: t('admin.tabSearch'), icon: FiSearch },
                        ].map(tab => (
                            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.key
                                    ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                                    : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-white'
                                    }`}>
                                <tab.icon size={12} /> {tab.label}
                                {tab.badge > 0 && (
                                    <span className="ml-1 inline-flex items-center justify-center w-4 h-4 text-[9px] font-bold bg-red-500 text-white rounded-full">
                                        {tab.badge > 9 ? '9+' : tab.badge}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-14 py-6">
                {activeTab === 'overview' && (
                    <AdminOverviewTab
                        stats={stats}
                        users={users}
                        adminCount={adminCount}
                        userCount={userCount}
                        statsLoading={statsLoading}
                    />
                )}
                {activeTab === 'users' && (
                    <AdminUsersTab
                        users={users}
                        stats={stats}
                        adminCount={adminCount}
                        userCount={userCount}
                        search={search}
                        setSearch={setSearch}
                        usersPage={usersPage}
                        setUsersPage={setUsersPage}
                        filteredUsers={filteredUsers}
                        editingUser={editingUser}
                        setEditingUser={setEditingUser}
                        editForm={editForm}
                        setEditForm={setEditForm}
                        handleEditSave={handleEditSave}
                        handleEditClick={handleEditClick}
                        handleDelete={handleDelete}
                        currentUser={currentUser}
                    />
                )}
                {activeTab === 'search' && (
                    <AdminSearchTab
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        searchType={searchType}
                        setSearchType={setSearchType}
                        searchResults={searchResults}
                        searching={searching}
                        searchDone={searchDone}
                        handleSearch={handleSearch}
                    />
                )}
                {activeTab === 'feedback' && (
                    <AdminFeedbackTab
                        feedbackItems={feedbackItems}
                        feedbackLoading={feedbackLoading}
                        pendingCount={pendingCount}
                        feedbackFilter={feedbackFilter}
                        setFeedbackFilter={setFeedbackFilter}
                        feedbackPage={feedbackPage}
                        setFeedbackPage={setFeedbackPage}
                        feedbackTotalPages={feedbackTotalPages}
                        handleReview={handleReview}
                        handleDeleteFeedback={handleDeleteFeedback}
                    />
                )}
            </div>
        </div>
    );
}
