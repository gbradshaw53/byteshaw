import { Link } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';

export default function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <section className="section">
      <div className="wrap max-w-[560px] text-center">
        <p className="font-mono text-6xl font-semibold text-teal">404</p>
        <h1 className="mt-2 mb-3 text-3xl">That page isn’t here</h1>
        <p className="text-muted">The link may be old, or the address mistyped.</p>
        <Link to="/" className="btn btn-teal mt-3">Back to the home page</Link>
      </div>
    </section>
  );
}
