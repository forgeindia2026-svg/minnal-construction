-- Add Check-In and Check-Out Photo & Place Name columns to employee_attendance

ALTER TABLE employee_attendance
    ADD COLUMN IF NOT EXISTS check_in_photo_path VARCHAR(500),
    ADD COLUMN IF NOT EXISTS check_in_place VARCHAR(255),
    ADD COLUMN IF NOT EXISTS check_out_photo_path VARCHAR(500),
    ADD COLUMN IF NOT EXISTS check_out_place VARCHAR(255);
