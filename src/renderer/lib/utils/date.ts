export function formatDate(date: string | number | Date) {
  const d = new Date(date);
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatTime(date: string | number | Date | null) {
  if (!date) return new Date().toLocaleTimeString();
  return new Date(date).toLocaleTimeString();
}
