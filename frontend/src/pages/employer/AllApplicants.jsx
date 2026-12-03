import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Search } from 'lucide-react';
import api, { getError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { STATUSES, formatDate } from '../../utils/helpers';

const AllApplicants = () => {
  const toast = useToast();
  const [apps, setApps] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .get('/applications/employer')
      .then(({ data }) => setApps(data))
      .catch((err) => {
        toast.error(getError(err));
        setApps([]);
      });
  }, [toast]);

  if (!apps) return <Loader />;

  const shown = apps.filter(
    (a) =>
      (!status || a.status === status) &&
      (`${a.candidate?.name} ${a.job?.title}`.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <PageHeader title="All applicants" subtitle="Every application across your job posts." />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <label className="input flex flex-1 items-center gap-2">
          <Search className="h-4 w-4 text-slate" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by candidate or job" className="w-full outline-none" />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input sm:w-48" aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={Users} title="No applicants found" message="Applicants will appear here once candidates apply to your jobs." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-mist text-slate">
              <tr>
                <th className="px-5 py-3 font-semibold">Candidate</th>
                <th className="px-5 py-3 font-semibold">Job</th>
                <th className="px-5 py-3 font-semibold">Applied</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((a) => (
                <tr key={a._id} className="hover:bg-mist/40">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">{a.candidate?.name || 'Deleted user'}</p>
                    <p className="text-slate">{a.candidate?.email}</p>
                  </td>
                  <td className="px-5 py-3.5">{a.job?.title}</td>
                  <td className="px-5 py-3.5 text-slate">{formatDate(a.createdAt)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={a.status} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <Link to={`/employer/applications/${a._id}`} className="font-semibold text-orbit">Review</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AllApplicants;
