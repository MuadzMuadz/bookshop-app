import { PrismaClient } from '@prisma/client'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import 'dotenv/config'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
    console.log('🌱 Starting seed...')

    // Clean existing data
    console.log('🧹 Cleaning existing data...')
    await prisma.stockMovement.deleteMany()
    await prisma.retailOrderItem.deleteMany()
    await prisma.retailOrder.deleteMany()
    await prisma.wholesaleOrderItem.deleteMany()
    await prisma.resellerPayment.deleteMany()
    await prisma.wholesaleOrder.deleteMany()
    await prisma.inventory.deleteMany()
    await prisma.pricingRule.deleteMany()
    await prisma.book.deleteMany()
    await prisma.reseller.deleteMany()
    await prisma.publisher.deleteMany()

    // Create Publishers
    console.log('📚 Creating publishers...')
    const publishers = await Promise.all([
        prisma.publisher.create({
            data: {
                name: 'Gramedia Pustaka Utama',
                contactPerson: 'Budi Santoso',
                email: 'order@gramedia.com',
                phone: '021-5360888',
                address: 'Jakarta Pusat',
            }
        }),
        prisma.publisher.create({
            data: {
                name: 'Mizan Publishing',
                contactPerson: 'Ahmad Hidayat',
                email: 'order@mizan.com',
                phone: '022-7800331',
                address: 'Bandung',
            }
        }),
        prisma.publisher.create({
            data: {
                name: 'Erlangga',
                contactPerson: 'Dewi Kusuma',
                email: 'order@erlangga.co.id',
                phone: '021-8717006',
                address: 'Jakarta Timur',
            }
        }),
    ])

    // Create Books
    console.log('📖 Creating books...')
    const books = await Promise.all([
        // Agama
        prisma.book.create({
            data: {
                isbn: '978-602-6847-45-2',
                title: 'Tadarus Cinta: Renungan Harian Ramadhan',
                author: 'Ustadz Adi Hidayat',
                category: 'Agama',
                publisherId: publishers[1].id,
                costFromPublisher: 35000,
                retailPrice: 55000,
                wholesalePrice: 45000,
                description: 'Buku renungan harian untuk bulan Ramadhan',
            }
        }),
        prisma.book.create({
            data: {
                isbn: '978-602-0851-23-1',
                title: 'Sejarah Peradaban Islam',
                author: 'Dr. Badri Yatim',
                category: 'Agama',
                publisherId: publishers[1].id,
                costFromPublisher: 48000,
                retailPrice: 75000,
                wholesalePrice: 62000,
                description: 'Sejarah lengkap peradaban Islam dari masa ke masa',
            }
        }),
        // Pendidikan
        prisma.book.create({
            data: {
                isbn: '978-602-298-712-8',
                title: 'Matematika untuk SMA Kelas 10',
                author: 'Prof. Sumarno',
                category: 'Pendidikan',
                publisherId: publishers[2].id,
                costFromPublisher: 42000,
                retailPrice: 68000,
                wholesalePrice: 55000,
                description: 'Buku pelajaran matematika kurikulum merdeka',
            }
        }),
        prisma.book.create({
            data: {
                isbn: '978-602-298-815-6',
                title: 'Fisika Dasar untuk Perguruan Tinggi',
                author: 'Dr. Halliday',
                category: 'Pendidikan',
                publisherId: publishers[2].id,
                costFromPublisher: 85000,
                retailPrice: 125000,
                wholesalePrice: 105000,
                description: 'Buku fisika dasar untuk mahasiswa',
            }
        }),
        // Novel
        prisma.book.create({
            data: {
                isbn: '978-602-03-9234-5',
                title: 'Laskar Pelangi',
                author: 'Andrea Hirata',
                category: 'Novel',
                publisherId: publishers[0].id,
                costFromPublisher: 45000,
                retailPrice: 79000,
                wholesalePrice: 65000,
                description: 'Novel bestseller tentang perjuangan anak-anak Belitung',
            }
        }),
        prisma.book.create({
            data: {
                isbn: '978-602-03-8521-7',
                title: 'Perahu Kertas',
                author: 'Dee Lestari',
                category: 'Novel',
                publisherId: publishers[0].id,
                costFromPublisher: 38000,
                retailPrice: 62000,
                wholesalePrice: 52000,
                description: 'Novel romantis tentang cinta dan mimpi',
            }
        }),
        // Anak-anak
        prisma.book.create({
            data: {
                isbn: '978-602-6847-88-9',
                title: 'Kisah 25 Nabi dan Rasul untuk Anak',
                author: 'Tim Mizan Kids',
                category: 'Anak-anak',
                publisherId: publishers[1].id,
                costFromPublisher: 52000,
                retailPrice: 85000,
                wholesalePrice: 70000,
                description: 'Kisah para nabi dengan ilustrasi menarik untuk anak',
            }
        }),
        prisma.book.create({
            data: {
                isbn: '978-602-03-7712-3',
                title: 'Ensiklopedia Anak Cerdas: Sains',
                author: 'Tim Gramedia Kids',
                category: 'Anak-anak',
                publisherId: publishers[0].id,
                costFromPublisher: 68000,
                retailPrice: 98000,
                wholesalePrice: 82000,
                description: 'Ensiklopedia sains untuk anak dengan gambar penuh warna',
            }
        }),
        // Bisnis
        prisma.book.create({
            data: {
                isbn: '978-602-298-445-5',
                title: 'Rich Dad Poor Dad (Edisi Indonesia)',
                author: 'Robert T. Kiyosaki',
                category: 'Bisnis',
                publisherId: publishers[0].id,
                costFromPublisher: 55000,
                retailPrice: 89000,
                wholesalePrice: 75000,
                description: 'Buku keuangan pribadi bestseller dunia',
            }
        }),
        prisma.book.create({
            data: {
                isbn: '978-602-03-6523-1',
                title: 'Atomic Habits (Edisi Indonesia)',
                author: 'James Clear',
                category: 'Bisnis',
                publisherId: publishers[0].id,
                costFromPublisher: 62000,
                retailPrice: 99000,
                wholesalePrice: 82000,
                description: 'Cara mudah membangun kebiasaan baik',
            }
        }),
    ])

    // Create Inventory for each book
    console.log('📦 Creating inventory...')
    for (const book of books) {
        const baseQty = Math.floor(Math.random() * 200) + 50
        await prisma.inventory.create({
            data: {
                bookId: book.id,
                totalQuantity: baseQty,
                reservedWholesale: Math.floor(baseQty * 0.3),
                reservedRetail: Math.floor(baseQty * 0.2),
                minStockLevel: 10,
                maxStockLevel: 500,
                condition: 'new',
                lastRestockDate: new Date(),
            }
        })
    }

    // Create Resellers
    console.log('👥 Creating resellers...')
    const resellers = await Promise.all([
        prisma.reseller.create({
            data: {
                name: 'Toko Buku Fajar',
                contactPerson: 'Haji Fajar',
                email: 'tokofajar@gmail.com',
                phone: '081234567890',
                address: 'Pasar Buku Palasari, Bandung',
                tier: 'gold',
                creditLimit: 50000000,
                creditTermDays: 30,
                totalOrders: 45,
                totalPurchased: 185000000,
            }
        }),
        prisma.reseller.create({
            data: {
                name: 'TB Berkah Ilmu',
                contactPerson: 'Ustadz Rahman',
                email: 'berkahilmu@gmail.com',
                phone: '082345678901',
                address: 'Pasar Senen, Jakarta',
                tier: 'platinum',
                creditLimit: 100000000,
                creditTermDays: 45,
                totalOrders: 120,
                totalPurchased: 520000000,
            }
        }),
        prisma.reseller.create({
            data: {
                name: 'Kopma UGM',
                contactPerson: 'Andi Wijaya',
                email: 'kopma@ugm.ac.id',
                phone: '083456789012',
                address: 'Kampus UGM, Yogyakarta',
                tier: 'silver',
                creditLimit: 25000000,
                creditTermDays: 14,
                totalOrders: 22,
                totalPurchased: 67000000,
            }
        }),
        prisma.reseller.create({
            data: {
                name: 'Gramedia Outlet Depok',
                contactPerson: 'Siti Aminah',
                email: 'outlet.depok@gramedia.com',
                phone: '084567890123',
                address: 'Depok Town Square',
                tier: 'gold',
                creditLimit: 75000000,
                creditTermDays: 30,
                totalOrders: 68,
                totalPurchased: 312000000,
            }
        }),
        prisma.reseller.create({
            data: {
                name: 'Pesantren Darussalam',
                contactPerson: 'Kyai Hasan',
                email: 'darussalam@pesantren.id',
                phone: '085678901234',
                address: 'Gontor, Ponorogo',
                tier: 'bronze',
                creditLimit: 10000000,
                creditTermDays: 7,
                totalOrders: 8,
                totalPurchased: 23000000,
            }
        }),
    ])

    console.log('✅ Seed completed!')
    console.log(`   - ${publishers.length} publishers`)
    console.log(`   - ${books.length} books`)
    console.log(`   - ${resellers.length} resellers`)
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
