import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { api } from '../api';
import { fetchUnread } from '../store/notificationsSlice';
import useFetch from '../hooks/useFetch';
import { timeAgo } from '../utils/format';

export default function Notifications() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data, error, reload } = useFetch(() => api.notifications(), []);
  useEffect(() => { document.title = 'Notifications | Hireway'; }, []);

  const open = async (n) => {
    if (!n.isRead) { await api.readOne(n.id); dispatch(fetchUnread()); reload(); }
    if (n.link) navigate(n.link);
  };
  const readAll = async () => { await api.readAll(); dispatch(fetchUnread()); reload(); };

  return (
    <div className="wrap section narrow-wide">
      <div className="section-head"><h1 className="page-title">Notifications</h1><button className="link-btn" onClick={readAll}>Mark all as read</button></div>
      {error && <p className="alert" role="alert">{error}</p>}
      {data && data.length === 0 && <div className="empty"><h3>You are all caught up</h3><p>Updates about your applications and jobs will appear here.</p></div>}
      <ul className="rows">
        {(data || []).map((n) => (
          <li key={n.id} className={n.isRead ? '' : 'unread'}>
            <button className="row-btn" onClick={() => open(n)}>{!n.isRead && <span className="dot" aria-label="Unread" />}<span>{n.message}</span></button>
            <span className="muted small">{timeAgo(n.createdAt)}</span>
          </li>
        ))}
      </ul>
      <p><Link className="link" to="/">Back to home</Link></p>
    </div>
  );
}
