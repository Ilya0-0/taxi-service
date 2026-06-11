import http from 'k6/http';
import { check, sleep } from 'k6';

// docker run --rm -i -v "$(pwd):/scripts" --add-host host.docker.internal:host-gateway grafana/k6 run /scripts/seed.js; docker run --rm -i -v "$(pwd):/scripts" --add-host host.docker.internal:host-gateway grafana/k6 run /scripts/test.js

export const options = {
	vus: 1000,
	maxVUs: 1100,
	setupTimeout: '10m',
	stages: [
		{ duration: '1m', target: 100 },
		{ duration: '2m', target: 500 },
		{ duration: '3m', target: 1000 },
		{ duration: '2m', target: 1000 },
		{ duration: '1m', target: 0 },
	],
};

const BASE_URL = 'http://host.docker.internal:5000';
const HEADERS = { 'Content-Type': 'application/json' };

export function setup() {
	const users = [];

	for (let i = 1; i <= 1000; i++) {
		const email = `testuser${i}@loadtest.com`;
		const password = 'password123';

		const loginRes = http.post(
			`${BASE_URL}/auth/login`,
			JSON.stringify({ email, password }),
			{ headers: HEADERS, timeout: '10s' }
		);

		const token = loginRes.json('accessToken');

		if (!token) {
			console.log(`User ${i} login failed: ${loginRes.status}`);
			continue;
		}

		users.push({ token });

		if (i % 100 === 0) {
			console.log(`Progress: ${i}/1000, ready: ${users.length}`);
			sleep(0.5);
		} else {
			sleep(0.03);
		}
	}

	console.log(`Total users ready: ${users.length}`);
	return { users };
}

export default function (data) {
	const idx = (__VU - 1) % data.users.length;
	const user = data.users[idx];

	const headers = {
		'Content-Type': 'application/json',
		Authorization: `Bearer ${user.token}`,
	};

	http.del(`${BASE_URL}/order/current`, null, { headers, timeout: '10s' });

	const createRes = http.post(
		`${BASE_URL}/order`,
		JSON.stringify({
			addressStart: 'Start Address',
			addressFinish: 'Finish Address',
			distance: 10.5,
			price: 1337.1,
			tariffId: 2,
		}),
		{ headers, timeout: '10s' }
	);
	check(createRes, {
		'order status 201': (r) => r.status === 201,
		'order < 500ms': (r) => r.timings.duration < 500,
	});

	const analyticsRes = http.get(
		`${BASE_URL}/order/analytics/tariff-performance`,
		{ headers, timeout: '10s' }
	);
	check(analyticsRes, {
		'analytics status 200': (r) => r.status === 200,
		'analytics < 1000ms': (r) => r.timings.duration < 1000,
	});

	const tariffRes = http.get(`${BASE_URL}/tariff`, { headers, timeout: '10s' });
	check(tariffRes, {
		'tariff status 200': (r) => r.status === 200,
		'tariff < 300ms': (r) => r.timings.duration < 300,
	});

	http.del(`${BASE_URL}/order/current`, null, { headers, timeout: '10s' });

	sleep(1);
}
