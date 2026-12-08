import { useAuth } from "./hooks/useAuth";

function App() {
  const { user, loading, login, logout } = useAuth();

  if (loading) return <p>Loading...</p>;

  return (
    <div style={{ padding: 20 }}>
      <h1>Auth test</h1>
      {user ? (
        <>
          <p>
            Logged in as {user.name} ({user.role})
          </p>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <button onClick={() => login("testuser@example.com", "Test@1234")}>
          Login as test user
        </button>
      )}
    </div>
  );
}

export default App;
