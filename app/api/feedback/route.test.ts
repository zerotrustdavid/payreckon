// @vitest-environment node
//
// Route-level tests for the feedback endpoint. lib/feedback/resend.test.ts
// covers the pure helpers; these cover the controls that only exist in the
// handler itself — content type, same-origin, rate limiting, the honeypot,
// a missing key — and the rule that success is never reported unless Resend
// actually returned a message id. fetch is stubbed throughout: no test here
// makes a network call.

import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const ORIGIN = "https://www.payreckon.co.uk";
const URL_ = `${ORIGIN}/api/feedback`;
const VALID = { type: "accuracy", message: "The dividend tax figure looks wrong to me." };

// The route keeps one rate limiter per module instance, keyed on
// x-forwarded-for. Give every request its own address unless a test is
// deliberately exercising the limit.
let ipCounter = 0;
const freshIp = () => `203.0.113.${++ipCounter}`;

function request(
  body: unknown,
  {
    origin = ORIGIN,
    contentType = "application/json",
    ip = freshIp(),
  }: { origin?: string | null; contentType?: string; ip?: string } = {},
) {
  const headers = new Headers({ "content-type": contentType, "x-forwarded-for": ip });
  if (origin !== null) headers.set("origin", origin);
  return new NextRequest(URL_, {
    method: "POST",
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("PAYRECKON_FEEDBACK_SENDING", "re_test_placeholder");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function resendReplies(status: number, body: unknown) {
  fetchMock.mockResolvedValueOnce(
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json" },
    }),
  );
}

describe("POST /api/feedback — request gating", () => {
  it("rejects a non-JSON content type with 415", async () => {
    const res = await POST(request("type=bug", { contentType: "text/plain" }));
    expect(res.status).toBe(415);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a request with no Origin header with 403", async () => {
    const res = await POST(request(VALID, { origin: null }));
    expect(res.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a cross-origin request with 403", async () => {
    const res = await POST(request(VALID, { origin: "https://evil.example" }));
    expect(res.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a malformed JSON body with 400", async () => {
    const res = await POST(request("{not json"));
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an unrecognised feedback type with 400", async () => {
    const res = await POST(request({ ...VALID, type: "marketing" }));
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rate-limits the sixth request from one address within the window", async () => {
    const ip = freshIp();
    // Invalid bodies still count towards the limit and never reach Resend.
    for (let i = 0; i < 5; i++) {
      const res = await POST(request({ type: "nope" }, { ip }));
      expect(res.status).toBe(400);
    }
    const sixth = await POST(request(VALID, { ip }));
    expect(sixth.status).toBe(429);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/feedback — honeypot and configuration", () => {
  it("reports success to a filled honeypot without sending anything", async () => {
    const res = await POST(request({ ...VALID, botcheck: "I am a bot" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 503 rather than pretending to send when the key is missing", async () => {
    vi.stubEnv("PAYRECKON_FEEDBACK_SENDING", "");
    const res = await POST(request(VALID));
    expect(res.status).toBe(503);
    expect((await res.json()).ok).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/feedback — success only on a real message id", () => {
  it("sends a plain-text email through Resend and reports success", async () => {
    resendReplies(200, { id: "email_123" });
    const res = await POST(request(VALID));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("Bearer re_test_placeholder");

    const sent = JSON.parse(init.body);
    expect(sent.from).toMatch(/@payreckon\.co\.uk>?$/);
    expect(sent.subject).toBe("PayReckon feedback — A figure looks wrong");
    expect(sent.text).toBe(VALID.message);
    expect(sent).not.toHaveProperty("html");
  });

  it("returns 502 when Resend replies 2xx with no message id", async () => {
    resendReplies(200, {});
    const res = await POST(request(VALID));
    expect(res.status).toBe(502);
    expect((await res.json()).ok).toBe(false);
  });

  it("returns 502 when Resend rejects the send", async () => {
    resendReplies(403, { message: "The domain is not verified" });
    const res = await POST(request(VALID));
    expect(res.status).toBe(502);
    expect((await res.json()).ok).toBe(false);
  });

  it("returns 502 when Resend cannot be reached", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    const res = await POST(request(VALID));
    expect(res.status).toBe(502);
    expect((await res.json()).ok).toBe(false);
  });

  it("never logs the visitor's message", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    resendReplies(422, { message: "Invalid to field" });
    await POST(request(VALID));
    const logged = errorSpy.mock.calls.flat().map(String).join(" ");
    expect(logged).not.toContain(VALID.message);
  });
});
