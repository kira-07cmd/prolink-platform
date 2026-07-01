#!/usr/bin/env python3
"""
Script para extrair SQL de arquivos .md e converter para scripts .sql numerados
"""
import os
import re
from pathlib import Path

def extract_sql_from_md(md_file_path):
    """Extrai blocos SQL de um arquivo .md"""
    with open(md_file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Encontrar todos os blocos ```sql
    sql_blocks = re.findall(r'```sql\s*(.*?)```', content, re.DOTALL)
    
    # Filtrar blocos que são apenas SELECT de teste/diagnóstico
    executable_sql = []
    for block in sql_blocks:
        block = block.strip()
        # Ignorar blocos que são apenas SELECT de diagnóstico/teste
        if block.startswith('SELECT') and ('test' in block.lower() or 'verificar' in block.lower() or 'diagnóstico' in block.lower()):
            continue
        # Ignorar blocos muito pequenos (provavelmente exemplos)
        if len(block) < 50:
            continue
        # Manter blocos que têm CREATE, ALTER, DROP, UPDATE, INSERT, DO $$
        if any(keyword in block.upper() for keyword in ['CREATE', 'ALTER', 'DROP', 'UPDATE', 'INSERT', 'DO $$', 'GRANT']):
            executable_sql.append(block)
    
    return executable_sql

def get_next_script_number(scripts_dir):
    """Encontra o próximo número disponível para script"""
    existing = []
    for f in os.listdir(scripts_dir):
        if f.startswith(('0', '1', '2', '3')) and f.endswith('.sql'):
            try:
                num = int(f.split('_')[0])
                existing.append(num)
            except:
                pass
    
    if not existing:
        return 39  # Começar após 038
    
    return max(existing) + 1

def create_sql_file(scripts_dir, number, md_filename, sql_content):
    """Cria arquivo SQL numerado"""
    # Criar nome baseado no arquivo MD original
    base_name = md_filename.replace('.md', '').lower()
    # Remover caracteres especiais
    base_name = re.sub(r'[^a-z0-9_]', '_', base_name)
    # Limitar tamanho
    if len(base_name) > 40:
        base_name = base_name[:40]
    
    sql_filename = f"{number:03d}_{base_name}.sql"
    sql_path = os.path.join(scripts_dir, sql_filename)
    
    # Adicionar cabeçalho
    header = f"""-- =====================================================
-- Extraído de: {md_filename}
-- =====================================================
-- Execute este script no Supabase SQL Editor

"""
    
    with open(sql_path, 'w', encoding='utf-8') as f:
        f.write(header + sql_content)
    
    return sql_filename

def main():
    project_root = Path(__file__).parent.parent
    scripts_dir = project_root / 'scripts'
    md_files = list(project_root.glob('*.md'))
    
    # Filtrar arquivos de documentação geral
    exclude = ['README.md', 'SETUP.md', 'SETUP_DATABASE.md', 'SETUP_STORAGE.md', 
               'TCC_TEORICO_PROLINK.md', 'TECNOLOGIAS_PROJETO.txt']
    md_files = [f for f in md_files if f.name not in exclude]
    
    print(f"Encontrados {len(md_files)} arquivos .md para processar\n")
    
    next_num = get_next_script_number(scripts_dir)
    processed = []
    
    for md_file in sorted(md_files):
        print(f"Processando: {md_file.name}")
        sql_blocks = extract_sql_from_md(md_file)
        
        if not sql_blocks:
            print(f"  ⚠️  Nenhum SQL executável encontrado\n")
            continue
        
        # Combinar todos os blocos SQL
        combined_sql = '\n\n'.join(sql_blocks)
        
        # Criar arquivo SQL
        sql_filename = create_sql_file(scripts_dir, next_num, md_file.name, combined_sql)
        print(f"  ✅ Criado: {sql_filename}")
        
        processed.append({
            'md': md_file.name,
            'sql': sql_filename,
            'number': next_num
        })
        
        next_num += 1
        print()
    
    print(f"\n{'='*60}")
    print(f"Processados {len(processed)} arquivos")
    print(f"{'='*60}\n")
    
    for p in processed:
        print(f"{p['number']:03d}: {p['md']} → {p['sql']}")
    
    print(f"\n⚠️  Arquivos .md originais ainda estão na raiz.")
    print(f"   Revise os scripts criados e depois remova os .md se necessário.")

if __name__ == '__main__':
    main()

