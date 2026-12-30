export class ApiError extends Error {
  constructor(message, code, status = 0) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export async function request(
  path,
  {
    body,
    timeoutMs = 10000,
    expectedStatus,
    validateResponse,
    signal,
    ...options
  } = {},
) {
  const controller = new AbortController();

  let abortCode;
  function abort(code) {
    if (!controller.signal.aborted) {
      abortCode = code;
      controller.abort();
    }
  }
  const handleAbort = () => abort("REQUEST_ABORTED");
  if (signal?.aborted) handleAbort();
  else signal?.addEventListener("abort", handleAbort, { once: true });
  const timeout = setTimeout(() => abort("REQUEST_TIMEOUT"), timeoutMs);

  try {
    if (controller.signal.aborted) throw controller.signal.reason;
    const response = await fetch(path, {
      ...options,

      credentials: "same-origin",

      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...options.headers,
      },

      body: body === undefined ? undefined : JSON.stringify(body),

      signal: controller.signal,
    });

    let payload;

    try {
      payload = await response.json();
    } catch (error) {
      if (controller.signal.aborted) throw error;

      throw new ApiError(
        "서버 응답을 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.",
        "INVALID_RESPONSE",
        response.status,
      );
    }

    if (controller.signal.aborted) throw controller.signal.reason;

    if (!response.ok || payload?.success !== true) {
      throw new ApiError(
        payload?.error?.message ||
          "요청을 처리하지 못했습니다. 다시 시도해 주세요.",
        payload?.error?.code || "INVALID_RESPONSE",
        response.status,
      );
    }

    if (
      (expectedStatus !== undefined && response.status !== expectedStatus) ||
      (validateResponse && !validateResponse(payload))
    ) {
      throw new ApiError(
        "서버 응답 형식이 올바르지 않습니다. 처리 결과를 확인한 뒤 다시 시도해 주세요.",
        "INVALID_RESPONSE",
        response.status,
      );
    }

    return payload.data;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new ApiError(
        abortCode === "REQUEST_ABORTED"
          ? "요청을 취소했습니다."
          : "요청 시간이 초과되었습니다. 다시 시도해 주세요.",
        abortCode,
      );
    }

    if (error instanceof ApiError) throw error;

    throw new ApiError(
      "서버에 연결할 수 없습니다. 연결 상태를 확인하고 다시 시도해 주세요.",
      "NETWORK_ERROR",
    );
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", handleAbort);
  }
}
