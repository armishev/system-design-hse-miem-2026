import http from 'k6/http';
import { check, sleep } from 'k6';

// Сценарий "Шторм": резкий пик — 0 -> 1000 VU за 10s, удержание, спад.
export let options = {
  stages: [
    { duration: '10s', target: 1000 }, // резкий взлёт
    { duration: '20s', target: 1000 }, // плато на пике
    { duration: '10s', target: 0 },    // спад (смотрим восстановление)
  ],
};

const BASE = 'http://backend:8081';

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export default function () {
  if (Math.random() < 0.8) {
    const payload = JSON.stringify({ user_id: randomInt(1, 2), amount: Math.random() * 100, description: 'k6 storm' });
    const res = http.post(`${BASE}/api/orders`, payload, { headers: { 'Content-Type': 'application/json' } });
    check(res, { 'created': (r) => r.status === 200 || r.status === 201 });
  } else {
    const res = http.get(`${BASE}/api/orders`);
    check(res, { 'list ok': (r) => r.status === 200 });
  }
  sleep(0.05);
}
