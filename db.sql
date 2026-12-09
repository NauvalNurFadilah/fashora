-- ============================================================
-- FASHORA - Script DBeaver (aman dijalankan berulang kali)
-- Jalankan dengan: Alt + X  (Execute SQL Script), BUKAN Ctrl + Enter
-- PERINGATAN: baris DROP DATABASE di bawah menghapus database fashora lama
-- ============================================================
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
DROP DATABASE IF EXISTS fashora;
SET FOREIGN_KEY_CHECKS = 1;

-- FASHORA Fashion E-Commerce Database Schema
-- Compatible with MySQL 8.0+ (DBeaver)

CREATE DATABASE IF NOT EXISTS fashora CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fashora;

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(30) NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
    avatar_url TEXT NULL,
    gender ENUM('Laki-laki', 'Perempuan', 'Lainnya') NULL,
    birth_date DATE NULL,
    reset_token VARCHAR(255) NULL,
    reset_token_expires DATETIME NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    login_count INT NOT NULL DEFAULT 0,
    logout_count INT NOT NULL DEFAULT 0,
    order_count INT NOT NULL DEFAULT 0,
    total_spent DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    last_login_at DATETIME NULL,
    last_logout_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 1B. USER ACTIVITY LOGS (Login, Register, Logout, Cart, Checkout, Payment)
CREATE TABLE IF NOT EXISTS user_activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    user_name VARCHAR(150) NOT NULL,
    user_email VARCHAR(150) NOT NULL,
    user_role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
    action_type ENUM('register', 'login', 'logout', 'add_to_cart', 'checkout', 'payment') NOT NULL,
    description TEXT NULL,
    ip_address VARCHAR(60) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 2. USER ADDRESSES
CREATE TABLE IF NOT EXISTS user_addresses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    label ENUM('Rumah', 'Kantor', 'Lainnya') NOT NULL DEFAULT 'Rumah',
    recipient_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    address_line TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    province VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    parent_id INT NULL,
    image_url TEXT NULL,
    description TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 4. BRANDS
CREATE TABLE IF NOT EXISTS brands (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(140) NOT NULL UNIQUE,
    logo_url TEXT NULL,
    description TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. PRODUCTS
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    description TEXT NULL,
    price DECIMAL(12,2) NOT NULL,
    discount_price DECIMAL(12,2) NULL,
    stock INT NOT NULL DEFAULT 0,
    sold_count INT NOT NULL DEFAULT 0,
    rating_avg DECIMAL(3,2) NOT NULL DEFAULT 0.00,
    review_count INT NOT NULL DEFAULT 0,
    image_url TEXT NULL,
    category_id INT NULL,
    brand_id INT NULL,
    gender_tag ENUM('Pria', 'Wanita', 'Unisex', 'Anak') NOT NULL DEFAULT 'Unisex',
    is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
    is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
    is_flash_sale BOOLEAN NOT NULL DEFAULT FALSE,
    flash_sale_end DATETIME NULL,
    is_trending BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE SET NULL
);

-- 6. PRODUCT IMAGES
CREATE TABLE IF NOT EXISTS product_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    image_url TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 7. PRODUCT VARIANTS
CREATE TABLE IF NOT EXISTS product_variants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    size VARCHAR(30) NOT NULL,
    color VARCHAR(50) NOT NULL,
    color_hex VARCHAR(20) NOT NULL DEFAULT '#171717',
    stock INT NOT NULL DEFAULT 0,
    price_adjustment DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    sku VARCHAR(80) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 8. CARTS
CREATE TABLE IF NOT EXISTS carts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 9. CART ITEMS
CREATE TABLE IF NOT EXISTS cart_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cart_id INT NOT NULL,
    product_id INT NOT NULL,
    variant_id INT NULL,
    size VARCHAR(30) NOT NULL DEFAULT 'M',
    color VARCHAR(50) NOT NULL DEFAULT 'Hitam',
    quantity INT NOT NULL DEFAULT 1,
    is_selected BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL
);

-- 10. WISHLISTS
CREATE TABLE IF NOT EXISTS wishlists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 11. WISHLIST ITEMS
CREATE TABLE IF NOT EXISTS wishlist_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    wishlist_id INT NOT NULL,
    product_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_wishlist_product (wishlist_id, product_id),
    FOREIGN KEY (wishlist_id) REFERENCES wishlists(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 12. VOUCHERS
CREATE TABLE IF NOT EXISTS vouchers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    discount_type ENUM('percentage', 'fixed', 'free_shipping') NOT NULL DEFAULT 'percentage',
    discount_value DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    min_purchase DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    max_discount DECIMAL(12,2) NULL,
    usage_limit INT NOT NULL DEFAULT 100,
    used_count INT NOT NULL DEFAULT 0,
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 13. ORDERS
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(60) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    address_id INT NULL,
    recipient_name VARCHAR(150) NOT NULL,
    recipient_phone VARCHAR(30) NOT NULL,
    shipping_address TEXT NOT NULL,
    courier VARCHAR(50) NOT NULL DEFAULT 'JNE',
    shipping_service VARCHAR(50) NOT NULL DEFAULT 'REG',
    shipping_cost DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    voucher_code VARCHAR(50) NULL,
    discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    subtotal DECIMAL(12,2) NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(60) NOT NULL DEFAULT 'Midtrans Snap',
    status ENUM('unpaid', 'processing', 'shipped', 'completed', 'cancelled') NOT NULL DEFAULT 'unpaid',
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (address_id) REFERENCES user_addresses(id) ON DELETE SET NULL
);

-- 14. ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NULL,
    variant_id INT NULL,
    product_name VARCHAR(180) NOT NULL,
    product_image TEXT NULL,
    size VARCHAR(30) NOT NULL DEFAULT 'M',
    color VARCHAR(50) NOT NULL DEFAULT 'Hitam',
    price DECIMAL(12,2) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    subtotal DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- 15. PAYMENTS
CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    order_number VARCHAR(60) NOT NULL,
    midtrans_order_id VARCHAR(80) NOT NULL UNIQUE,
    snap_token VARCHAR(255) NULL,
    redirect_url TEXT NULL,
    transaction_id VARCHAR(120) NULL,
    payment_type VARCHAR(60) NULL,
    transaction_status ENUM('pending', 'settlement', 'capture', 'deny', 'cancel', 'expire', 'refund') NOT NULL DEFAULT 'pending',
    gross_amount DECIMAL(12,2) NOT NULL,
    raw_response JSON NULL,
    paid_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- 16. SHIPMENTS
CREATE TABLE IF NOT EXISTS shipments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL UNIQUE,
    courier VARCHAR(50) NOT NULL,
    service VARCHAR(50) NOT NULL,
    tracking_number VARCHAR(100) NULL,
    status ENUM('pending', 'packed', 'in_transit', 'delivered') NOT NULL DEFAULT 'pending',
    shipped_at DATETIME NULL,
    delivered_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- 17. REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    order_id INT NULL,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    photo_url TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
);

-- 18. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    type ENUM('payment', 'order', 'shipping', 'promo', 'completed') NOT NULL DEFAULT 'order',
    title VARCHAR(180) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    link VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 19. BANNERS
CREATE TABLE IF NOT EXISTS banners (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    subtitle TEXT NULL,
    image_url TEXT NOT NULL,
    cta_text VARCHAR(80) NOT NULL DEFAULT 'Belanja Sekarang',
    cta_link VARCHAR(255) NOT NULL DEFAULT '/shop',
    position ENUM('hero', 'promo', 'category') NOT NULL DEFAULT 'hero',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 20. INVENTORY LOGS
CREATE TABLE IF NOT EXISTS inventory_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    variant_id INT NULL,
    admin_id INT NULL,
    change_amount INT NOT NULL,
    stock_before INT NOT NULL,
    stock_after INT NOT NULL,
    reason VARCHAR(200) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL,
    FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ADDITIONAL SUPPORT TABLES: NEWSLETTER & STORE SETTINGS
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS store_settings (
    setting_key VARCHAR(100) PRIMARY KEY,
    setting_value TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Demo users (password for both: "password123")
INSERT IGNORE INTO users (id, name, email, phone, password_hash, role, gender, is_active) VALUES
(1, 'Admin Fashora', 'admin@fashora.id', '081200000001', '$2b$10$9CDVa5HIISYC5PmsCVd76uG/tG1sC2/rDmfj7ZEMj45AQm7V7YhyC', 'admin', 'Laki-laki', TRUE),
(2, 'Nayla Putri', 'customer@fashora.id', '081234567890', '$2b$10$9CDVa5HIISYC5PmsCVd76uG/tG1sC2/rDmfj7ZEMj45AQm7V7YhyC', 'customer', 'Perempuan', TRUE);

INSERT IGNORE INTO user_addresses (id, user_id, label, recipient_name, phone, address_line, city, province, postal_code, is_primary) VALUES
(1, 2, 'Rumah', 'Nayla Putri', '081234567890', 'Jl. Kemang Raya No. 45, Jakarta Selatan', 'Jakarta Selatan', 'DKI Jakarta', '12730', TRUE),
(2, 2, 'Kantor', 'Nayla Putri', '081234567890', 'Menara Sudirman Lt. 12, Jl. Jend. Sudirman Kav. 60', 'Jakarta Pusat', 'DKI Jakarta', '12190', FALSE);

-- Categories (Parent & Subcategories)
INSERT IGNORE INTO categories (id, name, slug, parent_id, image_url, description) VALUES
(1, 'Baju', 'baju', NULL, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80', 'Kaos, Kemeja, Hoodie, Sweater, Polo, Blouse, Crop Top'),
(2, 'Celana', 'celana', NULL, 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80', 'Jeans, Cargo, Chino, Jogger, Short Pants, Kulot, Trousers'),
(3, 'Sepatu', 'sepatu', NULL, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80', 'Sneakers, Running Shoes, Formal Shoes, Boots, Loafers, Sandal'),
(4, 'Topi', 'topi', NULL, 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80', 'Baseball Cap, Bucket Hat, Snapback, Beanie, Trucker Hat'),
(5, 'Jaket', 'jaket', NULL, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80', 'Bomber, Denim, Varsity, Leather, Windbreaker'),
(6, 'Aksesoris', 'aksesoris', NULL, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80', 'Tas, Dompet, Jam Tangan, Kacamata, Ikat Pinggang, Gelang'),
(7, 'Fashion Pria', 'fashion-pria', NULL, 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80', 'Koleksi fashion modern khusus pria'),
(8, 'Fashion Wanita', 'fashion-wanita', NULL, 'https://images.unsplash.com/photo-1483985988635-f6777144b081?auto=format&fit=crop&w=800&q=80', 'Koleksi fashion elegan khusus wanita'),
(9, 'Outerwear', 'outerwear', NULL, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80', 'Koleksi outerwear pilihan'),
(10, 'Sportwear', 'sportwear', NULL, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80', 'Pakaian dan perlengkapan olahraga stylish');

-- Brands
INSERT IGNORE INTO brands (id, name, slug, description) VALUES
(1, 'Fashora Studio', 'fashora-studio', 'Koleksi signature minimalis premium dari Fashora'),
(2, 'UrbanVibe', 'urbanvibe', 'Streetwear kontemporer untuk gaya harian'),
(3, 'MinimalisCo', 'minimalisco', 'Desain bersih dengan bahan katun organik'),
(4, 'ClassicWear', 'classicwear', 'Potongan formal dan smart-casual klasik'),
(5, 'ActiveCore', 'activecore', 'Sportwear dan sneakers performa tinggi');

-- Products (12 curated items across categories)
INSERT IGNORE INTO products (id, name, slug, description, price, discount_price, stock, sold_count, rating_avg, review_count, image_url, category_id, brand_id, gender_tag, is_new_arrival, is_best_seller, is_flash_sale, flash_sale_end, is_trending) VALUES
(1, 'Kaos Oversized Essential Linen', 'kaos-oversized-essential-linen', 'Kaos oversized berbahan katun combed 24s premium dengan potongan relaxed fit yang sejuk dan rapi untuk tampilan minimalis sehari-hari.', 249000, 179000, 64, 215, 4.90, 2, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80', 1, 1, 'Unisex', TRUE, TRUE, TRUE, DATE_ADD(NOW(), INTERVAL 3 DAY), TRUE),
(2, 'Kemeja Linen Relaxed Beige', 'kemeja-linen-relaxed-beige', 'Kemeja lengan panjang berbahan linen blend breathable dengan nuansa beige hangat yang cocok untuk acara santai maupun semi-formal.', 389000, 319000, 38, 142, 4.80, 1, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80', 1, 3, 'Pria', TRUE, TRUE, FALSE, NULL, TRUE),
(3, 'Hoodie Heavyweight Noir', 'hoodie-heavyweight-noir', 'Hoodie fleece 400gsm dengan struktur kokoh, saku kanguru rapi, dan jahitan double-needle yang awet.', 499000, 399000, 45, 189, 4.85, 1, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80', 1, 2, 'Unisex', FALSE, TRUE, TRUE, DATE_ADD(NOW(), INTERVAL 2 DAY), TRUE),
(4, 'Blouse Satin Drape Cream', 'blouse-satin-drape-cream', 'Blouse wanita dengan material matte satin lembut dan siluet drape elegan untuk tampilan kantor hingga makan malam.', 359000, NULL, 28, 96, 4.75, 1, 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=900&q=80', 1, 1, 'Wanita', TRUE, FALSE, FALSE, NULL, FALSE),
(5, 'Celana Chino Slim Tailored', 'celana-chino-slim-tailored', 'Celana chino katun stretch dengan potongan slim tailored yang nyaman dipakai seharian tanpa terasa kaku.', 429000, 349000, 52, 174, 4.80, 1, 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80', 2, 4, 'Pria', FALSE, TRUE, FALSE, NULL, TRUE),
(6, 'Celana Kulot High-Waist Pleated', 'celana-kulot-high-waist-pleated', 'Kulot wanita berpotongan high-waist dengan detail lipit depan yang memberi kesan jenjang dan effortless.', 379000, 299000, 34, 128, 4.90, 1, 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80', 2, 3, 'Wanita', TRUE, TRUE, TRUE, DATE_ADD(NOW(), INTERVAL 3 DAY), FALSE),
(7, 'Sneakers Minimalis Court White', 'sneakers-minimalis-court-white', 'Sneakers kulit sintetis premium dengan sol karet empuk dan siluet low-top bersih yang mudah dipadukan.', 699000, 549000, 25, 240, 4.95, 1, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80', 3, 5, 'Unisex', TRUE, TRUE, TRUE, DATE_ADD(NOW(), INTERVAL 1 DAY), TRUE),
(8, 'Loafers Kulit Classic Espresso', 'loafers-kulit-classic-espresso', 'Sepatu loafers formal modern dengan insole empuk dan finishing kulit matte elegan.', 849000, NULL, 18, 67, 4.80, 0, 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=900&q=80', 3, 4, 'Pria', FALSE, FALSE, FALSE, NULL, FALSE),
(9, 'Baseball Cap Twill Signature', 'baseball-cap-twill-signature', 'Topi baseball katun twill dengan bordir logo Fashora minimalis dan strap adjustable di bagian belakang.', 169000, 129000, 80, 310, 4.85, 1, 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=80', 4, 2, 'Unisex', FALSE, TRUE, FALSE, NULL, TRUE),
(10, 'Jaket Bomber Matte Olive', 'jaket-bomber-matte-olive', 'Jaket bomber water-repellent dengan furing ringan dan ritsleting metal tahan karat.', 649000, 519000, 22, 118, 4.90, 1, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80', 5, 2, 'Unisex', TRUE, TRUE, TRUE, DATE_ADD(NOW(), INTERVAL 2 DAY), TRUE),
(11, 'Jaket Denim Vintage Wash', 'jaket-denim-vintage-wash', 'Jaket denim 13oz dengan warna washed klasik dan kancing tembaga kokoh.', 599000, NULL, 30, 88, 4.70, 0, 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=900&q=80', 5, 1, 'Unisex', TRUE, FALSE, FALSE, NULL, FALSE),
(12, 'Tas Tote Kulit Minimalis', 'tas-tote-kulit-minimalis', 'Tas tote berstruktur rapi yang muat laptop 14 inci dengan kompartemen dalam beritsleting.', 529000, 449000, 19, 152, 4.90, 1, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80', 6, 1, 'Wanita', TRUE, TRUE, FALSE, NULL, TRUE);

-- Product Images (Gallery)
INSERT IGNORE INTO product_images (id, product_id, image_url, is_primary, sort_order) VALUES
(1, 1, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80', TRUE, 1),
(2, 1, 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=80', FALSE, 2),
(3, 2, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80', TRUE, 1),
(4, 3, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80', TRUE, 1),
(5, 7, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80', TRUE, 1),
(6, 7, 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=80', FALSE, 2),
(7, 10, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80', TRUE, 1);

-- Product Variants
INSERT IGNORE INTO product_variants (id, product_id, size, color, color_hex, stock, sku) VALUES
(1, 1, 'S', 'Putih', '#FFFFFF', 15, 'FSH-1-S-WHT'),
(2, 1, 'M', 'Putih', '#FFFFFF', 20, 'FSH-1-M-WHT'),
(3, 1, 'L', 'Hitam', '#171717', 19, 'FSH-1-L-BLK'),
(4, 1, 'XL', 'Beige', '#E8DFD3', 10, 'FSH-1-XL-BEI'),
(5, 2, 'M', 'Beige', '#E8DFD3', 18, 'FSH-2-M-BEI'),
(6, 2, 'L', 'Putih', '#FFFFFF', 20, 'FSH-2-L-WHT'),
(7, 3, 'M', 'Hitam', '#171717', 20, 'FSH-3-M-BLK'),
(8, 3, 'L', 'Abu-abu', '#777777', 25, 'FSH-3-L-GRY'),
(9, 4, 'S', 'Cream', '#F8F5F0', 14, 'FSH-4-S-CRM'),
(10, 4, 'M', 'Cream', '#F8F5F0', 14, 'FSH-4-M-CRM'),
(11, 5, '30', 'Beige', '#E8DFD3', 22, 'FSH-5-30-BEI'),
(12, 5, '32', 'Hitam', '#171717', 30, 'FSH-5-32-BLK'),
(13, 6, 'S', 'Cream', '#F8F5F0', 16, 'FSH-6-S-CRM'),
(14, 6, 'M', 'Hitam', '#171717', 18, 'FSH-6-M-BLK'),
(15, 7, '40', 'Putih', '#FFFFFF', 10, 'FSH-7-40-WHT'),
(16, 7, '42', 'Putih', '#FFFFFF', 15, 'FSH-7-42-WHT'),
(17, 9, 'All Size', 'Hitam', '#171717', 40, 'FSH-9-ALL-BLK'),
(18, 9, 'All Size', 'Beige', '#E8DFD3', 40, 'FSH-9-ALL-BEI'),
(19, 10, 'M', 'Olive', '#4B5320', 12, 'FSH-10-M-OLV'),
(20, 10, 'L', 'Hitam', '#171717', 10, 'FSH-10-L-BLK'),
(21, 12, 'All Size', 'Hitam', '#171717', 10, 'FSH-12-ALL-BLK'),
(22, 12, 'All Size', 'Cokelat', '#6F4E37', 9, 'FSH-12-ALL-BRN');

-- Vouchers
INSERT IGNORE INTO vouchers (id, code, title, discount_type, discount_value, min_purchase, max_discount, usage_limit, start_date, end_date, is_active) VALUES
(1, 'FASHORA10', 'Diskon 10% Semua Produk', 'percentage', 10.00, 200000.00, 100000.00, 500, NOW(), DATE_ADD(NOW(), INTERVAL 90 DAY), TRUE),
(2, 'HEMAT50K', 'Potongan Rp50.000 Min. Belanja Rp350.000', 'fixed', 50000.00, 350000.00, 50000.00, 300, NOW(), DATE_ADD(NOW(), INTERVAL 60 DAY), TRUE),
(3, 'FREESHIP', 'Gratis Ongkir Hingga Rp25.000', 'free_shipping', 25000.00, 150000.00, 25000.00, 1000, NOW(), DATE_ADD(NOW(), INTERVAL 90 DAY), TRUE);

-- Banners
INSERT IGNORE INTO banners (id, title, subtitle, image_url, cta_text, cta_link, position, is_active) VALUES
(1, 'Koleksi Minimalis Musim Ini', 'Siluet bersih, bahan alami pilihan, dan kenyamanan modern untuk gaya harian Anda.', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=80', 'Jelajahi Koleksi', '/shop', 'hero', TRUE),
(2, 'Flash Sale Akhir Pekan', 'Nikmati potongan hingga 30% untuk produk pilihan New Arrival & Best Seller.', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80', 'Lihat Promo', '/shop?flash_sale=true', 'promo', TRUE);

-- Reviews
INSERT IGNORE INTO reviews (id, product_id, user_id, rating, comment) VALUES
(1, 1, 2, 5, 'Bahannya sangat adem, jahitan rapi, dan potongan oversized-nya pas banget!'),
(2, 7, 2, 5, 'Sneakers nyaman dipakai jalan jauh dan warnanya clean minimalist sesuai foto.');

-- Store Settings
INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES
('store_name', 'FASHORA'),
('store_tagline', 'Modern Minimalist Fashion E-Commerce'),
('support_email', 'support@fashora.id'),
('support_phone', '+62 812-0000-0001'),
('store_address', 'Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan'),
('free_shipping_threshold', '500000'),
('midtrans_mode', 'sandbox');