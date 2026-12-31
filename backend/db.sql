-- Noviq Authentication Database
-- Import: mysql -u root < db.sql  (or: mysql -u root -e "source db.sql")

CREATE DATABASE IF NOT EXISTS noviq_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE noviq_auth;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Default test user: admin@noviq.solutions / admin123
INSERT INTO users (name, email, password_hash) VALUES
('Noviq Admin', 'admin@noviq.solutions', '$2y$10$8b6J6d542FYYeZi4Jgqk4e1NThZg0jJ8Rlf.nB1GHZFe3OOBvts.K');

CREATE TABLE IF NOT EXISTS site_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  setting_value JSON NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Theme store content (classic). Same store data feeds every theme.
INSERT INTO site_settings (setting_key, setting_value) VALUES
('classic', JSON_OBJECT(
  'announcement', 'Free shipping on orders over $75 — complimentary returns within 30 days',
  'brand', 'NOVIQ',
  'colors', JSON_OBJECT(
    'bg', '#fffafc',
    'bgSoft', '#fff0f5',
    'bgInverse', '#a32f61',
    'ink', '#4a1f33',
    'muted', '#a2697f',
    'soft', '#d98bad',
    'faint', '#dfa0bb',
    'onInverse', '#fff6fa',
    'line', '#ffd7e5',
    'lineInverse', 'rgba(255, 255, 255, 0.32)',
    'accent', '#e0518a',
    'accentDk', '#c93b74'
  ),
  'hero', JSON_OBJECT(
    'mode', 'image',
    'images', JSON_ARRAY(
      JSON_OBJECT('src', 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=2000&q=80', 'alt', 'Tailored wardrobe')
    ),
    'video', '',
    'videoPoster', '',
    'autoplay', true,
    'loop', true,
    'mute', true,
    'heading', 'New Season, Timeless Style',
    'subheading', 'Discover the classic essentials reimagined for every day, crafted from premium fabrics.',
    'ctaText', 'Shop Now',
    'ctaHref', '#'
  ),
  'nav', JSON_ARRAY(
    JSON_OBJECT('label', 'Home', 'href', '#'),
    JSON_OBJECT('label', 'Shop', 'href', '#'),
    JSON_OBJECT('label', 'Bestseller', 'href', '#'),
    JSON_OBJECT('label', 'Sale', 'href', '#')
  ),
  'shopTitle', 'Shop',
  'shopLinks', JSON_ARRAY(
    JSON_OBJECT('label', 'Home', 'href', '#'),
    JSON_OBJECT('label', 'Shop', 'href', '#'),
    JSON_OBJECT('label', 'Bestseller', 'href', '#'),
    JSON_OBJECT('label', 'Sale', 'href', '#')
  ),
  'helpTitle', 'Help',
  'helpLinks', JSON_ARRAY(
    JSON_OBJECT('label', 'Contact Us', 'href', '#'),
    JSON_OBJECT('label', 'Shipping & Delivery', 'href', '#'),
    JSON_OBJECT('label', 'Returns', 'href', '#'),
    JSON_OBJECT('label', 'FAQs', 'href', '#')
  ),
  'contactTitle', 'Contact',
  'address', 'New York, NY',
  'phone', '+1 (212) 555-0134',
  'email', 'care@noviq.solutions',
  'social', JSON_OBJECT('facebook', '#', 'instagram', '#', 'x', '#', 'youtube', '#'),
  'legalLinks', JSON_ARRAY(
    JSON_OBJECT('label', 'Privacy Policy', 'href', '#'),
    JSON_OBJECT('label', 'Terms of Service', 'href', '#'),
    JSON_OBJECT('label', 'Cookie Policy', 'href', '#'),
    JSON_OBJECT('label', 'Accessibility', 'href', '#')
  ),
  'payments', JSON_ARRAY('Visa', 'Mastercard', 'Amex', 'PayPal', 'Apple Pay'),
  'copyright', 'Noviq solutions'
));

-- ================================================================
-- Store catalog (shared across every theme)
-- ================================================================

CREATE TABLE IF NOT EXISTS sections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  section_id INT NULL,
  name VARCHAR(200) NOT NULL,
  type VARCHAR(200) NOT NULL DEFAULT '',
  description TEXT NULL,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0,
  image VARCHAR(500) NULL,
  size_guide_image VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_section FOREIGN KEY (section_id)
    REFERENCES sections(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO sections (id, name, sort_order) VALUES
  (1, 'New Arrivals', 1),
  (2, 'Bestsellers', 2),
  (3, 'On Sale', 3)
ON DUPLICATE KEY UPDATE name = VALUES(name), sort_order = VALUES(sort_order);-- Orders + online payments receipts (add after products).
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(60) NOT NULL,
  email VARCHAR(160) NOT NULL DEFAULT '',
  address VARCHAR(255) NOT NULL,
  city VARCHAR(120) NOT NULL DEFAULT '',
  notes TEXT,
  shipping_method VARCHAR(40) NOT NULL,
  shipping_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  payment_method VARCHAR(40) NOT NULL,
  receipt_image VARCHAR(500) NOT NULL DEFAULT '',
  bolety VARCHAR(120) NOT NULL DEFAULT '',
  carrier VARCHAR(60) NOT NULL DEFAULT '',
  tracking VARCHAR(120) NOT NULL DEFAULT '',
  carrier_ref VARCHAR(120) NOT NULL DEFAULT '',
  status VARCHAR(40) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT DEFAULT NULL,
  name VARCHAR(200) NOT NULL,
  size VARCHAR(100) NOT NULL DEFAULT '',
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  qty INT NOT NULL DEFAULT 1,
  KEY fk_order_items_order (order_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
