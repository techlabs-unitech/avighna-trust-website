import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logoutAdmin } from "./actions";
import styles from "./dashboard.module.css";
import Link from "next/link";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Dashboard | Avighna Foundation",
  robots: { index: false, follow: false },
};

const modules = [
  {
    title: "Contact Enquiries",
    table: "contact_enquiries",
    icon: "✉",
    description: "General enquiries from website visitors",
  },
  {
    title: "Admission Enquiries",
    table: "admission_enquiries",
    icon: "🎓",
    description: "Student admission requests",
  },
  {
    title: "Volunteer Registrations",
    table: "volunteer_registrations",
    icon: "🤝",
    description: "Volunteer applications and registrations",
  },
  {
    title: "Pilgrimage Requests",
    table: "planned_trip_requests",
    icon: "📍",
    description: "Planned pilgrimage and travel requests",
  },
  {
    title: "Newsletter Subscribers",
    table: "newsletter_subscriptions",
    icon: "📰",
    description: "Newsletter subscription records",
  },
];
const recordLinks: Record<string, string> = {
  contact_enquiries: "contact",
  admission_enquiries: "admission",
  volunteer_registrations: "volunteer",
  planned_trip_requests: "pilgrimage",
  newsletter_subscriptions: "newsletter",
};

export default async function AdminPage() {
  await connection();
  await requireAdminOrRedirect();

  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    redirect("/admin/login?error=config");
  }

  const records = await Promise.all(
    modules.map(async (item) => {
      const { count, error } = await supabase
        .from(item.table)
        .select("*", { count: "exact", head: true });

      return {
        ...item,
        count: error ? null : count ?? 0,
      };
    })
  );

  const total = records.some((item) => item.count === null)
    ? null
    : records.reduce((sum, item) => sum + (item.count ?? 0), 0);

  return (
    <main className={styles.dashboard}>
      <header className={styles.header}>
        <div>
          <h2>AVIGHNA FOUNDATION</h2>
          <p>Administration Portal</p>
        </div>

        <form action={logoutAdmin}>
          <button className={styles.logout}>
            Sign out
          </button>
        </form>
      </header>

      <div className={styles.content}>
        <section className={styles.welcome}>
          <div>
            <span className={styles.eyebrow}>
              ADMINISTRATION
            </span>
            <h1>Dashboard Overview</h1>
            <p>
              Welcome back, Administrator.
              Monitor website submissions from one place.
            </p>
          </div>
          <span className={styles.secure}>
            ● Authenticated administrator
          </span>
        </section>

        <section className={styles.grid}>
          <article className={styles.card}>
            <span className={styles.icon}>▦</span>
            <h3>Total Submissions</h3>
            <strong>{total ?? "—"}</strong>
            <p>Combined records across all modules</p>
          </article>

          {records.map((item) => (
            <article
              className={styles.card}
              key={item.table}
            >
              <span className={styles.icon}>
                {item.icon}
              </span>
              <h3>{item.title}</h3>
              <strong>{item.count ?? "—"}</strong>
              <p>
                {item.count === null
                  ? "Unable to retrieve records"
                  : item.description}
              </p>
              <Link
  className={styles.viewLink}
  href={`/admin/records?type=${recordLinks[item.table]}`}
>
  View records →
</Link>
            </article>
          ))}
        </section>

        <section className={styles.panel}>
          <h2>Submission Overview</h2>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Module</th>
                  <th>Total Records</th>
                  <th>Connection</th>
                </tr>
              </thead>
              <tbody>
                {records.map((item) => (
                  <tr key={item.table}>
                    <td>{item.title}</td>
                    <td>{item.count ?? "Unavailable"}</td>
                    <td>
                      {item.count === null
                        ? "Error"
                        : "Connected"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className={styles.footer}>
          Avighna Foundation · Secure Administration Portal
        </footer>
      </div>
    </main>
  );
}