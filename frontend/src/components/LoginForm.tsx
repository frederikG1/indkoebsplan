import { type SubmitEvent, useState } from "react";
import { login, signup, type User } from "../api";

type LoginFormProps = {
  onLogin: (user: User) => void;
  onCancel: () => void;
};

// Én formular til både login og oprettelse. Kun "Opret konto" spørger om brugernavn.
const LoginForm = ({ onLogin, onCancel }: LoginFormProps) => {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // ellers genindlæser browseren siden
    const form = new FormData(event.currentTarget); // felternes værdier, slået op på name
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    try {
      const user =
        mode === "login"
          ? await login(email, password)
          : await signup(String(form.get("username")), email, password);
      onLogin(user);
    } catch (err) {
      setError((err as Error).message); // fx "Brugernavn eller email er allerede i brug"
    }
  }

  return (
    <section>
      <h2>{mode === "login" ? "Log ind" : "Opret konto"}</h2>
      <form onSubmit={handleSubmit}>
        {mode === "signup" && <input name="username" placeholder="Brugernavn" required />}
        <input name="email" type="email" placeholder="Email" required />
        {/* Kravet om 8 tegn gælder kun nye konti, ligesom i backend. */}
        <input
          name="password"
          type="password"
          placeholder="Password"
          minLength={mode === "signup" ? 8 : undefined}
          required
        />
        <button type="submit">{mode === "login" ? "Log ind" : "Opret konto"}</button>
        <button type="button" className="secondary" onClick={onCancel}>Tilbage</button>
      </form>
      {error && <p className="error">{error}</p>}
      <p className="hint">
        {mode === "login" ? "Ingen konto? " : "Har du en konto? "}
        <button
          type="button"
          className="link"
          onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}
        >
          {mode === "login" ? "Opret konto" : "Log ind"}
        </button>
      </p>
    </section>
  );
};

export default LoginForm;
