import { useState, type FormEvent } from "react";
import type { ApiResponse, PublicUser, SignupBody } from "../../shared/types";

type AuthMode = "login" | "signup";
type Notice = { text: string; tone: "success" | "error" } | null;

function readSavedUser(): PublicUser | null {
  try {
    const saved = localStorage.getItem("vvUser");
    if (!saved) return null;

    const parsed = JSON.parse(saved) as Partial<PublicUser>;
    return parsed.id && parsed.name && parsed.email
      ? (parsed as PublicUser)
      : null;
  } catch {
    return null;
  }
}

async function postJson(url: string, data: object): Promise<ApiResponse> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = (await response.json()) as ApiResponse;
  if (!response.ok) throw new Error(result.message);
  return result;
}

function App() {
  const [user, setUser] = useState<PublicUser | null>(readSavedUser);
  const [mode, setMode] = useState<AuthMode>("login");
  const [notice, setNotice] = useState<Notice>(null);
  const [pending, setPending] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setNotice(null);
    const form = new FormData(event.currentTarget);

    try {
      const result = await postJson("/api/login", {
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      if (!result.user) throw new Error("The server did not return an account.");
      localStorage.setItem("vvUser", JSON.stringify(result.user));
      setUser(result.user);
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Cannot reach the server. Is it running?",
        tone: "error",
      });
    } finally {
      setPending(false);
    }
  }

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setNotice(null);
    const signupForm = event.currentTarget;
    const form = new FormData(signupForm);
    const data: SignupBody = {
      name: String(form.get("name")),
      email: String(form.get("email")),
      dept: String(form.get("dept")),
      password: String(form.get("password")),
    };

    try {
      const result = await postJson("/api/signup", data);
      signupForm.reset();
      setMode("login");
      setNotice({ text: result.message, tone: "success" });
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Cannot reach the server. Is it running?",
        tone: "error",
      });
    } finally {
      setPending(false);
    }
  }

  async function handleDeleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !window.confirm("Delete your account permanently? This cannot be undone.")) return;

    setPending(true);
    setNotice(null);
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, password: String(form.get("password")) }),
      });
      const result = (await response.json()) as ApiResponse;
      if (!response.ok) throw new Error(result.message);
      localStorage.removeItem("vvUser");
      setUser(null);
      setMode("login");
      setNotice({ text: result.message, tone: "success" });
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Unable to delete your account.",
        tone: "error",
      });
    } finally {
      setPending(false);
    }
  }

  function logout() {
    localStorage.removeItem("vvUser");
    setUser(null);
    setNotice(null);
  }

  return (
    <main className="page-shell">
      <div className="brand-mark" aria-hidden="true">VV</div>
      {user ? (
        <section className="panel dashboard-panel" aria-labelledby="dashboard-title">
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1 id="dashboard-title">Welcome, {user.name}</h1>
          <p className="intro">Your account details are below.</p>

          <dl className="profile-list">
            <div><dt>Email</dt><dd>{user.email}</dd></div>
            <div><dt>Department</dt><dd>{user.dept || "Not set"}</dd></div>
          </dl>

          <button className="button secondary-button" type="button" onClick={logout}>
            Log out
          </button>

          <form className="delete-form" onSubmit={handleDeleteAccount}>
            <div className="section-rule" />
            <h2>Delete account</h2>
            <p>This permanently removes your account and cannot be undone.</p>
            <label htmlFor="delete-password">Confirm with your password</label>
            <input id="delete-password" name="password" type="password" autoComplete="current-password" required />
            <button className="button danger-button" type="submit" disabled={pending}>
              {pending ? "Working..." : "Delete my account"}
            </button>
          </form>
          {notice && <p className={`notice ${notice.tone}`} role="status">{notice.text}</p>}
        </section>
      ) : (
        <section className="panel auth-panel" aria-labelledby="auth-title">
          <p className="eyebrow">VV ACCOUNT</p>
          <h1 id="auth-title">{mode === "login" ? "Sign in" : "Create your account"}</h1>
          <p className="intro">{mode === "login" ? "Welcome back. Enter your details to continue." : "A few details and you're ready to go."}</p>

          <div className="tabs" role="tablist" aria-label="Account access">
            <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "tab active" : "tab"} onClick={() => { setMode("login"); setNotice(null); }}>
              Sign in
            </button>
            <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "tab active" : "tab"} onClick={() => { setMode("signup"); setNotice(null); }}>
              Create account
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLogin}>
              <label htmlFor="login-email">Email</label>
              <input id="login-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
              <label htmlFor="login-password">Password</label>
              <input id="login-password" name="password" type="password" autoComplete="current-password" placeholder="Your password" required />
              <button className="button primary-button" type="submit" disabled={pending}>
                {pending ? "Signing in..." : "Sign in"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignup}>
              <label htmlFor="signup-name">Full name</label>
              <input id="signup-name" name="name" autoComplete="name" placeholder="Your name" required />
              <label htmlFor="signup-email">Email</label>
              <input id="signup-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
              <label htmlFor="signup-dept">Department</label>
              <input id="signup-dept" name="dept" placeholder="e.g. CSE" required />
              <label htmlFor="signup-password">Password</label>
              <input id="signup-password" name="password" type="password" autoComplete="new-password" placeholder="At least 6 characters" minLength={6} required />
              <button className="button primary-button" type="submit" disabled={pending}>
                {pending ? "Creating account..." : "Create account"}
              </button>
            </form>
          )}
          {notice && <p className={`notice ${notice.tone}`} role="status">{notice.text}</p>}
        </section>
      )}
      <p className="page-footnote">VV Login <span>•</span> Secure account access</p>
    </main>
  );
}

export default App;