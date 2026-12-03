import { useEffect, useState } from "react";
import { Search, Trash2, UserCheck, UserX, Users } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import ConfirmModal from "../../components/ConfirmModal";
import { useToast } from "../../context/ToastContext";
import { formatDate, initials } from "../../utils/helpers";

const ManageUsers = () => {
  const showToast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState("");
  const [q, setQ] = useState("");
  const [deleteUser, setDeleteUser] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = (search = q) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (role) params.set("role", role);
    if (search) params.set("q", search);
    api
      .get(`/admin/users?${params.toString()}`)
      .then((res) => setUsers(res.data.users))
      .catch((err) => showToast(getError(err), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [role]);

  const toggle = async (user) => {
    try {
      const res = await api.put(`/admin/users/${user._id}/toggle`);
      showToast(res.data.message);
      setUsers((list) => list.map((item) => (item._id === user._id ? res.data.user : item)));
    } catch (err) {
      showToast(getError(err), "error");
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      const res = await api.delete(`/admin/users/${deleteUser._id}`);
      showToast(res.data.message);
      setUsers((list) => list.filter((item) => item._id !== deleteUser._id));
      setDeleteUser(null);
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Manage Users" subtitle="Activate, deactivate or delete candidate and recruiter accounts." />
      <div className="card mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(q);
          }}
          className="flex flex-1 gap-2"
        >
          <label className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email" />
          </label>
          <button className="btn-primary">Search</button>
        </form>
        <select className="input sm:w-48" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option value="candidate">Candidates</option>
          <option value="employer">Recruiters</option>
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">{initials(user.name)}</span>
                        <div>
                          <p className="font-semibold text-slate-800">{user.name}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 capitalize text-slate-600">{user.role === "employer" ? "Recruiter" : "Candidate"}</td>
                    <td className="px-5 py-3 text-slate-500">{formatDate(user.createdAt)}</td>
                    <td className="px-5 py-3"><StatusBadge status={user.isActive ? "active" : "inactive"} /></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => toggle(user)} className={`btn-sm btn ${user.isActive ? "text-amber-700 hover:bg-amber-50" : "text-emerald-700 hover:bg-emerald-50"}`}>
                          {user.isActive ? <><UserX className="h-4 w-4" /> Deactivate</> : <><UserCheck className="h-4 w-4" /> Activate</>}
                        </button>
                        <button onClick={() => setDeleteUser(user)} className="btn-ghost btn-sm text-rose-600 hover:bg-rose-50" title="Delete"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteUser)}
        title="Delete user?"
        message={`${deleteUser?.name} and all related data (profile, company, jobs, applications) will be permanently deleted.`}
        loading={busy}
        onConfirm={remove}
        onClose={() => setDeleteUser(null)}
      />
    </div>
  );
};

export default ManageUsers;
