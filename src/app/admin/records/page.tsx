import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logoutAdmin } from "../actions";
import styles from "../dashboard.module.css";

export const instant = false;

export const metadata: Metadata = {
  title: "Manage Submissions | Avighna Foundation",
  robots: { index: false, follow: false },
};

const modules = [
  { key: "contact", title: "Contact Enquiries", table: "contact_enquiries" },
  { key: "admission", title: "Admission Enquiries", table: "admission_enquiries" },
  { key: "volunteer", title: "Volunteers", table: "volunteer_registrations" },
  { key: "pilgrimage", title: "Pilgrimage Requests", table: "planned_trip_requests" },
  { key: "newsletter", title: "Newsletter Subscribers", table: "newsletter_subscriptions" },
];

const allowedFields = [
  "name",
  "full_name",
  "student_name",
  "parent_name",
  "email",
  "phone",
  "subject",
  "message",
  "status",
  "age",
  "gender",
  "destination",
  "preferred_date",
  "travel_date",
  "area",
  "created_at",
];

const PAGE_SIZE = 20;

function formatValue(value: unknown) {
  if (value === null || value === undefined) return "—";

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function formatHeading(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function RecordsPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    q?: string;
    page?: string;
  }>;
}) {
  await connection();
  await requireAdminOrRedirect();

  const params = await searchParams;

  const selected =
    modules.find((item) => item.key === params.type) ??
    modules[0];

  const search =
    typeof params.q === "string"
      ? params.q.trim().slice(0, 100)
      : "";

  const requestedPage = Number(params.page);

  const page =
    Number.isSafeInteger(requestedPage) &&
    requestedPage > 0
      ? Math.min(requestedPage, 10000)
      : 1;

  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    redirect("/admin/login?error=config");
  }

  let query = supabase
    .from(selected.table)
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (search) {
    const safeSearch = search.replace(/[%_\\]/g, "\\$&");
    query = query.ilike("email", `%${safeSearch}%`);
  }

  const { data, error, count } = await query.range(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE - 1
  );

  const records = (data ?? []) as Record<string, unknown>[];

  const columns = allowedFields.filter((field) =>
    records.some((record) => field in record)
  );

  const totalPages = Math.max(
    1,
    Math.ceil((count ?? 0) / PAGE_SIZE)
  );

  function pageLink(nextPage: number) {
    return `/admin/records?${new URLSearchParams({
      type: selected.key,
      q: search,
      page: String(nextPage),
    })}`;
  }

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
        <Link href="/admin" className={styles.backLink}>
          ← Dashboard overview
        </Link>

        <section className={styles.welcome}>
          <div>
            <span className={styles.eyebrow}>
              SUBMISSION MANAGEMENT
            </span>
            <h1>{selected.title}</h1>
            <p>View and search website submissions.</p>
          </div>
        </section>

        <nav className={styles.tabs}>
          {modules.map((item) => (
            <Link
              key={item.key}
              href={`/admin/records?type=${item.key}`}
              className={
                selected.key === item.key
                  ? styles.activeTab
                  : styles.tab
              }
            >
              {item.title}
            </Link>
          ))}
        </nav>

        <section className={styles.panel}>
          <form
            action="/admin/records"
            method="GET"
            className={styles.searchForm}
          >
            <input
              type="hidden"
              name="type"
              value={selected.key}
            />

            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Search by email address"
              aria-label="Search by email address"
              maxLength={100}
            />

            <button className={styles.primaryButton}>
              Search
            </button>

            <Link
              className={styles.secondaryButton}
              href={`/admin/records?type=${selected.key}`}
            >
              Clear
            </Link>
          </form>

          <p className={styles.recordCount}>
            {error
              ? "Records unavailable"
              : `${count ?? 0} matching records`}
          </p>

          {error ? (
            <div className={styles.errorBox}>
              Unable to retrieve records. Please try again.
            </div>
          ) : records.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No records found</h3>
              <p>No submissions match your selection.</p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th key={column}>
                        {formatHeading(column)}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {records.map((record, index) => (
                    <tr key={String(record.id ?? index)}>
                      {columns.map((column) => (
                        <td key={column}>
                          {formatValue(record[column])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!error && (
            <div className={styles.pagination}>
              {page > 1 && (
                <Link href={pageLink(page - 1)}>
                  ← Previous
                </Link>
              )}

              <span>
                Page {page} of {totalPages}
              </span>

              {page < totalPages && (
                <Link href={pageLink(page + 1)}>
                  Next →
                </Link>
              )}
            </div>
          )}
        </section>

        <footer className={styles.footer}>
          Avighna Foundation · Secure Administration Portal
        </footer>
      </div>
    </main>
  );
}