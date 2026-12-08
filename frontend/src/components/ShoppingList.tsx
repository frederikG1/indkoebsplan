import { type SubmitEvent, useEffect, useState } from "react";
import type { ListItem } from "../../../shared/types";
import { getCategories, type NewListItem } from "../api";

type ShoppingListProps = {
  items: ListItem[];
  onAdd: (item: NewListItem) => Promise<boolean>; // true = varen blev tilføjet
  onDelete: (id: number) => void;
};

const ShoppingList = ({ items, onAdd, onDelete }: ShoppingListProps) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Hent varenavnene til forslagene én gang.
  useEffect(() => {
    getCategories().then((categories) => setSuggestions(categories.map((c) => c.name)));
  }, []);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget; // gemmes, før vi venter på serveren
    const form = new FormData(formElement);
    const added = await onAdd({
      name: String(form.get("name")).trim(),
      requiredBrand: String(form.get("brand")).trim() || null, // tomt felt = intet mærkekrav
      quantity: Number(form.get("quantity")),
    });
    if (added) formElement.reset(); // blev varen ikke genkendt, bliver teksten stående
  }

  return (
    <section>
      <h2>Indkøbsliste</h2>
      {items.length === 0 && <p>Listen er tom.</p>}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.quantity} × {item.name}
            {item.requiredBrand && ` (kun ${item.requiredBrand})`}
            <button onClick={() => onDelete(item.id)}>Slet</button>
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit}>
        {/* list="suggestions" kobler feltet til datalisten nedenfor */}
        <input name="name" placeholder="Vare, fx mælk" list="suggestions" required />
        <datalist id="suggestions">
          {suggestions.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <input name="brand" placeholder="Mærke (valgfrit), fx Arla" />
        <input name="quantity" type="number" min={1} defaultValue={1} required />
        <button type="submit">Tilføj</button>
      </form>
    </section>
  );
};

export default ShoppingList;
