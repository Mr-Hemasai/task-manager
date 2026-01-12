import { useAuth } from '../context/AuthContext.jsx';

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div>
        <h1 className="logo">Student Task Manager</h1>
        <p className="subtitle">Stay organized across classes and deadlines</p>
      </div>
      <div className="user-area">
        <span className="user-name">{user?.name}</span>
        <button className="btn secondary" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
