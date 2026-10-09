import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/schemeai';

async function viewDatabase() {
  try {
    console.log(`\n🔍 Connecting to MongoDB: ${MONGO_URI}...`);
    try {
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 4000 });
    } catch {
      await mongoose.connect('mongodb://127.0.0.1:27017/schemeai', { serverSelectionTimeoutMS: 4000 });
    }
    console.log('✅ Connected successfully to MongoDB!\n');

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log('📦 Collections in database:');
    collections.forEach((c) => console.log(`   - ${c.name}`));

    // 1. Inspect 'users' collection
    const users = await db.collection('users').find({}).toArray();
    console.log(`\n👥 [Collection: users] Total Registered Users: ${users.length}\n`);

    if (users.length === 0) {
      console.log('   (No users found in users collection yet)\n');
    } else {
      users.forEach((u, i) => {
        console.log(`----------------------------------------------------`);
        console.log(`[User #${i + 1}] ID: ${u._id}`);
        console.log(` Email: ${u.email}`);
        console.log(` Name: ${u.name || '(Not set)'}`);
        console.log(` Created At: ${u.createdAt}`);
      });
      console.log(`----------------------------------------------------\n`);
    }

    // 2. Inspect 'profile' collection
    const profiles = await db.collection('profile').find({}).toArray();
    console.log(`\n📋 [Collection: profile] Total Saved Profiles: ${profiles.length}\n`);

    if (profiles.length === 0) {
      console.log('   (No profiles saved in profile collection yet. Save your profile in the app to see it here.)\n');
    } else {
      profiles.forEach((p, i) => {
        console.log(`====================================================`);
        console.log(`[Profile #${i + 1}] Document ID: ${p._id}`);
        console.log(` User Email: ${p.email}`);
        console.log(` Full Name: ${p.name || '(Not set)'}`);
        console.log(` State: ${p.state || '(Not set)'} | District: ${p.district || '(Not set)'}`);
        console.log(` Age: ${p.age ?? '(Not set)'} | Gender: ${p.gender || '(Not set)'}`);
        console.log(` Income: ₹${p.annualIncomeLakh ?? 0} Lakhs | Category: ${p.category || '(Not set)'}`);
        console.log(` Occupation: ${p.occupation || '(Not set)'} | Education: ${p.education || '(Not set)'}`);
        console.log(` Disability (PwD): ${p.disability ? 'Yes' : 'No'} | Minority: ${p.minority ? 'Yes' : 'No'}`);
        console.log(` Phone: ${p.phone || '(Not set)'} | Pincode: ${p.pincode || '(Not set)'}`);
        console.log(` Last Updated: ${p.updatedAt}`);
        console.log(` Full Profile Data:`);
        console.table(p);
      });
      console.log(`====================================================\n`);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ MongoDB inspection failed:', err.message);
    process.exit(1);
  }
}

viewDatabase();
