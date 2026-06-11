export default function () {
	const i = __ITER + 1;
	const email = `testuser${i}@loadtest.com`;
	const password = 'password123';

	let loginRes = http.post(
		`${BASE_URL}/auth/login`,
		JSON.stringify({ email, password }),
		{ headers: HEADERS, timeout: '10s' }
	);

	let token = loginRes.json('accessToken');

	if (!token) {
		http.post(`${BASE_URL}/auth/signup`, JSON.stringify({ email, password }), {
			headers: HEADERS,
			timeout: '10s',
		});

		loginRes = http.post(
			`${BASE_URL}/auth/login`,
			JSON.stringify({ email, password }),
			{ headers: HEADERS, timeout: '10s' }
		);

		token = loginRes.json('accessToken');
		if (!token) return;

		const updateRes = http.put(
			`${BASE_URL}/user`,
			JSON.stringify({
				fullName: `Test User ${i}`,
				phone: `37529${String(i).padStart(7, '0')}`,
			}),
			{
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				timeout: '10s',
			}
		);

		const newToken = updateRes.json('accessToken');
		if (newToken) token = newToken;
	}

	http.del(`${BASE_URL}/order/current`, null, {
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${token}`,
		},
		timeout: '10s',
	});

	sleep(0.05);
}
