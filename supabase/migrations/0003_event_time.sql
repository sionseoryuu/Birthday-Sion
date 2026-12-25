update event_config set event_time='23:00', updated_at=now() where event_time is null;
