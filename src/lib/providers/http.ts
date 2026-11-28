export class ProviderHttpError extends Error {
  status: number;
  body: string;

  constructor(message: string, status: number, body: string) {
    super(message);
    this.name = "ProviderHttpError";
    this.status = status;
    this.body = body;
  }
}

export async function postJson<T>(
  url: string,
  body: unknown,
  init?: {
    headers?: Record<string, string>;
    timeoutMs?: number;
  },
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    init?.timeoutMs ?? 20_000,
  );

  try {
    let response: Response;
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(init?.headers ?? {}),
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new ProviderHttpError(
          `Timed out calling ${url}`,
          408,
          "timeout",
        );
      }
      throw error;
    }

    const text = await response.text();
    if (!response.ok) {
      throw new ProviderHttpError(
        `HTTP ${response.status} from ${url}`,
        response.status,
        text.slice(0, 500),
      );
    }

    return text ? (JSON.parse(text) as T) : ({} as T);
  } finally {
    clearTimeout(timeout);
  }
}
