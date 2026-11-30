import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <main>
      <h1>Home Page</h1>
      <p>Welcome to ReRead.</p>
      <Link to="/login">Go to Login</Link>
    </main>
  );
}
