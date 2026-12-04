import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { normalizeText } from "./validation";
import { createSupabaseServiceRoleClient } from "./supabase/server";

export async function checkSubmissionAbuse(
  request: Request,
  endpoint: string,
  payload: Record<string, unknown>,
): Promise<NextResponse | null> {

  if (normalizeText(payload.companyWebsite)) {
    return NextResponse.json(
      { ok: true, saved: false, message: "Submission received." },
      { status: 202 }
    );
  }

  const secret = process.env.RATE_LIMIT_HASH_SECRET;
  const supabase = createSupabaseServiceRoleClient();

  const forwarded = request.headers.get("x-forwarded-for");
  const address = forwarded?.split(",")[0]?.trim();

  const ip = process.env.NODE_ENV === "development"
    ? "127.0.0.1"
    : address;

  const unavailable = () => NextResponse.json(
    { ok: false, error: "Submission service is temporarily unavailable." },
    { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "60" } }
  );

  if (!supabase || !secret || secret.length < 32 || !ip || !isIP(ip)) {
    console.error("Rate limiter config:", { supabase: !!supabase, secretConfigured: !!secret, secretLength: secret?.length, validIp: !!ip && !!isIP(ip) });
    return unavailable();
  }

  const hash = createHmac("sha256", secret)
    .update(ip)
    .digest("hex");

  try {
    const { data, error } = await supabase.rpc(
      "consume_submission_rate_limit",
      { p_key: `${endpoint}:${hash}` }
    );

    if (error || typeof data !== "number") {
      console.error("Rate limiter error:", error?.code, error?.message, "Result type:", typeof data);
      return unavailable();
    }

    if (data > 5) {
      return NextResponse.json(
        { ok: false, error: "Too many submissions. Please try again later." },
        { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": "600" } }
      );
    }

    return null;
  } catch {
    return unavailable();
  }
}
