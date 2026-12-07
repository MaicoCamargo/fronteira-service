// auth-service falso, usado so pelo CI: aceita qualquer credencial e responde como ADMIN
require('http')
    .createServer((req, res) => {
        const content = req.method === 'POST' ? 'ci-jwt' : { username: 'test', roles: ['ADMIN'] };
        res.writeHead(req.url === '/auth' ? 200 : 404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ content }));
    })
    .listen(8005, '127.0.0.1');
