import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="center-page">
      <h1>404</h1>
      <p className="muted">The page you are looking for does not exist.</p>
      <Link className="btn primary" to="/dashboard">
        Go to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
