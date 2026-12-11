# Discovery Movies

Interface do catálogo Filminis. O visual segue o Figma (fundo escuro, header, grades de pôster e login). Os dados vêm da API Python que já existe em `backend`. Este front não altera o backend e não usa Cloudinary: o pôster é uma URL.

## O que dá para fazer

- A página inicial mostra o filme em destaque, os salvos e os adicionados recente.
- Explorar lista o catálogo com busca por título e filtros de gênero, ano, diretor e ator.
- Salvar filmes neste navegador.
- Entrar, criar conta e editar o perfil.
- Qualquer usuário logado envia filme novo. O de usuário comum fica pendente.
- O lápis de edição aparece para o administrador em qualquer filme e, para o usuário comum, só no filme que ele mesmo adicionou por esta interface.
- O administrador abre Solicitações para aprovar cadastros e edições, e pode excluir no detalhe.

Pedidos de edição ficam no `localStorage` deste navegador. A API só deixa administrador alterar ou excluir um filme.

## Como rodar

1. Suba a API, na pasta `backend/FILMESERVER`, com o MySQL configurado como no README do backend:

```bash
python server.py
```

A API escuta em `http://localhost:8000`.

2. Neste front:

```bash
cd frontend/discovery-movies
npm install
npm run dev
```

Se a API estiver em outra origem, crie um `.env` a partir de `.env.example`:

```bash
VITE_DATA_URL=http://localhost:8000
```

## Como conferir

- Sem login: Início mostra o catálogo aprovado e, no detalhe, só a ação Salvar. Explorar traz os filtros. O botão do header é **Entrar**.
- Com usuário comum: **Adicionar Filmes** envia o cadastro para aprovação. O lápis só aparece nos filmes que essa conta adicionou neste navegador. A exclusão não aparece.
- Com administrador: o cadastro já entra aprovado. Em **Solicitações** dá para aprovar filmes pendentes e aceitar uma edição vendo o antes e o depois. No detalhe, editar e excluir valem para qualquer filme.
