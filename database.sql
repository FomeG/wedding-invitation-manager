-- Tạo database
CREATE DATABASE IF NOT EXISTS wedding_invitations CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wedding_invitations;

-- Bảng templates: Lưu thông tin các mẫu thiệp
CREATE TABLE templates (
    id INT PRIMARY KEY AUTO_INCREMENT,
    template_code VARCHAR(50) UNIQUE NOT NULL, -- template1, template2, template3...
    template_name VARCHAR(255) NOT NULL,
    description TEXT,
    thumbnail_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bảng invitations: Lưu thông tin thiệp cưới của từng khách hàng
CREATE TABLE invitations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    template_id INT NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL, -- tung-anh, duc-hanh...
    
    -- Thông tin cô dâu
    bride_name VARCHAR(255) NOT NULL,
    bride_parent VARCHAR(255),
    bride_instagram VARCHAR(255),
    
    -- Thông tin chú rể
    groom_name VARCHAR(255) NOT NULL,
    groom_parent VARCHAR(255),
    groom_instagram VARCHAR(255),
    
    -- Thông tin sự kiện
    wedding_date DATE NOT NULL,
    wedding_time TIME NOT NULL,
    venue_name VARCHAR(500) NOT NULL,
    venue_address TEXT NOT NULL,
    venue_map_url VARCHAR(500),
    
    -- Ảnh cưới
    main_image_url VARCHAR(500),
    gallery_images JSON, -- Mảng các URL ảnh
    
    -- Thông tin bổ sung
    love_story TEXT,
    thank_you_message TEXT,
    music_url VARCHAR(500),
    
    -- Thông tin ngân hàng (nếu có)
    bank_info JSON,
    
    -- Trạng thái
    is_published BOOLEAN DEFAULT FALSE,
    views INT DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE CASCADE
);

-- Bảng guests: Quản lý khách mời và xác nhận
CREATE TABLE guests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invitation_id INT NOT NULL,
    guest_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20),
    will_attend BOOLEAN,
    number_of_guests INT DEFAULT 1,
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE CASCADE
);

-- Insert dữ liệu mẫu cho templates
INSERT INTO templates (template_code, template_name, description, thumbnail_url) VALUES
('template1', 'Mẫu Thiệp Cổ Điển', 'Thiệp cưới phong cách cổ điển, sang trọng với màu sắc nhẹ nhàng', '/thumbnails/template1.jpg'),
('template2', 'Mẫu Thiệp Hiện Đại', 'Thiệp cưới hiện đại, trẻ trung với hiệu ứng động', '/thumbnails/template2.jpg'),
('template3', 'Mẫu Thiệp Tối Giản', 'Thiệp cưới tối giản, tinh tế và thanh lịch', '/thumbnails/template3.jpg');

-- Insert dữ liệu mẫu cho invitations
INSERT INTO invitations (
    template_id, slug, 
    bride_name, bride_parent, 
    groom_name, groom_parent,
    wedding_date, wedding_time,
    venue_name, venue_address,
    main_image_url,
    is_published
) VALUES
(1, 'tung-anh', 
 'Nguyễn Thị Ánh', 'Con ông Nguyễn Văn A và bà Trần Thị B',
 'Trần Văn Tùng', 'Con ông Trần Văn C và bà Nguyễn Thị D',
 '2025-12-25', '18:00:00',
 'Trung tâm Tiệc Cưới Hoa Hồng', '123 Đường Lê Lợi, Quận 1, TP.HCM',
 'https://images.unsplash.com/photo-1519741497674-611481863552',
 TRUE),
(2, 'duc-hanh',
 'Phạm Thị Hạnh', 'Con ông Phạm Văn E và bà Lê Thị F',
 'Lê Văn Đức', 'Con ông Lê Văn G và bà Hoàng Thị H',
 '2025-11-30', '17:00:00',
 'Nhà hàng Riverside', '456 Đường Nguyễn Huệ, Quận 1, TP.HCM',
 'https://images.unsplash.com/photo-1606800052052-a08af7148866',
 TRUE);





 -- Chạy lệnh SQL này trong MySQL
USE wedding_invitations;

-- Bảng lưu lời chúc
CREATE TABLE IF NOT EXISTS wishes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invitation_id INT NOT NULL,
    guest_name VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE CASCADE
);

-- Bảng lưu likes (mỗi IP chỉ like 1 lần)
CREATE TABLE IF NOT EXISTS likes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invitation_id INT NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE CASCADE,
    UNIQUE KEY unique_like (invitation_id, ip_address)
);

-- Thêm cột total_likes vào invitations
ALTER TABLE invitations ADD COLUMN IF NOT EXISTS total_likes INT DEFAULT 0;


-- Cập nhật 3 thêm 2 cột ảnh cô dâu và ảnh chú dể 

USE wedding_invitations;

ALTER TABLE invitations 
ADD COLUMN bride_image_url VARCHAR(500) AFTER bride_instagram,
ADD COLUMN groom_image_url VARCHAR(500) AFTER groom_instagram;