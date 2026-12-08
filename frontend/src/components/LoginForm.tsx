import { type SubmitEvent, useState } from "react";
import { login, type User } from "../api";

type LoginFormProps = {
  onLogin: (user: User) => void;
};

const LoginForm = ({ onLogin }: LoginFormProps) => {
  const [error, setError] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // ellers genindlæser browseren siden
    const form = new FormData(event.currentTarget); // felternes værdier, slået op på name
    try {
      const user = await login(String(form.get("email")), String(form.get("password")));
      onLogin(user);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <section>
      <h1>Log ind</h1>
      <form onSubmit={handleSubmit}>
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" required />
        <button type="submit">Log ind</button>
      </form>
      {error && <p className="error">{error}</p>}
    </section>
  );
};

export default LoginForm;
