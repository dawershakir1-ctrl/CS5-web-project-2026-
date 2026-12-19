import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const COPY = {
  seekers: {
    title: 'Your next job starts here',
    lead: 'Searching for work should not feel like a second job. Hireway keeps everything in one place.',
    steps: [
      ['Create a profile', 'Add your skills, location and a resume link once. Employers see it when you apply.'],
      ['Search and save', 'Filter by category, type, location and salary. Save roles to compare later.'],
      ['Apply and track', 'Send a short cover letter, then watch your status move from applied to shortlisted, interview and hired.'],
    ],
    cta: ['Create your profile', '/register'],
  },
  employers: {
    title: 'Hire people who want to grow',
    lead: 'Post a role in minutes and manage every applicant without spreadsheets.',
    steps: [
      ['Post a job', 'Describe the role, pay and deadline. An admin reviews it so candidates can trust what they see.'],
      ['Review applicants', 'See every applicant in one table with skills, resume link and cover letter.'],
      ['Move people forward', 'Shortlist, schedule interviews and hire. Candidates are notified at every step.'],
    ],
    cta: ['Start hiring', '/register'],
  },
};

// Loaded lazily from App.jsx (React.lazy + Suspense).
export default function Audience({ kind }) {
  const c = COPY[kind];
  useEffect(() => { document.title = `${c.title} | Hireway`; }, [c]);
  return (
    <div className="wrap section">
      <h1 className="page-title">{c.title}</h1>
      <p className="lead">{c.lead}</p>
      <div className="steps">
        {c.steps.map(([t, d], i) => <div key={t} className="step-card"><span className="step-no">{i + 1}</span><h3>{t}</h3><p>{d}</p></div>)}
      </div>
      <Link className="btn" to={c.cta[1]}>{c.cta[0]}</Link>
    </div>
  );
}
