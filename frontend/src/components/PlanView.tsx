import type { ListItem, PlanWithKm } from "../../../shared/types";
import type { Store } from "../api";

type PlanViewProps = {
  plan: PlanWithKm;
  stores: Store[];
  items: ListItem[];
};

// Øre omregnes til -> "35,00 kr."
function formatKr(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",") + " kr.";
}

const PlanView = ({ plan, stores, items }: PlanViewProps) => {
  function chainName(chainId: number): string {
    return stores.find((s) => s.chainId === chainId)?.chainName ?? "?";
  }

  function itemName(itemId: number): string {
    return items.find((i) => i.id === itemId)?.name ?? "–";
  }

  return (
    <section className="plan">
      <h2>{plan.chainIds.map(chainName).join(" + ")}</h2>
      {/* De tre tal, man vælger plan ud fra, står store øverst. */}
      <div className="stats">
        <div>
          <strong>{formatKr(plan.totalCents)}</strong>
          <span>{plan.coveredCount} af {plan.lines.length} varer</span>
        </div>
        <div>
          {/* Besparelse og ekstra km kan være negative (shared/types.ts). */}
          <strong>{plan.savingsCents > 0 ? formatKr(plan.savingsCents) : "–"}</strong>
          <span>sparet mod bedste enkeltbutik</span>
        </div>
        <div>
          <strong>
            {plan.extraKm > 0 ? plan.extraKm.toFixed(1).replace(".", ",") + " km" : "–"}
          </strong>
          <span>ekstra i forhold til én butik</span>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Vare</th>
            <th>Tilbud</th>
            <th>Butik</th>
            <th>Pris</th>
          </tr>
        </thead>
        <tbody>
          {plan.lines.map((line) => (
            <tr key={line.itemId}>
              <td>{itemName(line.itemId)}</td>
              <td>{line.productName ?? "–"}</td>
              <td>{line.chainId !== null ? chainName(line.chainId) : "–"}</td>
              <td>{line.priceCents !== null ? formatKr(line.priceCents) : "Intet tilbud"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};

export default PlanView;
