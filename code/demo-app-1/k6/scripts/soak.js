import http from 'k6/http';
import { check, sleep } from 'k6';

// Сценарий "Моя модификация" — ступенчатый soak на пробитие пула соединений.
// Держим постоянную нагрузку ступенями, чтобы найти "колено":
// при каком уровне конкурентности начинают идти 500-е и растёт latency.
export let options = {
  stages: [
    { duration: '30s', target: 100 },  // ступень 1
    { duration: '30s', target: 200 },  // ступень 2
    { duration: '30s', target: 300 },  // ступень 3
    { duration: '30s', target: 400 },  // ступень 4 — ожидаем пробитие пула
    { duration: '20s', target: 0 },
  ],
};

const BASE = 'http://backend:8081';

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export default function () {
  if (Math.random() < 0.8) {
    const payload = JSON.stringify({ user_id: randomInt(1, 2), amount: Math.random() * 100, description: 'k6 soak' });
    const res = http.post(`${BASE}/api/orders`, payload, { headers: { 'Content-Type': 'application/json' } });
    check(res, { 'created': (r) => r.status === 200 || r.status === 201 });
  } else {
    const res = http.get(`${BASE}/api/orders`);
    check(res, { 'list ok': (r) => r.status === 200 });
  }
  sleep(0.05);
}
