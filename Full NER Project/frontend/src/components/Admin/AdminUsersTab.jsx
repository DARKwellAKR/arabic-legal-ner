import { useTranslation } from 'react-i18next';
import { FiUsers, FiUserCheck, FiUserX, FiFileText, FiShield, FiStar, FiCheck, FiX, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';

export default function AdminUsersTab({
    users,
    stats,
    adminCount,
    userCount,
    search,
    setSearch,
    usersPage,
    setUsersPage,
    filteredUsers,
    editingUser,
    setEditingUser,
    editForm,
    setEditForm,
    handleEditSave,
    handleEditClick,
    handleDelete,
    currentUser
}) {
    const { t } = useTranslation();

    const topStats = [
        { icon: FiUsers, label: t('admin.totalUsersLabel'), value: stats?.totalUsers ?? users.length, sub: t('admin.totalUsersSub'), color: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/20' },
        { icon: FiUserCheck, label: t('admin.adminsLabel'), value: stats?.adminCount ?? adminCount, sub: t('admin.adminsSub'), color: 'from-violet-500 to-violet-600', shadow: 'shadow-violet-500/20' },
        { icon: FiUserX, label: t('admin.regularUsersLabel'), value: stats?.userCount ?? userCount, sub: t('admin.regularUsersSub'), color: 'from-slate-500 to-slate-600', shadow: 'shadow-slate-500/20' },
        { icon: FiFileText, label: t('admin.totalAnnotations'), value: stats?.totalAnnotations ?? '-', sub: t('admin.savedTrainingData'), color: 'from-emerald-500 to-emerald-600', shadow: 'shadow-emerald-500/20' },
    ];

    return (
        <div className="space-y-5">
            <div className="grid sm:grid-cols-3 gap-4">
                {topStats.slice(0, 3).map((s, i) => (
                    <div key={i} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between">
                        <div>
                            <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">{s.sub}</p>
                            <p className="text-2xl font-bold font-display text-gray-900 dark:text-white">{s.value}</p>
                            <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{s.label}</p>
                        </div>
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} shadow-lg ${s.shadow} flex items-center justify-center shrink-0`}>
                            <s.icon size={18} className="text-white" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-800 gap-3">
                    <div className="flex items-center gap-2">
                        <FiUsers size={15} className="text-gray-500 dark:text-slate-400" />
                        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">{t('admin.users')}</h2>
                        <span className="text-xs bg-gray-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-gray-500">
                            {filteredUsers.length}/{users.length}
                        </span>
                    </div>
                    <div className="relative w-full sm:w-56">
                        <FiSearch size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input type="text" value={search} onChange={e => { setSearch(e.target.value); setUsersPage(1); }}
                            placeholder={t('admin.searchPlaceholder')}
                            className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-950 text-sm text-gray-900 dark:text-slate-300 placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                            dir="auto" />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full" dir="ltr">
                        <thead>
                            <tr className="bg-gray-50/50 dark:bg-slate-950/50 border-b border-gray-100 dark:border-slate-800">
                                {[t('admin.email'), t('admin.role'), t('admin.date'), t('admin.actions')].map((h, i) => (
                                    <th key={i} className={`px-5 py-3 text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider ${i === 3 ? 'text-center' : 'text-left'}`}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-slate-800/60">
                            {(() => {
                                const pageSize = 7;
                                const paginatedUsers = filteredUsers.slice((usersPage - 1) * pageSize, usersPage * pageSize);
                                return paginatedUsers.map((u) => (
                                    <tr key={u._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                        <td className="px-5 py-3.5">
                                            {editingUser === u._id ? (
                                                <input type="email" value={editForm.email}
                                                    onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                                                    className="w-full bg-white dark:bg-slate-950 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white rounded-lg px-3 py-1.5 text-sm focus:outline-none" dir="ltr" />
                                            ) : (
                                                <div>
                                                    {u.name && <p className="text-sm font-semibold text-gray-900 dark:text-white">{u.name}</p>}
                                                    <p className="text-xs text-gray-400 dark:text-slate-500 font-mono">{u.email}</p>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {editingUser === u._id ? (
                                                <select value={editForm.role} onChange={e => setEditForm({ ...editForm, role: e.target.value })}
                                                    className="bg-white dark:bg-slate-950 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white rounded-lg px-3 py-1.5 text-sm focus:outline-none">
                                                    <option value="user">{t('admin.userRole')}</option>
                                                    {currentUser?.role === 'super_admin' && (
                                                        <>
                                                            <option value="admin">{t('admin.adminRole')}</option>
                                                            <option value="super_admin">Super Admin</option>
                                                        </>
                                                    )}
                                                </select>
                                            ) : (
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${u.role === 'super_admin' ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800/50'
                                                    : u.role === 'admin' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50'
                                                        : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 border border-gray-200 dark:border-slate-700'
                                                    }`}>
                                                    {u.role === 'super_admin' && <FiStar size={10} />}
                                                    {u.role === 'admin' && <FiShield size={10} />}
                                                    {u.role === 'super_admin' ? 'Super Admin' : u.role === 'admin' ? t('admin.adminRole') : t('admin.userRole')}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-gray-400 dark:text-slate-500 font-mono">
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-center gap-1.5">
                                                {editingUser === u._id ? (
                                                    <>
                                                        <button onClick={() => handleEditSave(u._id)} className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-medium transition-colors">
                                                            <FiCheck size={11} /> {t('admin.save')}
                                                        </button>
                                                        <button onClick={() => setEditingUser(null)} className="flex items-center gap-1 px-2.5 py-1.5 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-400 rounded-lg text-xs font-medium transition-colors">
                                                            <FiX size={11} /> {t('admin.cancel')}
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        {(currentUser?.role === 'super_admin' || (currentUser?.role === 'admin' && u.role === 'user')) && (
                                                            <button onClick={() => handleEditClick(u)} className="flex items-center gap-1 px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 rounded-lg text-xs font-medium transition-colors">
                                                                <FiEdit2 size={11} /> {t('admin.edit')}
                                                            </button>
                                                        )}
                                                        {((currentUser?.role === 'super_admin' && u._id !== currentUser?._id && u._id !== currentUser?.id) || (currentUser?.role === 'admin' && u.role === 'user')) && (
                                                            <button onClick={() => handleDelete(u._id)} className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400 rounded-lg text-xs font-medium transition-colors">
                                                                <FiTrash2 size={11} /> {t('admin.delete')}
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ));
                            })()}
                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="px-5 py-16 text-center">
                                        <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3">
                                            <FiSearch size={18} className="text-gray-400 dark:text-slate-500" />
                                        </div>
                                        <p className="text-sm text-gray-500 dark:text-slate-400">
                                            {search ? t('admin.noResults') : t('admin.noUsers')}
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {Math.ceil(filteredUsers.length / 7) > 1 && (
                    <div className="px-6 flex items-center justify-center border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 gap-2">
                        <button
                            disabled={usersPage === 1}
                            onClick={() => setUsersPage(p => p - 1)}
                            className="text-gray-500 hover:text-blue-600 disabled:opacity-30 transition-colors font-medium text-sm mx-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                            &lt;
                        </button>
                        {Array.from({ length: Math.ceil(filteredUsers.length / 7) }).map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setUsersPage(i + 1)}
                                className={`w-6 h-6 flex items-center justify-center text-sm transition-colors ${usersPage === i + 1 ? 'text-black dark:text-white font-bold' : 'text-blue-500 hover:text-blue-700 hover:underline cursor-pointer'}`}
                            >
                                {i + 1}
                            </button>
                        ))}
                        <button
                            disabled={usersPage === Math.ceil(filteredUsers.length / 7)}
                            onClick={() => setUsersPage(p => p + 1)}
                            className="text-blue-500 hover:text-blue-600 disabled:text-gray-400 disabled:opacity-50 transition-colors font-medium text-sm mx-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                            <span className="hover:underline">{t('admin.next', 'Suivant')}</span> &gt;
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
