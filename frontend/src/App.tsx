import { useEffect, useState } from "react";
import { getMe, logout, type User } from "./api";
import HomePage from "./components/HomePage";

// App holder styr på, hvem der er logget ind. Forsiden vises altid,
// også uden login: så kan man lave planer, men ikke gemme listen.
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
  return <HomePage user={user} onLogin={setUser} onLogout={handleLogout} />;
}

export default App;
