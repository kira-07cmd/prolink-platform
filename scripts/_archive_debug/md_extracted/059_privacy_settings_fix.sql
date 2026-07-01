-- =====================================================
-- Extraído de: PRIVACY_SETTINGS_FIX.md
-- =====================================================
-- Execute este script no Supabase SQL Editor

CREATE TABLE privacy_settings (
    id UUID PRIMARY KEY,
    user_id UUID UNIQUE REFERENCES auth.users(id),
    public_profile BOOLEAN DEFAULT true,
    show_online_status BOOLEAN DEFAULT true,
    search_history BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE notification_settings (
    id UUID PRIMARY KEY,
    user_id UUID UNIQUE REFERENCES auth.users(id),
    new_connections BOOLEAN DEFAULT true,
    messages BOOLEAN DEFAULT true,
    recommended_jobs BOOLEAN DEFAULT true,
    connection_updates BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);