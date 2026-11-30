/** Usage: npm run admin:create -- you@example.com "a-strong-password" "Your Name" */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const [email, password, name = "Administrator"] = process.argv.slice(2);
if (!email || !password || password.length < 10) {
  console.error('Usage: npm run admin:create -- <email> <password (10+ chars)> ["Name"]');
  process.exit(1);
}
const prisma = new PrismaClient();
const passwordHash = await bcrypt.hash(password, 12);
await prisma.adminUser.upsert({ where: { email: email.toLowerCase() }, create: { email: email.toLowerCase(), name, passwordHash }, update: { passwordHash, name } });
console.log(`✓ admin ${email} ready`);
await prisma.$disconnect();
