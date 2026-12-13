import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <Link className="mt-4 inline-block text-sm underline" to="/">
        Go home
      </Link>
    </div>
  );
}
