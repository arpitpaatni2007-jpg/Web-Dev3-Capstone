import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2 } from 'lucide-react';
import api, { getError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import JobCard from '../../components/JobCard';

const SavedJobs = () => {
  const toast = useToast();
  const [jobs, setJobs] = useState(null);

  useEffect(() => {
    api
      .get('/profile/saved')
      .then(({ data }) => setJobs(data))
      .catch((err) => {
        toast.error(getError(err));
        setJobs([]);
      });
  }, [toast]);

  const remove = async (id) => {
    try {
      await api.post(`/profile/saved/${id}`);
      setJobs(jobs.filter((j) => j._id !== id));
      toast.success('Removed from saved jobs');
    } catch (err) {
      toast.error(getError(err));
    }
  };

  if (!jobs) return <Loader />;

  return (
    <div>
      <PageHeader title="Saved jobs" subtitle="Roles you bookmarked to apply later." />
      {jobs.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs"
          message="Use the bookmark button on any job page to save it here."
          action={<Link to="/jobs" className="btn-primary">Browse jobs</Link>}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => (
            <div key={job._id} className="flex flex-col">
              <JobCard job={job} />
              <button onClick={() => remove(job._id)} className="btn-ghost mt-2 text-danger">
                <Trash2 className="h-4 w-4" /> Remove from saved
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedJobs;
