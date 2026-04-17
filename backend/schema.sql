-- Create and use the sims database
CREATE DATABASE IF NOT EXISTS sims;
USE sims;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL,
    email       VARCHAR(100)  NOT NULL UNIQUE,
    password    VARCHAR(255)  NOT NULL,
    role        ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
    status      ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role  (role)
);

-- Spare parts table
CREATE TABLE IF NOT EXISTS spare_parts (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150)   NOT NULL,
    description TEXT,
    unit_price  DECIMAL(10,2)  NOT NULL CHECK (unit_price > 0),
    min_stock   INT            NOT NULL DEFAULT 0,
    status      ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name)
);

-- Stock In table
CREATE TABLE IF NOT EXISTS stock_in (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    spare_part_id  INT            NOT NULL,
    quantity       INT            NOT NULL CHECK (quantity > 0),
    unit_price     DECIMAL(10,2)  NOT NULL CHECK (unit_price > 0),
    total_price    DECIMAL(10,2)  NOT NULL,
    added_by       INT            NOT NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (spare_part_id) REFERENCES spare_parts(id) ON DELETE CASCADE,
    FOREIGN KEY (added_by)      REFERENCES users(id),
    INDEX idx_stock_in_part (spare_part_id),
    INDEX idx_stock_in_date (created_at)
);

-- Stock Out table
CREATE TABLE IF NOT EXISTS stock_out (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    spare_part_id  INT  NOT NULL,
    quantity       INT  NOT NULL CHECK (quantity > 0),
    removed_by     INT  NOT NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (spare_part_id) REFERENCES spare_parts(id) ON DELETE CASCADE,
    FOREIGN KEY (removed_by)    REFERENCES users(id),
    INDEX idx_stock_out_part (spare_part_id),
    INDEX idx_stock_out_date (created_at)
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    spare_part_id  INT  NOT NULL,
    type           ENUM('IN', 'OUT') NOT NULL,
    quantity       INT  NOT NULL CHECK (quantity > 0),
    done_by        INT  NOT NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (spare_part_id) REFERENCES spare_parts(id) ON DELETE CASCADE,
    FOREIGN KEY (done_by)       REFERENCES users(id),
    INDEX idx_tx_part (spare_part_id),
    INDEX idx_tx_type (type),
    INDEX idx_tx_date (created_at)
);
