const dns = require('dns');
try {
  dns.setServers(['1.1.1.1', '8.8.8.8']);
} catch (e) {
  // Ignore
}
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Pincode = require('../models/Pincode');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Notification = require('../models/Notification');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') }); // load from parent relative or local

const seedData = async (shouldCloseConnection = true) => {
  try {
    if (mongoose.connection.readyState === 0) {
      const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/fashionkart';
      await mongoose.connect(mongoUri);
      console.log('Seeder connected to MongoDB...');
    }

    // Clear DB
    await User.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    await Pincode.deleteMany();
    await Cart.deleteMany();
    await Wishlist.deleteMany();
    await Order.deleteMany();
    await Review.deleteMany();
    await Notification.deleteMany();

    console.log('Database cleared.');

    // 1. Seed Users
    const adminUser = await User.create({
      name: 'Aditi Sharma (Admin)',
      email: 'admin@neel.in',
      mobile: '9876543210',
      password: 'adminpassword',
      role: 'admin',
    });

    const regularUser = await User.create({
      name: 'Rajesh Patel',
      email: 'user@neel.in',
      mobile: '9123456789',
      password: 'userpassword',
      role: 'customer',
    });

    // Create Cart and Wishlist for regular user
    await Cart.create({ user: regularUser._id, items: [] });
    await Wishlist.create({ user: regularUser._id, products: [] });

    console.log('Users seeded successfully.');

    // 2. Seed Pincodes
    const pincodes = [
      { pincode: '360001', serviceable: true, deliveryCharge: 50, estDays: 3 },
      { pincode: '360002', serviceable: true, deliveryCharge: 50, estDays: 3 },
      { pincode: '361001', serviceable: true, deliveryCharge: 60, estDays: 4 },
      { pincode: '361004', serviceable: true, deliveryCharge: 60, estDays: 4 },
      { pincode: '400001', serviceable: true, deliveryCharge: 40, estDays: 2 }, // Mumbai
      { pincode: '110001', serviceable: true, deliveryCharge: 80, estDays: 5 }, // Delhi
      { pincode: '560001', serviceable: true, deliveryCharge: 70, estDays: 4 }, // Bangalore
      { pincode: '110092', serviceable: false, deliveryCharge: 0, estDays: 0 }, // Unserviceable
    ];
    await Pincode.insertMany(pincodes);
    console.log('Pincodes seeded.');

    // 3. Seed Categories
    const categories = [
      { name: 'Saree', slug: 'saree', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500' },
      { name: 'Kurti', slug: 'kurti', image: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?w=500' },
      { name: 'Salwar Suit', slug: 'salwar-suit', image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=500' },
      { name: 'Lehenga', slug: 'lehenga', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500' },
      { name: 'Western Dress', slug: 'western-dress', image: 'https://images.unsplash.com/photo-1596783074918-c84cb06531ca?w=500' },
      { name: 'Party Wear', slug: 'party-wear', image: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=500' },
      { name: 'Men\'s Wear', slug: 'mens-wear', image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=500' },
      { name: 'Kids Wear', slug: 'kids-wear', image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=500' },
    ];
    await Category.insertMany(categories);
    console.log('Categories seeded.');

    // 4. Seed Products
    const products = [
      {
        name: 'Royal Banarasi Silk Saree',
        code: 'SAREE-BANARASI-01',
        brand: 'E-Commerce',
        category: 'Saree',
        originalPrice: 4999,
        discountPercentage: 20,
        description: {
          fabric: 'Katan Banarasi Silk',
          material: 'Pure Silk with Zari Threads',
          quality: 'Premium Handloom',
          weight: '800 grams',
          color: 'Crimson Red & Gold',
          design: 'Floral Jaal Motif',
          pattern: 'Traditional Brocade',
          sleeveType: 'Unstitched Blouse Piece included',
          neckType: 'Varies by stitching',
          occasion: 'Wedding / Festive Wear',
          washCare: 'Dry Clean Only',
        },
        sizes: ['M', 'L', 'XL'],
        stock: 15,
        images: ['/images/products/saree_banarasi.png'],
        averageRating: 4.8,
        numReviews: 1,
      },
      {
        name: 'Elegant Anarkali Georgette Kurti',
        code: 'KURTI-ANARKALI-02',
        brand: 'Jaipur Shringar',
        category: 'Kurti',
        originalPrice: 2499,
        discountPercentage: 15,
        description: {
          fabric: 'Faux Georgette',
          material: 'Georgette with Crepe Inner Lining',
          quality: 'Soft Touch Premium Stitching',
          weight: '450 grams',
          color: 'Emerald Green',
          design: 'Gotapatti Lace Border',
          pattern: 'Solid Flaired Anarkali',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Formal / Festive Wear',
          washCare: 'Hand Wash Cold',
        },
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        stock: 25,
        images: ['/images/products/kurti_anarkali.png'],
        averageRating: 4.5,
        numReviews: 1,
      },
      {
        name: 'Traditional Punjabi Salwar Suit',
        code: 'SUIT-PUNJABI-03',
        brand: 'Patiala Express',
        category: 'Salwar Suit',
        originalPrice: 1999,
        discountPercentage: 10,
        description: {
          fabric: 'Pure Cotton',
          material: 'Glazed Cotton Top with Santoon Bottom',
          quality: 'Super Breathable Daily Wear',
          weight: '600 grams',
          color: 'Mustard Yellow & Black Phulkari',
          design: 'Phulkari Hand Embroidery',
          pattern: 'Printed Bottom with Embroidered Top',
          sleeveType: 'Full Sleeve',
          neckType: 'Keyhole Neck',
          occasion: 'Daily / Casual wear',
          washCare: 'Machine Wash Gentle Cycle',
        },
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        stock: 30,
        images: ['/images/products/salwar_suit.png'],
        averageRating: 4.2,
        numReviews: 1,
      },
      {
        name: 'Bridal Floral Velvet Lehenga',
        code: 'LEHENGA-VELVET-04',
        brand: 'Sabyasachi Dreams',
        category: 'Lehenga',
        originalPrice: 14999,
        discountPercentage: 25,
        description: {
          fabric: 'Heavy Velvet',
          material: 'Velvet Lehenga and Blouse, Net Dupatta',
          quality: 'Masterpiece Heavy Zardozi Embroidery',
          weight: '2.5 kg',
          color: 'Deep Maroon',
          design: 'Dori, Zari and Sequins Work',
          pattern: 'Panelled Lehenga (Kalidar)',
          sleeveType: 'Half Sleeve',
          neckType: 'Sweetheart Neck',
          occasion: 'Bridal / Reception Wear',
          washCare: 'Professional Dry Clean Only',
        },
        sizes: ['S', 'M', 'L', 'XL'],
        stock: 5,
        images: ['/images/products/lehenga_velvet.png'],
        averageRating: 5.0,
        numReviews: 1,
      },
      {
        name: 'Indo-Western Georgette Maxi Dress',
        code: 'WESTERN-MAXI-05',
        brand: 'Indya Fusion',
        category: 'Western Dress',
        originalPrice: 3299,
        discountPercentage: 30,
        description: {
          fabric: 'Georgette with Foil Print',
          material: 'Polyester Georgette',
          quality: 'Modern Indo-Western Silhouette',
          weight: '500 grams',
          color: 'Navy Blue & Rose Gold',
          design: 'Foil Print Ethnic Motif',
          pattern: 'Cape Sleeve Tiered Maxi',
          sleeveType: 'Cape Style Sleeve',
          neckType: 'Boat Neck',
          occasion: 'Cocktail / Evening Party',
          washCare: 'Dry Clean or Cold Handwash',
        },
        sizes: ['S', 'M', 'L', 'XL'],
        stock: 12,
        images: ['/images/products/western_1.jpg'],
        averageRating: 4.4,
        numReviews: 1,
      },
      {
        name: 'Glamorous Sequinned Party Wear Dress',
        code: 'PARTY-SEQUIN-06',
        brand: 'Zara Fashion Hub',
        category: 'Party Wear',
        originalPrice: 4500,
        discountPercentage: 20,
        description: {
          fabric: 'Polyester Blend with Micro Sequins',
          material: 'Polyester Lycra Knit base',
          quality: 'Highly Stretchable Bodycon',
          weight: '650 grams',
          color: 'Midnight Onyx Black',
          design: 'Shimmering All-over Sequins',
          pattern: 'Cocktail Slit Bodycon',
          sleeveType: 'Sleeveless',
          neckType: 'Cowl Neck',
          occasion: 'Club / Evening Party',
          washCare: 'Hand Wash Inside Out',
        },
        sizes: ['XS', 'S', 'M', 'L'],
        stock: 8,
        images: ['/images/products/party_1.jpg'],
        averageRating: 4.6,
        numReviews: 1,
      },
      {
        name: 'Ethnic Cotton Nehru Jacket Kurta Set',
        code: 'MEN-KURTA-NEW-07',
        brand: 'Manyavar Heritage',
        category: 'Men\'s Wear',
        subcategory: 'Kurtas',
        originalPrice: 3999,
        discountPercentage: 10,
        description: {
          fabric: 'Cotton Linen Blend',
          material: 'Khadi Cotton Kurta Pyjama, Jacquard Silk Jacket',
          quality: 'Premium Fitting Traditional Set',
          weight: '700 grams',
          color: 'Cream Kurta and Bottom, Peach Jacket',
          design: 'Jacquard Floral Weave Jacket',
          pattern: 'Straight Kurta Set with Pocket Square',
          sleeveType: 'Full Sleeve',
          neckType: 'Mandarin Collar',
          occasion: 'Festival / Wedding Puja',
          washCare: 'Dry Clean Recommended',
        },
        sizes: ['M', 'L', 'XL', 'XXL'],
        stock: 10,
        images: ['/images/products/mens_kurta_1.jpg'],
        averageRating: 4.7,
        numReviews: 1,
      },
      {
        name: 'Lehenga Choli for Girls',
        code: 'KIDS-LEHENGA-08',
        brand: 'Nishi Kids',
        category: 'Kids Wear',
        originalPrice: 1499,
        discountPercentage: 15,
        description: {
          fabric: 'Soft Net and Satin',
          material: 'Satin Blouse, Net Lehenga, Inner Cotton Lining',
          quality: 'Skin Friendly Kid Safe Fabric',
          weight: '300 grams',
          color: 'Baby Pink & Silver',
          design: 'Silver Foil Stars and Sequins border',
          pattern: 'Pre-stitched elasticized waistband',
          sleeveType: 'Short Puff Sleeve',
          neckType: 'Round Neck',
          occasion: 'Kids Birthday / Diwali Party',
          washCare: 'Hand Wash Cold',
        },
        sizes: ['S', 'M', 'L'],
        stock: 20,
        images: ['/images/products/kids_wear.png'],
        averageRating: 4.3,
        numReviews: 1,
      },
      {
        name: 'Kanjeevaram Kora Silk Saree',
        code: 'SAREE-KANJEEVARAM-09',
        brand: 'E-Commerce',
        category: 'Saree',
        originalPrice: 6999,
        discountPercentage: 15,
        description: {
          fabric: 'Kanjeevaram Silk',
          material: 'Silk with Silver Zari Weaving',
          quality: 'Premium Handwoven Traditional',
          weight: '750 grams',
          color: 'Royal Blue & Magenta Pink',
          design: 'Temple Border Motif',
          pattern: 'Traditional Zari Border',
          sleeveType: 'Unstitched Blouse Piece included',
          neckType: 'Customizable',
          occasion: 'Wedding / Festive Wear',
          washCare: 'Dry Clean Only',
        },
        sizes: ['M', 'L', 'XL'],
        stock: 18,
        images: ['/images/products/saree_kanjeevaram.png'],
        averageRating: 4.9,
        numReviews: 1,
      },
      {
        name: 'Lavender Georgette Sharara Suit',
        code: 'SUIT-SHARARA-10',
        brand: 'Jaipur Shringar',
        category: 'Salwar Suit',
        originalPrice: 3499,
        discountPercentage: 20,
        description: {
          fabric: 'Georgette',
          material: 'Faux Georgette Top, Sharara, and Net Dupatta',
          quality: 'Mirror Work and Gota Border Accent',
          weight: '680 grams',
          color: 'Pastel Lavender',
          design: 'Floral Print with Mirror Trim',
          pattern: 'Fully Stitched Flared Sharara Set',
          sleeveType: 'Short Sleeve',
          neckType: 'U-Neck',
          occasion: 'Puja / Mehendi Wear',
          washCare: 'Dry Clean Recommended',
        },
        sizes: ['S', 'M', 'L', 'XL'],
        stock: 14,
        images: ['/images/products/suit_sharara.png'],
        averageRating: 4.6,
        numReviews: 1,
      },
      {
        name: 'Premium Banarasi Silk Saree',
        code: 'SAREE-BANARASI-11',
        brand: 'E-Commerce',
        category: 'Saree',
        originalPrice: 5499,
        discountPercentage: 10,
        description: {
          fabric: 'Katan Banarasi Silk',
          material: 'Pure Silk with Zari threads',
          quality: 'High-density Weaving',
          weight: '820 grams',
          color: 'Golden Crimson Red',
          design: 'Jaal Motifs',
          pattern: 'Brocade Traditional',
          sleeveType: 'Unstitched Blouse included',
          neckType: 'Stitched customized',
          occasion: 'Festive Wear',
          washCare: 'Dry Clean Only',
        },
        sizes: ['M', 'L', 'XL'],
        stock: 12,
        images: ['/images/products/saree_banarasi.png'],
        averageRating: 4.7,
        numReviews: 1,
      },
      {
        name: 'Summer Cotton Anarkali Kurti',
        code: 'KURTI-ANARKALI-12',
        brand: 'Jaipur Shringar',
        category: 'Kurti',
        originalPrice: 1899,
        discountPercentage: 25,
        description: {
          fabric: '100% Pure Cotton',
          material: 'Breathable Mulmul Cotton',
          quality: 'Everyday Comfort Wear',
          weight: '350 grams',
          color: 'Mint Green and White',
          design: 'Handblock Jaipur Print',
          pattern: 'Kalidar Anarkali Flared',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Casual Daily wear',
          washCare: 'Machine Wash Gentles',
        },
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        stock: 40,
        images: ['/images/products/kurti_anarkali.png'],
        averageRating: 4.4,
        numReviews: 1,
      },
      {
        name: 'Embroidered Daily Wear Salwar Suit',
        code: 'SUIT-EMBROIDERED-13',
        brand: 'Patiala Express',
        category: 'Salwar Suit',
        originalPrice: 2200,
        discountPercentage: 15,
        description: {
          fabric: 'Pure Cotton',
          material: 'Cotton Kameez, Cotton Salwar, Chiffon Dupatta',
          quality: 'Neckline Thread Embroidery',
          weight: '580 grams',
          color: 'Turquoise and Yellow',
          design: 'Neck Embroidery Motif',
          pattern: 'Straight Cut Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Sweetheart Neck',
          occasion: 'Office / Daily wear',
          washCare: 'Hand Wash Cold',
        },
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        stock: 22,
        images: ['/images/products/salwar_suit.png'],
        averageRating: 4.3,
        numReviews: 1,
      },
      {
        name: 'Handcrafted Velvet Lehenga Choli',
        code: 'LEHENGA-VELVET-14',
        brand: 'Sabyasachi Dreams',
        category: 'Lehenga',
        originalPrice: 15999,
        discountPercentage: 18,
        description: {
          fabric: 'Premium Heavy Velvet',
          material: 'Velvet Lehenga, Silk Blouse, Net Dupatta',
          quality: 'Zardozi Handwork detailing',
          weight: '2.6 kg',
          color: 'Deep Plum Maroon',
          design: 'Zari and Dori Embroidery',
          pattern: 'Kalidar Lehenga',
          sleeveType: 'Half Sleeve',
          neckType: 'V-neck',
          occasion: 'Bridal / Wedding Wear',
          washCare: 'Professional Dry Clean Only',
        },
        sizes: ['S', 'M', 'L', 'XL'],
        stock: 6,
        images: ['/images/products/lehenga_velvet.png'],
        averageRating: 4.8,
        numReviews: 1,
      },
      {
        name: 'Tiered Georgette Indo-Western Dress',
        code: 'WESTERN-MAXI-15',
        brand: 'Indya Fusion',
        category: 'Western Dress',
        originalPrice: 2999,
        discountPercentage: 20,
        description: {
          fabric: 'Georgette',
          material: 'Polyester Georgette lining included',
          quality: 'Gently Flared Tiered Hemline',
          weight: '480 grams',
          color: 'Teal Blue with Foil print',
          design: 'Gold Foil Border detailing',
          pattern: 'Tiered Indo-Western Silhouette',
          sleeveType: 'Sleeveless with Straps',
          neckType: 'Square Neck',
          occasion: 'Festive Gathering / Party',
          washCare: 'Dry Clean Only',
        },
        sizes: ['S', 'M', 'L', 'XL'],
        stock: 15,
        images: ['/images/products/western_2.jpg'],
        averageRating: 4.5,
        numReviews: 1,
      },
      {
        name: 'Sequinned Cowl Neck Cocktail Dress',
        code: 'PARTY-SEQUIN-16',
        brand: 'Zara Fashion Hub',
        category: 'Party Wear',
        originalPrice: 4999,
        discountPercentage: 15,
        description: {
          fabric: 'Sequinned Stretch Polyester',
          material: 'Polyester Lycra Blend',
          quality: 'Glimmering Micro-sequin fabric',
          weight: '620 grams',
          color: 'Deep Wine Burgundy',
          design: 'Cowl Neck Side Slit design',
          pattern: 'Bodycon Cocktail wear',
          sleeveType: 'Sleeveless with Spaghetti Straps',
          neckType: 'Cowl Neck',
          occasion: 'Evening Party / Club',
          washCare: 'Hand Wash inside out',
        },
        sizes: ['XS', 'S', 'M', 'L'],
        stock: 11,
        images: ['/images/products/party_2.jpg'],
        averageRating: 4.6,
        numReviews: 1,
      },
      {
        name: 'Jacquard Silk Kurta Nehru Jacket Set',
        code: 'MEN-KURTA-17',
        brand: 'Manyavar Heritage',
        category: 'Men\'s Wear',
        subcategory: 'Kurtas',
        originalPrice: 4499,
        discountPercentage: 12,
        description: {
          fabric: 'Jacquard Silk & Cotton',
          material: 'Cotton Silk Blend Kurta, Jacquard Jacket',
          quality: 'Royal Finish Ethnic Suit',
          weight: '750 grams',
          color: 'Cream Kurta, Royal Blue Jacket',
          design: 'Classic Floral Jacquard weave',
          pattern: 'Straight Kurta Set with pocket square',
          sleeveType: 'Full Sleeve',
          neckType: 'Mandarin Collar',
          occasion: 'Wedding Sangeet / Diwali Puja',
          washCare: 'Dry Clean Recommended',
        },
        sizes: ['M', 'L', 'XL', 'XXL'],
        stock: 8,
        images: ['/images/products/mens_kurta_2.jpg'],
        averageRating: 4.8,
        numReviews: 1,
      },
      {
        name: 'Kids Festive Lehenga Choli Set',
        code: 'KIDS-LEHENGA-18',
        brand: 'Nishi Kids',
        category: 'Kids Wear',
        originalPrice: 1799,
        discountPercentage: 10,
        description: {
          fabric: 'Soft Net & Satin Lining',
          material: 'Satin Silk top, Net Skirt, Inner Cotton lining',
          quality: 'No-itch soft seams for children',
          weight: '320 grams',
          color: 'Magenta and Gold sparkles',
          design: 'Sequin border with gold highlights',
          pattern: 'Elasticized kids lehenga set',
          sleeveType: 'Puff sleeves',
          neckType: 'Round Neck',
          occasion: 'Wedding / Diwali Party',
          washCare: 'Dry Clean or Handwash cold',
        },
        sizes: ['S', 'M', 'L'],
        stock: 16,
        images: ['/images/products/kids_wear.png'],
        averageRating: 4.4,
        numReviews: 1,
      },
      {
        name: 'Royal Kanjeevaram Kora Silk Saree',
        code: 'SAREE-KANJEEVARAM-19',
        brand: 'E-Commerce',
        category: 'Saree',
        originalPrice: 7499,
        discountPercentage: 10,
        description: {
          fabric: 'Pure Kanjeevaram Kora Silk',
          material: 'Traditional Weft Zari Silk',
          quality: 'Premium Gold Thread Weave',
          weight: '780 grams',
          color: 'Fuschia Pink & Gold',
          design: 'All-over Traditional motifs',
          pattern: 'Wide Zari Border Saree',
          sleeveType: 'Unstitched Blouse Piece included',
          neckType: 'Customizable',
          occasion: 'Festive Wear / Marriage',
          washCare: 'Dry Clean Only',
        },
        sizes: ['M', 'L', 'XL'],
        stock: 14,
        images: ['/images/products/saree_kanjeevaram.png'],
        averageRating: 4.9,
        numReviews: 1,
      },
      {
        name: 'Designer Print Georgette Sharara Suit',
        code: 'SUIT-SHARARA-20',
        brand: 'Jaipur Shringar',
        category: 'Salwar Suit',
        originalPrice: 3999,
        discountPercentage: 15,
        description: {
          fabric: 'Faux Georgette fabric',
          material: 'Georgette Top, Georgette Sharara, Net Dupatta',
          quality: 'Silver Gota Border Highlights',
          weight: '710 grams',
          color: 'Soft Lavender Lilac',
          design: 'Floral Print motifs',
          pattern: 'Stitched Sharara Suit set',
          sleeveType: 'Short Sleeve',
          neckType: 'V-neck',
          occasion: 'Mehendi / Haldi celebration',
          washCare: 'Dry Clean Recommended',
        },
        sizes: ['S', 'M', 'L', 'XL'],
        stock: 12,
        images: ['/images/products/suit_sharara.png'],
        averageRating: 4.7,
        numReviews: 1,
      },
      {
        name: 'Elegant Silk Anarkali Suit',
        code: 'SUIT-ANARKALI-49',
        brand: 'Manyavar Heritage',
        category: 'Salwar Suit',
        originalPrice: 4999,
        discountPercentage: 15,
        description: {
          fabric: 'Pure Art Silk',
          material: 'Silk Kameez, Santoon Salwar, Organza Dupatta',
          quality: 'Royal flared drape with premium stitching',
          weight: '800g',
          color: 'Emerald Green',
          design: 'Intricate gold zari neck design and hem lace',
          pattern: 'Anarkali Flared Suit',
          sleeveType: 'Full Sleeve',
          neckType: 'Boat Neck',
          occasion: 'Wedding / Festive Reception',
          washCare: 'Dry Clean Only',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 15,
        images: ['/images/products/salwar_suit_11.jpg'],
        averageRating: 4.8,
        numReviews: 1,
      },
      {
        name: 'Georgette Straight Palazzo Suit',
        code: 'SUIT-PALAZZO-50',
        brand: 'BIBA',
        category: 'Salwar Suit',
        originalPrice: 3299,
        discountPercentage: 20,
        description: {
          fabric: 'Faux Georgette',
          material: 'Georgette Kurta & Palazzo, Chiffon Dupatta',
          quality: 'Flowy double layer style',
          weight: '720g',
          color: 'Midnight Blue',
          design: 'Subtle sequin and thread highlights',
          pattern: 'Straight Fit Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Festive / Evening Dinner',
          washCare: 'Hand Wash Cold',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 20,
        images: ['/images/products/salwar_suit_12.jpg'],
        averageRating: 4.5,
        numReviews: 1,
      },
      {
        name: 'Printed Cotton Casual Kurta Set',
        code: 'SUIT-COTTON-51',
        brand: 'Fabindia',
        category: 'Salwar Suit',
        originalPrice: 1899,
        discountPercentage: 10,
        description: {
          fabric: 'Pure Cotton',
          material: '100% Breathable Cotton',
          quality: 'Comfortable regular everyday wear',
          weight: '550g',
          color: 'Mint Green',
          design: 'Delicate hand block print',
          pattern: 'A-Line Kurta with Pants and Dupatta',
          sleeveType: '3/4th Sleeve',
          neckType: 'V-Neck',
          occasion: 'Casual / Office Wear',
          washCare: 'Machine Wash Cold',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 25,
        images: ['/images/products/salwar_suit_13.jpg'],
        averageRating: 4.3,
        numReviews: 1,
      },
      {
        name: 'Chikankari Handcrafted Georgette Suit',
        code: 'SUIT-CHIKAN-52',
        brand: 'Lucknowi Ada',
        category: 'Salwar Suit',
        originalPrice: 3999,
        discountPercentage: 15,
        description: {
          fabric: 'Faux Georgette',
          material: 'Georgette Top and Palazzo with Cotton Inner',
          quality: 'Lucknowi hand embroidered work',
          weight: '700g',
          color: 'Pastel Pink',
          design: 'Floral shadow work and bakhia stitch',
          pattern: 'Straight Slit Kameez Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Festive / Daytime Party',
          washCare: 'Gentle Hand Wash',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 12,
        images: ['/images/products/salwar_suit_14.jpg'],
        averageRating: 4.9,
        numReviews: 1,
      },
      {
        name: 'Velvet Embroidered Winter Suit',
        code: 'SUIT-VELVET-53',
        brand: 'Manyavar Heritage',
        category: 'Salwar Suit',
        originalPrice: 5999,
        discountPercentage: 25,
        description: {
          fabric: 'Premium Velvet',
          material: 'Velvet Kameez, Silk Bottom, Organza Dupatta',
          quality: 'Thick premium winter-grade velvet',
          weight: '950g',
          color: 'Royal Blue',
          design: 'Zardozi and Kashmiri neck embroidery',
          pattern: 'Straight Fit Royal Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Sweetheart Neck',
          occasion: 'Winter Wedding / Formal Party',
          washCare: 'Dry Clean Only',
        },
        sizes: ["M", "L", "XL", "XXL"],
        stock: 10,
        images: ['/images/products/salwar_suit_15.jpg'],
        averageRating: 4.8,
        numReviews: 1,
      },
      {
        name: 'Designer Organza Floral Suit',
        code: 'SUIT-ORGANZA-54',
        brand: 'W for Woman',
        category: 'Salwar Suit',
        originalPrice: 3499,
        discountPercentage: 15,
        description: {
          fabric: 'Organza',
          material: 'Organza Top, Crepe Pants, Net Dupatta',
          quality: 'Stiff transparent elegant finish',
          weight: '600g',
          color: 'Powder Blue',
          design: 'Foil print floral patterns with lining',
          pattern: 'Straight Fit Pantsuit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Mandarin Collar',
          occasion: 'Evening Party / Festivals',
          washCare: 'Dry Clean Only',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 18,
        images: ['/images/products/salwar_suit_16.jpg'],
        averageRating: 4.6,
        numReviews: 1,
      },
      {
        name: 'Traditional Rajasthani Bandhani Suit',
        code: 'SUIT-BANDHANI-55',
        brand: 'Aurelia',
        category: 'Salwar Suit',
        originalPrice: 2299,
        discountPercentage: 10,
        description: {
          fabric: 'Cambric Cotton',
          material: 'Cotton Top & Bottom, Bandhani Dupatta',
          quality: 'Traditional tie-dye colors',
          weight: '630g',
          color: 'Festive Orange',
          design: 'Bandhani prints with Gota lace',
          pattern: 'Patiala Salwar Kameez Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Ethnic Day / Puja',
          washCare: 'Hand Wash Separately',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 22,
        images: ['/images/products/salwar_suit_17.jpg'],
        averageRating: 4.4,
        numReviews: 1,
      },
      {
        name: 'Linen Solid Office Wear Pantsuit',
        code: 'SUIT-LINEN-56',
        brand: 'Fabindia',
        category: 'Salwar Suit',
        originalPrice: 2799,
        discountPercentage: 12,
        description: {
          fabric: 'Pure Linen',
          material: '100% Linen Top and Pants',
          quality: 'Textured highly breathable linen',
          weight: '610g',
          color: 'Charcoal Grey',
          design: 'Minimalist pintucks and side pockets',
          pattern: 'A-Line Straight Suit Set',
          sleeveType: 'Roll-up Sleeve',
          neckType: 'Collar Neck',
          occasion: 'Office / Professional Wear',
          washCare: 'Gentle Machine Wash',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 15,
        images: ['/images/products/salwar_suit_18.jpg'],
        averageRating: 4.5,
        numReviews: 1,
      },
      {
        name: 'Chanderi Silk Festive Suit',
        code: 'SUIT-CHANDERI-57',
        brand: 'Manyavar Heritage',
        category: 'Salwar Suit',
        originalPrice: 3899,
        discountPercentage: 18,
        description: {
          fabric: 'Chanderi Silk Blend',
          material: 'Silk Cotton Top, Santoon Bottom, Zari Dupatta',
          quality: 'Sheer premium texture and gold luster',
          weight: '680g',
          color: 'Golden Ochre',
          design: 'Golden thread motifs and border lace',
          pattern: 'Straight Fit Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Boat Neck',
          occasion: 'Family Gathering / Festivals',
          washCare: 'Dry Clean Only',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 14,
        images: ['/images/products/salwar_suit_19.jpg'],
        averageRating: 4.7,
        numReviews: 1,
      },
      {
        name: 'Brocade Silk Party Wear Suit',
        code: 'SUIT-BROCADE-58',
        brand: 'Libas',
        category: 'Salwar Suit',
        originalPrice: 4299,
        discountPercentage: 20,
        description: {
          fabric: 'Banarasi Brocade',
          material: 'Brocade Silk Top, Silk Palazzo, Georgette Dupatta',
          quality: 'Heavy weave with golden motifs',
          weight: '820g',
          color: 'Magenta Pink',
          design: 'Traditional intricate brocade weaving',
          pattern: 'Straight Kurta & Palazzo Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Sweetheart Neck',
          occasion: 'Wedding Guest / Sangeet',
          washCare: 'Dry Clean Recommended',
        },
        sizes: ["M", "L", "XL", "XXL"],
        stock: 11,
        images: ['/images/products/salwar_suit_20.jpg'],
        averageRating: 4.8,
        numReviews: 1,
      },
      {
        name: 'Rayon Slub Solid Daily Suit',
        code: 'SUIT-RAYON-59',
        brand: 'Aurelia',
        category: 'Salwar Suit',
        originalPrice: 1699,
        discountPercentage: 10,
        description: {
          fabric: 'Rayon Slub',
          material: 'Viscose Rayon Kameez and Pants',
          quality: 'Sturdy yet soft regular wear',
          weight: '580g',
          color: 'Rust Orange',
          design: 'Minimal button details on neckline',
          pattern: 'Straight Fit Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Mandarin Collar',
          occasion: 'Daily Wear / College Wear',
          washCare: 'Gentle Machine Wash',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 30,
        images: ['/images/products/salwar_suit_21.jpg'],
        averageRating: 4.2,
        numReviews: 1,
      },
      {
        name: 'Crepe Digital Print A-Line Suit',
        code: 'SUIT-CREPE-60',
        brand: 'Libas',
        category: 'Salwar Suit',
        originalPrice: 2199,
        discountPercentage: 15,
        description: {
          fabric: 'Poly Crepe',
          material: 'Crepe Kurta, Crepe Pants, Crepe Dupatta',
          quality: 'Soft wrinkle-free fabric',
          weight: '590g',
          color: 'Teal Blue',
          design: 'Abstract geometrical digital print',
          pattern: 'A-Line Flared Suit Set',
          sleeveType: 'Short Sleeve',
          neckType: 'Round Neck',
          occasion: 'Casual Outing / Dinner',
          washCare: 'Machine Wash Cold',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 24,
        images: ['/images/products/salwar_suit_22.jpg'],
        averageRating: 4.3,
        numReviews: 1,
      },
      {
        name: 'Gota Patti Work Chanderi Suit',
        code: 'SUIT-GOTA-61',
        brand: 'Aurelia',
        category: 'Salwar Suit',
        originalPrice: 3199,
        discountPercentage: 20,
        description: {
          fabric: 'Chanderi Blend',
          material: 'Silk Cotton Kameez, Santoon Pants, Chanderi Dupatta',
          quality: 'Semi-sheer festive texture',
          weight: '660g',
          color: 'Hot Pink',
          design: 'Handcrafted Gota Patti lace border',
          pattern: 'Straight Fit Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Festive / Puja Celebrations',
          washCare: 'Dry Clean Recommended',
        },
        sizes: ["M", "L", "XL", "XXL"],
        stock: 16,
        images: ['/images/products/salwar_suit_23.jpg'],
        averageRating: 4.6,
        numReviews: 1,
      },
      {
        name: 'Mirror Work Flared Anarkali',
        code: 'SUIT-MIRROR-62',
        brand: 'W for Woman',
        category: 'Salwar Suit',
        originalPrice: 3799,
        discountPercentage: 15,
        description: {
          fabric: 'Faux Georgette',
          material: 'Georgette Top and Churidar, Net Dupatta',
          quality: 'Heavy flare with inner lining',
          weight: '850g',
          color: 'Lemon Yellow',
          design: 'Real mirror thread embroidery on yoke',
          pattern: 'Anarkali Suit Set',
          sleeveType: 'Full Sleeve',
          neckType: 'Sweetheart Neck',
          occasion: 'Festivals / Haldi Night',
          washCare: 'Dry Clean Only',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 19,
        images: ['/images/products/salwar_suit_24.jpg'],
        averageRating: 4.7,
        numReviews: 1,
      },
      {
        name: 'Shibori Dyed Cotton Palazzo Set',
        code: 'SUIT-SHIBORI-63',
        brand: 'BIBA',
        category: 'Salwar Suit',
        originalPrice: 2499,
        discountPercentage: 15,
        description: {
          fabric: '100% Cotton',
          material: 'Cotton Top, Palazzo and Cotton Dupatta',
          quality: 'Handmade shibori tie-dye',
          weight: '600g',
          color: 'Sky Blue',
          design: 'Shibori lines with gather detailing',
          pattern: 'Flared Palazzo Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Casual / Summer Day Wear',
          washCare: 'Hand Wash Separately',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 21,
        images: ['/images/products/salwar_suit_25.jpg'],
        averageRating: 4.4,
        numReviews: 1,
      },
      {
        name: 'Hand Block Printed Khadi Suit',
        code: 'SUIT-KHADI-64',
        brand: 'Fabindia',
        category: 'Salwar Suit',
        originalPrice: 2999,
        discountPercentage: 10,
        description: {
          fabric: 'Handspun Khadi',
          material: 'Khadi Cotton Kameez and Salwar',
          quality: 'Eco-friendly structured weave',
          weight: '670g',
          color: 'Mustard Yellow',
          design: 'Indigo hand block printed motifs',
          pattern: 'Straight Fit Suit Set',
          sleeveType: 'Roll-up Sleeve',
          neckType: 'Mandarin Collar',
          occasion: 'Office / Ethnic Wear',
          washCare: 'Hand Wash separately in cold water',
        },
        sizes: ["M", "L", "XL", "XXL"],
        stock: 17,
        images: ['/images/products/salwar_suit_26.jpg'],
        averageRating: 4.5,
        numReviews: 1,
      },
      {
        name: 'Jacquard Silk Straight Pantsuit',
        code: 'SUIT-JACQUARD-65',
        brand: 'Manyavar Heritage',
        category: 'Salwar Suit',
        originalPrice: 4599,
        discountPercentage: 15,
        description: {
          fabric: 'Jacquard Silk',
          material: 'Silk Polyester Blend Kameez and Pants',
          quality: 'Self-design textured fabric',
          weight: '730g',
          color: 'Wine Red',
          design: 'Intricate self-weave motifs and buttons',
          pattern: 'Festive Straight Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Mandarin Collar',
          occasion: 'Festival / Family Ceremony',
          washCare: 'Dry Clean Recommended',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 13,
        images: ['/images/products/salwar_suit_27.jpg'],
        averageRating: 4.7,
        numReviews: 1,
      },
      {
        name: 'Angrakha Style Festive Suit',
        code: 'SUIT-ANGRAKHA-66',
        brand: 'BIBA',
        category: 'Salwar Suit',
        originalPrice: 3499,
        discountPercentage: 20,
        description: {
          fabric: 'Cotton Mulmul',
          material: '100% Fine Mulmul Cotton and Chiffon Dupatta',
          quality: 'Extremely soft light-weight fabric',
          weight: '540g',
          color: 'Peach Orange',
          design: 'Side tie-up dori with pompom tassels',
          pattern: 'Angrakha Overlap Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'V-Neck Overlay',
          occasion: 'Puja / Festive Celebrations',
          washCare: 'Hand Wash Separately',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 20,
        images: ['/images/products/salwar_suit_28.jpg'],
        averageRating: 4.6,
        numReviews: 1,
      },
      {
        name: 'Banarasi Silk Handloom Suit',
        code: 'SUIT-BANARASI-67',
        brand: 'Manyavar Heritage',
        category: 'Salwar Suit',
        originalPrice: 5299,
        discountPercentage: 10,
        description: {
          fabric: 'Banarasi Silk',
          material: '100% Pure Handloom Silk and Brocade Dupatta',
          quality: 'Traditional handloom gold weave',
          weight: '850g',
          color: 'Crimson Red',
          design: 'Heavy Zari work on dupatta and borders',
          pattern: 'Straight Fit Ceremonial Suit',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Wedding / Winter Festive',
          washCare: 'Dry Clean Only',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 10,
        images: ['/images/products/salwar_suit_29.jpg'],
        averageRating: 4.9,
        numReviews: 1,
      },
      {
        name: 'High-Low Hemline Crepe Suit',
        code: 'SUIT-CREPE-68',
        brand: 'W for Woman',
        category: 'Salwar Suit',
        originalPrice: 2399,
        discountPercentage: 25,
        description: {
          fabric: 'Poly Crepe',
          material: 'Crepe Kurta, Pants and Chiffon Dupatta',
          quality: 'Modern asymmetrical cut and styling',
          weight: '570g',
          color: 'Lavender Purple',
          design: 'Geometrical prints and high-low hemline',
          pattern: 'Asymmetric Pantsuit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'V-Neck',
          occasion: 'Casual / Festive Daytime',
          washCare: 'Machine Wash Separately',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 24,
        images: ['/images/products/salwar_suit_30.jpg'],
        averageRating: 4.2,
        numReviews: 1,
      },
      {
        name: 'Cotton Mulmul Casual Sharara Set',
        code: 'SUIT-SHARARA-69',
        brand: 'Fabindia',
        category: 'Salwar Suit',
        originalPrice: 3199,
        discountPercentage: 15,
        description: {
          fabric: 'Cotton Mulmul',
          material: '100% Cotton Top, Sharara, and Cotton Dupatta',
          quality: 'Super-soft light-weight cotton fabric',
          weight: '620g',
          color: 'Light Green',
          design: 'Hand block floral bootis print',
          pattern: 'Stitched Sharara Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Boat Neck',
          occasion: 'Mehendi / Haldi celebration',
          washCare: 'Hand Wash Separately',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 16,
        images: ['/images/products/salwar_suit_31.jpg'],
        averageRating: 4.5,
        numReviews: 1,
      },
      {
        name: 'Bell Sleeve Rayon Palazzo Suit',
        code: 'SUIT-RAYON-70',
        brand: 'Libas',
        category: 'Salwar Suit',
        originalPrice: 1999,
        discountPercentage: 20,
        description: {
          fabric: 'Liva Rayon',
          material: 'Viscose Rayon Kameez and Palazzo',
          quality: 'Super-soft fabric with fluid drape',
          weight: '640g',
          color: 'Sage Green',
          design: 'Bell sleeves with elegant lace insert trims',
          pattern: 'Straight Fit Suit Set',
          sleeveType: 'Bell Sleeve',
          neckType: 'Round Neck',
          occasion: 'Semi-Formal / Casual Outing',
          washCare: 'Gentle Hand Wash',
        },
        sizes: ["M", "L", "XL", "XXL"],
        stock: 25,
        images: ['/images/products/salwar_suit_32.jpg'],
        averageRating: 4.3,
        numReviews: 1,
      },
      {
        name: 'Georgette Sequence Work Suit',
        code: 'SUIT-SEQ-71',
        brand: 'W for Woman',
        category: 'Salwar Suit',
        originalPrice: 3999,
        discountPercentage: 15,
        description: {
          fabric: 'Faux Georgette',
          material: 'Georgette Top, Pants and Net Dupatta',
          quality: 'Heavy sequin hand embroidery styling',
          weight: '800g',
          color: 'Deep Violet',
          design: 'Geometric sequin lines all over Kameez',
          pattern: 'Straight Fit Pantsuit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Evening Festive / Sangeet',
          washCare: 'Dry Clean Only',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 14,
        images: ['/images/products/salwar_suit_33.jpg'],
        averageRating: 4.6,
        numReviews: 1,
      },
      {
        name: 'Velvet Zari Work Royal Suit',
        code: 'SUIT-VELVET-72',
        brand: 'Manyavar Heritage',
        category: 'Salwar Suit',
        originalPrice: 5499,
        discountPercentage: 20,
        description: {
          fabric: 'Premium Velvet',
          material: 'Velvet Top, Silk Pants, Organza Dupatta',
          quality: 'Plush royal velvet with gold luster',
          weight: '920g',
          color: 'Plum Maroon',
          design: 'Heavy Zari work around neck and cuffs',
          pattern: 'Straight Fit Royal Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Wedding Functions / Winter Festive',
          washCare: 'Dry Clean Only',
        },
        sizes: ["M", "L", "XL", "XXL"],
        stock: 12,
        images: ['/images/products/salwar_suit_34.jpg'],
        averageRating: 4.8,
        numReviews: 1,
      },
      {
        name: 'Ikat Weave Handloom Suit Set',
        code: 'SUIT-IKAT-73',
        brand: 'Weaves of India',
        category: 'Salwar Suit',
        originalPrice: 2999,
        discountPercentage: 10,
        description: {
          fabric: 'Handloom Cotton',
          material: '100% Cotton Kurta and Pants',
          quality: 'Genuine hand-woven Ikat cotton',
          weight: '610g',
          color: 'Charcoal Black',
          design: 'Pochampally Ikat geometric weave',
          pattern: 'Straight Fit Pantsuit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Mandarin Collar',
          occasion: 'Office / Heritage Wear',
          washCare: 'Hand Wash Separately in cold water',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 20,
        images: ['/images/products/salwar_suit_35.jpg'],
        averageRating: 4.4,
        numReviews: 1,
      },
      {
        name: 'Tussar Silk Elegant Pantsuit',
        code: 'SUIT-TUSSAR-74',
        brand: 'Manyavar Heritage',
        category: 'Salwar Suit',
        originalPrice: 4500,
        discountPercentage: 15,
        description: {
          fabric: 'Tussar Silk',
          material: '100% Tussar Silk Top and Bottom',
          quality: 'Rich coarse silk texture with gold sheen',
          weight: '680g',
          color: 'Copper Gold',
          design: 'Thread and delicate mirror embroidery',
          pattern: 'Straight Fit Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Boat Neck',
          occasion: 'Festive / Ceremonial Guest',
          washCare: 'Dry Clean Only',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 15,
        images: ['/images/products/salwar_suit_36.jpg'],
        averageRating: 4.7,
        numReviews: 1,
      },
      {
        name: 'Tie-Dye Cotton Summer Sharara',
        code: 'SUIT-TIEDYE-75',
        brand: 'Aurelia',
        category: 'Salwar Suit',
        originalPrice: 2299,
        discountPercentage: 15,
        description: {
          fabric: '100% Cotton',
          material: 'Cotton Kameez, Sharara, and Chiffon Dupatta',
          quality: 'Lightweight breezy summer outfit',
          weight: '590g',
          color: 'Lemon and Peach',
          design: 'Traditional tie-dye leheriya patterns',
          pattern: 'Stitched Sharara Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Casual Day Wear / Outing',
          washCare: 'Hand Wash Cold',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 25,
        images: ['/images/products/salwar_suit_37.jpg'],
        averageRating: 4.3,
        numReviews: 1,
      },
      {
        name: 'Organza Embroidered Designer Suit',
        code: 'SUIT-ORGANZA-76',
        brand: 'BIBA',
        category: 'Salwar Suit',
        originalPrice: 3999,
        discountPercentage: 18,
        description: {
          fabric: 'Organza',
          material: 'Organza Kameez, Silk Bottom, Organza Dupatta',
          quality: 'Sheer lightweight premium feel',
          weight: '600g',
          color: 'Powder Pink',
          design: 'Delicate pastel thread embroidery',
          pattern: 'Straight Fit Pantsuit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Boat Neck',
          occasion: 'Festivals / Day Parties',
          washCare: 'Dry Clean Only',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 17,
        images: ['/images/products/salwar_suit_38.jpg'],
        averageRating: 4.6,
        numReviews: 1,
      },
      {
        name: 'Kalamkari Hand Block Print Suit',
        code: 'SUIT-KALAMKARI-77',
        brand: 'Fabindia',
        category: 'Salwar Suit',
        originalPrice: 2699,
        discountPercentage: 12,
        description: {
          fabric: 'Pure Cotton',
          material: '100% Cotton Top and Palazzo',
          quality: 'Traditional Kalamkari hand block print',
          weight: '630g',
          color: 'Terracotta Red',
          design: 'Traditional block printed patterns',
          pattern: 'A-Line Pantsuit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Collar Neck',
          occasion: 'Office / Ethnic Wear',
          washCare: 'Hand Wash Separately',
        },
        sizes: ["M", "L", "XL", "XXL"],
        stock: 20,
        images: ['/images/products/salwar_suit_39.jpg'],
        averageRating: 4.4,
        numReviews: 1,
      },
      {
        name: 'Foil Print Rayon Kurta Set',
        code: 'SUIT-FOIL-78',
        brand: 'Libas',
        category: 'Salwar Suit',
        originalPrice: 2499,
        discountPercentage: 20,
        description: {
          fabric: 'Liva Rayon',
          material: 'Viscose Rayon Kameez and Pants',
          quality: 'Fluid drape with metallic accents',
          weight: '650g',
          color: 'Deep Navy Blue',
          design: 'Gold foil print styling',
          pattern: 'Straight Fit Pantsuit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Festive Eve / Dinner Party',
          washCare: 'Hand Wash Separately',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 22,
        images: ['/images/products/salwar_suit_40.jpg'],
        averageRating: 4.5,
        numReviews: 1,
      },
      {
        name: 'Chevron Print Modern Salwar Suit',
        code: 'SUIT-CHEVRON-79',
        brand: 'Libas',
        category: 'Salwar Suit',
        originalPrice: 1999,
        discountPercentage: 15,
        description: {
          fabric: 'Soft Crepe',
          material: 'Crepe Kameez, Crepe Bottom, Crepe Dupatta',
          quality: 'Wrinkle-resistant daily wear',
          weight: '580g',
          color: 'Coral Pink',
          design: 'Modern multicolor chevron print',
          pattern: 'Straight Fit Suit Set',
          sleeveType: 'Full Sleeve',
          neckType: 'Round Neck',
          occasion: 'Casual / Office Outing',
          washCare: 'Machine Wash Cold',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 28,
        images: ['/images/products/salwar_suit_41.jpg'],
        averageRating: 4.2,
        numReviews: 1,
      },
      {
        name: 'Gotapatti Border Georgette Suit',
        code: 'SUIT-GOTA-80',
        brand: 'Jaipur Shringar',
        category: 'Salwar Suit',
        originalPrice: 3499,
        discountPercentage: 15,
        description: {
          fabric: 'Faux Georgette',
          material: 'Georgette Top and Palazzo with Lining',
          quality: 'Silver Gotapatti lace borders',
          weight: '710g',
          color: 'Lime Green',
          design: 'Embroidered motifs with Gota Highlights',
          pattern: 'Palazzo Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'V-Neck',
          occasion: 'Haldi / Mehendi Celebration',
          washCare: 'Dry Clean Recommended',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 16,
        images: ['/images/products/salwar_suit_42.jpg'],
        averageRating: 4.6,
        numReviews: 1,
      },
      {
        name: 'Lucknowi Chikankari Cotton Suit',
        code: 'SUIT-CHIKAN-81',
        brand: 'Lucknowi Ada',
        category: 'Salwar Suit',
        originalPrice: 2799,
        discountPercentage: 10,
        description: {
          fabric: 'Cotton Mulmul',
          material: '100% Cotton Top and Pants',
          quality: 'Fine shadow hand embroidery detail',
          weight: '530g',
          color: 'Lilac',
          design: 'Handmade Lucknowi Chikankari work',
          pattern: 'Straight Fit Pantsuit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Daily Wear / Semi-Formal',
          washCare: 'Gentle Hand Wash',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 18,
        images: ['/images/products/salwar_suit_43.jpg'],
        averageRating: 4.8,
        numReviews: 1,
      },
      {
        name: 'Pure Silk Brocade Party Suit',
        code: 'SUIT-BROCADE-82',
        brand: 'Manyavar Heritage',
        category: 'Salwar Suit',
        originalPrice: 5899,
        discountPercentage: 20,
        description: {
          fabric: 'Pure Silk Brocade',
          material: 'Brocade Silk Top, Silk Pants, Silk Dupatta',
          quality: 'Luxury gold brocade weave',
          weight: '850g',
          color: 'Royal Teal',
          design: 'Heavy metallic gold weave motifs',
          pattern: 'Premium Straight Pantsuit',
          sleeveType: '3/4th Sleeve',
          neckType: 'Boat Neck',
          occasion: 'Wedding Functions / Festive Gala',
          washCare: 'Dry Clean Only',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 12,
        images: ['/images/products/salwar_suit_44.jpg'],
        averageRating: 4.9,
        numReviews: 1,
      },
      {
        name: 'Linen Pintuck Straight Pantsuit',
        code: 'SUIT-LINEN-83',
        brand: 'Fabindia',
        category: 'Salwar Suit',
        originalPrice: 2699,
        discountPercentage: 10,
        description: {
          fabric: 'Pure Linen',
          material: '100% Linen',
          quality: 'Breathable high-quality structured linen',
          weight: '620g',
          color: 'Olive Green',
          design: 'Front pintucks and side pockets',
          pattern: 'Straight Fit Pantsuit Set',
          sleeveType: 'Roll-up Sleeve',
          neckType: 'Collar Neck',
          occasion: 'Office / Daily Premium',
          washCare: 'Machine Wash Cold',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 20,
        images: ['/images/products/salwar_suit_45.jpg'],
        averageRating: 4.4,
        numReviews: 1,
      },
      {
        name: 'Handblock Print Rayon Sharara',
        code: 'SUIT-SHARARA-84',
        brand: 'Aurelia',
        category: 'Salwar Suit',
        originalPrice: 2599,
        discountPercentage: 15,
        description: {
          fabric: 'Viscose Rayon',
          material: 'Rayon Top, Sharara, and Dupatta',
          quality: 'Flowy fluid drape sharara set',
          weight: '680g',
          color: 'Turquoise Blue',
          design: 'Floral block print and sequin borders',
          pattern: 'Stitched Sharara Suit Set',
          sleeveType: 'Short Sleeve',
          neckType: 'Round Neck',
          occasion: 'Festive Celebrations',
          washCare: 'Hand Wash Separately',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 22,
        images: ['/images/products/salwar_suit_46.jpg'],
        averageRating: 4.5,
        numReviews: 1,
      },
      {
        name: 'Zardozi Embroidered Festive Suit',
        code: 'SUIT-ZARDOZI-85',
        brand: 'Manyavar Heritage',
        category: 'Salwar Suit',
        originalPrice: 4299,
        discountPercentage: 15,
        description: {
          fabric: 'Chanderi Silk',
          material: 'Chanderi Silk Kameez, Silk Bottom, Organza Dupatta',
          quality: 'Handmade Zardozi gold wire embroidery',
          weight: '740g',
          color: 'Mustard Gold',
          design: 'Heavy neck and cuff Zardozi handwork',
          pattern: 'Straight Fit Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Boat Neck',
          occasion: 'Ceremony / Festive Eve',
          washCare: 'Dry Clean Only',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 14,
        images: ['/images/products/salwar_suit_47.jpg'],
        averageRating: 4.7,
        numReviews: 1,
      },
      {
        name: 'Block Printed Mulmul Suit',
        code: 'SUIT-MUL-86',
        brand: 'Weaves of India',
        category: 'Salwar Suit',
        originalPrice: 2199,
        discountPercentage: 10,
        description: {
          fabric: 'Mulmul Cotton',
          material: '100% Cotton Top and Bottom with Chiffon Dupatta',
          quality: 'Super-soft airy daily wear',
          weight: '540g',
          color: 'Indigo Blue',
          design: 'Classic Sanganeri block print',
          pattern: 'Straight Fit Pantsuit',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Daily wear / Outings',
          washCare: 'Hand Wash Separately',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 26,
        images: ['/images/products/salwar_suit_48.jpg'],
        averageRating: 4.3,
        numReviews: 1,
      },
      {
        name: 'Thread Work Georgette Pantsuit',
        code: 'SUIT-THREAD-87',
        brand: 'W for Woman',
        category: 'Salwar Suit',
        originalPrice: 3699,
        discountPercentage: 15,
        description: {
          fabric: 'Faux Georgette',
          material: 'Georgette Kameez, Pants, and Dupatta',
          quality: 'Semi-formal lightweight styling',
          weight: '700g',
          color: 'Rose Gold',
          design: 'Detailed all-over pastel thread work',
          pattern: 'Straight Fit Pantsuit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Round Neck',
          occasion: 'Evening Dinner / Gathering',
          washCare: 'Dry Clean Recommended',
        },
        sizes: ["S", "M", "L", "XL"],
        stock: 18,
        images: ['/images/products/salwar_suit_49.jpg'],
        averageRating: 4.6,
        numReviews: 1,
      },
      {
        name: 'Velvet Sequin Accent Suit Set',
        code: 'SUIT-VELVET-88',
        brand: 'Manyavar Heritage',
        category: 'Salwar Suit',
        originalPrice: 5299,
        discountPercentage: 20,
        description: {
          fabric: 'Premium Velvet',
          material: 'Velvet Top, Silk Pants, Chiffon Dupatta',
          quality: 'Lustrous heavy winter-wear velvet',
          weight: '930g',
          color: 'Midnight Black',
          design: 'Exquisite gold sequin accents on neckline',
          pattern: 'Straight Fit Premium Suit Set',
          sleeveType: '3/4th Sleeve',
          neckType: 'Sweetheart Neck',
          occasion: 'Reception / Party Wear',
          washCare: 'Dry Clean Only',
        },
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 12,
        images: ['/images/products/salwar_suit_50.jpg'],
        averageRating: 4.8,
        numReviews: 1,
      },
    ];

    // Dynamically generate and append 100 Lehenga products
    const fabrics = ['Georgette', 'Silk', 'Velvet', 'Net', 'Organza', 'Chinnon', 'Jacquard'];
    const brands = ['Sabyasachi Dreams', 'Jaipur Shringar', 'Manyavar Heritage', 'Ritu Kumar', 'Tarun Tahiliani', 'Anita Dongre'];
    const designs = [
      'Heavy Zardozi Handwork detailing',
      'Exquisite Floral Zari Embroidery with stones',
      'Shimmering Sequin Glitter work with lace border',
      'Traditional Gota Patti Lacework accent',
      'Handcrafted Mirror Embroidery Trim',
      'Chikankari Thread work with sequins',
      'Dori and Sequins Embroidery'
    ];
    const patterns = ['Kalidar Flared Lehenga Choli', 'Panelled Lehenga Set', 'A-Line Lehenga Choli', 'Circular Lehenga Choli'];
    const sleeveTypes = ['Half Sleeve Blouse', 'Sleeveless Blouse Piece', '3/4 Sleeve Blouse', 'Short Puff Sleeve'];
    const neckTypes = ['Round Neck', 'Sweetheart Neck', 'V-Neck', 'Boat Neck', 'Square Neck'];
    const occasions = ['Wedding / Bridal Wear', 'Festive Ceremony', 'Reception / Cocktail Party', 'Mehendi / Sangeet', 'Karwa Chauth Special'];
    const colors = ['Crimson Red', 'Deep Maroon', 'Pastel Pink', 'Royal Blue', 'Emerald Green', 'Mustard Yellow', 'Beige & Gold', 'Lavender', 'Plum Wine', 'Peach Coral', 'Teal Blue', 'Ivory White'];

    const lehengaAdjectives = ['Royal', 'Elegant', 'Traditional', 'Designer', 'Exquisite', 'Bridal', 'Festive', 'Glamorous', 'Modern', 'Classic', 'Ethnic', 'Vintage'];
    const lehengaStyles = ['Velvet Lehenga Choli Set', 'Banarasi Silk Lehenga', 'Georgette Flared Lehenga', 'Organza Embroidered Lehenga Choli', 'Net Sequinned Lehenga Set', 'Jacquard Weave Lehenga Choli'];

    for (let i = 1; i <= 100; i++) {
      const brand = brands[i % brands.length];
      const fabric = fabrics[i % fabrics.length];
      const design = designs[i % designs.length];
      const pattern = patterns[i % patterns.length];
      const sleeveType = sleeveTypes[i % sleeveTypes.length];
      const neckType = neckTypes[i % neckTypes.length];
      const occasion = occasions[i % occasions.length];
      const color = colors[i % colors.length];
      const adj = lehengaAdjectives[i % lehengaAdjectives.length];
      const style = lehengaStyles[i % lehengaStyles.length];

      let material = 'Faux Georgette with inner lining';
      if (fabric === 'Silk') material = 'Pure Banarasi Silk with Zari';
      else if (fabric === 'Velvet') material = 'Heavy Micro Velvet 9000';
      else if (fabric === 'Net') material = 'Premium Net with Soft Satin inner';
      else if (fabric === 'Organza') material = 'Lustrous Organza with Santoon lining';
      else if (fabric === 'Chinnon') material = 'Chinnon Silk with Crepe lining';
      else if (fabric === 'Jacquard') material = 'Art Silk Jacquard with cotton blend';

      const originalPrice = 4999 + (i * 200) + (i % 3) * 500;
      const discountPercentage = 10 + (i % 5) * 5; // 10% to 30% discount
      
      const prodName = `${adj} ${color} ${style}`;
      const code = `LEHENGA-DYNAMIC-${i}`;

      products.push({
        name: prodName,
        code: code,
        brand: brand,
        category: 'Lehenga',
        originalPrice: originalPrice,
        discountPercentage: discountPercentage,
        description: {
          fabric: fabric,
          material: material,
          quality: 'Premium Quality Handcrafted Wear',
          weight: `${1.5 + (i % 6) * 0.25} kg`,
          color: color,
          design: design,
          pattern: pattern,
          sleeveType: sleeveType,
          neckType: neckType,
          occasion: occasion,
          washCare: 'Professional Dry Clean Only',
        },
        sizes: ['S', 'M', 'L', 'XL'],
        stock: 5 + (i % 25),
        images: [`/images/products/lehenga_${i}.jpg`],
        averageRating: 4.0 + (i % 11) * 0.1, // ratings between 4.0 and 5.0
        numReviews: 5 + (i * 3) % 45,
      });
    }

    console.log(`Added 100 dynamic Lehenga products to seeding list (Total products: ${products.length})`);

    // Dynamically load and append scraped Saree products
    const fs = require('fs');
    const sareeProductsPath = path.join(__dirname, 'saree_products.json');
    if (fs.existsSync(sareeProductsPath)) {
      try {
        console.log('Loading scraped Saree products from json...');
        const sareeData = JSON.parse(fs.readFileSync(sareeProductsPath, 'utf8'));
        
        const sareeFabrics = ['Banarasi Silk', 'Kanjeevaram Silk', 'Chiffon', 'Georgette', 'Organza', 'Linen', 'Cotton Blend', 'Crepe'];
        const sareeDesigns = [
          'Floral Zari Weaving and Gold Border',
          'Traditional Bandhani Tie-Dye print',
          'Elegant Gota Patti Border embellishment',
          'Detailed Handblock Blockprint',
          'Sequin Glitter Work on Net border',
          'Chikankari Thread embroidery'
        ];
        const sareePatterns = ['Traditional Handwoven Saree', 'Modern Designer Saree', 'Printed Daily Wear Saree', 'Wedding Special Saree'];
        const sareeOccasions = ['Wedding / Reception Wear', 'Festive / Puja Ceremony', 'Formal / Office Wear', 'Casual Outing'];

        sareeData.forEach((item, index) => {
          const fabric = sareeFabrics[index % sareeFabrics.length];
          const design = sareeDesigns[index % sareeDesigns.length];
          const pattern = sareePatterns[index % sareePatterns.length];
          const occasion = sareeOccasions[index % sareeOccasions.length];
          
          let material = 'Pure Silk with Zari threads';
          if (fabric === 'Chiffon') material = 'Soft Breathable Chiffon';
          else if (fabric === 'Georgette') material = 'Faux Georgette with premium finish';
          else if (fabric === 'Organza') material = 'Lustrous Organza with embroidered border';
          else if (fabric === 'Linen') material = 'Natural Linen Cotton blend';
          else if (fabric === 'Cotton Blend') material = 'Mulmul Cotton Blend';
          else if (fabric === 'Crepe') material = 'Crepe Silk with satin sheen';

          // Determine color based on title if possible
          let color = 'Multi-Color';
          const nameLower = item.name.toLowerCase();
          const colorsList = ['red', 'pink', 'blue', 'green', 'yellow', 'maroon', 'plum', 'black', 'white', 'beige', 'gold', 'lavender', 'purple', 'peach', 'orange', 'turquoise'];
          for (const c of colorsList) {
            if (nameLower.includes(c)) {
              color = c.charAt(0).toUpperCase() + c.slice(1);
              break;
            }
          }
          if (color === 'Multi-Color') {
            const defaultColors = ['Crimson Red', 'Emerald Green', 'Royal Blue', 'Mustard Yellow', 'Pastel Pink', 'Beige & Gold', 'Lavender'];
            color = defaultColors[index % defaultColors.length];
          }

          const fullProduct = {
            name: item.name,
            code: `SAREE-DYNAMIC-${index + 1}`,
            brand: item.brand || 'E-Commerce',
            category: 'Saree',
            originalPrice: item.originalPrice || 3999,
            discountPercentage: item.discountPercentage || 15,
            description: {
              fabric: fabric,
              material: material,
              quality: 'Premium Quality Traditional Handwoven',
              weight: `${600 + (index % 5) * 50} grams`,
              color: color,
              design: design,
              pattern: pattern,
              sleeveType: 'Unstitched Blouse Piece included (80 cm)',
              neckType: 'Customizable by tailoring',
              occasion: occasion,
              washCare: 'Dry Clean Only',
            },
            sizes: ['M', 'L', 'XL'],
            stock: 10 + (index % 20),
            images: item.images,
            averageRating: item.averageRating || 4.4,
            numReviews: item.numReviews || 15
          };
          
          products.push(fullProduct);
        });
        console.log(`Added ${sareeData.length} dynamic Saree products to seeding list (Total products: ${products.length})`);
      } catch (err) {
        console.error('Error loading or parsing Saree products json:', err);
      }
    } else {
      console.log('No scraped Saree products json found, skipping dynamic Saree seeding.');
    }

    // Dynamically load and append scraped Kurti products
    const kurtiProductsPath = path.join(__dirname, 'kurti_products.json');
    if (fs.existsSync(kurtiProductsPath)) {
      try {
        console.log('Loading scraped Kurti products from json...');
        const kurtiData = JSON.parse(fs.readFileSync(kurtiProductsPath, 'utf8'));
        
        const kurtiFabrics = ['Cotton', 'Rayon', 'Crepe', 'Georgette', 'Anarkali Cotton', 'Silk Blend', 'Linen'];
        const kurtiDesigns = [
          'Floral Block Print',
          'Straight Fit Print with side slits',
          'Embroidery work on Yoke',
          'Elegant Gota Patti Border',
          'Traditional Bandhani Pattern',
          'Solid A-Line style with button accent'
        ];
        const kurtiPatterns = ['Straight Kurta', 'Anarkali Kurta', 'A-Line Kurti', 'Flared Kurta'];
        const kurtiOccasions = ['Daily Casual Wear', 'Festive / Puja Wear', 'Office / Formal Wear', 'Evening Outing'];

        kurtiData.forEach((item, index) => {
          const fabric = kurtiFabrics[index % kurtiFabrics.length];
          const design = kurtiDesigns[index % kurtiDesigns.length];
          const pattern = kurtiPatterns[index % kurtiPatterns.length];
          const occasion = kurtiOccasions[index % kurtiOccasions.length];
          
          let material = '100% Pure Premium Cotton';
          if (fabric === 'Rayon') material = 'Soft Breathable Liva Rayon';
          else if (fabric === 'Crepe') material = 'Lightweight American Crepe';
          else if (fabric === 'Georgette') material = 'Faux Georgette with inner lining';
          else if (fabric === 'Anarkali Cotton') material = 'Flared Mulmul Cotton';
          else if (fabric === 'Silk Blend') material = 'Art Silk Cotton blend';
          else if (fabric === 'Linen') material = 'Natural Linen Cotton';

          // Determine color based on title if possible
          let color = 'Multi-Color';
          const nameLower = item.name.toLowerCase();
          const colorsList = ['red', 'pink', 'blue', 'green', 'yellow', 'maroon', 'plum', 'black', 'white', 'beige', 'gold', 'lavender', 'purple', 'peach', 'orange', 'mustard'];
          for (const c of colorsList) {
            if (nameLower.includes(c)) {
              color = c.charAt(0).toUpperCase() + c.slice(1);
              break;
            }
          }
          if (color === 'Multi-Color') {
            const defaultColors = ['Mustard Yellow', 'Teal Blue', 'Pastel Pink', 'Deep Maroon', 'Olive Green', 'Peach Coral', 'Lavender'];
            color = defaultColors[index % defaultColors.length];
          }

          const fullProduct = {
            name: item.name,
            code: `KURTI-DYNAMIC-${index + 1}`,
            brand: item.brand || 'Jaipur Shringar',
            category: 'Kurti',
            originalPrice: item.originalPrice || 1499,
            discountPercentage: item.discountPercentage || 20,
            description: {
              fabric: fabric,
              material: material,
              quality: 'Premium Comfortable Daily Wear Kurti',
              weight: `${250 + (index % 5) * 30} grams`,
              color: color,
              design: design,
              pattern: pattern,
              sleeveType: '3/4 Sleeve',
              neckType: 'Round Neck',
              occasion: occasion,
              washCare: 'Machine Wash Gentle Cycle',
            },
            sizes: ['S', 'M', 'L', 'XL', 'XXL'],
            stock: 15 + (index % 25),
            images: item.images,
            averageRating: item.averageRating || 4.3,
            numReviews: item.numReviews || 12
          };
          
          products.push(fullProduct);
        });
        console.log(`Added ${kurtiData.length} dynamic Kurti products to seeding list (Total products: ${products.length})`);
      } catch (err) {
        console.error('Error loading or parsing Kurti products json:', err);
      }
    } else {
      console.log('No scraped Kurti products json found, skipping dynamic Kurti seeding.');
    }

    // Dynamically load and append scraped Western Dress products
    const westernProductsPath = path.join(__dirname, 'western_products.json');
    if (fs.existsSync(westernProductsPath)) {
      try {
        console.log('Loading scraped Western Dress products from json...');
        const westernData = JSON.parse(fs.readFileSync(westernProductsPath, 'utf8'));
        
        const westernFabrics = ['Crepe', 'Polyester', 'Georgette', 'Cotton Blend', 'Rayon', 'Lycra Knit', 'Satin'];
        const westernDesigns = [
          'Solid Bodycon Fit with back slit',
          'Floral Print A-line casual dress',
          'Sleek Wrap style evening dress',
          'Stylish Tiered design with ruffle detail',
          'Elegant Pleated work on bodice',
          'Minimalist Shift dress with pocket accents'
        ];
        const westernPatterns = ['Midi Dress', 'Maxi Dress', 'Bodycon Dress', 'Skater Dress', 'Shift Dress'];
        const westernOccasions = ['Cocktail / Evening Party', 'Casual Outing / Brunch', 'Office / Formal Wear', 'Festive Gathering'];

        westernData.forEach((item, index) => {
          const fabric = westernFabrics[index % westernFabrics.length];
          const design = westernDesigns[index % westernDesigns.length];
          const pattern = westernPatterns[index % westernPatterns.length];
          const occasion = westernOccasions[index % westernOccasions.length];
          
          let material = 'Premium Smooth Crepe Silk';
          if (fabric === 'Polyester') material = 'Polyester Elastane Blend';
          else if (fabric === 'Georgette') material = 'Flowy Faux Georgette with lining';
          else if (fabric === 'Cotton Blend') material = 'Soft Cotton Linen Blend';
          else if (fabric === 'Rayon') material = 'Viscose Rayon with soft feel';
          else if (fabric === 'Lycra Knit') material = 'Stretchable Lycra Knit';
          else if (fabric === 'Satin') material = 'Smooth Polyester Satin';

          // Determine color based on title if possible
          let color = 'Multi-Color';
          const nameLower = item.name.toLowerCase();
          const colorsList = ['red', 'pink', 'blue', 'green', 'yellow', 'maroon', 'plum', 'black', 'white', 'beige', 'gold', 'lavender', 'purple', 'peach', 'orange', 'navy'];
          for (const c of colorsList) {
            if (nameLower.includes(c)) {
              color = c.charAt(0).toUpperCase() + c.slice(1);
              break;
            }
          }
          if (color === 'Multi-Color') {
            const defaultColors = ['Midnight Black', 'Ruby Red', 'Navy Blue', 'Blush Pink', 'Emerald Green', 'Mustard Yellow', 'Beige Gold'];
            color = defaultColors[index % defaultColors.length];
          }

          const fullProduct = {
            name: item.name,
            code: `WESTERN-DYNAMIC-${index + 1}`,
            brand: item.brand || 'Zara Fashion Hub',
            category: 'Western Dress',
            originalPrice: item.originalPrice || 2499,
            discountPercentage: item.discountPercentage || 25,
            description: {
              fabric: fabric,
              material: material,
              quality: 'Modern Elegant Indo-Western Silhouette',
              weight: `${350 + (index % 5) * 50} grams`,
              color: color,
              design: design,
              pattern: pattern,
              sleeveType: index % 3 === 0 ? 'Sleeveless' : (index % 3 === 1 ? 'Half Sleeve' : 'Full Sleeve'),
              neckType: index % 3 === 0 ? 'V-Neck' : (index % 3 === 1 ? 'Round Neck' : 'Cowl Neck'),
              occasion: occasion,
              washCare: 'Hand Wash Cold Inside Out',
            },
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            stock: 8 + (index % 15),
            images: item.images,
            averageRating: item.averageRating || 4.5,
            numReviews: item.numReviews || 10
          };
          
          products.push(fullProduct);
        });
        console.log(`Added ${westernData.length} dynamic Western Dress products to seeding list (Total products: ${products.length})`);
      } catch (err) {
        console.error('Error loading or parsing Western Dress products json:', err);
      }
    } else {
      console.log('No scraped Western Dress products json found, skipping dynamic Western Dress seeding.');
    }

    // Dynamically load and append scraped Party Wear products
    const partywearProductsPath = path.join(__dirname, 'partywear_products.json');
    if (fs.existsSync(partywearProductsPath)) {
      try {
        console.log('Loading scraped Party Wear products from json...');
        const partywearData = JSON.parse(fs.readFileSync(partywearProductsPath, 'utf8'));
        
        const partyFabrics = ['Georgette', 'Silk Blend', 'Velvet', 'Net', 'Organza', 'Satin', 'Crepe'];
        const partyDesigns = [
          'Exquisite Floral Zari Embroidery with sequins',
          'Heavy Handcrafted Zardozi Handwork detailing',
          'Shimmering Sequin Glitter accents with gold lace',
          'Traditional Gota Patti Border embellishment',
          'Chikankari Thread work with mirror accents',
          'Glittering Foil Print and stone work'
        ];
        const partyPatterns = ['Anarkali Gown Set', 'Gown with Dupatta', 'Flared Party Gown', 'Lehenga Style Suit'];
        const partyOccasions = ['Wedding Reception', 'Festive Gathering / Diwali Party', 'Cocktail / Evening Party', 'Sangeet / Mehendi Ceremony'];

        partywearData.forEach((item, index) => {
          const fabric = partyFabrics[index % partyFabrics.length];
          const design = partyDesigns[index % partyDesigns.length];
          const pattern = partyPatterns[index % partyPatterns.length];
          const occasion = partyOccasions[index % partyOccasions.length];
          
          let material = 'Premium Georgette with Crepe lining';
          if (fabric === 'Silk Blend') material = 'Art Silk Satin blend';
          else if (fabric === 'Velvet') material = 'Heavy Winter Velvet 9000';
          else if (fabric === 'Net') material = 'Embroidered Net with soft inner lining';
          else if (fabric === 'Organza') material = 'Lustrous Organza with silk inner';
          else if (fabric === 'Satin') material = 'Shiny Polyester Satin';
          else if (fabric === 'Crepe') material = 'Lightweight American Crepe';

          // Determine color based on title if possible
          let color = 'Multi-Color';
          const nameLower = item.name.toLowerCase();
          const colorsList = ['red', 'pink', 'blue', 'green', 'yellow', 'maroon', 'plum', 'black', 'white', 'beige', 'gold', 'lavender', 'purple', 'peach', 'orange', 'navy'];
          for (const c of colorsList) {
            if (nameLower.includes(c)) {
              color = c.charAt(0).toUpperCase() + c.slice(1);
              break;
            }
          }
          if (color === 'Multi-Color') {
            const defaultColors = ['Crimson Red', 'Royal Blue', 'Deep Maroon', 'Pastel Pink', 'Emerald Green', 'Mustard Yellow', 'Beige Gold'];
            color = defaultColors[index % defaultColors.length];
          }

          const fullProduct = {
            name: item.name,
            code: `PARTY-DYNAMIC-${index + 1}`,
            brand: item.brand || 'Sabyasachi Dreams',
            category: 'Party Wear',
            originalPrice: item.originalPrice || 4999,
            discountPercentage: item.discountPercentage || 20,
            description: {
              fabric: fabric,
              material: material,
              quality: 'Premium Heavy Festive Party Wear',
              weight: `${800 + (index % 5) * 100} grams`,
              color: color,
              design: design,
              pattern: pattern,
              sleeveType: index % 3 === 0 ? 'Full Sleeve' : (index % 3 === 1 ? '3/4 Sleeve' : 'Half Sleeve'),
              neckType: index % 3 === 0 ? 'Round Neck' : (index % 3 === 1 ? 'Sweetheart Neck' : 'V-Neck'),
              occasion: occasion,
              washCare: 'Professional Dry Clean Only',
            },
            sizes: ['S', 'M', 'L', 'XL', 'XXL'],
            stock: 10 + (index % 20),
            images: item.images,
            averageRating: item.averageRating || 4.6,
            numReviews: item.numReviews || 15
          };
          
          products.push(fullProduct);
        });
        console.log(`Added ${partywearData.length} dynamic Party Wear products to seeding list (Total products: ${products.length})`);
      } catch (err) {
        console.error('Error loading or parsing Party Wear products json:', err);
      }
    } else {
      console.log('No scraped Party Wear products json found, skipping dynamic Party Wear seeding.');
    }

    // Dynamically load and append scraped Shirt products
    const shirtProductsPath = path.join(__dirname, 'shirt_products.json');
    if (fs.existsSync(shirtProductsPath)) {
      try {
        console.log('Loading scraped Shirt products from json...');
        const shirtData = JSON.parse(fs.readFileSync(shirtProductsPath, 'utf8'));
        
        const shirtFabrics = ['Cotton', 'Linen', 'Denim', 'Rayon', 'Oxford', 'Satin', 'Chambray'];
        const shirtDesigns = [
          'Solid Casual Shirt with chest pocket',
          'Classic Checked Button-down shirt',
          'Modern Slim-Fit Printed shirt',
          'Elegant Striped formal shirt',
          'Relaxed fit Cuban collar casual shirt',
          'Premium Mandarin collar shirt'
        ];
        const shirtPatterns = ['Casual Shirt', 'Formal Shirt', 'Slim Fit Shirt', 'Regular Fit Shirt', 'Overshirt'];
        const shirtOccasions = ['Casual Outing / Daily Wear', 'Office / Formal Wear', 'Evening Party / Dinner', 'Festive Celebration'];

        shirtData.forEach((item, index) => {
          const fabric = shirtFabrics[index % shirtFabrics.length];
          const design = shirtDesigns[index % shirtDesigns.length];
          const pattern = shirtPatterns[index % shirtPatterns.length];
          const occasion = shirtOccasions[index % shirtOccasions.length];
          
          let material = '100% Premium Cotton';
          if (fabric === 'Linen') material = 'Pure Breathable Linen';
          else if (fabric === 'Denim') material = 'Durable Lightweight Cotton Denim';
          else if (fabric === 'Rayon') material = 'Soft Drape Viscose Rayon';
          else if (fabric === 'Oxford') material = 'Classic Oxford Weave Cotton';
          else if (fabric === 'Satin') material = 'Smooth Lustrous Satin Silk Blend';
          else if (fabric === 'Chambray') material = 'Soft Chambray Plain Weave Cotton';

          // Determine color based on title if possible
          let color = 'Multi-Color';
          const nameLower = item.name.toLowerCase();
          const colorsList = ['red', 'pink', 'blue', 'green', 'yellow', 'maroon', 'plum', 'black', 'white', 'beige', 'gold', 'lavender', 'purple', 'peach', 'orange', 'navy', 'grey', 'gray', 'olive', 'khaki'];
          for (const c of colorsList) {
            if (nameLower.includes(c)) {
              color = c.charAt(0).toUpperCase() + c.slice(1);
              break;
            }
          }
          if (color === 'Multi-Color') {
            const defaultColors = ['Classic White', 'Sky Blue', 'Midnight Black', 'Olive Green', 'Navy Blue', 'Charcoal Grey', 'Beige Khaki'];
            color = defaultColors[index % defaultColors.length];
          }

          const fullProduct = {
            name: item.name,
            code: `SHIRT-DYNAMIC-${index + 1}`,
            brand: item.brand || 'Roadster',
            category: 'Men\'s Wear',
            subcategory: 'Shirts',
            originalPrice: item.originalPrice || 1499,
            discountPercentage: item.discountPercentage || 30,
            description: {
              fabric: fabric,
              material: material,
              quality: 'Premium Stitching & Comfort Fit',
              weight: `${180 + (index % 5) * 20} grams`,
              color: color,
              design: design,
              pattern: pattern,
              sleeveType: index % 3 === 0 ? 'Full Sleeve' : 'Half Sleeve',
              neckType: index % 3 === 0 ? 'Collar Neck' : (index % 3 === 1 ? 'Spread Collar' : 'Mandarin Collar'),
              occasion: occasion,
              washCare: 'Machine Wash Warm, Tumble Dry Low',
            },
            sizes: ['S', 'M', 'L', 'XL', 'XXL'],
            stock: 12 + (index % 18),
            images: item.images,
            averageRating: item.averageRating || 4.2,
            numReviews: item.numReviews || 18
          };
          
          products.push(fullProduct);
        });
        console.log(`Added ${shirtData.length} dynamic Shirt products to seeding list (Total products: ${products.length})`);
      } catch (err) {
        console.error('Error loading or parsing Shirt products json:', err);
      }
    } else {
      console.log('No scraped Shirt products json found, skipping dynamic Shirt seeding.');
    }

    // Dynamically load and append scraped T-Shirt products
    const tshirtProductsPath = path.join(__dirname, 'tshirt_products.json');
    if (fs.existsSync(tshirtProductsPath)) {
      try {
        console.log('Loading scraped T-Shirt products from json...');
        const tshirtData = JSON.parse(fs.readFileSync(tshirtProductsPath, 'utf8'));
        
        const tshirtFabrics = ['Cotton', 'Polyester Blend', 'Pique Cotton', 'Dry-Fit Polyester', 'Organic Cotton', 'Cotton Lycra'];
        const tshirtDesigns = [
          'Solid Plain Crew Neck T-Shirt',
          'Classic Striped Polo T-Shirt',
          'Graphic Printed Casual T-Shirt',
          'Sleek V-neck Slim Fit T-Shirt',
          'Henley Neck Long Sleeve T-Shirt',
          'Sporty Dry-Fit Activewear T-Shirt'
        ];
        const tshirtPatterns = ['Casual T-Shirt', 'Polo T-Shirt', 'Activewear T-Shirt', 'Graphic Tee', 'Oversized Tee'];
        const tshirtOccasions = ['Casual Outing / Daily Wear', 'Sport / Activewear', 'Brunch / Weekend Wear', 'Lounge / Home Wear'];

        tshirtData.forEach((item, index) => {
          const fabric = tshirtFabrics[index % tshirtFabrics.length];
          const design = tshirtDesigns[index % tshirtDesigns.length];
          const pattern = tshirtPatterns[index % tshirtPatterns.length];
          const occasion = tshirtOccasions[index % tshirtOccasions.length];
          
          let material = '100% Premium Combed Cotton';
          if (fabric === 'Polyester Blend') material = '60% Cotton, 40% Polyester Blend';
          else if (fabric === 'Pique Cotton') material = 'Heavyweight Pique Knit Cotton';
          else if (fabric === 'Dry-Fit Polyester') material = 'Moisture-Wicking Dry-Fit Polyester';
          else if (fabric === 'Organic Cotton') material = 'Eco-Friendly 100% Organic Cotton';
          else if (fabric === 'Cotton Lycra') material = '95% Cotton, 5% Lycra Stretchable Blend';

          // Determine color based on title if possible
          let color = 'Multi-Color';
          const nameLower = item.name.toLowerCase();
          const colorsList = ['red', 'pink', 'blue', 'green', 'yellow', 'maroon', 'plum', 'black', 'white', 'beige', 'gold', 'lavender', 'purple', 'peach', 'orange', 'navy', 'grey', 'gray', 'olive', 'khaki'];
          for (const c of colorsList) {
            if (nameLower.includes(c)) {
              color = c.charAt(0).toUpperCase() + c.slice(1);
              break;
            }
          }
          if (color === 'Multi-Color') {
            const defaultColors = ['Classic Black', 'Navy Blue', 'Heather Grey', 'Olive Green', 'Crimson Red', 'Mustard Yellow', 'Pure White'];
            color = defaultColors[index % defaultColors.length];
          }

          const fullProduct = {
            name: item.name,
            code: `TSHIRT-DYNAMIC-${index + 1}`,
            brand: item.brand || 'Puma',
            category: 'Men\'s Wear',
            subcategory: 'T-Shirts',
            originalPrice: item.originalPrice || 899,
            discountPercentage: item.discountPercentage || 35,
            description: {
              fabric: fabric,
              material: material,
              quality: 'Soft Breathable & Double-Stitched Hem',
              weight: `${140 + (index % 5) * 15} grams`,
              color: color,
              design: design,
              pattern: pattern,
              sleeveType: index % 4 === 0 ? 'Full Sleeve' : 'Half Sleeve',
              neckType: index % 3 === 0 ? 'Round Neck' : (index % 3 === 1 ? 'Polo Collar' : 'V-Neck'),
              occasion: occasion,
              washCare: 'Machine Wash Cold, Do Not Iron On Print',
            },
            sizes: ['S', 'M', 'L', 'XL', 'XXL'],
            stock: 15 + (index % 25),
            images: item.images,
            averageRating: item.averageRating || 4.3,
            numReviews: item.numReviews || 22
          };
          
          products.push(fullProduct);
        });
        console.log(`Added ${tshirtData.length} dynamic T-Shirt products to seeding list (Total products: ${products.length})`);
      } catch (err) {
        console.error('Error loading or parsing T-Shirt products json:', err);
      }
    } else {
      console.log('No scraped T-Shirt products json found, skipping dynamic T-Shirt seeding.');
    }

    // Dynamically load and append scraped Kurta products
    const kurtaProductsPath = path.join(__dirname, 'kurta_products.json');
    if (fs.existsSync(kurtaProductsPath)) {
      try {
        console.log('Loading scraped Kurta products from json...');
        const kurtaData = JSON.parse(fs.readFileSync(kurtaProductsPath, 'utf8'));
        
        const kurtaFabrics = ['Cotton', 'Linen', 'Silk Blend', 'Cotton Blend', 'Rayon', 'Khadi'];
        const kurtaDesigns = [
          'Solid Straight Kurta with pocket',
          'Classic Embroidered Mandarin collar kurta',
          'Printed Casual Short Kurta',
          'Traditional Jacquard Weave kurta',
          'Pathani Style Long Kurta',
          'Asymmetric Fusion wear kurta'
        ];
        const kurtaPatterns = ['Straight Kurta', 'Short Kurta', 'Pathani Kurta', 'A-Line Kurta', 'Sherwani Style Kurta'];
        const kurtaOccasions = ['Festive Celebration', 'Casual Outing / Daily Wear', 'Wedding / Puja Ceremony', 'Formal / Office Wear'];

        kurtaData.forEach((item, index) => {
          const fabric = kurtaFabrics[index % kurtaFabrics.length];
          const design = kurtaDesigns[index % kurtaDesigns.length];
          const pattern = kurtaPatterns[index % kurtaPatterns.length];
          const occasion = kurtaOccasions[index % kurtaOccasions.length];
          
          let material = '100% Premium Cotton';
          if (fabric === 'Linen') material = 'Pure Breathable Linen';
          else if (fabric === 'Silk Blend') material = 'Art Silk Polyester Cotton Blend';
          else if (fabric === 'Cotton Blend') material = 'Soft Cotton Linen Blend';
          else if (fabric === 'Rayon') material = 'Soft Drape Viscose Rayon';
          else if (fabric === 'Khadi') material = 'Handspun Traditional Khadi Cotton';

          // Determine color based on title if possible
          let color = 'Multi-Color';
          const nameLower = item.name.toLowerCase();
          const colorsList = ['red', 'pink', 'blue', 'green', 'yellow', 'maroon', 'plum', 'black', 'white', 'beige', 'gold', 'lavender', 'purple', 'peach', 'orange', 'navy', 'grey', 'gray', 'olive', 'khaki', 'cream', 'mustard', 'saffron'];
          for (const c of colorsList) {
            if (nameLower.includes(c)) {
              color = c.charAt(0).toUpperCase() + c.slice(1);
              break;
            }
          }
          if (color === 'Multi-Color') {
            const defaultColors = ['Saffron Orange', 'Mustard Yellow', 'Royal Blue', 'Olive Green', 'Cream White', 'Maroon Red', 'Beige Gold'];
            color = defaultColors[index % defaultColors.length];
          }

          const fullProduct = {
            name: item.name,
            code: `KURTA-DYNAMIC-${index + 1}`,
            brand: item.brand || 'Manyavar',
            category: 'Men\'s Wear',
            subcategory: 'Kurtas',
            originalPrice: item.originalPrice || 1499,
            discountPercentage: item.discountPercentage || 25,
            description: {
              fabric: fabric,
              material: material,
              quality: 'Premium Ethnic Fitting & Comfortable Weave',
              weight: `${220 + (index % 5) * 30} grams`,
              color: color,
              design: design,
              pattern: pattern,
              sleeveType: index % 4 === 0 ? '3/4 Sleeve' : 'Full Sleeve',
              neckType: index % 3 === 0 ? 'Mandarin Collar' : (index % 3 === 1 ? 'Round Neck' : 'V-Neck with collar'),
              occasion: occasion,
              washCare: 'Hand Wash Cold or Dry Clean Recommended',
            },
            sizes: ['S', 'M', 'L', 'XL', 'XXL'],
            stock: 10 + (index % 20),
            images: item.images,
            averageRating: item.averageRating || 4.4,
            numReviews: item.numReviews || 15
          };
          
          products.push(fullProduct);
        });
        console.log(`Added ${kurtaData.length} dynamic Kurta products to seeding list (Total products: ${products.length})`);
      } catch (err) {
        console.error('Error loading or parsing Kurta products json:', err);
      }
    } else {
      console.log('No scraped Kurta products json found, skipping dynamic Kurta seeding.');
    }

    // Dynamically load and append scraped Jeans products
    const jeansProductsPath = path.join(__dirname, 'jeans_products.json');
    if (fs.existsSync(jeansProductsPath)) {
      try {
        console.log('Loading scraped Jeans products from json...');
        const jeansData = JSON.parse(fs.readFileSync(jeansProductsPath, 'utf8'));
        
        const jeansFabrics = ['Denim', 'Stretch Denim', 'Cotton Denim', 'Polyester Blend Denim', 'Rigid Cotton Denim'];
        const jeansDesigns = [
          'Classic Straight Fit 5-Pocket Jeans',
          'Sleek Slim Fit Stretchable Jeans',
          'Modern Skinny Fit Denim Jeans',
          'Relaxed Fit Tapered Leg Jeans',
          'Stylish Bootcut Casual Jeans',
          'Vintage Distressed Faded Jeans'
        ];
        const jeansPatterns = ['Solid Denim', 'Faded Denim', 'Lightly Washed Denim', 'Distressed Denim', 'Raw Denim'];
        const jeansOccasions = ['Casual Outing / Daily Wear', 'Weekend Wear / Brunch', 'Evening Party / Hangout', 'Semi-Formal / Creative Office'];

        jeansData.forEach((item, index) => {
          const fabric = jeansFabrics[index % jeansFabrics.length];
          const design = jeansDesigns[index % jeansDesigns.length];
          const pattern = jeansPatterns[index % jeansPatterns.length];
          const occasion = jeansOccasions[index % jeansOccasions.length];
          
          let material = '100% Premium Cotton Denim';
          if (fabric === 'Stretch Denim') material = '98% Cotton, 2% Elastane Blend';
          else if (fabric === 'Polyester Blend Denim') material = '70% Cotton, 28% Polyester, 2% Spandex Blend';
          else if (fabric === 'Cotton Denim') material = 'Soft Breathable Pure Cotton Denim';
          else if (fabric === 'Rigid Cotton Denim') material = 'Heavyweight Durable 100% Cotton Denim';

          // Determine color based on title if possible
          let color = 'Multi-Color';
          const nameLower = item.name.toLowerCase();
          const colorsList = ['blue', 'indigo', 'black', 'grey', 'gray', 'charcoal', 'light blue', 'dark blue', 'sky blue', 'navy', 'white', 'olive', 'khaki'];
          for (const c of colorsList) {
            if (nameLower.includes(c)) {
              color = c.charAt(0).toUpperCase() + c.slice(1);
              break;
            }
          }
          if (color === 'Multi-Color') {
            const defaultColors = ['Classic Indigo', 'Midnight Black', 'Dark Blue', 'Stone Wash Blue', 'Light Indigo', 'Charcoal Grey', 'Vintage Blue'];
            color = defaultColors[index % defaultColors.length];
          }

          const fullProduct = {
            name: item.name,
            code: `JEANS-DYNAMIC-${index + 1}`,
            brand: item.brand || 'Levi\'s',
            category: 'Men\'s Wear',
            subcategory: 'Jeans',
            originalPrice: item.originalPrice || 2499,
            discountPercentage: item.discountPercentage || 30,
            description: {
              fabric: fabric,
              material: material,
              quality: 'Durable Stitching & High-Quality Metal Hardware',
              weight: `${450 + (index % 5) * 50} grams`,
              color: color,
              design: design,
              pattern: pattern,
              sleeveType: 'Not Applicable',
              neckType: 'Not Applicable',
              occasion: occasion,
              washCare: 'Machine Wash Cold Inside Out, Color May Bleed',
            },
            sizes: ['S', 'M', 'L', 'XL', 'XXL'],
            stock: 10 + (index % 22),
            images: item.images,
            averageRating: item.averageRating || 4.3,
            numReviews: item.numReviews || 25
          };
          
          products.push(fullProduct);
        });
        console.log(`Added ${jeansData.length} dynamic Jeans products to seeding list (Total products: ${products.length})`);
      } catch (err) {
        console.error('Error loading or parsing Jeans products json:', err);
      }
    } else {
      console.log('No scraped Jeans products json found, skipping dynamic Jeans seeding.');
    }

    // Dynamically load and append scraped Nightwear products
    const nightwearProductsPath = path.join(__dirname, 'nightwear_products.json');
    if (fs.existsSync(nightwearProductsPath)) {
      try {
        console.log('Loading scraped Nightwear products from json...');
        const nightwearData = JSON.parse(fs.readFileSync(nightwearProductsPath, 'utf8'));
        
        const nightwearFabrics = ['Cotton Pajamas', 'Satin Nightwear', 'Flannel Pajamas', 'Lounge Cotton Blend', 'Modal Pajamas', 'Fleece Pajamas'];
        const nightwearDesigns = [
          'Classic Button-down Pyjama Set',
          'Comfortable Lounge T-shirt and Pyjama Set',
          'Soft Pajama Pants with drawstring',
          'Premium Solid Satin Night Suit',
          'Cozy Checked Flannel Nightwear',
          'Lightweight Summer Sleepwear Shorts Set'
        ];
        const nightwearPatterns = ['Pajama Set', 'Night Suit', 'Lounge Pants', 'Sleepwear Shorts', 'Sleep Lounge Set'];
        const nightwearOccasions = ['Nightwear / Sleepwear', 'Lounge / Relaxation', 'Weekend Sleepwear', 'Work From Home Comfortable Wear'];

        nightwearData.forEach((item, index) => {
          const fabric = nightwearFabrics[index % nightwearFabrics.length];
          const design = nightwearDesigns[index % nightwearDesigns.length];
          const pattern = nightwearPatterns[index % nightwearPatterns.length];
          const occasion = nightwearOccasions[index % nightwearOccasions.length];
          
          let material = '100% Breathable Soft Cotton';
          if (fabric === 'Satin Nightwear') material = 'Polyester Satin Weave with silk feel';
          else if (fabric === 'Flannel Pajamas') material = 'Warm Heavyweight Brushed Cotton Flannel';
          else if (fabric === 'Lounge Cotton Blend') material = '60% Cotton, 40% Polyester Lounge Blend';
          else if (fabric === 'Modal Pajamas') material = 'Ultra Soft Natural Modal Fiber Pajama';
          else if (fabric === 'Fleece Pajamas') material = 'Cozy Polyester Fleece Sleepwear';

          // Determine color based on title if possible
          let color = 'Multi-Color';
          const nameLower = item.name.toLowerCase();
          const colorsList = ['blue', 'navy', 'black', 'grey', 'gray', 'red', 'maroon', 'green', 'olive', 'plaid', 'checks', 'white'];
          for (const c of colorsList) {
            if (nameLower.includes(c)) {
              color = c.charAt(0).toUpperCase() + c.slice(1);
              break;
            }
          }
          if (color === 'Multi-Color') {
            const defaultColors = ['Navy Plaid', 'Charcoal Grey', 'Midnight Black', 'Maroon Checks', 'Royal Blue', 'Forest Green', 'Slate Blue'];
            color = defaultColors[index % defaultColors.length];
          }

          const fullProduct = {
            name: item.name,
            code: `NIGHTWEAR-DYNAMIC-${index + 1}`,
            brand: item.brand || 'Jockey',
            category: 'Men\'s Wear',
            subcategory: 'Nightwear',
            originalPrice: item.originalPrice || 1499,
            discountPercentage: item.discountPercentage || 25,
            description: {
              fabric: fabric,
              material: material,
              quality: 'Skin-Friendly Soft Texture & Elasticized Waist',
              weight: `${250 + (index % 5) * 40} grams`,
              color: color,
              design: design,
              pattern: pattern,
              sleeveType: index % 3 === 0 ? 'Full Sleeve' : 'Half Sleeve',
              neckType: index % 3 === 0 ? 'Collar Neck' : (index % 3 === 1 ? 'Round Neck' : 'V-Neck'),
              occasion: occasion,
              washCare: 'Machine Wash Warm Inside Out, Do Not Bleach',
            },
            sizes: ['S', 'M', 'L', 'XL', 'XXL'],
            stock: 12 + (index % 20),
            images: item.images,
            averageRating: item.averageRating || 4.4,
            numReviews: item.numReviews || 16
          };
          
          products.push(fullProduct);
        });
        console.log(`Added ${nightwearData.length} dynamic Nightwear products to seeding list (Total products: ${products.length})`);
      } catch (err) {
        console.error('Error loading or parsing Nightwear products json:', err);
      }
    } else {
      console.log('No scraped Nightwear products json found, skipping dynamic Nightwear seeding.');
    }

    // Dynamically load and append scraped Kids Wear products
    const kidsProductsPath = path.join(__dirname, 'kids_products.json');
    if (fs.existsSync(kidsProductsPath)) {
      try {
        console.log('Loading scraped Kids Wear products from json...');
        const kidsData = JSON.parse(fs.readFileSync(kidsProductsPath, 'utf8'));
        
        const kidsFabrics = ['100% Cotton', 'Organic Cotton', 'Hosiery Cotton', 'Polyester Blend', 'Soft Denim', 'Fleece'];
        const kidsDesigns = [
          'Unisex Soft Cotton Printed Bodysuits',
          'Classic Checked Cotton Shirt & Shorts Set',
          'Cute Animal Graphic Printed T-shirt',
          'Fleece Sweatshirt & Jogger Set',
          'Lightweight Denim Dungaree Outfit',
          'Premium Party wear frock with lace trim'
        ];
        const kidsPatterns = ['Bodysuit Set', 'Shirt & Shorts Set', 'Graphic Tee', 'Sweatshirt Set', 'Dungaree Set', 'Frock'];
        const kidsOccasions = ['Playwear / Casual Wear', 'Active / Outdoor Wear', 'Birthday Party / Celebration', 'Sleepwear / Comfort Wear'];

        kidsData.forEach((item, index) => {
          const fabric = kidsFabrics[index % kidsFabrics.length];
          const design = kidsDesigns[index % kidsDesigns.length];
          const pattern = kidsPatterns[index % kidsPatterns.length];
          const occasion = kidsOccasions[index % kidsOccasions.length];
          
          let material = '100% Breathable Hypoallergenic Cotton';
          if (fabric === 'Organic Cotton') material = 'Eco-Friendly Certified Organic Cotton';
          else if (fabric === 'Hosiery Cotton') material = 'Soft Interlock Stretchable Hosiery Cotton';
          else if (fabric === 'Polyester Blend') material = '60% Cotton, 40% Polyester Soft Blend';
          else if (fabric === 'Soft Denim') material = 'Ultra-Soft Lightweight Denim Cotton';
          else if (fabric === 'Fleece') material = 'Warm & Soft Polyester Fleece';

          // Determine color based on title if possible
          let color = 'Multi-Color';
          const nameLower = item.name.toLowerCase();
          const colorsList = ['blue', 'pink', 'red', 'yellow', 'green', 'orange', 'white', 'grey', 'gray', 'purple', 'black', 'navy', 'peach'];
          for (const c of colorsList) {
            if (nameLower.includes(c)) {
              color = c.charAt(0).toUpperCase() + c.slice(1);
              break;
            }
          }
          if (color === 'Multi-Color') {
            const defaultColors = ['Pastel Pink', 'Sky Blue', 'Lemon Yellow', 'Mint Green', 'Peach Coral', 'Heather Grey', 'Cherry Red'];
            color = defaultColors[index % defaultColors.length];
          }

          const fullProduct = {
            name: item.name,
            code: `KIDS-DYNAMIC-${index + 1}`,
            brand: item.brand || 'Nishi Kids',
            category: 'Kids Wear',
            originalPrice: item.originalPrice || 899,
            discountPercentage: item.discountPercentage || 20,
            description: {
              fabric: fabric,
              material: material,
              quality: 'Baby-Safe Flatlock Seams & Tagless Design',
              weight: `${120 + (index % 5) * 20} grams`,
              color: color,
              design: design,
              pattern: pattern,
              sleeveType: index % 3 === 0 ? 'Short Sleeve' : (index % 3 === 1 ? 'Full Sleeve' : 'Sleeveless'),
              neckType: index % 3 === 0 ? 'Round Neck' : (index % 3 === 1 ? 'Envelope Neck' : 'Collar Neck'),
              occasion: occasion,
              washCare: 'Machine Wash Cold, Gentle Cycle, Low Tumble Dry',
            },
            sizes: ['S', 'M', 'L'],
            stock: 15 + (index % 20),
            images: item.images,
            averageRating: item.averageRating || 4.4,
            numReviews: item.numReviews || 12
          };
          
          products.push(fullProduct);
        });
        console.log(`Added ${kidsData.length} dynamic Kids Wear products to seeding list (Total products: ${products.length})`);
      } catch (err) {
        console.error('Error loading or parsing Kids Wear products json:', err);
      }
    } else {
      console.log('No scraped Kids Wear products json found, skipping dynamic Kids Wear seeding.');
    }

    const insertedProducts = [];
    for (const pData of products) {
      const p = await Product.create(pData);
      insertedProducts.push(p);
    }
    console.log('Products seeded.');

    // 5. Seed Reviews
    for (const prod of insertedProducts) {
      await Review.create({
        user: regularUser._id,
        userName: regularUser.name,
        product: prod._id,
        rating: Math.floor(Math.random() * 2) + 4, // 4 or 5 rating
        comment: `Excellent quality. The ${prod.description.fabric} fabric feels super premium! Highly recommended purchase.`,
      });
    }

    console.log('Reviews seeded, product average ratings adjusted.');

    if (shouldCloseConnection) {
      console.log('Database Seeding Successful! Closing connection.');
      await mongoose.connection.close();
    } else {
      console.log('Database Seeding Successful! Connection kept open.');
    }
  } catch (error) {
    console.error('Seeder Error:', error);
    if (shouldCloseConnection) process.exit(1);
  }
};

if (require.main === module) {
  seedData();
}

module.exports = seedData;
