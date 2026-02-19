-- Quick Fix: Delete duplicate attendance records
-- Run this BEFORE restarting backend

-- Show duplicates
SELECT user_id, DATE(date) as date_only, COUNT(*) as count, GROUP_CONCAT(id) as ids
FROM attendances
GROUP BY
    user_id,
    DATE(date)
HAVING
    count > 1;

-- Delete all attendance records for today (2026-02-09) to start fresh
-- CAUTION: This will delete ALL attendance data for 2026-02-09
DELETE FROM attendances WHERE DATE(date) = '2026-02-09';

-- Verify deletion
SELECT * FROM attendances WHERE DATE(date) = '2026-02-09';