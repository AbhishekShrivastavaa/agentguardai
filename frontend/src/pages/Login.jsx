import { useState } from "react";
import { ArrowUpRight, LockKeyhole, Shield, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        await register(username.trim(), email.trim(), password);
      }
      await login(username.trim(), password);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="auth-page">
    <div className="auth-frame">
      <header className="auth-brandbar">
        <a className="auth-brand" href="/" aria-label="AgentGuard AI home">
          <span className="auth-logo"><Shield size={21} /></span>
          <span><strong>AgentGuard<span>AI</span></strong><small>SECURITY GATEWAY</small></span>
        </a>
        <div className="auth-secure-note"><LockKeyhole size={13} /> PRIVATE BY DESIGN</div>
      </header>

      <div className="auth-layout">
        <section className="auth-story">
          <div className="auth-story-kicker"><span>AG</span> SECURITY FOR AI RUNTIMES</div>
          <div className="auth-story-main">
            <h1>{isRegister ? <>Build with<br /><em>clear guardrails.</em></> : <>Keep every<br />agent action <em>accountable.</em></>}</h1>
            <p className="auth-story-copy">Inspect prompts and proposed tool calls, apply policy before execution, and keep each gateway decision ready for review.</p>
          </div>

          <div className="auth-capabilities" aria-label="AgentGuard capabilities">
            <div className="auth-capability">
              <span className="auth-capability-index">01</span>
              <span><strong>Inspect</strong><small>Prompts, responses, and tool requests</small></span>
            </div>
            <div className="auth-capability">
              <span className="auth-capability-index">02</span>
              <span><strong>Enforce</strong><small>Allow, redact, block, or request review</small></span>
            </div>
            <div className="auth-capability">
              <span className="auth-capability-index">03</span>
              <span><strong>Explain</strong><small>Keep a record of the decision and evidence</small></span>
            </div>
          </div>

          <p className="auth-disclaimer"><ShieldCheck size={15} /> AgentGuard returns decisions; your agent runtime remains responsible for enforcing them.</p>
        </section>

        <section className="auth-card">
          <div className="auth-card-top"><span className="auth-card-kicker">WORKSPACE ACCESS <span>/</span> {isRegister ? "NEW ACCOUNT" : "SIGN IN"}</span><LockKeyhole className="auth-card-mark" size={18} /></div>
          <h2>{isRegister ? "Create an account" : "Welcome back"}</h2>
          <p className="auth-subtitle">{isRegister ? "Set up your AgentGuard workspace." : "Sign in to continue to your security workspace."}</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="username">Username or email</label>
            <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} minLength={3} maxLength={254} required autoComplete="username" placeholder="you or your username" />
            {isRegister && <><label htmlFor="email">Email address</label><input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com" /></>}
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} maxLength={128} required autoComplete={isRegister ? "new-password" : "current-password"} placeholder={isRegister ? "At least 8 characters" : "Enter your password"} />
            {error && <div className="auth-error" role="alert">{error}</div>}
            <button className="auth-submit" disabled={loading}>{loading ? "Please wait…" : isRegister ? "Create my account" : "Sign in to AgentGuard"}<ArrowUpRight size={16} /></button>
          </form>
          <div className="auth-switch">{isRegister ? "Already have an account?" : "New to AgentGuard?"}<button type="button" onClick={() => { setIsRegister(!isRegister); setError(""); }}>{isRegister ? "Sign in" : "Create account"}</button></div>
          <div className="auth-card-foot"><LockKeyhole size={13} /><span>Your credentials are protected in transit.</span></div>
        </section>
      </div>
      <footer className="auth-bottom"><span>AGENTGUARD AI <i /> SECURITY GATEWAY</span><span>Decisions stay visible. Enforcement stays with your runtime.</span></footer>
    </div>
  </main>;
}
