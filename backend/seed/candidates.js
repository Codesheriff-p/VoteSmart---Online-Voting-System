const mongoose = require('mongoose');
const Candidate = require('../models/Candidate');
require('dotenv').config();

const candidates = [
    {
        name: "Dr. Sarah Johnson",
        department: "Computer Science",
        position: "President",
        imageUrl: "https://randomuser.me/api/portraits/women/68.jpg",
        manifesto: "Digital transformation, student welfare, and academic excellence"
    },
    {
        name: "Prof. Michael Chen",
        department: "Business Administration",
        position: "President",
        imageUrl: "https://randomuser.me/api/portraits/men/32.jpg",
        manifesto: "Financial transparency, career opportunities, and campus development"
    },
    {
        name: "Dr. Emily Rodriguez",
        department: "Political Science",
        position: "Vice President",
        imageUrl: "https://randomuser.me/api/portraits/women/45.jpg",
        manifesto: "Student rights, diversity inclusion, and mental health awareness"
    },
    {
        name: "Prof. James Wilson",
        department: "Engineering",
        position: "Vice President",
        imageUrl: "https://randomuser.me/api/portraits/men/52.jpg",
        manifesto: "Infrastructure improvement, tech innovation, and sports development"
    },
    {
        name: "Dr. Lisa Thompson",
        department: "Communications",
        position: "Secretary",
        imageUrl: "https://randomuser.me/api/portraits/women/89.jpg",
        manifesto: "Effective communication, event coordination, and record transparency"
    },
    {
        name: "Prof. David Kim",
        department: "Information Technology",
        position: "Secretary",
        imageUrl: "https://randomuser.me/api/portraits/men/75.jpg",
        manifesto: "Digital record keeping, efficient documentation, and student feedback"
    },
    {
        name: "Dr. Maria Garcia",
        department: "Finance",
        position: "Treasurer",
        imageUrl: "https://randomuser.me/api/portraits/women/23.jpg",
        manifesto: "Budget accountability, fund allocation, and financial literacy"
    },
    {
        name: "Prof. Robert Brown",
        department: "Economics",
        position: "Treasurer",
        imageUrl: "https://randomuser.me/api/portraits/men/41.jpg",
        manifesto: "Resource optimization, scholarship programs, and cost reduction"
    }
];

async function seed() {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/voting_system';

        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing candidates
        await Candidate.deleteMany();
        console.log('✅ Cleared existing candidates');

        // Insert new candidates
        await Candidate.insertMany(candidates);
        console.log(`✅ Seeded ${candidates.length} candidates successfully!`);

        // Show inserted data
        const inserted = await Candidate.find();
        console.log('📊 Candidates in database:');
        inserted.forEach(c => {
            console.log(`   - ${c.name} (${c.position}): ${c.department}`);
        });

        process.exit();
    } catch (error) {
        console.error('❌ Seeding error:', error);
        process.exit(1);
    }
}

seed();