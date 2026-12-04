CREATE TABLE `activity_logs` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`actor_id` int unsigned,
	`actor_email_snapshot` varchar(160),
	`action` varchar(64) NOT NULL,
	`entity_type` varchar(40) NOT NULL,
	`entity_id` varchar(64),
	`summary` varchar(255) NOT NULL,
	`metadata_json` json,
	`ip_address` varchar(45),
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `activity_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `admin_sessions` (
	`id` char(36) NOT NULL,
	`user_id` int unsigned NOT NULL,
	`token_hash` char(64) NOT NULL,
	`ip_address` varchar(45),
	`user_agent` varchar(255),
	`expires_at` datetime(3) NOT NULL,
	`last_seen_at` datetime(3) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `admin_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_sessions_token_hash_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `admin_users` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`email` varchar(160) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`role` enum('owner','editor','staff') NOT NULL DEFAULT 'staff',
	`is_active` boolean NOT NULL DEFAULT true,
	`last_login_at` datetime(3),
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `admin_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`name` varchar(80) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`description` varchar(255),
	`sort_order` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `product_images` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`product_id` int unsigned NOT NULL,
	`image_url` varchar(255) NOT NULL,
	`alt_text` varchar(200) NOT NULL,
	`is_primary` boolean NOT NULL DEFAULT false,
	`sort_order` int NOT NULL DEFAULT 0,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `product_images_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `product_variants` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`product_id` int unsigned NOT NULL,
	`name` varchar(60) NOT NULL,
	`price_idr` int unsigned NOT NULL,
	`is_default` boolean NOT NULL DEFAULT false,
	`is_available` boolean NOT NULL DEFAULT true,
	`sort_order` int NOT NULL DEFAULT 0,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `product_variants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`category_id` int unsigned NOT NULL,
	`name` varchar(120) NOT NULL,
	`slug` varchar(140) NOT NULL,
	`short_description` varchar(240) NOT NULL,
	`description` text,
	`allergen_info` varchar(255),
	`base_price_idr` int unsigned NOT NULL,
	`is_available` boolean NOT NULL DEFAULT true,
	`is_featured` boolean NOT NULL DEFAULT false,
	`is_active` boolean NOT NULL DEFAULT true,
	`sort_order` int NOT NULL DEFAULT 0,
	`meta_title` varchar(160),
	`meta_description` varchar(320),
	`deleted_at` datetime(3),
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `products_id` PRIMARY KEY(`id`),
	CONSTRAINT `products_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `promotion_products` (
	`promotion_id` int unsigned NOT NULL,
	`product_id` int unsigned NOT NULL,
	CONSTRAINT `promotion_products_promotion_id_product_id_pk` PRIMARY KEY(`promotion_id`,`product_id`)
);
--> statement-breakpoint
CREATE TABLE `promotions` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`title` varchar(140) NOT NULL,
	`slug` varchar(160) NOT NULL,
	`summary` varchar(260) NOT NULL,
	`description` text,
	`promo_code` varchar(40),
	`offer_type` enum('percentage_info','fixed_info','bundle_info','announcement') NOT NULL DEFAULT 'announcement',
	`image_url` varchar(255),
	`alt_text` varchar(200),
	`starts_at` datetime(3) NOT NULL,
	`ends_at` datetime(3) NOT NULL,
	`is_featured` boolean NOT NULL DEFAULT false,
	`is_active` boolean NOT NULL DEFAULT true,
	`deleted_at` datetime(3),
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `promotions_id` PRIMARY KEY(`id`),
	CONSTRAINT `promotions_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`order_id` int unsigned NOT NULL,
	`product_id` int unsigned,
	`variant_id` int unsigned,
	`product_name_snapshot` varchar(120) NOT NULL,
	`variant_name_snapshot` varchar(60),
	`unit_price_idr` int unsigned NOT NULL,
	`quantity` int unsigned NOT NULL,
	`line_total_idr` int unsigned NOT NULL,
	`item_notes` varchar(200),
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `order_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`order_code` varchar(32) NOT NULL,
	`customer_name` varchar(100) NOT NULL,
	`customer_phone` varchar(24) NOT NULL,
	`pickup_time_preference` varchar(60),
	`customer_notes` varchar(500),
	`status` enum('pending','confirmed','preparing','ready','completed','cancelled') NOT NULL DEFAULT 'pending',
	`total_items` int unsigned NOT NULL,
	`subtotal_idr` int unsigned NOT NULL,
	`internal_notes` varchar(500),
	`cancelled_reason` varchar(255),
	`confirmed_at` datetime(3),
	`ready_at` datetime(3),
	`completed_at` datetime(3),
	`cancelled_at` datetime(3),
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_order_code_unique` UNIQUE(`order_code`)
);
--> statement-breakpoint
CREATE TABLE `business_settings` (
	`id` tinyint unsigned NOT NULL DEFAULT 1,
	`cafe_name` varchar(100) NOT NULL,
	`tagline` varchar(200),
	`address` varchar(400) NOT NULL,
	`address_notes` varchar(255),
	`google_maps_url` varchar(500),
	`whatsapp_number` varchar(24) NOT NULL,
	`phone_number` varchar(24),
	`email` varchar(120),
	`instagram_url` varchar(255),
	`tiktok_url` varchar(255),
	`operating_hours_json` json NOT NULL,
	`holiday_notice` varchar(255),
	`preorder_enabled` boolean NOT NULL DEFAULT true,
	`whatsapp_order_template` text,
	`pickup_policy_text` text,
	`updated_by` int unsigned,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `business_settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `content_blocks` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`block_key` varchar(64) NOT NULL,
	`title` varchar(160) NOT NULL,
	`content_json` json NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`updated_by` int unsigned,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `content_blocks_id` PRIMARY KEY(`id`),
	CONSTRAINT `content_blocks_block_key_unique` UNIQUE(`block_key`)
);
--> statement-breakpoint
CREATE TABLE `gallery_items` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`title` varchar(120) NOT NULL,
	`category` enum('ambiance','drinks','pastry','events') NOT NULL DEFAULT 'ambiance',
	`image_url` varchar(255) NOT NULL,
	`alt_text` varchar(200) NOT NULL,
	`caption` varchar(260),
	`sort_order` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `gallery_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `seo_metadata` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`page_key` varchar(40) NOT NULL,
	`meta_title` varchar(160) NOT NULL,
	`meta_description` varchar(320) NOT NULL,
	`og_image_url` varchar(255),
	`canonical_url` varchar(255),
	`no_index` boolean NOT NULL DEFAULT false,
	`updated_by` int unsigned,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `seo_metadata_id` PRIMARY KEY(`id`),
	CONSTRAINT `seo_metadata_page_key_unique` UNIQUE(`page_key`)
);
--> statement-breakpoint
ALTER TABLE `activity_logs` ADD CONSTRAINT `activity_logs_actor_id_admin_users_id_fk` FOREIGN KEY (`actor_id`) REFERENCES `admin_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `admin_sessions` ADD CONSTRAINT `admin_sessions_user_id_admin_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `admin_users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `product_images` ADD CONSTRAINT `product_images_product_id_products_id_fk` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `product_variants` ADD CONSTRAINT `product_variants_product_id_products_id_fk` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_category_id_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promotion_products` ADD CONSTRAINT `promotion_products_promotion_id_promotions_id_fk` FOREIGN KEY (`promotion_id`) REFERENCES `promotions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promotion_products` ADD CONSTRAINT `promotion_products_product_id_products_id_fk` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_order_id_orders_id_fk` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_product_id_products_id_fk` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_variant_id_product_variants_id_fk` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `business_settings` ADD CONSTRAINT `business_settings_updated_by_admin_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `admin_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `content_blocks` ADD CONSTRAINT `content_blocks_updated_by_admin_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `admin_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `seo_metadata` ADD CONSTRAINT `seo_metadata_updated_by_admin_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `admin_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_activity_created` ON `activity_logs` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_activity_entity` ON `activity_logs` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `idx_activity_actor` ON `activity_logs` (`actor_id`);--> statement-breakpoint
CREATE INDEX `idx_sessions_user` ON `admin_sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_sessions_expires` ON `admin_sessions` (`expires_at`);--> statement-breakpoint
CREATE INDEX `idx_categories_active_sort` ON `categories` (`is_active`,`sort_order`);--> statement-breakpoint
CREATE INDEX `idx_product_images_product` ON `product_images` (`product_id`,`is_primary`,`sort_order`);--> statement-breakpoint
CREATE INDEX `idx_variants_product` ON `product_variants` (`product_id`,`sort_order`);--> statement-breakpoint
CREATE INDEX `idx_products_public_list` ON `products` (`deleted_at`,`is_active`,`category_id`,`sort_order`);--> statement-breakpoint
CREATE INDEX `idx_products_featured` ON `products` (`deleted_at`,`is_active`,`is_featured`);--> statement-breakpoint
CREATE INDEX `idx_products_name` ON `products` (`name`);--> statement-breakpoint
CREATE INDEX `idx_promotions_active_window` ON `promotions` (`deleted_at`,`is_active`,`starts_at`,`ends_at`);--> statement-breakpoint
CREATE INDEX `idx_order_items_order` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE INDEX `idx_orders_status_created` ON `orders` (`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_orders_phone` ON `orders` (`customer_phone`);--> statement-breakpoint
CREATE INDEX `idx_orders_created` ON `orders` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_gallery_active_cat_sort` ON `gallery_items` (`is_active`,`category`,`sort_order`);