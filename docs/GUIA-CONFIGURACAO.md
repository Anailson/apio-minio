# Guia de Configuração — MinIO com Docker

**Projeto:** api-minio  
**Repositório:** https://github.com/Anailson/apio-minio  
**Versão do guia:** 1.0

---

## 1. Introdução

Este documento descreve como implantar o MinIO em diferentes ambientes usando o Dockerfile e o Docker Compose deste repositório. O MinIO oferece armazenamento de objetos compatível com Amazon S3, útil para desenvolvimento, testes e cenários on-premise.

### 1.1 O que você terá ao final

- MinIO rodando em container Docker
- API S3 na porta **9000**
- Console administrativo na porta **9001**
- Dados persistentes em volume Docker

---

## 2. Requisitos do sistema

| Item | Mínimo recomendado |
|------|-------------------|
| SO | Windows 10/11, Ubuntu 20.04+, macOS 12+ |
| RAM | 2 GB livres |
| Disco | 1 GB para imagem + espaço para objetos |
| Software | Docker 20.10+ e Docker Compose v2 |

### 2.1 Instalar Docker

- **Windows/macOS:** [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- **Ubuntu:** `sudo apt install docker.io docker-compose-v2`
- **Verificar:** `docker --version` e `docker compose version`

---

## 3. Obter o projeto

### Opção A — Git

```bash
git clone https://github.com/Anailson/apio-minio.git
cd apio-minio
```

### Opção B — Download ZIP

Baixe o repositório no GitHub (Code → Download ZIP), extraia e entre na pasta.

---

## 4. Configurar credenciais

1. Copie o arquivo de exemplo:

   **Windows (PowerShell):**
   ```powershell
   Copy-Item .env.example .env
   ```

   **Linux/macOS:**
   ```bash
   cp .env.example .env
   ```

2. Edite o arquivo `.env`:

   ```env
   MINIO_ROOT_USER=admin_producao
   MINIO_ROOT_PASSWORD=SenhaForteCom8Caracteres
   ```

3. **Importante:** o arquivo `.env` não deve ser commitado no Git (já está no `.gitignore`).

---

## 5. Implantação por ambiente

### 5.1 Windows (desenvolvimento local)

1. Abra o **Docker Desktop** e aguarde o status "Running".
2. No PowerShell, na pasta do projeto:
   ```powershell
   docker compose up -d --build
   ```
3. Acesse http://localhost:9001 e faça login com as credenciais do `.env`.
4. Crie um bucket pelo console (ex.: `uploads`).

### 5.2 Linux (servidor ou VM)

```bash
cd apio-minio
cp .env.example .env
nano .env   # ou vim — defina usuário e senha
docker compose up -d --build
docker compose ps
```

**Firewall (UFW) — se precisar de acesso externo:**

```bash
sudo ufw allow 9000/tcp
sudo ufw allow 9001/tcp
sudo ufw reload
```

Substitua `localhost` pelo IP ou hostname do servidor nas URLs de acesso.

### 5.3 macOS

Mesmos passos do Linux. Certifique-se de que o Docker Desktop está em execução.

### 5.4 Outra máquina na rede (acesso remoto)

No `docker-compose.yml`, as portas já estão mapeadas como `9000:9000` e `9001:9001`. Em outro PC na rede:

- Console: `http://IP_DO_SERVIDOR:9001`
- API S3: `http://IP_DO_SERVIDOR:9000`

Use credenciais fortes no `.env` em ambientes compartilhados.

---

## 6. Verificação da instalação

```bash
# Container em execução
docker compose ps

# Logs do MinIO
docker compose logs -f minio
```

No navegador:

1. Abra http://localhost:9001 (ou IP do servidor).
2. Login com `MINIO_ROOT_USER` e `MINIO_ROOT_PASSWORD`.
3. Crie um bucket de teste e faça upload de um arquivo.

---

## 7. Comandos de operação

| Ação | Comando |
|------|---------|
| Iniciar | `docker compose up -d` |
| Parar | `docker compose down` |
| Reiniciar | `docker compose restart` |
| Atualizar imagem | `docker compose up -d --build` |
| Remover tudo (inclui dados) | `docker compose down -v` |

### 7.1 Backup dos dados

Os objetos ficam no volume Docker `minio_data`. Para listar volumes:

```bash
docker volume ls
```

Backup (exemplo Linux):

```bash
docker run --rm -v api-minio_minio_data:/data -v $(pwd):/backup alpine tar czf /backup/minio-backup.tar.gz -C /data .
```

Ajuste o nome do volume conforme `docker volume ls`.

---

## 8. Integração com aplicações

### 8.1 Endpoint e credenciais

| Parâmetro | Valor (local) |
|-----------|---------------|
| Endpoint | `http://localhost:9000` |
| Access Key | valor de `MINIO_ROOT_USER` |
| Secret Key | valor de `MINIO_ROOT_PASSWORD` |
| Region | `us-east-1` (arbitrário no MinIO) |
| Path style | `true` |

### 8.2 Exemplo — variáveis de ambiente na API

```env
AWS_ACCESS_KEY_ID=minioadmin
AWS_SECRET_ACCESS_KEY=minioadmin
AWS_REGION=us-east-1
S3_ENDPOINT=http://localhost:9000
S3_BUCKET=uploads
S3_FORCE_PATH_STYLE=true
```

### 8.3 Exemplo — URL de objeto

Após upload no bucket `uploads`, o objeto `foto.jpg` pode ser referenciado como:

```
http://localhost:9000/uploads/foto.jpg
```

(Políticas de bucket podem exigir autenticação ou URL assinada.)

---

## 9. Alterar portas

Se 9000 ou 9001 estiverem em uso, edite `docker-compose.yml`:

```yaml
ports:
  - "9010:9000"   # API na porta 9010 do host
  - "9011:9001"   # Console na porta 9011 do host
```

Execute `docker compose up -d` novamente.

---

## 10. Solução de problemas

| Sintoma | Causa provável | Solução |
|---------|----------------|---------|
| Erro `dockerDesktopLinuxEngine` | Docker Desktop parado | Iniciar Docker Desktop |
| `Invalid login` | Credenciais incorretas | Conferir `.env` e reiniciar: `docker compose down && docker compose up -d` |
| Porta já em uso | Outro serviço na 9000/9001 | Alterar mapeamento de portas (seção 9) |
| Container reinicia em loop | Senha com menos de 8 caracteres | Usar senha mais longa no `.env` |
| Não acessa de outro PC | Firewall | Liberar portas 9000 e 9001 |

---

## 11. Produção — recomendações

Este setup é adequado para **desenvolvimento e avaliação**. Para produção:

- Use senhas longas e únicas no `.env`
- Configure HTTPS (proxy reverso com Nginx/Traefik)
- Planeje backup do volume `minio_data`
- Considere cluster distribuído do MinIO para alta disponibilidade
- Restrinja acesso à porta 9001 (console) à rede administrativa

Documentação oficial: https://min.io/docs/minio/container/index.html

---

## 12. Referência rápida

| Item | Valor |
|------|-------|
| Imagem base | `quay.io/minio/minio:latest` |
| API | Porta 9000 |
| Console | Porta 9001 |
| Dados no container | `/data` |
| Volume Docker | `minio_data` |
| Usuário padrão | `minioadmin` |
| Senha padrão | `minioadmin` |

---

*Documento gerado para o projeto api-minio — AlgaWorks.*
