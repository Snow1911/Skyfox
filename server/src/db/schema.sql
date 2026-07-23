-- Esquema de la base de datos AXUS.
-- Se ejecuta automáticamente al arrancar el servidor (ver db/connection.js),
-- con CREATE TABLE IF NOT EXISTS, así que es seguro correrlo muchas veces.
--
-- Si más adelante el proyecto crece y necesitas historial de migraciones,
-- múltiples entornos, o Postgres en vez de SQLite, este es el punto natural
-- para migrar a una herramienta como Prisma o Drizzle: ellas versionan estos
-- cambios de esquema en vez de tener un único archivo que se sobreescribe.

CREATE TABLE IF NOT EXISTS "AdminUser" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "username" TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Category" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "name" TEXT NOT NULL UNIQUE,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Product" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "longDescription" TEXT,
  "price" INTEGER NOT NULL,
  "oldPrice" INTEGER,
  "badge" TEXT,
  "limited" BOOLEAN NOT NULL DEFAULT false,
  "colors" TEXT NOT NULL DEFAULT '[]',
  "sizes" TEXT NOT NULL DEFAULT '[]',
  "specs" TEXT NOT NULL DEFAULT '[]',
  "categoryId" INTEGER NOT NULL REFERENCES "Category"("id"),
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS "ProductImage" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "url" TEXT NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  "productId" INTEGER NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "Review" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "text" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Coupon" (
  "id" INTEGER PRIMARY KEY,
  "code" TEXT NOT NULL,
  "percent" INTEGER NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS "SiteConfig" (
  "id" INTEGER PRIMARY KEY,
  "heroVideoUrl" TEXT
);

CREATE TABLE IF NOT EXISTS "Reel" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "slot" INTEGER NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "videoUrl" TEXT
);

CREATE TABLE IF NOT EXISTS "Order" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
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
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "OrderItem" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "orderId" INTEGER NOT NULL REFERENCES "Order"("id") ON DELETE CASCADE,
  "productId" INTEGER REFERENCES "Product"("id") ON DELETE SET NULL,
  "productName" TEXT NOT NULL,
  "unitPrice" INTEGER NOT NULL,
  "quantity" INTEGER NOT NULL
);
