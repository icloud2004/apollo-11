const key = 'apollo-ambience';

export function soundEnabled(fallback = false) {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? fallback : saved === 'true';
  } catch {
    return fallback;
  }
}

export function saveSound(enabled: boolean) {
  try {
    localStorage.setItem(key, String(enabled));
    localStorage.removeItem('eagle-sound');
  } catch {
    // El control sigue funcionando durante esta visita.
  }
}
