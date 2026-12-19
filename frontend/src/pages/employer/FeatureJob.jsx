import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api';
import useFetch from '../../hooks/useFetch';

const FEE = 2000;

export default function FeatureJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: job, error: loadError } = useFetch(() => api.myJob(id), [id]);
  const [form, setForm] = useState({ cardName: '', cardNumber: '', expiry: '', cvc: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { document.title = 'Feature a job | Hireway'; }, []);
  const bind = (k, clean = (v) => v) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: clean(e.target.value) }) });

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      await api.featureJob(id, form);
      navigate('/employer', { state: { notice: `"${job.title}" is now featured for 30 days.` } });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  if (loadError) return <div className="wrap section"><p className="alert" role="alert">{loadError}</p></div>;

  return (
    <div className="wrap section two-col">
      <section>
        <Link className="crumb dark" to="/employer">Back to dashboard</Link>
        <h1 className="page-title">Feature this job</h1>
        <p className="hint">Demo payment: no real money moves. Any 16-digit number works, except numbers ending in 0000, which are declined.</p>
        {error && <p className="alert" role="alert">{error}</p>}
        <form className="form" onSubmit={submit}>
          <div className="field"><label htmlFor="cn">Name on card</label><input id="cn" className="input" autoComplete="cc-name" required {...bind('cardName')} /></div>
          <div className="field"><label htmlFor="num">Card number</label><input id="num" data-cy="card-number" className="input" inputMode="numeric" autoComplete="cc-number" maxLength={19} placeholder="4242 4242 4242 4242" required {...bind('cardNumber', (v) => v.replace(/[^\d ]/g, ''))} /></div>
          <div className="row2">
            <div className="field"><label htmlFor="exp">Expiry (MM/YY)</label><input id="exp" className="input" autoComplete="cc-exp" maxLength={5} placeholder="12/30" required {...bind('expiry')} /></div>
            <div className="field"><label htmlFor="cvc">CVC</label><input id="cvc" className="input" inputMode="numeric" autoComplete="cc-csc" maxLength={4} required {...bind('cvc', (v) => v.replace(/\D/g, ''))} /></div>
          </div>
          <button className="btn" data-cy="pay-btn" disabled={busy}>{busy ? 'Processing...' : `Pay Rs ${FEE.toLocaleString('en-US')}`}</button>
        </form>
      </section>
      <aside className="side-card">
        <h2>What you get</h2>
        <p><strong>{job?.title}</strong></p>
        <ul className="plain"><li>Pinned above regular jobs in search</li><li>Red Featured ribbon on the listing</li><li>30 days of extra visibility</li></ul>
        <p className="total"><span>Featured for 30 days</span><strong>Rs {FEE.toLocaleString('en-US')}</strong></p>
      </aside>
    </div>
  );
}
