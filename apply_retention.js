
const { Pool } = require('pg');
const db = new Pool({ connectionString: 'postgresql://postgres:password@localhost:5432/secureflowx' });

const SQL = `
-- Add retention column if not exists
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='executions' AND column_name='purge_after') THEN
        ALTER TABLE executions ADD COLUMN purge_after TIMESTAMP;
    END IF;
END $$;

-- Create Cleanup Function
CREATE OR REPLACE FUNCTION cleanup_old_executions()
RETURNS void AS $$
BEGIN
  DELETE FROM audit_logs 
  WHERE execution_id IN (
    SELECT id FROM executions 
    WHERE purge_after < NOW()
  );
  
  DELETE FROM executions 
  WHERE purge_after < NOW();
END;
$$ LANGUAGE plpgsql;
`;

async function apply() {
    try {
        await db.query(SQL);
        console.log("✅ Retention Policy SQL Applied.");
    } catch (e) {
        console.error("Error applying SQL:", e);
    } finally {
        await db.end();
    }
}

apply();
