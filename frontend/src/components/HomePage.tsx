import { useEffect, useRef, useState } from "react";
import type { ListItem } from "../../../shared/types";
import {
  addListItem, createPlans, deleteListItem, getListItems, matchCategory,
  type NewListItem, type PlansResult, type User,
} from "../api";
import LoginForm from "./LoginForm";
import PlanView from "./PlanView";
import ShoppingList from "./ShoppingList";

type HomePageProps = {
  user: User | null; // null = gæst
  onLogin: (user: User) => void;
  onLogout: () => Promise<void>;
};

// Forsiden: topbar, listen i venstre side og planerne i midten.
// Gæster kan lave en liste og se planer. Listen gemmes først, når man logger ind.
const HomePage = ({ user, onLogin, onLogout }: HomePageProps) => {
  const [items, setItems] = useState<ListItem[]>([]);
  const [result, setResult] = useState<PlansResult | null>(null);
  const [error, setError] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [maxStores, setMaxStores] = useState(2); // samme standard som backend
  const [maxKm, setMaxKm] = useState(5);
  // Gæstens varer har negative id'er, så de aldrig blandes med serverens.
  const nextGuestId = useRef(-1);

  // Når man er logget ind, kommer listen fra serveren.
  useEffect(() => {
    if (!user) return;
    getListItems()
      .then(setItems)
      .catch((err) => setError(err.message));
  }, [user]);

  // Kun varer med kategori kan indgå i en plan.
  const plannable = items.filter((item) => item.categoryId !== null);

  // Returnerer, om varen blev tilføjet, så formularen ved, om den skal tømmes.
  async function handleAdd(item: NewListItem): Promise<boolean> {
    setError("");
    try {
      if (user) {
        await addListItem(item);
        setItems(await getListItems()); // hent listen igen: serveren har altid den rigtige
      } else {
        // Gæst: backend finder kategorien, men varen gemmes kun i browseren.
        const categoryId = await matchCategory(item.name);
        const guestItem: ListItem = { ...item, id: nextGuestId.current--, userId: 0, categoryId };
        // prev = listen, som den er nu, også hvis man har trykket Tilføj to gange hurtigt.
        setItems((prev) => [...prev, guestItem]);
      }
      setResult(null); // den gamle plan passer ikke længere til listen
      return true;
    } catch (err) {
      setError((err as Error).message); // fx '"ost" kunne ikke genkendes…'
      return false;
    }
  }

  async function handleDelete(id: number) {
    setError("");
    try {
      if (user) {
        await deleteListItem(id);
        setItems(await getListItems());
      } else {
        setItems(items.filter((item) => item.id !== id));
      }
      setResult(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  // Efter login gemmes gæstens varer på serveren. Det er det, login giver: en gemt liste.
  // Én ad gangen, så rækkefølgen bevares. Dubletter med den gemte liste accepteres.
  async function handleLogin(loggedIn: User) {
    setError("");
    try {
      for (const item of items) {
        await addListItem(item);
      }
    } catch (err) {
      setError((err as Error).message);
    }
    setResult(null); // planens linjer peger på gæstens id'er
    setShowLogin(false);
    onLogin(loggedIn); // ændrer user, så useEffect henter den gemte liste
  }

  async function handleLogout() {
    await onLogout();
    setItems([]); // en gæst må ikke se den forrige brugers liste
    setResult(null);
  }

  async function handleMakePlan() {
    setError("");
    try {
      setResult(await createPlans(plannable, maxStores, maxKm));
    } catch (err) {
      setError((err as Error).message); // fx "Ingen butikker inden for afstanden"
    }
  }

  return (
    <div className="layout">
      <header className="topbar">
        <h1>Indkøbsplan</h1>
        {user ? (
          <p>
            {user.username} <button onClick={handleLogout}>Log ud</button>
          </p>
        ) : (
          <button onClick={() => setShowLogin(true)}>Log ind</button>
        )}
      </header>

      <aside className="sidebar">
        <ShoppingList items={items} onAdd={handleAdd} onDelete={handleDelete} />
        {!user && <p className="hint">Log ind for at gemme din liste.</p>}
      </aside>

      <main className="main">
        {error && <p className="error">{error}</p>}

        {showLogin ? (
          <LoginForm onLogin={handleLogin} onCancel={() => setShowLogin(false)} />
        ) : (
          <>
            {/* Ændres et valg, passer den gamle plan ikke længere, så den fjernes. */}
            <div className="plan-options">
              Op til
              <select
                value={maxStores}
                onChange={(e) => { setMaxStores(Number(e.target.value)); setResult(null); }}
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
              </select>
              butikker inden for
              <select
                value={maxKm}
                onChange={(e) => { setMaxKm(Number(e.target.value)); setResult(null); }}
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={5}>5</option>
                <option value={10}>10</option>
              </select>
              km
              <button onClick={handleMakePlan} disabled={plannable.length === 0}>
                Lav plan
              </button>
            </div>

            {result && result.plans.length === 0 && (
              <p>Ingen planer: ingen tilbud matcher dine varer i dag.</p>
            )}

            {/* API'et sorterer planerne, så den bedste står først. Vi viser de tre bedste. */}
            <div className="plans">
              {result && result.plans.slice(0, 3).map((plan) => (
                <PlanView key={plan.chainIds.join("-")} plan={plan} stores={result.stores} items={items} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default HomePage;
