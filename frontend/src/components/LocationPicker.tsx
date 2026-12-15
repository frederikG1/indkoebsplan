import { type SubmitEvent, useState } from "react";
import { type Place, searchPlaces } from "../api";

type LocationPickerProps = {
  place: Place; // stedet, afstandene regnes fra lige nu
  onChange: (place: Place) => void;
};

// Vælg, hvor afstandene regnes fra: browserens placering eller et sted, man søger efter.
const LocationPicker = ({ place, onChange }: LocationPickerProps) => {
  const [hits, setHits] = useState<Place[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false); // venter på browseren eller søgningen

  function choose(newPlace: Place) {
    setHits([]);
    setMessage("");
    onChange(newPlace);
  }

  // Geolocation er indbygget i browseren, som selv spørger brugeren om lov.
  // Den startes af et klik, så den hører til her og ikke i useEffect.
  function handleUseMyLocation() {
    setBusy(true);
    setMessage("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setBusy(false);
        const { latitude, longitude } = position.coords;
        choose({ label: "Min placering", latitude, longitude });
      },
      () => {
        // Afvist, ikke fundet eller for langsom: brugeren kan stadig søge.
        setBusy(false);
        setMessage("Vi kunne ikke hente din placering. Søg efter et sted i stedet.");
      },
      { timeout: 10_000 }, // uden timeout kan browseren vente for evigt
    );
  }

  async function handleSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("place")).trim();
    if (!query) return;
    setBusy(true);
    setMessage("");
    setHits([]);
    try {
      const places = await searchPlaces(query);
      setHits(places);
      if (places.length === 0) setMessage(`Vi fandt ikke "${query}" i København.`);
    } catch {
      setMessage("Søgningen virker ikke lige nu. Prøv igen, eller brug din placering.");
    }
    setBusy(false);
  }

  return (
    <div className="location">
      <p>
        Afstande regnes fra <strong>{place.label}</strong>
      </p>
      <form onSubmit={handleSearch}>
        <input name="place" placeholder="Bydel eller adresse, fx Valby" aria-label="Bydel eller adresse" />
        <button type="submit" disabled={busy}>Søg</button>
        <button type="button" className="secondary" onClick={handleUseMyLocation} disabled={busy}>
          Brug min placering
        </button>
      </form>

      {message && <p role="status">{message}</p>}

      {hits.length > 0 && (
        <div className="hits">
          {hits.map((hit) => (
            <button
              key={`${hit.latitude},${hit.longitude}`}
              className="secondary"
              onClick={() => choose(hit)}
            >
              {hit.label}
            </button>
          ))}
          <small>© OpenStreetMap</small>
        </div>
      )}
    </div>
  );
};

export default LocationPicker;
