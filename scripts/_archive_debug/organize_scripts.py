#!/usr/bin/env python3
"""
Script para organizar scripts SQL e MD em ordem de execução
"""
import os
import re
import shutil
from pathlib import Path
from typing import List, Dict, Tuple

# Ordem lógica de execução baseada em dependências
ORDERED_SCRIPTS = [
    # 1. Tabelas base (sem dependências)
    ("001_create_profiles.sql", "scripts/001_create_profiles.sql"),
    
    # 2. Tabelas que dependem de profiles
    ("002_create_posts.sql", "scripts/002_create_posts.sql"),
    ("003_create_stories.sql", "scripts/003_create_stories.sql"),
    ("004_create_jobs.sql", "scripts/004_create_jobs.sql"),
    ("006_create_connections.sql", "scripts/006_create_connections.sql"),
    ("007_create_conversations.sql", "scripts/007_create_conversations.sql"),
    ("008_create_messages.sql", "scripts/008_create_messages.sql"),
    
    # 3. Tabelas que dependem de posts
    ("009_create_likes.sql", "scripts/009_create_likes.sql"),
    ("010_create_comments.sql", "scripts/010_create_comments.sql"),
    
    # 4. Tabelas que dependem de jobs
    ("005_create_applications.sql", "scripts/005_create_applications.sql"),
    
    # 5. Triggers e funções
    ("011_create_triggers.sql", "scripts/011_create_triggers.sql"),
    ("017_chat_triggers.sql", "scripts/017_chat_triggers.sql"),
    
    # 6. Tabelas de perfil (dependem de profiles)
    ("014_create_experiences.sql", "scripts/014_create_experiences.sql"),
    ("015_create_certificates.sql", "scripts/015_create_certificates.sql"),
    ("027_create_skills_table.sql", "scripts/027_create_skills_table.sql"),
    ("037_create_education_table.sql", "scripts/037_create_education_table.sql"),
    
    # 7. Storage e configurações
    ("018_setup_storage.sql", "scripts/018_setup_storage.sql"),
    ("020_create_notification_settings.sql", "scripts/020_create_notification_settings.sql"),
    ("021_create_privacy_settings.sql", "scripts/021_create_privacy_settings.sql"),
    ("022_create_appearance_settings.sql", "scripts/022_create_appearance_settings.sql"),
    
    # 8. Adições de colunas e atualizações
    ("013_add_job_post_column.sql", "scripts/013_add_job_post_column.sql"),
    ("016_update_experiences_table.sql", "scripts/016_update_experiences_table.sql"),
    ("019_add_professional_title.sql", "scripts/019_add_professional_title.sql"),
    ("030_add_student_experience_level.sql", "scripts/030_add_student_experience_level.sql"),
    ("031_add_deleted_at_columns.sql", "scripts/031_add_deleted_at_columns.sql"),
    ("035_add_phone_field.sql", "scripts/035_add_phone_field.sql"),
    ("036_add_about_fields.sql", "scripts/036_add_about_fields.sql"),
    ("038_add_start_date_to_education.sql", "scripts/038_add_start_date_to_education.sql"),
    
    # 9. Correções e melhorias
    ("023_fix_search_performance.sql", "scripts/023_fix_search_performance.sql"),
    ("024_profile_security_policies.sql", "scripts/024_profile_security_policies.sql"),
    ("025_fix_company_name_column.sql", "scripts/025_fix_company_name_column.sql"),
    ("026_fix_jobs_table.sql", "scripts/026_fix_jobs_table.sql"),
    ("028_fix_jobs_update_policy.sql", "scripts/028_fix_jobs_update_policy.sql"),
    ("029_auto_deactivate_expired_jobs.sql", "scripts/029_auto_deactivate_expired_jobs.sql"),
    ("032_email_confirmation_search_filter.sql", "scripts/032_email_confirmation_search_filter.sql"),
    ("033_fix_auth_relation_search.sql", "scripts/033_fix_auth_relation_search.sql"),
    ("034_fix_search_profiles_function.sql", "scripts/034_fix_search_profiles_function.sql"),
    
    # 10. Seed data (opcional, pode ser removido em produção)
    # ("012_seed_data.sql", "scripts/012_seed_data.sql"),  # Comentado - seed data não é migration
]

def extract_sql_from_md(md_file: Path) -> str:
    """Extrai código SQL de um arquivo Markdown"""
    content = md_file.read_text(encoding='utf-8')
    
    # Procura por blocos de código SQL
    sql_pattern = r'```sql\s*\n(.*?)```'
    matches = re.findall(sql_pattern, content, re.DOTALL)
    
    if matches:
        return '\n\n'.join(matches)
    return None

def main():
    base_dir = Path(__file__).parent
    scripts_dir = base_dir / "scripts"
    
    # Criar diretório de destino se não existir
    scripts_dir.mkdir(exist_ok=True)
    
    # Criar diretório de arquivo para scripts de debug/teste
    archive_dir = scripts_dir / "_archive_debug"
    archive_dir.mkdir(exist_ok=True)
    
    print("📋 Analisando scripts existentes...")
    
    # Listar todos os scripts SQL existentes
    existing_sql = list(scripts_dir.glob("*.sql"))
    existing_sql = [f for f in existing_sql if not str(f).startswith(str(archive_dir))]
    
    print(f"✅ Encontrados {len(existing_sql)} scripts SQL")
    
    # Listar arquivos MD na raiz
    root_md_files = list(base_dir.glob("*.md"))
    print(f"✅ Encontrados {len(root_md_files)} arquivos MD na raiz")
    
    # Criar mapeamento de scripts existentes
    script_map = {}
    for script_path in existing_sql:
        script_map[script_path.name] = script_path
    
    print("\n🔄 Organizando scripts em ordem de execução...")
    
    # Renumerar scripts na ordem correta
    for idx, (script_name, original_path) in enumerate(ORDERED_SCRIPTS, start=1):
        new_number = f"{idx:03d}"
        new_name = script_name.replace(script_name[:3], new_number)
        
        if original_path in script_map.values() or Path(original_path).exists():
            source = Path(original_path) if Path(original_path).exists() else script_map.get(script_name)
            if source and source.exists():
                dest = scripts_dir / new_name
                if dest != source:
                    print(f"  {idx:03d}. {script_name} -> {new_name}")
                    shutil.copy2(source, dest)
            else:
                print(f"  ⚠️  {script_name} não encontrado")
        else:
            print(f"  ⚠️  {script_name} não encontrado")
    
    print("\n✅ Organização concluída!")
    print(f"\n📁 Scripts organizados em: {scripts_dir}")
    print(f"📁 Scripts de debug/teste em: {archive_dir}")

if __name__ == "__main__":
    main()

