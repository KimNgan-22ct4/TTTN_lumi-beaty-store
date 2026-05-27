UPDATE categories SET name = 'Chăm Sóc Da' WHERE slug = 'skincare';
UPDATE categories SET name = 'Trang Điểm' WHERE slug = 'makeup';
UPDATE categories SET name = 'Serum & Tinh Chất' WHERE slug = 'serum-essence';
UPDATE categories SET name = 'Sữa Rửa Mặt' WHERE slug = 'cleanser';
UPDATE categories SET name = 'Kem Chống Nắng' WHERE slug = 'sunscreen';
UPDATE categories SET name = 'Nước Hoa' WHERE slug = 'fragrance';
SELECT slug, name FROM categories ORDER BY slug;
