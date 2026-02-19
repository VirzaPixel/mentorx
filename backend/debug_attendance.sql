-- DEBUG: Check current attendance data and identify issues

-- 1. Show all attendance records for user_id=2
SELECT
    id,
    user_id,
    major_id,
    date,
    DATE(date) as date_normalized,
    TIME(date) as time_part,
    morning_check_in,
    morning_status,
    afternoon_check_in,
    afternoon_status,
    notes,
    created_at,
    updated_at
FROM attendances
WHERE
    user_id = 2
ORDER BY date DESC, id DESC;

-- 2. Check for duplicates
SELECT
    user_id,
    DATE(date) as date_only,
    COUNT(*) as count,
    GROUP_CONCAT(
        id
        ORDER BY id
    ) as record_ids
FROM attendances
WHERE
    user_id = 2
GROUP BY
    user_id,
    DATE(date)
HAVING
    count > 1;

-- 3. SOLUTION: Delete ALL records for 2026-02-09 to start fresh
-- Uncomment the line below to execute:
-- DELETE FROM attendances WHERE user_id = 2 AND DATE(date) = '2026-02-09';

-- 4. After deletion, verify
-- SELECT * FROM attendances WHERE user_id = 2 AND DATE(date) = '2026-02-09';