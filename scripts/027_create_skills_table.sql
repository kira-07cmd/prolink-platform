-- Create skills table
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

-- RLS Policies - allow everyone to read skills
CREATE POLICY "skills_select_all"
  ON public.skills FOR SELECT
  USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS skills_name_idx ON public.skills(name);
CREATE INDEX IF NOT EXISTS skills_category_idx ON public.skills(category);

-- Insert all the skills
INSERT INTO public.skills (name, category) VALUES
-- Programming Languages
('Python', 'Programming Languages'),
('Java', 'Programming Languages'),
('C#', 'Programming Languages'),
('JavaScript', 'Programming Languages'),
('TypeScript', 'Programming Languages'),
('PHP', 'Programming Languages'),
('Go', 'Programming Languages'),
('Rust', 'Programming Languages'),
('Ruby', 'Programming Languages'),
('Kotlin', 'Programming Languages'),
('Swift', 'Programming Languages'),
('C++', 'Programming Languages'),
('C', 'Programming Languages'),
('Dart', 'Programming Languages'),

-- Databases
('SQL', 'Databases'),
('PostgreSQL', 'Databases'),
('MySQL', 'Databases'),
('MongoDB', 'Databases'),
('Redis', 'Databases'),
('Cassandra', 'Databases'),
('Firebase', 'Databases'),

-- DevOps & Infrastructure
('Docker', 'DevOps & Infrastructure'),
('Kubernetes', 'DevOps & Infrastructure'),
('Terraform', 'DevOps & Infrastructure'),
('Ansible', 'DevOps & Infrastructure'),
('Jenkins', 'DevOps & Infrastructure'),

-- Version Control
('Git', 'Version Control'),
('GitHub', 'Version Control'),
('GitLab', 'Version Control'),
('Bitbucket', 'Version Control'),

-- Frontend Frameworks
('React', 'Frontend Frameworks'),
('Vue.js', 'Frontend Frameworks'),
('Angular', 'Frontend Frameworks'),
('Svelte', 'Frontend Frameworks'),

-- Backend Frameworks
('Laravel', 'Backend Frameworks'),
('Django', 'Backend Frameworks'),
('Flask', 'Backend Frameworks'),
('Spring', 'Backend Frameworks'),
('Express.js', 'Backend Frameworks'),
('Node.js', 'Backend Frameworks'),
('ASP.NET', 'Backend Frameworks'),

-- APIs & Communication
('GraphQL', 'APIs & Communication'),
('REST', 'APIs & Communication'),
('gRPC', 'APIs & Communication'),
('WebSockets', 'APIs & Communication'),

-- Web Technologies
('HTML5', 'Web Technologies'),
('CSS3', 'Web Technologies'),
('Sass', 'Web Technologies'),
('Less', 'Web Technologies'),
('Bootstrap', 'Web Technologies'),
('Tailwind CSS', 'Web Technologies'),
('Material UI', 'Web Technologies'),

-- Security
('OAuth', 'Security'),
('SAML', 'Security'),
('JWT', 'Security'),
('LDAP', 'Security'),
('SSL/TLS', 'Security'),
('AES', 'Security'),
('RSA', 'Security'),
('HashiCorp Vault', 'Security'),

-- Monitoring & Analytics
('Prometheus', 'Monitoring & Analytics'),
('Grafana', 'Monitoring & Analytics'),
('ELK Stack', 'Monitoring & Analytics'),
('Zabbix', 'Monitoring & Analytics'),
('Nagios', 'Monitoring & Analytics'),

-- Virtualization
('VMware', 'Virtualization'),
('VirtualBox', 'Virtualization'),
('KVM', 'Virtualization'),
('QEMU', 'Virtualization'),
('GNOME Boxes', 'Virtualization'),
('Hyper-V', 'Virtualization'),

-- Cloud Platforms
('AWS', 'Cloud Platforms'),
('Azure', 'Cloud Platforms'),
('Google Cloud', 'Cloud Platforms'),
('OpenStack', 'Cloud Platforms'),

-- Big Data
('Hadoop', 'Big Data'),
('Spark', 'Big Data'),
('Kafka', 'Big Data'),

-- AI/ML
('TensorFlow', 'AI/ML'),
('PyTorch', 'AI/ML'),
('OpenAI API', 'AI/ML'),

-- Architecture Patterns
('Microservices', 'Architecture Patterns'),
('Monolithic Architecture', 'Architecture Patterns'),
('MVC', 'Architecture Patterns'),
('MVVM', 'Architecture Patterns'),

-- Design Patterns
('Singleton', 'Design Patterns'),
('Factory', 'Design Patterns'),
('Observer', 'Design Patterns'),
('Decorator', 'Design Patterns'),
('Strategy', 'Design Patterns'),
('Adapter', 'Design Patterns'),
('Proxy', 'Design Patterns'),
('Facade', 'Design Patterns'),
('Builder', 'Design Patterns'),
('Command', 'Design Patterns'),

-- Advanced Patterns
('Event Sourcing', 'Advanced Patterns'),
('CQRS', 'Advanced Patterns'),
('Domain-Driven Design', 'Advanced Patterns'),

-- API Design
('RESTful API', 'API Design'),

-- Modern Web
('Progressive Web App', 'Modern Web')
ON CONFLICT (name) DO NOTHING;

-- Update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_skills_updated_at 
    BEFORE UPDATE ON public.skills 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
