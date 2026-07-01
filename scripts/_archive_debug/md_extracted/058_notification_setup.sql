-- =====================================================
-- Extraído de: NOTIFICATION_SETUP.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

CREATE TABLE notification_settings (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    new_connections BOOLEAN DEFAULT true,
    messages BOOLEAN DEFAULT true,
    recommended_jobs BOOLEAN DEFAULT true,
    connection_updates BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id)
);