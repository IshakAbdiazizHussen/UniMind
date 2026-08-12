require("dotenv/config");
const { PrismaPg } = require("@prisma/adapter-pg");
const { PrismaClient } = require("@prisma/client");

(async () => {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  const faculty = await prisma.faculty.findFirst({ select: { id: true, name: true } });
  const semester = await prisma.semester.findFirst({
    where: { facultyId: faculty.id },
    select: { id: true, name: true },
  });

  console.log(JSON.stringify({
    facultyId: faculty.id,
    facultyName: faculty.name,
    semesterId: semester.id,
    semesterName: semester.name
  }));

  await prisma.$disconnect();
})();
