const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');

dotenv.config();

async function seedDatabase() {
  try {
    await connectDB();

    // Clear existing sample data
    await Claim.deleteMany({});
    await Item.deleteMany({});
    await User.deleteMany({});

    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const studentPassword = await bcrypt.hash('student123', salt);

    // Create sample users
    const adminUser = await User.create({
      name: 'Campus Admin',
      email: 'admin@saiuniversity.edu.in',
      password: adminPassword,
      studentId: 'ADMIN-001',
      phone: '9876543210',
      role: 'admin'
    });

    const studentOne = await User.create({
      name: 'Madan Kumar',
      email: 'madan@saiuniversity.edu.in',
      password: studentPassword,
      studentId: 'SU2025CS042',
      phone: '9876501234',
      role: 'student'
    });

    const studentTwo = await User.create({
      name: 'Ananya Reddy',
      email: 'ananya@saiuniversity.edu.in',
      password: studentPassword,
      studentId: 'SU2025CS089',
      phone: '9876505678',
      role: 'student'
    });

    // 12 Sample Campus Items (Meets "at least 10 sample item records" requirement)
    const sampleItems = [
      {
        title: 'Casio Scientific Calculator fx-991EX',
        type: 'Lost',
        category: 'Electronics',
        description: 'Black Casio scientific calculator with a small blue sticker on the back cover.',
        location: 'Academic Block A',
        date: new Date('2026-11-24'),
        status: 'Open',
        reportedBy: studentOne._id
      },
      {
        title: 'Student ID Card - School of Computing',
        type: 'Found',
        category: 'ID Cards',
        description: 'Found a Sai University student ID card with a navy blue lanyard near the reading tables.',
        location: 'Central Library',
        date: new Date('2026-11-25'),
        status: 'Open',
        reportedBy: studentTwo._id
      },
      {
        title: 'Black HP Laptop Charger 65W',
        type: 'Found',
        category: 'Electronics',
        description: 'Left plugged into the wall socket near row 3 in the programming lab.',
        location: 'Computer Lab',
        date: new Date('2026-11-25'),
        status: 'Open',
        reportedBy: studentOne._id
      },
      {
        title: 'Blue Wildcraft Backpack',
        type: 'Lost',
        category: 'Bags & Wallets',
        description: 'Navy blue backpack containing a Web Technology notebook and a silver water bottle.',
        location: 'Campus Cafeteria',
        date: new Date('2026-11-23'),
        status: 'Open',
        reportedBy: studentTwo._id
      },
      {
        title: 'Hostel Room Key with Red Keychain',
        type: 'Found',
        category: 'Keys',
        description: 'Single brass key attached to a red rubber keychain found on the walkway.',
        location: 'Hostel Block',
        date: new Date('2026-11-26'),
        status: 'Claimed',
        reportedBy: adminUser._id
      },
      {
        title: 'Data Structures & Algorithms Textbook',
        type: 'Lost',
        category: 'Books & Notes',
        description: 'Paperback textbook with yellow sticky notes on chapter 4 and 5.',
        location: 'Central Library',
        date: new Date('2026-11-22'),
        status: 'Open',
        reportedBy: studentOne._id
      },
      {
        title: 'Boat Wireless Earbuds Case',
        type: 'Found',
        category: 'Electronics',
        description: 'Matte black charging case found under the front-row seats after the seminar.',
        location: 'Main Auditorium',
        date: new Date('2026-11-26'),
        status: 'Open',
        reportedBy: studentTwo._id
      },
      {
        title: 'Brown Leather Wallet',
        type: 'Lost',
        category: 'Bags & Wallets',
        description: 'Slim brown wallet containing bus pass and campus mess card.',
        location: 'Sports Complex',
        date: new Date('2026-11-21'),
        status: 'Resolved',
        reportedBy: studentOne._id
      },
      {
        title: 'Silver Analog Wristwatch',
        type: 'Found',
        category: 'Accessories',
        description: 'Found near the basketball court benches during evening practice.',
        location: 'Sports Complex',
        date: new Date('2026-11-24'),
        status: 'Open',
        reportedBy: studentTwo._id
      },
      {
        title: 'SanDisk 64GB USB Flash Drive',
        type: 'Lost',
        category: 'Electronics',
        description: 'Red and black slider pen drive containing lab assignment files.',
        location: 'Computer Lab',
        date: new Date('2026-11-27'),
        status: 'Open',
        reportedBy: studentOne._id
      },
      {
        title: 'Spiral Bound Cybersecurity Notes',
        type: 'Found',
        category: 'Books & Notes',
        description: 'Green cover notebook with handwritten Linux and networking notes.',
        location: 'Academic Block B',
        date: new Date('2026-11-25'),
        status: 'Open',
        reportedBy: adminUser._id
      },
      {
        title: 'Black Eyeglasses in Hard Case',
        type: 'Found',
        category: 'Accessories',
        description: 'Rectangular black frame glasses inside a grey hard case left on a table.',
        location: 'Campus Cafeteria',
        date: new Date('2026-11-27'),
        status: 'Open',
        reportedBy: studentTwo._id
      }
    ];

    const createdItems = await Item.insertMany(sampleItems);

    // Create 2 sample claims
    await Claim.create([
      {
        item: createdItems[1]._id,
        claimant: studentOne._id,
        proofDescription: 'My roll number SU2025CS042 is printed on the card with a blue lanyard.',
        contactInfo: 'madan@saiuniversity.edu.in / 9876501234',
        status: 'Pending'
      },
      {
        item: createdItems[4]._id,
        claimant: studentTwo._id,
        proofDescription: 'Room number 204 is engraved on the brass key and the red keychain has a small crack.',
        contactInfo: 'ananya@saiuniversity.edu.in / 9876505678',
        status: 'Approved',
        adminNote: 'Verified with hostel warden.'
      }
    ]);

    console.log('Database seeded successfully with 3 users, 12 items, and 2 claims!');
    console.log('Admin Login: admin@saiuniversity.edu.in / admin123');
    console.log('Student Login: madan@saiuniversity.edu.in / student123');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
}

seedDatabase();
