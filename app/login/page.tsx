"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Icon } from "../components/Icon";
import logo from "../noviqlogo.jpg";

const API_URL = "/api/backend/login.php";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setError(data.message || "Login failed");
        return;
      }
      localStorage.setItem("noviq_user", JSON.stringify(data.user));
      document.cookie = `noviq_auth=1; path=/; max-age=2592000; SameSite=Lax`;
      router.push("/admin");
    } catch {
      setError("Could not reach the server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrapper">
      <section className="login-page" aria-label="Sign in">
        <div className="login-card" dir="ltr">
          <div className="login-company-wrap">
            <Image className="login-company-image" src={logo} alt="" width={88} height={88} priority />
          </div>
          <p className="login-kicker">Welcome back</p>
          <form onSubmit={handleLogin}>
            {error && <p className="login-error">{error}</p>}
            <div className="form-field">
              <label htmlFor="email">Work email</label>
              <div className="input-wrap">
                <Icon name="mail" />
                <input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="password">Password</label>
              <div className="input-wrap">
                <Icon name="lock" />
                <input id="password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
            </div>
            <button className="login-button" type="submit" disabled={loading}>
              {loading ? "..." : "Sign in"} {!loading && <Icon name="arrow" />}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}