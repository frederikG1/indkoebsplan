import { useEffect, useState } from "react";
import { getMe, logout, type User } from "./api";
import HomePage from "./components/HomePage";
import LoginForm from "./components/LoginForm";

// App holder styr på, om man er logget ind, og viser login eller forsiden.
function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Kører én gang, når siden åbnes: spørg serveren, om vi allerede er logget ind.
  useEffect(() => {
    getMe().then((me) => {
      setUser(me);
      setLoading(false);
    });
  }, []);

  async function handleLogout() {
    await logout();
    setUser(null);
  }

  if (loading) return <p>Henter…</p>;
  if (!user) return <LoginForm onLogin={setUser} />;
  return <HomePage user={user} onLogout={handleLogout} />;
}

export default App;
