-- Migration: Change attendances.date from DATE to DATETIME
-- Created: 2026-02-08

USE pkl_db;

-- Alter the date column to DATETIME type
ALTER TABLE attendances MODIFY COLUMN date DATETIME NOT NULL;

-- Verify the change
DESCRIBE attendances;