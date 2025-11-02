CREATE DATABASE IF NOT EXISTS shopers;
USE shopers;

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) UNIQUE,
  password VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) ,
  category VARCHAR(100),
  comment TEXT,
  sizes TEXT,
  price DECIMAL(10,2),
  images TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(255),
  phone VARCHAR(50),
  area VARCHAR(255),
  other_info TEXT,
  items TEXT,
  delivery_fee DECIMAL(10,2),
  total DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO products (id, name, category, comment, sizes, price, images) VALUES
(1, 'Classic Shirt', 'shirts', 'A comfortable classic shirt', '["S","M","L","XL"]', 35000.00, '["/uploads/shirt1.jpg"]'),
(2, 'Slim Jeans', 'jeans', 'Stylish slim jeans', '["M","L","XL"]', 65000.00, '["/uploads/jeans1.jpg"]'),
(3, 'Warm Sweater', 'sweaters', 'Cozy winter sweater', '["S","M","L"]', 48000.00, '["/uploads/sweater1.jpg"]');

/* update products set price=30000 where ID=49