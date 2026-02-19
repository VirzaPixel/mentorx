-- Fix Attendance Dates to UTC Format
-- This script normalizes all attendance dates to UTC midnight

-- 1. Show current data
SELECT
    id,
    user_id,
    date,
    morning_check_in,
    afternoon_check_in,
    created_at,
    updated_at
FROM attendances
ORDER BY date DESC, id DESC
LIMIT 10;

-- 2. Update all dates to UTC midnight (normalize)
UPDATE attendances SET date = DATE(date);

-- 3. Verify the fix
SELECT
    id,
    user_id,
    date,
    morning_check_in,
    afternoon_check_in,
    created_at,
    updated_at
FROM attendances
ORDER BY date DESC, id DESC
LIMIT 10;

-- 4. Check for duplicates (should be none after fix)
SELECT user_id, date, COUNT(*) as count
FROM attendances
GROUP BY
    user_id,
    date
HAVING
    count > 1;

-- If there are duplicates, you need to manually merge them:
-- Example for user_id=2, date='2026-02-09':
/*
-- Get the duplicate records
SELECT * FROM attendances 
WHERE user_id = 2 AND DATE(date) = '2026-02-09'
ORDER BY id;

-- Keep the first one, merge data from others
UPDATE attendances a1
SET 
morning_check_in = COALESCE(a1.morning_check_in, (SELECT morning_check_in FROM attendances WHERE user_id = 2 AND DATE(date) = '2026-02-09' AND id != a1.id LIMIT 1)),
morning_status = COALESCE(a1.morning_status, (SELECT morning_status FROM attendances WHERE user_id = 2 AND DATE(date) = '2026-02-09' AND id != a1.id LIMIT 1)),
morning_photo = COALESCE(a1.morning_photo, (SELECT morning_photo FROM attendances WHERE user_id = 2 AND DATE(date) = '2026-02-09' AND id != a1.id LIMIT 1)),
afternoon_check_in = COALESCE(a1.afternoon_check_in, (SELECT afternoon_check_in FROM attendances WHERE user_id = 2 AND DATE(date) = '2026-02-09' AND id != a1.id LIMIT 1)),
afternoon_status = COALESCE(a1.afternoon_status, (SELECT afternoon_status FROM attendances WHERE user_id = 2 AND DATE(date) = '2026-02-09' AND id != a1.id LIMIT 1)),
afternoon_photo = COALESCE(a1.afternoon_photo, (SELECT afternoon_photo FROM attendances WHERE user_id = 2 AND DATE(date) = '2026-02-09' AND id != a1.id LIMIT 1))
WHERE a1.id = (SELECT MIN(id) FROM attendances WHERE user_id = 2 AND DATE(date) = '2026-02-09');

-- Delete the duplicate
DELETE FROM attendances 
WHERE user_id = 2 AND DATE(date) = '2026-02-09' 
AND id != (SELECT MIN(id) FROM (SELECT id FROM attendances WHERE user_id = 2 AND DATE(date) = '2026-02-09') as temp);
*/