-- Khelna Bazar — Turso (libSQL / SQLite) Schema
-- Designed for ultra-low-latency reads & writes on aws-ap-south-1

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT NOT NULL UNIQUE,
  "name" TEXT,
  "passwordHash" TEXT,
  "role" TEXT NOT NULL DEFAULT 'CUSTOMER',
  "emailVerified" TEXT,
  "image" TEXT,
  "phone" TEXT,
  "birthday" TEXT,
  "marketingConsent" INTEGER NOT NULL DEFAULT 0,
  "totpSecret" TEXT,
  "loyaltyPoints" INTEGER NOT NULL DEFAULT 0,
  "tier" TEXT NOT NULL DEFAULT 'BRONZE',
  "blocked" INTEGER NOT NULL DEFAULT 0,
  "tokenVersion" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  "deletedAt" TEXT
);
CREATE INDEX IF NOT EXISTS "idx_User_email" ON "User" ("email");
CREATE INDEX IF NOT EXISTS "idx_User_phone" ON "User" ("phone");
CREATE INDEX IF NOT EXISTS "idx_User_role_createdAt" ON "User" ("role", "createdAt" DESC);

CREATE TABLE IF NOT EXISTS "Address" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "label" TEXT NOT NULL DEFAULT 'Home',
  "fullName" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "line1" TEXT NOT NULL,
  "line2" TEXT,
  "city" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "postalCode" TEXT,
  "country" TEXT NOT NULL DEFAULT 'Bangladesh',
  "isDefaultShipping" INTEGER NOT NULL DEFAULT 0,
  "isDefaultBilling" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_Address_userId_default" ON "Address" ("userId", "isDefaultShipping" DESC, "createdAt" DESC);

CREATE TABLE IF NOT EXISTS "Category" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "nameBn" TEXT,
  "slug" TEXT NOT NULL UNIQUE,
  "parentId" TEXT,
  "image" TEXT,
  "banner" TEXT,
  "description" TEXT,
  "descriptionBn" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isFeatured" INTEGER NOT NULL DEFAULT 0,
  "seoTitle" TEXT,
  "seoDescription" TEXT,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  "deletedAt" TEXT
);
CREATE INDEX IF NOT EXISTS "idx_Category_slug" ON "Category" ("slug");
CREATE INDEX IF NOT EXISTS "idx_Category_parent_sort" ON "Category" ("parentId", "sortOrder" ASC);
CREATE INDEX IF NOT EXISTS "idx_Category_isFeatured" ON "Category" ("isFeatured");

CREATE TABLE IF NOT EXISTS "Brand" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL UNIQUE,
  "logo" TEXT,
  "description" TEXT,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_Brand_slug" ON "Brand" ("slug");

CREATE TABLE IF NOT EXISTS "Product" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL UNIQUE,
  "brandId" TEXT,
  "shortDesc" TEXT,
  "descriptionHtml" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'DRAFT',
  "basePrice" INTEGER NOT NULL,
  "comparePrice" INTEGER,
  "costPrice" INTEGER,
  "taxClass" TEXT NOT NULL DEFAULT 'STANDARD',
  "minAgeMonths" INTEGER NOT NULL DEFAULT 36,
  "maxAgeMonths" INTEGER NOT NULL DEFAULT 144,
  "material" TEXT,
  "dimensions" TEXT,
  "weightGrams" INTEGER,
  "batteryInfo" TEXT,
  "chokingHazard" INTEGER NOT NULL DEFAULT 0,
  "chokingWarning" TEXT,
  "certifications" TEXT NOT NULL DEFAULT '[]',
  "ratingAvg" REAL NOT NULL DEFAULT 0.0,
  "ratingCount" INTEGER NOT NULL DEFAULT 0,
  "soldCount" INTEGER NOT NULL DEFAULT 0,
  "isFeatured" INTEGER NOT NULL DEFAULT 0,
  "isDeal" INTEGER NOT NULL DEFAULT 0,
  "seoTitle" TEXT,
  "seoDescription" TEXT,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  "deletedAt" TEXT,
  FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS "idx_Product_slug" ON "Product" ("slug");
CREATE INDEX IF NOT EXISTS "idx_Product_status_deleted_sold" ON "Product" ("status", "deletedAt", "soldCount" DESC);
CREATE INDEX IF NOT EXISTS "idx_Product_status_deleted_deal" ON "Product" ("status", "deletedAt", "isDeal", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "idx_Product_status_deleted_created" ON "Product" ("status", "deletedAt", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "idx_Product_status_deleted_price" ON "Product" ("status", "deletedAt", "basePrice");
CREATE INDEX IF NOT EXISTS "idx_Product_brandId" ON "Product" ("brandId");

CREATE TABLE IF NOT EXISTS "ProductCategory" (
  "productId" TEXT NOT NULL,
  "categoryId" TEXT NOT NULL,
  PRIMARY KEY ("productId", "categoryId"),
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE,
  FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_ProductCategory_categoryId" ON "ProductCategory" ("categoryId", "productId");

CREATE TABLE IF NOT EXISTS "ProductVariant" (
  "id" TEXT PRIMARY KEY,
  "productId" TEXT NOT NULL,
  "sku" TEXT NOT NULL UNIQUE,
  "title" TEXT NOT NULL,
  "optionValues" TEXT,
  "price" INTEGER NOT NULL,
  "comparePrice" INTEGER,
  "stock" INTEGER NOT NULL DEFAULT 0,
  "lowStockThreshold" INTEGER NOT NULL DEFAULT 5,
  "barcode" TEXT,
  "imageUrl" TEXT,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_ProductVariant_productId" ON "ProductVariant" ("productId");
CREATE INDEX IF NOT EXISTS "idx_ProductVariant_sku" ON "ProductVariant" ("sku");
CREATE INDEX IF NOT EXISTS "idx_ProductVariant_stock" ON "ProductVariant" ("stock");

CREATE TABLE IF NOT EXISTS "ProductImage" (
  "id" TEXT PRIMARY KEY,
  "productId" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "alt" TEXT NOT NULL DEFAULT 'Khelna Bazar Toy Image',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isPrimary" INTEGER NOT NULL DEFAULT 0,
  "blurDataUrl" TEXT,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_ProductImage_product_sort" ON "ProductImage" ("productId", "sortOrder" ASC);

CREATE TABLE IF NOT EXISTS "ProductAttribute" (
  "id" TEXT PRIMARY KEY,
  "productId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "createdAt" TEXT NOT NULL,
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_ProductAttribute_productId" ON "ProductAttribute" ("productId");

CREATE TABLE IF NOT EXISTS "Cart" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT UNIQUE,
  "sessionToken" TEXT UNIQUE,
  "couponCode" TEXT,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  "expiresAt" TEXT,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "CartItem" (
  "id" TEXT PRIMARY KEY,
  "cartId" TEXT NOT NULL,
  "variantId" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL DEFAULT 1,
  "giftWrap" INTEGER NOT NULL DEFAULT 0,
  "giftMessage" TEXT,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  UNIQUE ("cartId", "variantId"),
  FOREIGN KEY ("cartId") REFERENCES "Cart"("id") ON DELETE CASCADE,
  FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "Wishlist" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL DEFAULT 'My Toy Wishlist',
  "isPublic" INTEGER NOT NULL DEFAULT 0,
  "shareToken" TEXT NOT NULL UNIQUE,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "WishlistItem" (
  "id" TEXT PRIMARY KEY,
  "wishlistId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "note" TEXT,
  "priceAtAdd" INTEGER NOT NULL,
  "createdAt" TEXT NOT NULL,
  UNIQUE ("wishlistId", "productId"),
  FOREIGN KEY ("wishlistId") REFERENCES "Wishlist"("id") ON DELETE CASCADE,
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "Order" (
  "id" TEXT PRIMARY KEY,
  "orderNumber" TEXT NOT NULL UNIQUE,
  "userId" TEXT,
  "customerName" TEXT NOT NULL,
  "customerEmail" TEXT,
  "customerPhone" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING_CONFIRMATION',
  "codStatus" TEXT NOT NULL DEFAULT 'UNCOLLECTED',
  "deliveryFeeStatus" TEXT,
  "paymentMethod" TEXT NOT NULL DEFAULT 'CASH_ON_DELIVERY',
  "inspectionAcknowledged" INTEGER NOT NULL DEFAULT 0,
  "inspectionAcknowledgedAt" TEXT,
  "mfsSenderNumber" TEXT,
  "mfsTrxId" TEXT,
  "paymentStatus" TEXT NOT NULL DEFAULT 'PENDING',
  "paymentVerifiedAt" TEXT,
  "paymentVerifiedBy" TEXT,
  "paymentRejectReason" TEXT,
  "refundStatus" TEXT NOT NULL DEFAULT 'NONE',
  "refundAmount" INTEGER,
  "refundMethod" TEXT,
  "refundReference" TEXT,
  "refundDate" TEXT,
  "codCollectedAmount" INTEGER,
  "codCollectionDate" TEXT,
  "codDiscrepancyNote" TEXT,
  "subtotal" INTEGER NOT NULL,
  "discount" INTEGER NOT NULL DEFAULT 0,
  "shippingFee" INTEGER NOT NULL DEFAULT 0,
  "giftWrapFee" INTEGER NOT NULL DEFAULT 0,
  "tax" INTEGER NOT NULL DEFAULT 0,
  "total" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'BDT',
  "shippingAddress" TEXT NOT NULL,
  "deliveryZone" TEXT NOT NULL DEFAULT 'Inside Dhaka',
  "shippingMethod" TEXT NOT NULL DEFAULT 'Standard Delivery',
  "trackingNumber" TEXT,
  "carrier" TEXT,
  "customerNotes" TEXT,
  "adminNotes" TEXT,
  "idempotencyKey" TEXT UNIQUE,
  "placedAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS "idx_Order_orderNumber" ON "Order" ("orderNumber");
CREATE INDEX IF NOT EXISTS "idx_Order_placedAt" ON "Order" ("placedAt" DESC);
CREATE INDEX IF NOT EXISTS "idx_Order_userId_placedAt" ON "Order" ("userId", "placedAt" DESC);
CREATE INDEX IF NOT EXISTS "idx_Order_status" ON "Order" ("status");
CREATE INDEX IF NOT EXISTS "idx_Order_codStatus" ON "Order" ("codStatus");
CREATE INDEX IF NOT EXISTS "idx_Order_mfsTrxId" ON "Order" ("mfsTrxId");

CREATE TABLE IF NOT EXISTS "OrderItem" (
  "id" TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL,
  "productId" TEXT,
  "variantId" TEXT,
  "nameSnapshot" TEXT NOT NULL,
  "skuSnapshot" TEXT NOT NULL,
  "imageSnapshot" TEXT,
  "unitPrice" INTEGER NOT NULL,
  "quantity" INTEGER NOT NULL,
  "giftWrap" INTEGER NOT NULL DEFAULT 0,
  "lineTotal" INTEGER NOT NULL,
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_OrderItem_orderId" ON "OrderItem" ("orderId");

CREATE TABLE IF NOT EXISTS "OrderEvent" (
  "id" TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "actorName" TEXT DEFAULT 'System',
  "createdAt" TEXT NOT NULL,
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_OrderEvent_orderId_createdAt" ON "OrderEvent" ("orderId", "createdAt" ASC);

CREATE TABLE IF NOT EXISTS "Coupon" (
  "id" TEXT PRIMARY KEY,
  "code" TEXT NOT NULL UNIQUE,
  "type" TEXT NOT NULL DEFAULT 'PERCENTAGE',
  "value" INTEGER NOT NULL,
  "minSpend" INTEGER NOT NULL DEFAULT 500,
  "maxDiscount" INTEGER,
  "usageLimit" INTEGER NOT NULL DEFAULT 1000,
  "usageCount" INTEGER NOT NULL DEFAULT 0,
  "perUserLimit" INTEGER NOT NULL DEFAULT 1,
  "startsAt" TEXT NOT NULL,
  "endsAt" TEXT NOT NULL,
  "active" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_Coupon_code" ON "Coupon" ("code");
CREATE INDEX IF NOT EXISTS "idx_Coupon_active" ON "Coupon" ("active");

CREATE TABLE IF NOT EXISTS "FlashDeal" (
  "id" TEXT PRIMARY KEY,
  "productId" TEXT NOT NULL,
  "discountPercent" INTEGER NOT NULL,
  "startsAt" TEXT NOT NULL,
  "endsAt" TEXT NOT NULL,
  "quantityCap" INTEGER NOT NULL DEFAULT 50,
  "sold" INTEGER NOT NULL DEFAULT 0,
  "active" INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "Review" (
  "id" TEXT PRIMARY KEY,
  "productId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "rating" INTEGER NOT NULL,
  "title" TEXT,
  "body" TEXT NOT NULL,
  "images" TEXT NOT NULL DEFAULT '[]',
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "helpfulCount" INTEGER NOT NULL DEFAULT 0,
  "verifiedPurchase" INTEGER NOT NULL DEFAULT 0,
  "adminReply" TEXT,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "Question" (
  "id" TEXT PRIMARY KEY,
  "productId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "text" TEXT NOT NULL,
  "answers" TEXT,
  "isPublic" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TEXT NOT NULL,
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "ReturnRequest" (
  "id" TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL,
  "reason" TEXT NOT NULL,
  "details" TEXT,
  "items" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'REQUESTED',
  "refundAmount" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "LoyaltyTransaction" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "points" INTEGER NOT NULL,
  "reason" TEXT NOT NULL,
  "orderId" TEXT,
  "createdAt" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_LoyaltyTransaction_userId" ON "LoyaltyTransaction" ("userId");

CREATE TABLE IF NOT EXISTS "StockMovement" (
  "id" TEXT PRIMARY KEY,
  "variantId" TEXT NOT NULL,
  "delta" INTEGER NOT NULL,
  "reason" TEXT NOT NULL,
  "actorName" TEXT NOT NULL DEFAULT 'System',
  "orderId" TEXT,
  "createdAt" TEXT NOT NULL,
  FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_StockMovement_variantId" ON "StockMovement" ("variantId");

CREATE TABLE IF NOT EXISTS "Banner" (
  "id" TEXT PRIMARY KEY,
  "placement" TEXT NOT NULL DEFAULT 'HERO',
  "desktopImage" TEXT NOT NULL,
  "mobileImage" TEXT,
  "heading" TEXT NOT NULL,
  "text" TEXT,
  "ctaLabel" TEXT DEFAULT 'Shop Now',
  "ctaUrl" TEXT NOT NULL DEFAULT '/c/all',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "active" INTEGER NOT NULL DEFAULT 1,
  "startsAt" TEXT NOT NULL,
  "endsAt" TEXT,
  "createdAt" TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_Banner_placement_active" ON "Banner" ("placement", "active", "sortOrder");

CREATE TABLE IF NOT EXISTS "Announcement" (
  "id" TEXT PRIMARY KEY,
  "text" TEXT NOT NULL,
  "url" TEXT,
  "active" INTEGER NOT NULL DEFAULT 1,
  "startsAt" TEXT NOT NULL,
  "endsAt" TEXT,
  "createdAt" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "Page" (
  "id" TEXT PRIMARY KEY,
  "slug" TEXT NOT NULL UNIQUE,
  "title" TEXT NOT NULL,
  "titleBn" TEXT,
  "contentHtml" TEXT NOT NULL,
  "contentHtmlBn" TEXT,
  "published" INTEGER NOT NULL DEFAULT 1,
  "seoTitle" TEXT,
  "seoDescription" TEXT,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_Page_slug" ON "Page" ("slug");

CREATE TABLE IF NOT EXISTS "Setting" (
  "id" TEXT PRIMARY KEY,
  "key" TEXT NOT NULL UNIQUE,
  "value" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_Setting_key" ON "Setting" ("key");

CREATE TABLE IF NOT EXISTS "AuditLog" (
  "id" TEXT PRIMARY KEY,
  "actorId" TEXT,
  "actorEmail" TEXT,
  "action" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT,
  "before" TEXT,
  "after" TEXT,
  "ip" TEXT,
  "createdAt" TEXT NOT NULL,
  FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS "idx_AuditLog_createdAt" ON "AuditLog" ("createdAt" DESC);
CREATE INDEX IF NOT EXISTS "idx_AuditLog_entity" ON "AuditLog" ("entityType", "entityId");

CREATE TABLE IF NOT EXISTS "MediaAsset" (
  "id" TEXT PRIMARY KEY,
  "fileName" TEXT NOT NULL UNIQUE,
  "mimeType" TEXT NOT NULL,
  "base64" TEXT NOT NULL,
  "size" INTEGER NOT NULL,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_MediaAsset_fileName" ON "MediaAsset" ("fileName");
