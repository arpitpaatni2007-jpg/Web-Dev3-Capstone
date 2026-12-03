import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import { useToast } from "../../context/ToastContext";
import { timeAgo } from "../../utils/helpers";

const Notifications = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const showToast = useToast();
  const navigate = useNavigate();

  const load = () =>
    api
      .get("/notifications")
      .then((res) => setItems(res.data.notifications))
      .catch((err) => showToast(getError(err), "error"))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const open = async (item) => {
    if (!item.readAt) await api.put(`/notifications/${item._id}/read`);
    if (item.link) navigate(item.link);
    else load();
  };

  const markAll = async () => {
    await api.put("/notifications/read-all");
    showToast("All notifications marked as read");
    load();
  };

  const remove = async (id) => {
    await api.delete(`/notifications/${id}`);
    setItems((list) => list.filter((item) => item._id !== id));
  };

  const unread = items.filter((item) => !item.readAt).length;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Notifications"
        subtitle={`${unread} unread notification${unread === 1 ? "" : "s"}`}
        action={
          unread > 0 && (
            <button onClick={markAll} className="btn-outline">
              <CheckCheck className="h-4 w-4" /> Mark all as read
            </button>
          )
        }
      />
      {loading ? (
        <Loader />
      ) : items.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" message="Updates about applications and your account will appear here." />
      ) : (
        <div className="card divide-y divide-slate-100">
          {items.map((item) => (
            <div key={item._id} className={`flex items-start gap-3 p-4 ${item.readAt ? "" : "bg-brand-50/50"}`}>
              <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${item.readAt ? "bg-slate-200" : "bg-brand-500"}`} />
              <button onClick={() => open(item)} className="flex-1 text-left">
                <p className={`text-sm ${item.readAt ? "text-slate-600" : "font-semibold text-slate-800"}`}>{item.message}</p>
                <p className="mt-0.5 text-xs text-slate-400">{timeAgo(item.createdAt)}</p>
              </button>
              <button onClick={() => remove(item._id)} className="rounded-lg p-1.5 text-slate-300 hover:bg-rose-50 hover:text-rose-500" title="Delete">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
