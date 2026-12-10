export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || body?.error || `Request failed (${status})`);
    this.status = status;
    this.body = body || {};
  }
}

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, { ...options, signal: options.signal ?? AbortSignal.timeout(options.timeoutMs ?? 25_000) });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError(0, { error: "network", message: "Could not reach the server. Check your connection and try again." });
  }
  let body = null;
  try {
    body = await response.json();
  } catch {
    /* non-JSON response: handled by the status check below */
  }
  if (!response.ok) throw new ApiError(response.status, body);
  return body;
}

export const getJson = (url, options) => request(url, { ...options, headers: { accept: "application/json" } });

export const postJson = (url, data, options) =>
  request(url, {
    ...options,
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(data),
  });
