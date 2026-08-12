require('dotenv/config');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('@prisma/client');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const defaultFaculties = [
  {
    name: 'Faculty of Computing',
    semesters: [
      'Semester 1',
      'Semester 2',
      'Semester 3',
      'Semester 4',
      'Semester 5',
      'Semester 6',
      'Semester 7',
      'Semester 8',
    ],
  },
  {
    name: 'Faculty of Accounting',
    semesters: [
      'Semester 1',
      'Semester 2',
      'Semester 3',
      'Semester 4',
      'Semester 5',
      'Semester 6',
      'Semester 7',
      'Semester 8',
    ],
  },
];

async function main() {
  const config = process.env.SEED_FACULTIES_JSON
    ? JSON.parse(process.env.SEED_FACULTIES_JSON)
    : defaultFaculties;

  for (const facultyEntry of config) {
    const faculty = await prisma.faculty.upsert({
      where: { name: facultyEntry.name },
      update: {},
      create: { name: facultyEntry.name },
    });

    for (const semesterName of facultyEntry.semesters ?? []) {
      await prisma.semester.upsert({
        where: {
          name_facultyId: {
            name: semesterName,
            facultyId: faculty.id,
          },
        },
        update: {},
        create: {
          name: semesterName,
          facultyId: faculty.id,
        },
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('Seed completed');
  })
  .catch(async (error) => {
    await prisma.$disconnect();
    console.error(error);
    process.exit(1);
  });
