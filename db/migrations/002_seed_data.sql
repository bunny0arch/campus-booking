-- 002_seed_data.sql
-- Demo / seed data for local development only.
-- Clearly identified as demonstration data. Admins can replace all of it.

-- Resource categories
INSERT INTO resource_categories (name, slug, description, icon) VALUES
    ('Classrooms', 'classrooms', 'Lecture halls and seminar rooms for academic sessions.', 'building-2'),
    ('Sports Courts', 'sports-courts', 'Indoor and outdoor sports courts for recreation and matches.', 'basketball'),
    ('Laboratories', 'laboratories', 'Science and computer labs with specialized equipment.', 'flask-conical'),
    ('Equipment', 'equipment', 'Borrowable equipment such as projectors, laptops, and lab gear.', 'camera')
ON CONFLICT (slug) DO NOTHING;

-- Demo resources
INSERT INTO resources (category_id, name, code, type, building, room, capacity, description, facilities, operating_hours, slot_interval, max_booking_duration, min_booking_duration, advance_booking_days, is_active, images, owner_visibility) VALUES
    ((SELECT id FROM resource_categories WHERE slug='classrooms'), 'Lecture Hall A', 'CR-101', 'classroom', 'Science Block', '101', 120, 'Tiered lecture hall with projector and whiteboard.', ARRAY['Projector','Whiteboard','Air Conditioning','Wi-Fi'], '{"mon":{"open":"08:00","close":"18:00"},"tue":{"open":"08:00","close":"18:00"},"wed":{"open":"08:00","close":"18:00"},"thu":{"open":"08:00","close":"18:00"},"fri":{"open":"08:00","close":"17:00"},"sat":{"open":"09:00","close":"14:00"},"sun":{"open":null,"close":null}}', 30, 180, 30, 14, true, ARRAY['/images/resources/cr-101.jpg'], '{"show_name":true,"show_department":true,"show_student_id":false}'::jsonb),
    ((SELECT id FROM resource_categories WHERE slug='classrooms'), 'Seminar Room B', 'CR-204', 'classroom', 'Arts Block', '204', 40, 'Seminar room for small group discussions and presentations.', ARRAY['Whiteboard','Wi-Fi','Air Conditioning'], '{"mon":{"open":"08:00","close":"18:00"},"tue":{"open":"08:00","close":"18:00"},"wed":{"open":"08:00","close":"18:00"},"thu":{"open":"08:00","close":"18:00"},"fri":{"open":"08:00","close":"17:00"},"sat":{"open":"09:00","close":"14:00"},"sun":{"open":null,"close":null}}', 30, 120, 30, 14, true, ARRAY['/images/resources/cr-204.jpg'], '{"show_name":true,"show_department":false,"show_student_id":false}'::jsonb),
    ((SELECT id FROM resource_categories WHERE slug='sports-courts'), 'Basketball Court 1', 'COURT-A', 'court', 'Sports Complex', 'Court 1', 12, 'Outdoor basketball court with floodlighting.', ARRAY['Floodlights','Water Fountain','Changing Rooms'], '{"mon":{"open":"06:00","close":"20:00"},"tue":{"open":"06:00","close":"20:00"},"wed":{"open":"06:00","close":"20:00"},"thu":{"open":"06:00","close":"20:00"},"fri":{"open":"06:00","close":"20:00"},"sat":{"open":"07:00","close":"19:00"},"sun":{"open":"07:00","close":"18:00"}}', 60, 120, 60, 14, true, ARRAY['/images/resources/court-a.jpg'], '{"show_name":true,"show_department":false,"show_student_id":false}'::jsonb),
    ((SELECT id FROM resource_categories WHERE slug='sports-courts'), 'Badminton Court 2', 'COURT-B', 'court', 'Sports Complex', 'Court 2', 4, 'Indoor badminton court with wooden flooring.', ARRAY['Indoor','Wooden Flooring','Equipment Rental'], '{"mon":{"open":"06:00","close":"20:00"},"tue":{"open":"06:00","close":"20:00"},"wed":{"open":"06:00","close":"20:00"},"thu":{"open":"06:00","close":"20:00"},"fri":{"open":"06:00","close":"20:00"},"sat":{"open":"07:00","close":"19:00"},"sun":{"open":"07:00","close":"18:00"}}', 60, 120, 60, 14, true, ARRAY['/images/resources/court-b.jpg'], '{"show_name":true,"show_department":false,"show_student_id":false}'::jsonb),
    ((SELECT id FROM resource_categories WHERE slug='laboratories'), 'Computer Lab 1', 'LAB-101', 'laboratory', 'Engineering Block', '101', 30, 'Computer lab with 30 workstations and high-speed internet.', ARRAY['Computers','High-speed Internet','Air Conditioning','Power Backup'], '{"mon":{"open":"09:00","close":"17:00"},"tue":{"open":"09:00","close":"17:00"},"wed":{"open":"09:00","close":"17:00"},"thu":{"open":"09:00","close":"17:00"},"fri":{"open":"09:00","close":"16:00"},"sat":{"open":null,"close":null},"sun":{"open":null,"close":null}}', 60, 240, 60, 14, true, ARRAY['/images/resources/lab-101.jpg'], '{"show_name":true,"show_department":true,"show_student_id":false}'::jsonb),
    ((SELECT id FROM resource_categories WHERE slug='laboratories'), 'Physics Lab', 'LAB-202', 'laboratory', 'Science Block', '202', 20, 'Physics laboratory with experimental apparatus.', ARRAY['Lab Benches','Safety Equipment','Gas Supply','Water Supply'], '{"mon":{"open":"09:00","close":"17:00"},"tue":{"open":"09:00","close":"17:00"},"wed":{"open":"09:00","close":"17:00"},"thu":{"open":"09:00","close":"17:00"},"fri":{"open":"09:00","close":"16:00"},"sat":{"open":null,"close":null},"sun":{"open":null,"close":null}}', 60, 180, 60, 14, true, ARRAY['/images/resources/lab-202.jpg'], '{"show_name":true,"show_department":false,"show_student_id":false}'::jsonb),
    ((SELECT id FROM resource_categories WHERE slug='equipment'), 'Projector Epson EB-X06', 'EQ-PROJ-01', 'equipment', 'AV Stores', 'Store A', 1, 'Portable projector for classrooms and events.', ARRAY['HDMI','VGA','Carrying Case'], '{"mon":{"open":"09:00","close":"17:00"},"tue":{"open":"09:00","close":"17:00"},"wed":{"open":"09:00","close":"17:00"},"thu":{"open":"09:00","close":"17:00"},"fri":{"open":"09:00","close":"16:00"},"sat":{"open":null,"close":null},"sun":{"open":null,"close":null}}', 60, 480, 60, 14, true, ARRAY['/images/resources/eq-proj-01.jpg'], '{"show_name":true,"show_department":false,"show_student_id":false}'::jsonb),
    ((SELECT id FROM resource_categories WHERE slug='equipment'), 'DSLR Camera Canon EOS R50', 'EQ-CAM-01', 'equipment', 'AV Stores', 'Store B', 1, 'Mirrorless camera for events and photography.', ARRAY['Camera Body','Lens 18-45mm','SD Card Slot','Bag'], '{"mon":{"open":"09:00","close":"17:00"},"tue":{"open":"09:00","close":"17:00"},"wed":{"open":"09:00","close":"17:00"},"thu":{"open":"09:00","close":"17:00"},"fri":{"open":"09:00","close":"16:00"},"sat":{"open":null,"close":null},"sun":{"open":null,"close":null}}', 60, 480, 60, 14, true, ARRAY['/images/resources/eq-cam-01.jpg'], '{"show_name":true,"show_department":false,"show_student_id":false}'::jsonb)
ON CONFLICT (code) DO NOTHING;

-- Equipment inventory items
INSERT INTO equipment_inventory (resource_id, serial, condition) VALUES
    ((SELECT id FROM resources WHERE code='EQ-PROJ-01'), 'PROJ-001', 'available'),
    ((SELECT id FROM resources WHERE code='EQ-PROJ-01'), 'PROJ-002', 'available'),
    ((SELECT id FROM resources WHERE code='EQ-CAM-01'), 'CAM-001', 'available')
ON CONFLICT (serial) DO NOTHING;

-- App settings
INSERT INTO app_settings (key, value, description) VALUES
    ('platform_name', '"Campus Connect"', 'Platform display name'),
    ('timezone', '"Asia/Kolkata"', 'Default campus timezone'),
    ('max_active_bookings_per_student', '3', 'Maximum active reservations per student'),
    ('cancellation_deadline_minutes', '60', 'Minimum minutes before start to cancel'),
    ('no_show_grace_minutes', '15', 'Grace period before a booking is marked no-show'),
    ('allowed_email_domains', '["college.edu","university.ac.in"]', 'Allowed college email domains for registration'),
    ('booking_hold_minutes', '10', 'Temporary hold duration during confirmation')
ON CONFLICT (key) DO NOTHING;
