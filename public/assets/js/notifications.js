import { api } from './api.js';

export async function markRead(notificationId) {
  return api.patch(`/notifications/${notificationId}/read`, {});
}

export async function fetchAll() {
  return api.get('/notifications');
}
