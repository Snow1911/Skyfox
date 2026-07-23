-- Esquema de la base de datos AXUS para PostgreSQL (Supabase).
-- Ejecutar esto en el SQL Editor de Supabase (Dashboard > SQL Editor).
-- Es seguro ejecutarlo múltiples veces (CREATE TABLE IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS "AdminUser" (
  "id" SERIAL PRIMARY KEY,
  "username" TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Category" (
  "id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Product" (
  "id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "longDescription" TEXT,
  "price" INTEGER NOT NULL,
  "oldPrice" INTEGER,
  "badge" TEXT,
  "limited" BOOLEAN NOT NULL DEFAULT FALSE,
  "colors" TEXT NOT NULL DEFAULT '[]',
  "sizes" TEXT NOT NULL DEFAULT '[]',
  "specs" TEXT NOT NULL DEFAULT '[]',
  "categoryId" INTEGER NOT NULL REFERENCES "Category"("id"),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "ProductImage" (
  "id" SERIAL PRIMARY KEY,
  "url" TEXT NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  "productId" INTEGER NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "Review" (
  "id" SERIAL PRIMARY KEY,
  "text" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Coupon" (
  "id" INTEGER PRIMARY KEY DEFAULT 1,
  "code" TEXT NOT NULL,
  "percent" INTEGER NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS "SiteConfig" (
  "id" INTEGER PRIMARY KEY DEFAULT 1,
  "heroVideoUrl" TEXT
);

CREATE TABLE IF NOT EXISTS "Reel" (
  "id" SERIAL PRIMARY KEY,
  "slot" INTEGER NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "videoUrl" TEXT
);

CREATE TABLE IF NOT EXISTS "Order" (
  "id" SERIAL PRIMARY KEY,
  "customerName" TEXT NOT NULL,
  "idNumber" TEXT NOT NULL,
  "whatsapp" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "department" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "paymentMethod" TEXT NOT NULL,
  "subtotal" INTEGER NOT NULL,
  "discountPct" INTEGER NOT NULL DEFAULT 0,
  "discountAmount" INTEGER NOT NULL DEFAULT 0,
  "total" INTEGER NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pendiente',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "OrderItem" (
  "id" SERIAL PRIMARY KEY,
  "orderId" INTEGER NOT NULL REFERENCES "Order"("id") ON DELETE CASCADE,
  "productId" INTEGER REFERENCES "Product"("id") ON DELETE SET NULL,
  "productName" TEXT NOT NULL,
  "unitPrice" INTEGER NOT NULL,
  "quantity" INTEGER NOT NULL
);
