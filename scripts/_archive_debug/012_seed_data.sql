-- Insert sample data for development

-- Sample companies
insert into public.profiles (id, email, account_type, company_name, cnpj, business_area, company_description, avatar_url) values
('550e8400-e29b-41d4-a716-446655440001', 'contato@techcorp.com', 'company', 'Tech Corp', '12.345.678/0001-90', 'Tecnologia', 'Empresa de desenvolvimento de software especializada em soluções web e mobile.', '/placeholder.svg?height=100&width=100'),
('550e8400-e29b-41d4-a716-446655440002', 'rh@devsolutions.com', 'company', 'Dev Solutions', '98.765.432/0001-10', 'Desenvolvimento', 'Consultoria em desenvolvimento de software e transformação digital.', '/placeholder.svg?height=100&width=100'),
('550e8400-e29b-41d4-a716-446655440003', 'jobs@startupxyz.com', 'company', 'Startup XYZ', '11.222.333/0001-44', 'Startup', 'Startup inovadora focada em soluções de IA e machine learning.', '/placeholder.svg?height=100&width=100');

-- Sample personal profiles
insert into public.profiles (id, email, account_type, full_name, bio, interests, location, avatar_url) values
('550e8400-e29b-41d4-a716-446655440004', 'maria@email.com', 'personal', 'Maria Dev', 'Desenvolvedora Full Stack apaixonada por React e Node.js', array['React', 'Node.js', 'TypeScript', 'MongoDB'], 'São Paulo, SP', '/placeholder.svg?height=100&width=100'),
('550e8400-e29b-41d4-a716-446655440005', 'joao@email.com', 'personal', 'João Silva', 'Frontend Developer com experiência em React Native', array['React Native', 'JavaScript', 'Firebase'], 'Rio de Janeiro, RJ', '/placeholder.svg?height=100&width=100'),
('550e8400-e29b-41d4-a716-446655440006', 'ana@email.com', 'personal', 'Ana Tech', 'UX/UI Designer e Frontend Developer', array['Design', 'Figma', 'React', 'CSS'], 'Belo Horizonte, MG', '/placeholder.svg?height=100&width=100'),
('550e8400-e29b-41d4-a716-446655440007', 'pedro@email.com', 'personal', 'Pedro Code', 'Backend Developer especializado em Python e Django', array['Python', 'Django', 'PostgreSQL', 'Docker'], 'Porto Alegre, RS', '/placeholder.svg?height=100&width=100');

-- Sample posts
insert into public.posts (author_id, content, post_type) values
('550e8400-e29b-41d4-a716-446655440001', 'Estamos contratando desenvolvedores Full Stack! 🚀 Requisitos: - React - Node.js - MongoDB Interessados, comentem abaixo! 👇', 'job_share'),
('550e8400-e29b-41d4-a716-446655440004', 'Acabei de finalizar um projeto incrível usando React e Firebase! 💜', 'achievement'),
('550e8400-e29b-41d4-a716-446655440002', 'Procuramos um desenvolvedor Frontend com experiência em React Native para projeto remoto.', 'job_share'),
('550e8400-e29b-41d4-a716-446655440005', 'Compartilhando minha experiência com React Native. Alguém tem dicas para otimização de performance?', 'post');

-- Sample stories
insert into public.stories (author_id, content, image_url) values
('550e8400-e29b-41d4-a716-446655440004', 'Seu story', '/placeholder.svg?height=200&width=200'),
('550e8400-e29b-41d4-a716-446655440001', 'Tech Corp', '/placeholder.svg?height=200&width=200'),
('550e8400-e29b-41d4-a716-446655440002', 'Dev Solutions', '/placeholder.svg?height=200&width=200'),
('550e8400-e29b-41d4-a716-446655440005', 'João Silva', '/placeholder.svg?height=200&width=200'),
('550e8400-e29b-41d4-a716-446655440004', 'Maria Dev', '/placeholder.svg?height=200&width=200'),
('550e8400-e29b-41d4-a716-446655440003', 'Startup XYZ', '/placeholder.svg?height=200&width=200');

-- Sample jobs
insert into public.jobs (company_id, title, description, requirements, benefits, job_type, experience_level, location, remote_allowed, salary_min, salary_max, technologies) values
('550e8400-e29b-41d4-a716-446655440001', 'Desenvolvedor Full Stack Sênior', 'Desenvolvimento de aplicações web modernas usando React, Node.js e MongoDB. Experiência com metodologias ágeis e trabalho em equipe.', 
array['React', 'Node.js', 'MongoDB', '5+ anos de experiência'], 
array['Vale alimentação', 'Plano de saúde', 'Home office'], 
'full_time', 'senior', 'São Paulo, SP', true, 8000, 12000, 
array['React', 'Node.js', 'MongoDB', 'TypeScript']),

('550e8400-e29b-41d4-a716-446655440002', 'Frontend Developer', 'Desenvolvimento de interfaces responsivas e acessíveis usando React e TypeScript. Colaboração com equipe de design para implementação de layouts.', 
array['React', 'TypeScript', 'CSS', '3+ anos de experiência'], 
array['Flexibilidade de horário', 'Cursos e certificações', 'Equipamento fornecido'], 
'full_time', 'mid', 'Remoto', true, 5000, 8000, 
array['React', 'TypeScript', 'Styled Components', 'Jest']),

('550e8400-e29b-41d4-a716-446655440003', 'UX Designer', 'Criação de experiências digitais inovadoras. Pesquisa de usuário, prototipagem e testes de usabilidade.', 
array['Figma', 'Prototipagem', 'Pesquisa UX', '2+ anos de experiência'], 
array['Ambiente criativo', 'Projetos inovadores', 'Crescimento rápido'], 
'full_time', 'mid', 'São Paulo, SP', false, 4000, 7000, 
array['Figma', 'Adobe XD', 'Miro', 'Hotjar']);

-- Sample connections
insert into public.connections (follower_id, following_id, status) values
('550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440001', 'accepted'),
('550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 'accepted'),
('550e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440004', 'accepted'),
('550e8400-e29b-41d4-a716-446655440006', '550e8400-e29b-41d4-a716-446655440004', 'accepted'),
('550e8400-e29b-41d4-a716-446655440007', '550e8400-e29b-41d4-a716-446655440001', 'accepted');

-- Sample conversations
insert into public.conversations (participant_1_id, participant_2_id) values
('550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440001'),
('550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440005'),
('550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440006');

-- Sample messages
insert into public.messages (conversation_id, sender_id, content) values
((select id from public.conversations where participant_1_id = '550e8400-e29b-41d4-a716-446655440004' and participant_2_id = '550e8400-e29b-41d4-a716-446655440001'), 
 '550e8400-e29b-41d4-a716-446655440001', 'Olá! Vimos seu perfil e gostaríamos de conversar sobre uma oportunidade.'),
((select id from public.conversations where participant_1_id = '550e8400-e29b-41d4-a716-446655440004' and participant_2_id = '550e8400-e29b-41d4-a716-446655440001'), 
 '550e8400-e29b-41d4-a716-446655440004', 'Olá! Claro, estou interessada em saber mais sobre a oportunidade.'),
((select id from public.conversations where participant_1_id = '550e8400-e29b-41d4-a716-446655440004' and participant_2_id = '550e8400-e29b-41d4-a716-446655440001'), 
 '550e8400-e29b-41d4-a716-446655440001', 'Ótimo! Estamos procurando um desenvolvedor Full Stack com experiência em React e Node.js. Gostaria de marcar uma reunião?');
