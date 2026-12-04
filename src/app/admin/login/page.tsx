import type { Metadata } from "next";
import { Suspense } from "react";
import { loginAdmin } from "../actions";
import styles from "../admin.module.css";

export const metadata: Metadata = {
  title: "Admin Login | Avighna Foundation",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ error?: string }>;

async function LoginForm({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { error } = await searchParams;

  const messages: Record<string, string> = {
    missing: "Please enter your email and password.",
    invalid: "Invalid email or password.",
    forbidden: "You are not authorised to access this dashboard.",
    config: "Authentication service is unavailable.",
  };

  return (
    <form action={loginAdmin} className={styles.loginForm}>
      {error && (
        <div role="alert" className={styles.error}>
          {messages[error] || "Unable to sign in."}
        </div>
      )}

      <label htmlFor="email">Email address</label>
      <input
        id="email"
        name="email"
        type="email"
        placeholder="Enter administrator email"
        autoComplete="username"
        required
      />

      <label htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        placeholder="Enter password"
        autoComplete="current-password"
        required
      />

      <button type="submit">Sign in to dashboard</button>
    </form>
  );
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main className={styles.loginPage}>
      <section className={styles.loginCard}>
        <div className={styles.brand}>AVIGHNA FOUNDATION</div>
        <div className={styles.eyebrow}>ADMINISTRATION PORTAL</div>
        <h1>Welcome back</h1>
        <p>Sign in to manage the Avighna Trust website.</p>

        <Suspense fallback={<p>Loading sign-in form...</p>}>
          <LoginForm searchParams={searchParams} />
        </Suspense>

        <div className={styles.securityNote}>
          Restricted access - authorised administrators only.
        </div>

        <a href="/">Return to website</a>
      </section>
    </main>
  );
}
