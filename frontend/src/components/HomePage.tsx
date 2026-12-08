import { useEffect, useState } from "react";
import type { ListItem } from "../../../shared/types";
import {
  addListItem, createPlans, deleteListItem, getListItems,
  type NewListItem, type PlansResult, type User,
} from "../api";
import PlanView from "./PlanView";
import ShoppingList from "./ShoppingList";

type HomePageProps = {
  user: User;
  onLogout: () => void;
};

const HomePage = ({ user, onLogout }: HomePageProps) => {
  const [items, setItems] = useState<ListItem[]>([]);
  const [result, setResult] = useState<PlansResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getListItems()
      .then(setItems)
      .catch((err) => setError(err.message));
  }, []);

  // Kun varer med kategori kan indgå i en plan.
  const plannable = items.filter((item) => item.categoryId !== null);

  // Returnerer, om varen blev tilføjet, så formularen ved, om den skal tømmes.
  async function handleAdd(item: NewListItem): Promise<boolean> {
    setError("");
    try {
      await addListItem(item);
      setItems(await getListItems()); // hent listen igen: serveren har altid den rigtige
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
      await deleteListItem(id);
      setItems(await getListItems());
      setResult(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleMakePlan() {
    setError("");
    try {
      setResult(await createPlans(plannable));
    } catch (err) {
      setError((err as Error).message); // fx "Ingen butikker inden for afstanden"
    }
  }

  return (
    <div>
      <header className="header">
        <h1>Indkøbsplan</h1>
        <p>
          Logget ind som {user.username} <button onClick={onLogout}>Log ud</button>
        </p>
      </header>

      {error && <p className="error">{error}</p>}

      <ShoppingList items={items} onAdd={handleAdd} onDelete={handleDelete} />

      <button className="make-plan" onClick={handleMakePlan} disabled={plannable.length === 0}>
        Lav plan
      </button>

      {result && result.plans.length === 0 && (
        <p>Ingen planer: ingen tilbud matcher dine varer i dag.</p>
      )}

      {/* API'et sorterer planerne, så den bedste står først. Vi viser de tre bedste. */}
      {result && result.plans.slice(0, 3).map((plan) => (
        <PlanView key={plan.chainIds.join("-")} plan={plan} stores={result.stores} items={items} />
      ))}
    </div>
  );
};

export default HomePage;
