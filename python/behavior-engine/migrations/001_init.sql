-- BehaviorEngine schema. The ORM (src/behavior_engine/models/db_models.py) is the source of truth
-- and creates the same tables automatically; this file is for manually provisioned databases.
-- Portable between SQLite and PostgreSQL except for the auto-increment columns marked below.

CREATE TABLE IF NOT EXISTS participants (
    id VARCHAR(64) PRIMARY KEY,
    display_name VARCHAR(128) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS conversations (
    id VARCHAR(128) PRIMARY KEY,
    participant_id VARCHAR(64) NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
    context_tag VARCHAR(32) NOT NULL CHECK (context_tag IN ('casual', 'work', 'conflict', 'deep')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_conversations_participant_id ON conversations (participant_id);

-- Message ids are unique only within a conversation.
CREATE TABLE IF NOT EXISTS messages (
    conversation_id VARCHAR(128) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    id VARCHAR(64) NOT NULL,
    sender_role VARCHAR(16) NOT NULL CHECK (sender_role IN ('self', 'other')),
    sender_name VARCHAR(128) NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE NOT NULL,
    body TEXT NOT NULL,
    PRIMARY KEY (conversation_id, id)
);
CREATE INDEX IF NOT EXISTS ix_messages_conv_ts ON messages (conversation_id, sent_at);

CREATE TABLE IF NOT EXISTS state_snapshots (
    -- SQLite: INTEGER PRIMARY KEY AUTOINCREMENT ; PostgreSQL: INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id VARCHAR(128) NOT NULL,
    message_id VARCHAR(64) NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL,
    obs_vector JSON NOT NULL,
    short_term_vector JSON NOT NULL,
    baseline_vector JSON NOT NULL,
    drift_vector JSON NOT NULL,
    archetype VARCHAR(48) NOT NULL,
    archetype_confidence FLOAT NOT NULL,
    lsm_score FLOAT NOT NULL,
    FOREIGN KEY (conversation_id, message_id) REFERENCES messages (conversation_id, id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS ix_snapshots_conv_ts ON state_snapshots (conversation_id, recorded_at);

CREATE TABLE IF NOT EXISTS transition_matrices (
    -- see note on state_snapshots.id
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id VARCHAR(128) NOT NULL UNIQUE REFERENCES conversations(id) ON DELETE CASCADE,
    counts_payload JSON NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
