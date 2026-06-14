const API_BASE = "/api";

export interface QueryResponse {
  thread_id: string;
  content: string;
}

export interface EmailResponse {
  success: boolean;
  message: string;
}

export async function queryAgent(query: string): Promise<QueryResponse> {
  const res = await fetch(`${API_BASE}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Something went wrong");
  }

  return res.json();
}

export async function sendEmail(payload: {
  thread_id: string;
  sender_email: string;
  receiver_email: string;
  subject: string;
}): Promise<EmailResponse> {
  const res = await fetch(`${API_BASE}/send-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Something went wrong");
  }

  return res.json();
}
