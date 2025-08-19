export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const day = days[date.getDay()];
  const dateFormat = date.toLocaleDateString('vi-VN');
  return `${day}, ${dateFormat}`;
}

export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

export function isDateInPast(dateString: string): boolean {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return date < today;
}
