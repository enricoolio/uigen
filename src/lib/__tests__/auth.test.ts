// @vitest-environment node
import { describe, test, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const mockCookies = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
};

vi.mock("next/headers", () => ({
  cookies: vi.fn(() => Promise.resolve(mockCookies)),
}));

import { SignJWT } from "jose";
import { getSession } from "@/lib/auth";

const JWT_SECRET = new TextEncoder().encode("development-secret-key");

async function createToken(
  payload: Record<string, unknown>,
  options?: { expired?: boolean }
) {
  const builder = new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt();

  if (options?.expired) {
    builder.setExpirationTime(new Date(Date.now() - 1000));
  } else {
    builder.setExpirationTime("7d");
  }

  return builder.sign(JWT_SECRET);
}

describe("getSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("returns null when no cookie is set", async () => {
    mockCookies.get.mockReturnValue(undefined);

    const session = await getSession();

    expect(session).toBeNull();
    expect(mockCookies.get).toHaveBeenCalledWith("auth-token");
  });

  test("returns session payload for a valid token", async () => {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const token = await createToken({
      userId: "user-123",
      email: "test@example.com",
      expiresAt: expiresAt.toISOString(),
    });

    mockCookies.get.mockReturnValue({ value: token });

    const session = await getSession();

    expect(session).not.toBeNull();
    expect(session!.userId).toBe("user-123");
    expect(session!.email).toBe("test@example.com");
  });

  test("returns null for an expired token", async () => {
    const token = await createToken(
      {
        userId: "user-123",
        email: "test@example.com",
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      },
      { expired: true }
    );

    mockCookies.get.mockReturnValue({ value: token });

    const session = await getSession();

    expect(session).toBeNull();
  });

  test("returns null for an invalid token", async () => {
    mockCookies.get.mockReturnValue({ value: "not-a-valid-jwt" });

    const session = await getSession();

    expect(session).toBeNull();
  });

  test("returns null for a token signed with wrong secret", async () => {
    const wrongSecret = new TextEncoder().encode("wrong-secret");
    const token = await new SignJWT({
      userId: "user-123",
      email: "test@example.com",
    })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("7d")
      .setIssuedAt()
      .sign(wrongSecret);

    mockCookies.get.mockReturnValue({ value: token });

    const session = await getSession();

    expect(session).toBeNull();
  });

  test("returns null for empty string token", async () => {
    mockCookies.get.mockReturnValue({ value: "" });

    const session = await getSession();

    expect(session).toBeNull();
  });
});
