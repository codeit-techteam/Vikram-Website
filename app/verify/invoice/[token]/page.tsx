import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Invoice verification",
  robots: { index: false, follow: false },
};

type VerifyPayload = {
  valid?: boolean;
  reason?: string;
  invoiceNumber?: string;
  orderNumber?: string;
  invoiceDate?: string;
  status?: string;
  gstCompliant?: boolean;
  grandTotal?: number;
};

async function verifyInvoice(token: string): Promise<VerifyPayload> {
  const base = (
    process.env.BACKEND_API_BASE_URL ||
    process.env.NEXT_PUBLIC_BACKEND_API_BASE_URL ||
    ""
  ).replace(/\/$/, "");
  if (!base) {
    return {
      valid: false,
      reason: "Invoice verification is not configured on this website.",
    };
  }
  const response = await fetch(
    `${base}/api/v1/invoices/verify/${encodeURIComponent(token)}`,
    { cache: "no-store" },
  );
  if (!response.ok) {
    return { valid: false, reason: "Unable to verify this invoice." };
  }
  const json = (await response.json()) as { data?: VerifyPayload };
  return json.data ?? { valid: false, reason: "Unable to verify this invoice." };
}

export default async function VerifyInvoicePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const result = await verifyInvoice(token);

  return (
    <main className="py-16 sm:py-20">
      <Container size="narrow">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
          Bajriwala
        </p>
        <h1 className="mt-3 text-3xl font-bold text-ink">Invoice verification</h1>
        <p className="mt-3 text-sm text-muted">
          This page confirms whether an invoice record exists. It does not display customer
          phone numbers, addresses, or payment credentials.
        </p>
        <div className="mt-8 rounded-2xl border border-line bg-white p-6">
          {result.valid ? (
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-muted">Status</dt>
                <dd className="font-semibold text-ink">Valid invoice</dd>
              </div>
              <div>
                <dt className="text-muted">Invoice number</dt>
                <dd className="font-semibold text-ink">{result.invoiceNumber}</dd>
              </div>
              <div>
                <dt className="text-muted">Order reference</dt>
                <dd className="font-semibold text-ink">{result.orderNumber}</dd>
              </div>
              <div>
                <dt className="text-muted">Issue date</dt>
                <dd className="font-semibold text-ink">
                  {result.invoiceDate
                    ? new Date(result.invoiceDate).toLocaleString("en-IN")
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Invoice type</dt>
                <dd className="font-semibold text-ink">
                  {result.gstCompliant ? "GST tax invoice" : "Invoice (GST details incomplete)"}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="font-semibold text-ink">
              {result.reason ?? "This invoice could not be verified."}
            </p>
          )}
        </div>
      </Container>
    </main>
  );
}
