export async function apiFetch(path, options = {}) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(path, {
    credentials: 'same-origin',
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(
      data?.error || `Permintaan gagal (${response.status}). Silakan coba lagi.`
    );
    error.status = response.status;
    error.code = data?.code;
    throw error;
  }

  return data;
}
