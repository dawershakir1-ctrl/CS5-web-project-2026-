import { Link } from 'react-router-dom';
import { Logo } from './Icons';

export default function Footer() {
  return (
    <footer>
      <div className="footer-main">
        <div className="wrap footer-grid">
          <div>
            <Logo />
            <p>Hireway connects people who want to work with companies that want to grow. Search, apply and track everything in one place.</p>
          </div>
          <div>
            <h4>Job seekers</h4>
            <Link to="/jobs">Search jobs</Link>
            <Link to="/register">Create a profile</Link>
            <Link to="/for-seekers">How it works</Link>
          </div>
          <div>
            <h4>Employers</h4>
            <Link to="/register">Post a job</Link>
            <Link to="/for-employers">How it works</Link>
            <Link to="/login">Employer sign in</Link>
          </div>
        </div>
      </div>
      <div className="footer-red">Hireway is a Web Engineering project. Payments on this site are a demo only.</div>
    </footer>
  );
}
