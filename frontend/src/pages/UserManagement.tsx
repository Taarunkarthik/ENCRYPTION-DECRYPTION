import { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { 
  Users, 
  Trash2, 
  Mail, 
  Shield, 
  Calendar,
  Search,
  AlertCircle,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import api, { adminService } from '../services/api';
import { getApiErrorMessage } from '../utils/apiError';
import { isAdminRole } from '../utils/roles';

interface UserProfile {
  id: string;
  email: string;
  role: string;
  created_at: string;
}

const UserManagement = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (!cancelled) setUsers(data || []);
      } catch (err) {
        console.error('Error fetching users:', err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void loadUsers();
    return () => { cancelled = true; };
  }, []);

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    
    setIsDeleting(userId);
    try {
      // Call backend to delete from auth.users using authenticated api service
      await api.delete(`/admin/users/${userId}`);

      setUsers((current) => current.filter(u => u.id !== userId));
      setStatusMessage({ type: 'success', text: 'User and all associated data removed successfully.' });
    } catch (err) {
      console.error('Error deleting user:', err);
      setStatusMessage({ type: 'error', text: getApiErrorMessage(err, 'Failed to delete user. Admin privileges required.') });
    } finally {
      setIsDeleting(null);
      setTimeout(() => setStatusMessage(null), 5000);
    }
  };

  const toggleUserRole = async (userId: string, currentRole: string) => {
    const newRole = isAdminRole(currentRole) ? 'user' : 'admin';
    setUpdatingRoleId(userId);
    setStatusMessage(null);
    try {
      const updated = await adminService.updateUserRole(userId, newRole);

      setUsers((current) => current.map(u => u.id === userId ? { ...u, role: updated.role } : u));
      setStatusMessage({ type: 'success', text: `User role updated to ${updated.role}.` });
    } catch (err) {
      console.error('Error updating role:', err);
      setStatusMessage({ type: 'error', text: getApiErrorMessage(err, 'Failed to update user role.') });
    } finally {
      setUpdatingRoleId(null);
      setTimeout(() => setStatusMessage(null), 5000);
    }
  };

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.role || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div>
            <h2 className="text-5xl font-black mb-4 tracking-tighter tech-font uppercase">User_Directory</h2>
            <p className="text-muted max-w-2xl font-bold uppercase text-[10px] tracking-widest">Manage platform access and user permissions. View, filter, and moderate accounts.</p>
          </div>
          
          <div className="border-sharp bg-card p-6 flex items-center gap-5 shadow-2xl shadow-blue-500/5">
            <div className="w-14 h-14 bg-blue-600/10 rounded-none flex items-center justify-center border border-blue-500/20">
              <Users className="w-7 h-7 text-blue-500" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">Active_Users</p>
              <p className="text-3xl font-black tech-font">{users.length}</p>
            </div>
          </div>
        </div>

        {statusMessage && (
          <div className={`mb-8 p-5 flex items-center gap-4 border animate-in slide-in-from-top-4 ${
            statusMessage.type === 'success' ? 'bg-blue-600/10 border-blue-500/30 text-blue-500' : 'bg-red-600/10 border-red-500/30 text-red-500'
          }`}>
            <div className={`p-2 ${statusMessage.type === 'success' ? 'bg-blue-600/20' : 'bg-red-600/20'}`}>
              {statusMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            </div>
            <span className="font-bold uppercase text-[10px] tracking-widest">{statusMessage.text}</span>
          </div>
        )}

        <div className="border-sharp bg-card p-4 mb-8">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-500/40 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text" 
              placeholder="SEARCH_OPERATORS_BY_EMAIL_OR_ROLE..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[var(--bg-main)] border border-sharp pl-12 pr-6 py-4 focus:outline-none focus:border-blue-500/50 transition-all font-bold placeholder:text-placeholder text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="glass border-blue-100 rounded-[2.5rem] p-8 animate-pulse shadow-xl shadow-blue-500/5">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-blue-100 rounded-3xl"></div>
                  <div className="space-y-3 flex-1">
                    <div className="h-4 bg-blue-100 rounded-full w-3/4"></div>
                    <div className="h-3 bg-blue-100 rounded-full w-1/2"></div>
                  </div>
                </div>
                <div className="h-12 bg-blue-100 rounded-2xl w-full"></div>
              </div>
            ))
          ) : filteredUsers.length === 0 ? (
            <div className="col-span-full py-20 text-center glass border-blue-100 rounded-[3rem] shadow-xl shadow-blue-500/5">
               <div className="flex flex-col items-center gap-4">
                <div className="w-20 h-20 bg-blue-100 rounded-[2rem] flex items-center justify-center text-blue-300 border border-blue-200">
                  <Users className="w-10 h-10" />
                </div>
                <p className="text-blue-900/40 font-bold uppercase text-xs tracking-widest">No matching operators found</p>
              </div>
            </div>
          ) : (
            filteredUsers.map((user) => (
              <div key={user.id} className="border-sharp bg-card p-8 hover:border-blue-500/30 transition-all group relative overflow-hidden shadow-2xl shadow-blue-500/5">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-bl-[100px] -mr-8 -mt-8 transition-all group-hover:scale-125"></div>
                
                <div className="flex items-start justify-between mb-8 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-xl group-hover:shadow-blue-500/20">
                      <Mail className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="font-black tech-font truncate max-w-[150px] text-lg tracking-tighter uppercase">{user.email?.split('@')[0]}</h3>
                      <p className="text-[10px] font-black text-muted uppercase tracking-[0.2em]">{user.role}</p>
                    </div>
                  </div>
                  
                  <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest border ${
                    isAdminRole(user.role) ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-white/5 text-muted border-sharp'
                  }`}>
                    {user.role}
                  </span>
                </div>

                <div className="space-y-4 mb-10 relative z-10">
                  <div className="flex items-center gap-4 text-muted group-hover:text-blue-400 transition-colors">
                    <Mail className="w-4 h-4" />
                    <span className="text-xs font-bold tracking-tight truncate uppercase">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-4 text-muted group-hover:text-blue-400 transition-colors">
                    <Calendar className="w-4 h-4" />
                    <span className="text-[9px] font-bold uppercase tracking-widest">Since_{new Date(user.created_at).toLocaleDateString().replace(/\//g, '_')}</span>
                  </div>
                </div>

                <div className="flex gap-4 relative z-10">
                  <button 
                    onClick={() => toggleUserRole(user.id, user.role)}
                    disabled={updatingRoleId === user.id}
                    className="flex-1 border border-sharp bg-white/5 hover:bg-blue-600 hover:text-white text-blue-500 font-black py-4 transition-all flex items-center justify-center gap-2 group-hover:shadow-lg active:scale-95 text-[10px] uppercase tracking-widest disabled:opacity-50 disabled:cursor-wait"
                  >
                    {updatingRoleId === user.id ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Updating...</>
                    ) : (
                      <><Shield className="w-4 h-4" /> {isAdminRole(user.role) ? 'Revoke_Access' : 'Elevate_Access'}</>
                    )}
                  </button>
                  <button 
                    onClick={() => handleDeleteUser(user.id)}
                    disabled={isAdminRole(user.role) || isDeleting === user.id}
                    className="w-16 border border-red-500/20 bg-red-600/10 hover:bg-red-600 hover:text-white text-red-500 font-black py-4 transition-all flex items-center justify-center disabled:opacity-10 active:scale-95"
                  >
                    {isDeleting === user.id ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Trash2 className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
    </div>
  );
};

export default UserManagement;
