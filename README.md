# app-guincho-back

MVP backend para gerenciamento de corridas de guincho.

## Rodando o projeto

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Gere o banco de dados e o Prisma Client:
   ```bash
   npx prisma migrate dev --name init
   ```
3. Rode o servidor:
   ```bash
   npm run start:dev
   ```

Endpoints principais:
- POST `/auth/register`
- POST `/auth/login`
- POST `/rides/create`
