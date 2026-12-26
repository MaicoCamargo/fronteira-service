const dotenv = require('dotenv');

// .env.test (local, fora do git) vence o .env; variaveis ja definidas (ex.: CI) vencem os dois
dotenv.config({ path: '.env.test' });
dotenv.config();

// os testes apagam tabelas: nunca podem rodar contra o banco de desenvolvimento
const database = process.env.DB_POSTGRES_DATABASE || 'new_fronteira_test';
if (!/_test$/.test(database)) {
    throw new Error(
        `Testes abortados: DB_POSTGRES_DATABASE="${database}" nao termina com "_test". Defina-o em .env.test (veja .env.test.example).`
    );
}
