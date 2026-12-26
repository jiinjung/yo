ALTER TABLE accounts ADD COLUMN studio_layout TEXT;
--> statement-breakpoint
ALTER TABLE accounts ADD COLUMN studio_version INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE guests ADD COLUMN studio_id TEXT;
--> statement-breakpoint
ALTER TABLE chat ADD COLUMN studio_id TEXT;
--> statement-breakpoint
CREATE INDEX chat_studio_id ON chat(studio_id,id);
