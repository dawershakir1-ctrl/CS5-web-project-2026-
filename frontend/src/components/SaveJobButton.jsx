import { useOptimistic, useTransition } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { addSaved, removeSaved } from '../store/savedSlice';
import { Icon } from './Icons';

// React 19 useOptimistic: the button flips instantly and rolls back by itself if the request fails.
export default function SaveJobButton({ jobId }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((s) => s.auth.user);
  const isSaved = useSelector((s) => s.saved.items.some((i) => i.jobId === jobId));
  const [optimistic, setOptimistic] = useOptimistic(isSaved);
  const [pending, startTransition] = useTransition();

  if (user && user.role !== 'seeker') return null; // employers and admins do not save jobs

  const toggle = () => {
    if (!user) return navigate('/login', { state: { from: location } });
    startTransition(async () => {
      setOptimistic(!isSaved);
      try { await dispatch(isSaved ? removeSaved(jobId) : addSaved(jobId)).unwrap(); } catch { /* reverts automatically */ }
    });
  };

  return (
    <button type="button" data-cy="save-btn" className={`save ${optimistic ? 'on' : ''}`} onClick={toggle} aria-pressed={optimistic} disabled={pending}>
      <Icon name="bookmark" size={15} />{optimistic ? 'Saved' : 'Save'}
    </button>
  );
}
