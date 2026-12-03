import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Users, FileText, Eye } from 'lucide-react';
import api, { getError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import { STATUSES, fileUrl, formatDate } from '../../utils/helpers';

const matchPercent = (jobSkills, skills = []) => {
  if (!jobSkills.length) return 100;
  const lower = skills.map((s) => s.toLowerCase());
  return Math.round((jobSkills.filter((s) => lower.includes(s.toLowerCase())).length / jobSkills.length) * 100);
};

const JobApplicants = () => {
  const { jobId } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    api
      .get(`/applications/job/${jobId}`)
      .then((res) => setData(res.data))
      .catch((err) => {
        toast.error(getError(err));
        setData({ job: null, applications: [] });
      });
  }, [jobId, toast]);

  const updateStatus = async (id, status) => {
    try {
      const { data: res } = await api.patch(`/applications/${id}/status`, { status });
      setData({ ...data, applications: data.applications.map((a) => (a._id === id ? { ...a, status: res.application.status } : a)) });
      toast.success(res.message);
    } catch (err) {
      toast.error(getError(err));
    }
  };

  if (!data) return <Loader />;
  if (!data.job) return <EmptyState title="Job not found" action={<Link to="/employer/jobs" className="btn-primary">Back</Link>} />;

  const shown = filter ? data.applications.filter((a) => a.status === filter) : data.applications;

  return (
    <div>
      <Link to="/employer/jobs" className="btn-ghost -ml-3 mb-3"><ArrowLeft className="h-4 w-4" /> My job posts</Link>
      <PageHeader title={data.job.title} subtitle={`${data.applications.length} applicants · ${data.job.type} · ${data.job.location}`} />

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {['', ...STATUSES].map((s) => (
          <button
            key={s || 'all'}
            onClick={() => setFilter(s)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${filter === s ? 'bg-ink text-white' : 'border border-line bg-white text-slate hover:text-ink'}`}
          >
            {s || 'All'} ({s ? data.applications.filter((a) => a.status === s).length : data.applications.length})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={Users} title="No applicants here" message="Applicants for this job will appear in this list." />
      ) : (
        <div className="space-y-3">
          {shown.map((a) => {
            const match = matchPercent(data.job.skills, a.profile?.skills);
            return (
              <div key={a._id} className="card flex flex-col gap-4 p-5 lg:flex-row lg:items-center">
                <div className="flex flex-1 items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orbit-light font-display text-lg font-bold text-orbit">
                    {a.candidate?.name?.charAt(0) || '?'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold">{a.candidate?.name || 'Deleted user'}</p>
                    <p className="truncate text-sm text-slate">{a.profile?.headline || a.candidate?.email}</p>
                    <p className="mt-0.5 text-xs text-slate">
                      Applied {formatDate(a.createdAt)} · CGPA {a.profile?.cgpa || '-'} ·{' '}
                      <span className={match >= 50 ? 'font-semibold text-success' : 'font-semibold text-amber-600'}>{match}% skill match</span>
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={a.status}
                    onChange={(e) => updateStatus(a._id, e.target.value)}
                    className="rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold"
                    aria-label="Update status"
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <a href={fileUrl(a.resumeUrl)} target="_blank" rel="noreferrer" className="btn-outline py-2"><FileText className="h-4 w-4" /> Resume</a>
                  <Link to={`/employer/applications/${a._id}`} className="btn-dark py-2"><Eye className="h-4 w-4" /> Review</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JobApplicants;
