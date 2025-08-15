const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed process...');

  // Clear existing data
  await prisma.review.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.service.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('🧹 Cleared existing data');

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 12);

  const freelancer1 = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john.freelancer@example.com',
      password: hashedPassword,
      role: 'freelancer'
    }
  });

  const freelancer2 = await prisma.user.create({
    data: {
      name: 'Jane Smith',
      email: 'jane.freelancer@example.com',
      password: hashedPassword,
      role: 'freelancer'
    }
  });

  const client1 = await prisma.user.create({
    data: {
      name: 'Alice Johnson',
      email: 'alice.client@example.com',
      password: hashedPassword,
      role: 'client'
    }
  });

  const client2 = await prisma.user.create({
    data: {
      name: 'Bob Wilson',
      email: 'bob.client@example.com',
      password: hashedPassword,
      role: 'client'
    }
  });

  console.log('👥 Created users');

  // Create services
  const service1 = await prisma.service.create({
    data: {
      title: 'Professional Logo Design',
      description: 'I will create a modern and professional logo for your business. Includes 3 concepts, unlimited revisions, and final files in all formats.',
      price: 50.00,
      freelancerId: freelancer1.id
    }
  });

  const service2 = await prisma.service.create({
    data: {
      title: 'Website Development',
      description: 'Full-stack web development using modern technologies. Responsive design, SEO-friendly, and fast loading. Perfect for small to medium businesses.',
      price: 500.00,
      freelancerId: freelancer1.id
    }
  });

  const service3 = await prisma.service.create({
    data: {
      title: 'Content Writing',
      description: 'Professional blog posts and articles for your website. SEO-optimized, well-researched, and engaging content that converts readers into customers.',
      price: 25.00,
      freelancerId: freelancer2.id
    }
  });

  const service4 = await prisma.service.create({
    data: {
      title: 'Social Media Management',
      description: 'Complete social media management including content creation, posting schedule, and engagement. Available for Instagram, Facebook, Twitter, and LinkedIn.',
      price: 200.00,
      freelancerId: freelancer2.id
    }
  });

  console.log('🛍️ Created services');

  // Create orders
  const order1 = await prisma.order.create({
    data: {
      clientId: client1.id,
      serviceId: service1.id,
      status: 'completed'
    }
  });

  const order2 = await prisma.order.create({
    data: {
      clientId: client1.id,
      serviceId: service3.id,
      status: 'completed'
    }
  });

  const order3 = await prisma.order.create({
    data: {
      clientId: client2.id,
      serviceId: service2.id,
      status: 'in_progress'
    }
  });

  const order4 = await prisma.order.create({
    data: {
      clientId: client2.id,
      serviceId: service4.id,
      status: 'pending'
    }
  });

  console.log('📦 Created orders');

  // Create reviews for completed orders
  await prisma.review.create({
    data: {
      rating: 5,
      comment: 'Excellent work! The logo exceeded my expectations. Very professional and quick turnaround.',
      serviceId: service1.id,
      clientId: client1.id,
      orderId: order1.id
    }
  });

  await prisma.review.create({
    data: {
      rating: 4,
      comment: 'Great content quality. Well-researched and engaging. Will definitely order again.',
      serviceId: service3.id,
      clientId: client1.id,
      orderId: order2.id
    }
  });

  console.log('⭐ Created reviews');
  console.log('✅ Seed process completed successfully!');
  console.log('\n📋 Sample accounts created:');
  console.log('Freelancer 1: john.freelancer@example.com / password123');
  console.log('Freelancer 2: jane.freelancer@example.com / password123');
  console.log('Client 1: alice.client@example.com / password123');
  console.log('Client 2: bob.client@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed process failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
