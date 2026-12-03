-- Esquema complementario para persistir la operación de cocina.
-- Compatible con MySQL 8 / MariaDB 10.6+.
-- La base de datos de ventas/turnos existente puede conservar sus tablas actuales.

CREATE TABLE IF NOT EXISTS kitchen_orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  external_order_id VARCHAR(100) NOT NULL,
  table_label VARCHAR(80) NOT NULL,
  received_at DATETIME(3) NOT NULL,
  status ENUM('pending', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_kitchen_external_order (external_order_id),
  KEY idx_kitchen_orders_status_received (status, received_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS kitchen_tasks (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  external_task_id VARCHAR(100) NOT NULL,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id VARCHAR(100) NOT NULL,
  product_name VARCHAR(180) NOT NULL,
  estimated_minutes DECIMAL(8,2) NOT NULL,
  actual_minutes DECIMAL(8,2) NULL,
  status ENUM('pending', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  received_at DATETIME(3) NOT NULL,
  started_at DATETIME(3) NULL,
  completed_at DATETIME(3) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_kitchen_external_task (external_task_id),
  KEY idx_kitchen_tasks_order (order_id),
  KEY idx_kitchen_tasks_status_received (status, received_at),
  CONSTRAINT fk_kitchen_task_order FOREIGN KEY (order_id) REFERENCES kitchen_orders(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_preparation_estimates (
  product_id VARCHAR(100) NOT NULL PRIMARY KEY,
  estimated_minutes DECIMAL(8,2) NOT NULL,
  sample_count INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
