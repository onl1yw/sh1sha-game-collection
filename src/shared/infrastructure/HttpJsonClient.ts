export interface JsonLoadError {
  code: "network" | "http" | "invalid-json";
  message: string;
}

export type JsonLoadResult =
  | { data: unknown; error?: never }
  | { data?: never; error: JsonLoadError };

/** JSON transport for game adapters; schema validation belongs to the caller. */
export class HttpJsonClient {
  public constructor(
    private readonly baseUrl: string,
    private readonly fetcher: typeof fetch = globalThis.fetch.bind(globalThis),
  ) {}

  public async read(file: string, signal?: AbortSignal): Promise<JsonLoadResult> {
    const url = `${this.baseUrl.replace(/\/$/, "")}/${file}`;
    let response: Response;
    try {
      response = await this.fetcher(url, signal ? { signal } : undefined);
    } catch {
      return { error: { code: "network", message: `Could not load ${url}` } };
    }
    if (!response.ok) {
      return { error: {
        code: "http", message: `Could not load ${url}: HTTP ${response.status}`,
      } };
    }
    try {
      return { data: await response.json() as unknown };
    } catch {
      return { error: { code: "invalid-json", message: `${url} is not valid JSON` } };
    }
  }
}
