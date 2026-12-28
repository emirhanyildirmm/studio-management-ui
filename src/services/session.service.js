// Ders oturumlarını okur, oluşturur ve günceller; program filtrelerini API’ye iletir.
import { request } from '../api.js';

export function getTodaySessions(options) {
  return request('/api/sessions/getTodaySessions', options);
}

export function getSessions({ date, roomId } = {}, options) {
  // Tarih veya salon seçilmişse adrese filtre olarak eklenir.
  const query = new URLSearchParams();
  if (date) query.set('date', date);
  if (roomId) query.set('roomId', roomId);
  const suffix = query.size ? `?${query}` : '';
  return request(`/api/sessions/getSessions${suffix}`, options);
}

// Verilen günün haftasındaki bütün oturumlar tek istekle gelir.
export function getWeekSessions(date, options) {
  return request(`/api/sessions/getWeekSessions?date=${date}`, options);
}

export function getSessionById(id, options) {
  return request(`/api/sessions/getSessionById/${id}`, options);
}

// Formdaki saati ve numaraları API’nin beklediği biçime çevirir.
function toSessionBody(values) {
  return {
    date: values.date,
    time: values.time.replace(':', '.'),
    lessonTypeId: Number(values.lessonTypeId),
    roomId: Number(values.roomId),
    trainerId: Number(values.trainerId),
    capacity: Number(values.capacity),
  };
}

export function createSession(values) {
  return request('/api/sessions/createSession', { method: 'POST', body: toSessionBody(values) });
}

export function updateSession(id, values) {
  return request(`/api/sessions/updateSession/${id}`, { method: 'PUT', body: toSessionBody(values) });
}

export function deleteSession(id) {
  return request(`/api/sessions/deleteSession/${id}`, { method: 'DELETE' });
}

// Oturumun kayıtlı ve bekleyen üyeleri, kayıt sırasıyla gelir.
export function getSessionMembers(sessionId, options) {
  return request(`/api/sessions/getSessionMembers/${sessionId}`, options);
}

export function addSessionMember(sessionId, memberId) {
  return request(`/api/sessions/addSessionMember/${sessionId}`, {
    method: 'POST',
    body: { memberId: Number(memberId) },
  });
}

export function removeSessionMember(sessionId, memberId) {
  return request(`/api/sessions/removeSessionMember/${sessionId}/${memberId}`, { method: 'DELETE' });
}
