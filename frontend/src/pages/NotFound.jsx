import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="wrap py-24">
      <h1>We could not find that page</h1>
      <p className="mt-4 text-lg">The address may be old or mistyped.</p>
      <div className="mt-7 flex flex-wrap gap-3"><Link className="btn" to="/">Go to the home page</Link><Link className="btn-line" to="/tools">Free tools</Link></div>
    </div>
  );
}
