// Extracts a clean, user-presentable message from an axios error.
// Never surfaces raw stack traces, Axios's own "Network Error" string, or
// other internals — falls back to a plain, honest message instead.
export const getErrorMessage = (err) => {
  const backendMessage = err?.response?.data?.message;
  if (backendMessage) return backendMessage;

  if (err?.code === "ECONNABORTED" || /timeout/i.test(err?.message || "")) {
    return "The request timed out. Please check your connection and try again.";
  }
  if (!err?.response) {
    return "Network error — please check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
};
