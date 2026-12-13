const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...JSON_HEADERS,
      ...(options.headers || {}),
    },
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('API locale non disponible');
  }

  const data = await response.json();
  if (!response.ok || data?.ok === false) {
    const err = new Error(data?.error || 'Erreur réseau');
    err.status = response.status;
    throw err;
  }
  return data;
}

export function fetchRemoteSamples() {
  return requestJson('/api/samples', { method: 'GET' });
}

export function upsertRemoteSample(sample) {
  return requestJson('/api/samples', {
    method: 'PUT',
    body: JSON.stringify({ sample }),
  });
}

export function syncAllRemoteSamples(samples) {
  return requestJson('/api/samples', {
    method: 'POST',
    body: JSON.stringify({ samples }),
  });
}

export function deleteRemoteSample(id) {
  return requestJson(`/api/samples?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function fetchRemoteSettings() {
  return requestJson('/api/settings', { method: 'GET' });
}

export function saveRemoteSettings(germs) {
  return requestJson('/api/settings', {
    method: 'PUT',
    body: JSON.stringify({ germs }),
  });
}
