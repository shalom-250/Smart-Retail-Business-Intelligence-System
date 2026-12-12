-- SRBIS PostgreSQL Row-Level Security (RLS) Baseline
-- Application queries set: SET LOCAL app.current_tenant_id = '<tenant-uuid>';

CREATE OR REPLACE FUNCTION current_app_tenant_id()
RETURNS TEXT AS $$
BEGIN
  RETURN current_setting('app.current_tenant_id', true);
END;
$$ LANGUAGE plpgsql STABLE;
