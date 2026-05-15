# API MinIO

Projeto para subir o [MinIO](https://www.min.io/) em container Docker — armazenamento de objetos compatível com a API **Amazon S3**, ideal para desenvolvimento local, homologação e ambientes on-premise.

## O que é o MinIO?

O MinIO é um servidor de objetos de alto desempenho. Você organiza arquivos em **buckets** (como pastas na nuvem) e acessa via API S3, console web ou SDKs compatíveis com AWS.

## Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/macOS) ou Docker Engine (Linux)
- Git (opcional, para clonar o repositório)

## Início rápido

```bash
# 1. Clonar o repositório
git clone https://github.com/Anailson/apio-minio.git
cd apio-minio

# 2. (Opcional) Configurar credenciais
copy .env.example .env    # Windows
# cp .env.example .env    # Linux/macOS

# 3. Subir o serviço
docker compose up -d --build

# 4. Verificar se está rodando
docker compose ps
```

## Acesso

| Serviço        | URL                      | Porta |
|----------------|--------------------------|-------|
| API S3         | http://localhost:9000    | 9000  |
| Console web    | http://localhost:9001    | 9001  |

### Credenciais padrão

| Variável              | Valor padrão (sem `.env`) |
|-----------------------|---------------------------|
| `MINIO_ROOT_USER`     | `minioadmin`              |
| `MINIO_ROOT_PASSWORD` | `minioadmin`              |

> Se você criar o arquivo `.env` a partir do `.env.example`, a senha sugerida é `minioadmin123`.

## Estrutura do projeto

```
api-minio/
├── Dockerfile           # Imagem baseada em quay.io/minio/minio
├── docker-compose.yml   # Orquestração e volume persistente
├── .env.example         # Modelo de variáveis de ambiente
├── .gitignore
├── .dockerignore
├── docs/
│   ├── GUIA-CONFIGURACAO.md
│   └── GUIA-CONFIGURACAO.pdf
└── README.md
```

## Variáveis de ambiente

| Variável              | Descrição                          | Padrão       |
|-----------------------|------------------------------------|--------------|
| `MINIO_ROOT_USER`     | Usuário administrador (access key) | `minioadmin` |
| `MINIO_ROOT_PASSWORD` | Senha administrador (secret key)   | `minioadmin` |

Crie um arquivo `.env` na raiz do projeto (não versionado) para alterar as credenciais:

```env
MINIO_ROOT_USER=seu_usuario
MINIO_ROOT_PASSWORD=sua_senha_segura
```

A senha deve ter **no mínimo 8 caracteres**.

## Comandos úteis

```bash
# Iniciar em segundo plano
docker compose up -d

# Parar o serviço
docker compose down

# Parar e remover dados (volume)
docker compose down -v

# Ver logs
docker compose logs -f minio

# Rebuild após alterar Dockerfile
docker compose up -d --build
```

## Configuração em outros ambientes

Para um passo a passo completo (Windows, Linux, macOS, servidor remoto, firewall e integração com aplicações), consulte:

- **[docs/GUIA-CONFIGURACAO.md](docs/GUIA-CONFIGURACAO.md)** — versão em Markdown
- **[docs/GUIA-CONFIGURACAO.pdf](docs/GUIA-CONFIGURACAO.pdf)** — versão em PDF para impressão ou compartilhamento

Para regenerar o PDF após editar o guia:

```bash
npm install
npm run generate:pdf
```

### Resumo para servidor Linux

```bash
git clone https://github.com/Anailson/apio-minio.git
cd apio-minio
cp .env.example .env
# Edite .env com credenciais seguras
docker compose up -d --build
```

Libere as portas **9000** e **9001** no firewall, se o acesso for externo à máquina.

## Integração com aplicações (S3)

Endpoint local:

```
http://localhost:9000
```

Exemplo de variáveis para uma API:

```env
AWS_ACCESS_KEY_ID=minioadmin
AWS_SECRET_ACCESS_KEY=minioadmin
AWS_REGION=us-east-1
S3_ENDPOINT=http://localhost:9000
S3_FORCE_PATH_STYLE=true
```

Use `S3_FORCE_PATH_STYLE=true` — o MinIO em desenvolvimento costuma exigir path-style em vez de virtual-hosted.

## Solução de problemas

| Problema | Solução |
|----------|---------|
| `dockerDesktopLinuxEngine` não encontrado | Inicie o **Docker Desktop** e aguarde ficar "Running" |
| Login inválido no console | Confira `.env` ou use `minioadmin` / `minioadmin` |
| Porta em uso | Altere no `docker-compose.yml` (ex.: `9002:9000`) |
| Dados perdidos após `down -v` | O volume `minio_data` foi removido; use `down` sem `-v` para preservar |

## Repositório

https://github.com/Anailson/apio-minio

## Licença

Uso educacional — curso AlgaWorks.
