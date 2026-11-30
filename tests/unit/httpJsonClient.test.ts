import { describe, expect, it, vi } from "vitest";

import { HttpJsonClient } from "../../src/shared/infrastructure/HttpJsonClient";

describe("shared JSON transport", () => {
  it("joins the catalog path and forwards cancellation without interpreting JSON", async () => {
    const data = { schemaVersion: 99, arbitrary: [1, 2] };
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(data)));
    const controller = new AbortController();
    const result = await new HttpJsonClient("/packs/", fetcher).read("manifest.json", controller.signal);
    expect(fetcher).toHaveBeenCalledExactlyOnceWith("/packs/manifest.json", { signal: controller.signal });
    expect(result).toEqual({ data });
  });

  it.each([
    { code: "http", response: () => Promise.resolve(new Response("Unavailable", { status: 503 })) },
    { code: "invalid-json", response: () => Promise.resolve(new Response("not JSON")) },
    { code: "network", response: () => Promise.reject(new Error("offline")) },
  ])("reports $code without throwing into game UI", async ({ code, response }) => {
    const fetcher = vi.fn<typeof fetch>().mockImplementation(response);
    const result = await new HttpJsonClient("/packs", fetcher).read("one.json");
    expect(result.error?.code).toBe(code);
    expect(result.error?.message).toContain("/packs/one.json");
    expect(result.data).toBeUndefined();
  });

  it("keeps an aborted request tied to its caller's signal", async () => {
    const controller = new AbortController();
    const fetcher = vi.fn<typeof fetch>().mockImplementation((_url, options) => new Promise((_resolve, reject) => {
      options?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
    }));
    const result = new HttpJsonClient("/packs", fetcher).read("one.json", controller.signal);
    controller.abort();
    expect((await result).error?.code).toBe("network");
    expect(fetcher.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  });
});
