# Configuração do Supabase Storage para Upload de Imagens

## Passo 1: Executar Script SQL

Execute o script `scripts/021_setup_storage.sql` no SQL Editor do Supabase Dashboard:

1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard)
2. Vá para o seu projeto
3. Clique em "SQL Editor" no menu lateral
4. Cole o conteúdo do arquivo `scripts/021_setup_storage.sql`
5. Clique em "Run" para executar

## Passo 2: Verificar Configuração

Após executar o script, verifique se:

1. **Bucket criado**: Vá para "Storage" no menu lateral e confirme que o bucket `profile-images` foi criado
2. **Políticas aplicadas**: As políticas RLS devem estar ativas para o bucket

## Passo 3: Testar Upload

1. Acesse a página de perfil (`/profile`)
2. Clique no botão "Editar foto" no avatar ou "Editar capa" no banner
3. Selecione uma imagem (máximo 5MB)
4. Confirme o upload

## Funcionalidades Implementadas

### ✅ Upload Real de Imagens
- Substituído o sistema mock por upload real para Supabase Storage
- Imagens são armazenadas no bucket `profile-images`
- Organização por usuário: `{user_id}/{tipo}_{timestamp}.{extensão}`

### ✅ Validações
- Tipos de arquivo: apenas imagens
- Tamanho máximo: 5MB
- Preview antes do upload
- Feedback visual durante o upload

### ✅ Segurança
- Políticas RLS configuradas
- Usuários só podem fazer upload/editar/deletar suas próprias imagens
- Bucket público para leitura (necessário para exibir imagens)

### ✅ Interface Melhorada
- Botões posicionados corretamente
- Loading states durante upload
- Toasts de sucesso/erro
- Preview modal com opção de cancelar

## Estrutura de Arquivos

```
profile-images/
├── {user_id_1}/
│   ├── avatar_1234567890.jpg
│   └── banner_1234567891.png
├── {user_id_2}/
│   ├── avatar_1234567892.jpg
│   └── banner_1234567893.png
└── ...
```

## Troubleshooting

### Erro: "Bucket não encontrado"
- Execute o script SQL novamente
- Verifique se o bucket `profile-images` existe no Storage

### Erro: "Política de acesso negada"
- Verifique se as políticas RLS foram aplicadas corretamente
- Confirme que o usuário está autenticado

### Erro: "Arquivo muito grande"
- Reduza o tamanho da imagem (máximo 5MB)
- Use ferramentas online para comprimir a imagem

### Imagem não aparece após upload
- Verifique se o bucket é público
- Confirme se a URL pública está sendo gerada corretamente
- Verifique o console do navegador para erros
