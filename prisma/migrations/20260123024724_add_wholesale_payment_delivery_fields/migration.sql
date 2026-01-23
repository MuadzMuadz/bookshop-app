-- AlterTable
ALTER TABLE "wholesale_orders" ADD COLUMN     "deliveryType" TEXT NOT NULL DEFAULT 'pickup',
ADD COLUMN     "paymentMethod" TEXT NOT NULL DEFAULT 'transfer',
ADD COLUMN     "shippingAddress" TEXT,
ADD COLUMN     "trackingNumber" TEXT;
