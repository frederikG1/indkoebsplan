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
    <section>
      <h2>{plan.chainIds.map(chainName).join(" + ")}</h2>
      <p className="summary">
        I alt {formatKr(plan.totalCents)} for {plan.coveredCount} af {plan.lines.length} varer ·
        Besparelse i forhold til bedste enkeltbutik: {formatKr(plan.savingsCents)} ·
        Ekstra km: {plan.extraKm.toFixed(1).replace(".", ",")}
      </p>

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
