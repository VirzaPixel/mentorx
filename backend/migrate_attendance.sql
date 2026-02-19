-- Migration: Recreate Attendance Table with Correct Structure
-- This will drop and recreate the attendances table

-- Step 1: Backup existing data (optional)
CREATE TABLE IF NOT EXISTS attendances_backup AS
SELECT *
FROM attendances;

-- Step 2: Drop existing table
DROP TABLE IF EXISTS attendances;

-- Step 3: Create new table with correct structure
CREATE TABLE attendances (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    major_id BIGINT UNSIGNED NOT NULL DEFAULT 0,
    date DATE NOT NULL,

-- Morning session
morning_check_in DATETIME NULL,
morning_status VARCHAR(20) NULL,
morning_photo LONGBLOB NULL,

-- Afternoon session
afternoon_check_in DATETIME NULL,
afternoon_status VARCHAR(20) NULL,
afternoon_photo LONGBLOB NULL,
notes TEXT NULL,
created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

-- Indexes
INDEX idx_user_id (user_id),
INDEX idx_date (date),
INDEX idx_user_date (user_id, date),

-- Unique constraint: one record per user per day
UNIQUE KEY unique_user_date (user_id, date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Step 4: Verify table structure
DESCRIBE attendances;

-- Step 5: Show sample data (should be empty)
SELECT * FROM attendances LIMIT 5;