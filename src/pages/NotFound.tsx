import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  useEffect(() => {
    document.title = 'Page not found | MeridianAlgo';
  }, []);

  return (
    <div className="page pb-16 pt-10 sm:pt-14">
      <h1>There's no page here</h1>
      <p className="mt-4 max-w-text">
        The link may be old, since we've rebuilt the site a few times. Try the{' '}
        <Link to="/" className="link">home page</Link> or the{' '}
        <Link to="/tools" className="link">calculators</Link>.
      </p>
    </div>
  );
};

export default NotFound;
