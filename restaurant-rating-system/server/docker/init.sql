-- 餐厅评分系统数据库初始化脚本
-- 执行: mysql -u root -p < init.sql

SET NAMES utf8mb4;
SET CHARACTER_SET_CLIENT = utf8mb4;
SET CHARACTER_SET_RESULTS = utf8mb4;
SET collation_connection = utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS restaurant_rating DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE restaurant_rating;

-- ==================== 表结构 ====================

-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  avatar VARCHAR(255) DEFAULT '',
  role ENUM('user', 'admin') DEFAULT 'user',
  is_disabled TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 餐厅表
CREATE TABLE IF NOT EXISTS restaurants (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  cover_image VARCHAR(255) DEFAULT '',
  images JSON,
  category VARCHAR(50) DEFAULT '',
  area VARCHAR(50) DEFAULT '',
  address VARCHAR(255) DEFAULT '',
  phone VARCHAR(20) DEFAULT '',
  business_hours VARCHAR(100) DEFAULT '',
  avg_price DECIMAL(10,2) DEFAULT 0,
  taste_score DECIMAL(3,2) DEFAULT 0,
  environment_score DECIMAL(3,2) DEFAULT 0,
  service_score DECIMAL(3,2) DEFAULT 0,
  value_score DECIMAL(3,2) DEFAULT 0,
  overall_score DECIMAL(3,2) DEFAULT 0,
  review_count INT DEFAULT 0,
  is_on_shelf TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 评价表
CREATE TABLE IF NOT EXISTS reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  restaurant_id INT NOT NULL,
  user_id INT NOT NULL,
  taste_score DECIMAL(3,2) DEFAULT 0,
  environment_score DECIMAL(3,2) DEFAULT 0,
  service_score DECIMAL(3,2) DEFAULT 0,
  value_score DECIMAL(3,2) DEFAULT 0,
  overall_score DECIMAL(3,2) DEFAULT 0,
  content TEXT,
  images JSON,
  meal_date DATE,
  tags JSON,
  likes INT DEFAULT 0,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_review (user_id, restaurant_id)
) ENGINE=InnoDB;

-- 收藏表
CREATE TABLE IF NOT EXISTS favorites (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  restaurant_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_favorite (user_id, restaurant_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 浏览历史表
CREATE TABLE IF NOT EXISTS history (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  restaurant_id INT NOT NULL,
  viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 点赞表
CREATE TABLE IF NOT EXISTS likes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  review_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_like (user_id, review_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ==================== 初始数据 ====================

-- 管理员账号 (密码: admin123)
INSERT INTO users (username, email, password, role) VALUES
('admin', 'admin@example.com', '$2b$10$sHWk39E7JBFB8SKRQFEiQ.jZvfg9Ewmv4bH3WuxbFAcFzuwffdy.m', 'admin');

-- 普通用户
INSERT INTO users (username, email, password, role) VALUES
('张三', 'zhangsan@example.com', '$2b$10$sHWk39E7JBFB8SKRQFEiQ.jZvfg9Ewmv4bH3WuxbFAcFzuwffdy.m', 'user'),
('李四', 'lisi@example.com', '$2b$10$sHWk39E7JBFB8SKRQFEiQ.jZvfg9Ewmv4bH3WuxbFAcFzuwffdy.m', 'user'),
('王五', 'wangwu@example.com', '$2b$10$sHWk39E7JBFB8SKRQFEiQ.jZvfg9Ewmv4bH3WuxbFAcFzuwffdy.m', 'user'),
('赵六', 'zhaoliu@example.com', '$2b$10$sHWk39E7JBFB8SKRQFEiQ.jZvfg9Ewmv4bH3WuxbFAcFzuwffdy.m', 'user'),
('美食家小明', 'xiaoming@example.com', '$2b$10$sHWk39E7JBFB8SKRQFEiQ.jZvfg9Ewmv4bH3WuxbFAcFzuwffdy.m', 'user'),
('吃货小红', 'xiaohong@example.com', '$2b$10$sHWk39E7JBFB8SKRQFEiQ.jZvfg9Ewmv4bH3WuxbFAcFzuwffdy.m', 'user'),
('禁测用户', 'banned@example.com', '$2b$10$sHWk39E7JBFB8SKRQFEiQ.jZvfg9Ewmv4bH3WuxbFAcFzuwffdy.m', 'user');

-- 禁用测试用户
UPDATE users SET is_disabled = 1 WHERE username = '禁测用户';

-- 餐厅数据
INSERT INTO restaurants (name, category, area, address, phone, business_hours, avg_price, taste_score, environment_score, service_score, value_score, overall_score, review_count, is_on_shelf) VALUES
('川味轩', '川菜', '朝阳区', '朝阳区建国路88号', '010-12345678', '10:00-22:00', 80.00, 4.50, 4.00, 4.20, 4.30, 4.30, 0, 1),
('粤港明珠', '粤菜', '海淀区', '海淀区中关村大街1号', '010-23456789', '11:00-21:30', 150.00, 4.60, 4.50, 4.40, 4.00, 4.40, 0, 1),
('东北人家', '东北菜', '东城区', '东城区王府井大街100号', '010-34567890', '09:30-22:30', 65.00, 4.30, 3.50, 4.00, 4.60, 4.10, 0, 1),
('江浙小馆', '江浙菜', '西城区', '西城区金融街15号', '010-45678901', '11:00-21:00', 120.00, 4.40, 4.30, 4.10, 4.20, 4.30, 0, 1),
('湘辣坊', '湘菜', '朝阳区', '朝阳区三里屯路19号', '010-56789012', '10:00-23:00', 90.00, 4.70, 3.80, 4.00, 4.40, 4.20, 0, 1),
('鲁味轩', '鲁菜', '海淀区', '海淀区五道口路33号', '010-67890123', '10:30-21:30', 85.00, 4.20, 4.00, 4.30, 4.10, 4.20, 0, 1),
('日料一番', '日料', '朝阳区', '朝阳区亮马桥路50号', '010-78901234', '11:30-22:00', 200.00, 4.80, 4.60, 4.70, 3.80, 4.50, 0, 1),
('韩式烤肉坊', '韩餐', '海淀区', '海淀区学院路15号', '010-89012345', '10:00-22:30', 110.00, 4.30, 4.10, 4.00, 4.50, 4.20, 0, 1),
('西域风情', '西北菜', '丰台区', '丰台区丰台路99号', '010-90123456', '10:00-22:00', 75.00, 4.50, 3.60, 3.80, 4.70, 4.20, 0, 1),
('闽南小吃坊', '闽菜', '东城区', '东城区南锣鼓巷88号', '010-01234567', '09:00-21:00', 45.00, 4.10, 3.40, 4.00, 4.60, 4.00, 0, 1),
('徽州味道', '徽菜', '西城区', '西城区西单北大街66号', '010-11223344', '11:00-21:30', 130.00, 4.40, 4.20, 4.30, 4.00, 4.20, 0, 1),
('云南过桥米线', '云南菜', '海淀区', '海淀区魏公村路12号', '010-22334455', '09:30-21:30', 55.00, 4.20, 3.50, 3.90, 4.50, 4.00, 0, 1),
('泰兰迪', '泰国菜', '朝阳区', '朝阳区工体北路4号', '010-33445566', '11:00-22:00', 160.00, 4.50, 4.40, 4.20, 3.90, 4.30, 0, 1),
('法式小馆', '西餐', '东城区', '东城区东交民巷28号', '010-44556677', '11:30-22:00', 280.00, 4.60, 4.80, 4.70, 3.50, 4.40, 0, 1),
('意面屋', '西餐', '海淀区', '海淀区知春路29号', '010-55667788', '10:30-21:30', 95.00, 4.10, 4.00, 4.10, 4.20, 4.10, 0, 1),
('老北京炸酱面', '小吃', '西城区', '西城区什刹海胡同8号', '010-66778899', '08:00-20:00', 30.00, 4.30, 3.20, 4.00, 4.80, 4.10, 0, 1),
('重庆火锅城', '火锅', '朝阳区', '朝阳区望京西路55号', '010-77889900', '10:00-02:00', 120.00, 4.70, 4.00, 4.10, 4.30, 4.30, 0, 1),
('潮汕牛肉火锅', '火锅', '海淀区', '海淀区苏州街66号', '010-88990011', '11:00-22:30', 130.00, 4.50, 4.10, 4.30, 4.20, 4.30, 0, 1),
('素心斋', '素食', '东城区', '东城区雍和宫大街20号', '010-99001122', '10:30-20:30', 70.00, 4.00, 4.30, 4.20, 4.10, 4.20, 0, 1),
('台湾卤肉饭店', '台湾菜', '丰台区', '丰台区方庄路18号', '010-10111213', '10:00-21:00', 40.00, 4.20, 3.50, 4.00, 4.70, 4.10, 0, 1),
('鲜到家海鲜', '海鲜', '朝阳区', '朝阳区霄云路36号', '010-14151617', '10:30-22:00', 180.00, 4.60, 4.20, 4.00, 3.80, 4.20, 0, 1),
('新疆烤串王', '西北菜', '海淀区', '海淀区西三旗北路9号', '010-18192021', '17:00-02:00', 60.00, 4.40, 3.00, 3.50, 4.60, 3.90, 0, 1),
('港式茶餐厅', '粤菜', '西城区', '西城区新街口大街45号', '010-22232425', '08:00-22:00', 70.00, 4.20, 3.80, 4.10, 4.30, 4.10, 0, 0),
('小龙虾大排档', '小吃', '朝阳区', '朝阳区簋街150号', '010-26272829', '16:00-04:00', 100.00, 4.30, 3.00, 3.50, 4.00, 3.70, 0, 1),
('清真老字号', '清真菜', '东城区', '东城区牛街12号', '010-30313233', '09:00-21:00', 65.00, 4.40, 3.60, 4.00, 4.40, 4.10, 0, 1);
