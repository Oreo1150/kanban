export function formatDate(date) {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function formatDateTime(date) {
  if (!date) return '-';
  return new Date(date).toLocaleString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatNumber(num) {
  return new Intl.NumberFormat('th-TH').format(num);
}

export function calculatePercentage(current, total) {
  if (total === 0) return 0;
  return Math.round((current / total) * 100);
}

export function getStockLevel(current, min, max) {
  if (current <= min) {
    return { level: 'low', label: 'ต่ำ', color: 'red' };
  } else if (current >= max) {
    return { level: 'high', label: 'สูง', color: 'yellow' };
  } else {
    return { level: 'normal', label: 'ปกติ', color: 'green' };
  }
}