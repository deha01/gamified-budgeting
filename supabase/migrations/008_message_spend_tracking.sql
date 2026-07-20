-- Track the spend total quoted in Momo's current message, so calculate-health
-- can regenerate the message when the real total has drifted far enough that
-- the quoted figure is misleading (not just on mood changes).
alter table character_state add column if not exists last_message_spent numeric(10,2);
