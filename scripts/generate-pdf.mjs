import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(__dirname, '..', 'docs', 'GUIA-CONFIGURACAO.pdf');

const doc = new PDFDocument({ margin: 50, size: 'A4' });
const stream = fs.createWriteStream(outPath);
doc.pipe(stream);

const title = (text) => {
  doc.moveDown(0.5);
  doc.fontSize(16).fillColor('#1a5276').text(text, { underline: false });
  doc.moveDown(0.3);
};

const heading = (text) => {
  doc.moveDown(0.4);
  doc.fontSize(12).fillColor('#2874a6').text(text);
  doc.moveDown(0.2);
};

const body = (text) => {
  doc.fontSize(10).fillColor('#333333').text(text, { align: 'justify', lineGap: 2 });
  doc.moveDown(0.2);
};

const code = (text) => {
  doc.fontSize(9).fillColor('#1e8449').font('Courier').text(text, { lineGap: 1 });
  doc.font('Helvetica');
  doc.moveDown(0.3);
};

doc.fontSize(20).fillColor('#1a5276').text('Guia de Configuração', { align: 'center' });
doc.fontSize(14).fillColor('#566573').text('MinIO com Docker — api-minio', { align: 'center' });
doc.moveDown(0.5);
doc.fontSize(9).fillColor('#7f8c8d').text('Repositório: https://github.com/Anailson/apio-minio  |  Versão 1.0', { align: 'center' });
doc.moveDown(1);

title('1. Introdução');
body(
  'Este guia descreve como implantar o MinIO em diferentes ambientes usando o Dockerfile e o Docker Compose do projeto api-minio. O MinIO é um armazenamento de objetos compatível com Amazon S3, útil para desenvolvimento, testes e ambientes on-premise.'
);
body('Ao concluir a instalação você terá: API S3 na porta 9000, console web na porta 9001 e dados persistentes em volume Docker.');

title('2. Requisitos do sistema');
body('Sistema operacional: Windows 10/11, Ubuntu 20.04+ ou macOS 12+. RAM mínima recomendada: 2 GB livres. Software: Docker 20.10+ e Docker Compose v2.');
body('Windows/macOS: instale o Docker Desktop. Linux: sudo apt install docker.io docker-compose-v2. Verifique com: docker --version');

title('3. Obter o projeto');
heading('Opção A — Git');
code('git clone https://github.com/Anailson/apio-minio.git\ncd apio-minio');
heading('Opção B — Download ZIP');
body('Baixe o repositório no GitHub (Code → Download ZIP), extraia e entre na pasta do projeto.');

title('4. Configurar credenciais');
body('Copie o arquivo de exemplo e edite as credenciais:');
heading('Windows (PowerShell)');
code('Copy-Item .env.example .env');
heading('Linux/macOS');
code('cp .env.example .env');
body('Edite o arquivo .env com usuário e senha seguros (mínimo 8 caracteres na senha):');
code('MINIO_ROOT_USER=admin_producao\nMINIO_ROOT_PASSWORD=SenhaForteCom8Caracteres');
body('O arquivo .env não deve ser enviado ao Git — já está no .gitignore.');

title('5. Implantação por ambiente');
heading('5.1 Windows');
body('1) Abra o Docker Desktop e aguarde "Running". 2) Na pasta do projeto execute:');
code('docker compose up -d --build');
body('3) Acesse http://localhost:9001 e faça login. 4) Crie um bucket de teste (ex.: uploads).');

heading('5.2 Linux (servidor)');
code('cd apio-minio\ncp .env.example .env\nnano .env\ndocker compose up -d --build\ndocker compose ps');
body('Para acesso externo, libere as portas no firewall:');
code('sudo ufw allow 9000/tcp\nsudo ufw allow 9001/tcp\nsudo ufw reload');

heading('5.3 macOS');
body('Mesmos passos do Linux. Certifique-se de que o Docker Desktop está em execução.');

heading('5.4 Acesso na rede local');
body('Console: http://IP_DO_SERVIDOR:9001  |  API S3: http://IP_DO_SERVIDOR:9000. Use credenciais fortes no .env em ambientes compartilhados.');

title('6. Verificação');
code('docker compose ps\ndocker compose logs -f minio');
body('No navegador: abra o console, faça login, crie um bucket e envie um arquivo de teste.');

title('7. Comandos de operação');
body('Iniciar: docker compose up -d');
body('Parar: docker compose down');
body('Reiniciar: docker compose restart');
body('Atualizar imagem: docker compose up -d --build');
body('Remover tudo (inclui dados): docker compose down -v');

title('8. Integração com aplicações');
body('Parâmetros para conectar uma API ao MinIO local:');
code(
  'Endpoint: http://localhost:9000\nAccess Key: MINIO_ROOT_USER\nSecret Key: MINIO_ROOT_PASSWORD\nRegion: us-east-1\nPath style: true'
);
body('Exemplo de variáveis na aplicação:');
code(
  'AWS_ACCESS_KEY_ID=minioadmin\nAWS_SECRET_ACCESS_KEY=minioadmin\nAWS_REGION=us-east-1\nS3_ENDPOINT=http://localhost:9000\nS3_BUCKET=uploads\nS3_FORCE_PATH_STYLE=true'
);

title('9. Alterar portas');
body('Se 9000 ou 9001 estiverem em uso, edite docker-compose.yml:');
code('ports:\n  - "9010:9000"\n  - "9011:9001"');
body('Execute docker compose up -d novamente.');

title('10. Solução de problemas');
body('• dockerDesktopLinuxEngine não encontrado → Inicie o Docker Desktop.');
body('• Invalid login → Confira o .env e reinicie: docker compose down && docker compose up -d');
body('• Porta em uso → Altere o mapeamento de portas (seção 9).');
body('• Senha rejeitada → Use no mínimo 8 caracteres.');
body('• Sem acesso remoto → Libere portas 9000 e 9001 no firewall.');

title('11. Produção — recomendações');
body(
  'Este setup é ideal para desenvolvimento. Em produção: use senhas fortes, HTTPS via proxy reverso (Nginx/Traefik), backup do volume minio_data e restrinja o acesso ao console (porta 9001).'
);
body('Documentação oficial: https://min.io/docs/minio/container/index.html');

title('12. Referência rápida');
body('Imagem: quay.io/minio/minio:latest | API: 9000 | Console: 9001');
body('Dados: /data no container | Volume: minio_data');
body('Padrão: minioadmin / minioadmin (ou valores do .env)');

doc.moveDown(2);
doc.fontSize(8).fillColor('#95a5a6').text('Documento gerado para o projeto api-minio — AlgaWorks.', { align: 'center' });

doc.end();

stream.on('finish', () => {
  console.log(`PDF gerado: ${outPath}`);
});
