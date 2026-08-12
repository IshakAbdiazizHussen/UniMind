import 'dotenv/config';
import { ValidationPipe, INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '@prisma/client';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

type AuthResult = {
  user: { id: string };
  accessToken: string;
};

describe('Security Boundaries (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const testKey = `e2e-${Date.now()}`;
  const internalApiKey = `internal-${Date.now()}`;

  let facultyAId: string;
  let facultyBId: string;
  let semA1Id: string;
  let semA2Id: string;
  let semB1Id: string;

  let teacherAToken: string;
  let teacherBToken: string;
  let studentA1Token: string;
  let studentA2Token: string;

  let courseTemplateAId: string;
  let courseInstanceA1Id: string;
  let courseInstanceA2Id: string;

  beforeAll(async () => {
    process.env.INTERNAL_API_KEY = internalApiKey;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    prisma = app.get(PrismaService);

    const facultyA = await prisma.faculty.create({
      data: { name: `${testKey}-Faculty-A` },
    });
    facultyAId = facultyA.id;

    const facultyB = await prisma.faculty.create({
      data: { name: `${testKey}-Faculty-B` },
    });
    facultyBId = facultyB.id;

    const semA1 = await prisma.semester.create({
      data: { name: `${testKey}-Y1-S1`, facultyId: facultyAId },
    });
    semA1Id = semA1.id;

    const semA2 = await prisma.semester.create({
      data: { name: `${testKey}-Y1-S2`, facultyId: facultyAId },
    });
    semA2Id = semA2.id;

    const semB1 = await prisma.semester.create({
      data: { name: `${testKey}-Y1-S1`, facultyId: facultyBId },
    });
    semB1Id = semB1.id;

    teacherAToken = (await registerAndLogin({
      fullName: `${testKey}-teacher-a`,
      email: `${testKey}-teacher-a@example.com`,
      password: 'password123',
      role: UserRole.TEACHER,
      facultyId: facultyAId,
    })).accessToken;

    teacherBToken = (await registerAndLogin({
      fullName: `${testKey}-teacher-b`,
      email: `${testKey}-teacher-b@example.com`,
      password: 'password123',
      role: UserRole.TEACHER,
      facultyId: facultyBId,
    })).accessToken;

    studentA1Token = (await registerAndLogin({
      fullName: `${testKey}-student-a1`,
      email: `${testKey}-student-a1@example.com`,
      password: 'password123',
      role: UserRole.STUDENT,
      facultyId: facultyAId,
      semesterId: semA1Id,
    })).accessToken;

    studentA2Token = (await registerAndLogin({
      fullName: `${testKey}-student-a2`,
      email: `${testKey}-student-a2@example.com`,
      password: 'password123',
      role: UserRole.STUDENT,
      facultyId: facultyAId,
      semesterId: semA2Id,
    })).accessToken;

    courseTemplateAId = (
      await request(app.getHttpServer())
        .post('/course-templates')
        .set('Authorization', `Bearer ${teacherAToken}`)
        .send({ name: `${testKey}-Template-A`, facultyId: facultyAId })
        .expect(201)
    ).body.id;

    courseInstanceA1Id = (
      await request(app.getHttpServer())
        .post('/course-instances')
        .set('Authorization', `Bearer ${teacherAToken}`)
        .send({ courseTemplateId: courseTemplateAId, semesterId: semA1Id })
        .expect(201)
    ).body.id;

    courseInstanceA2Id = (
      await request(app.getHttpServer())
        .post('/course-instances')
        .set('Authorization', `Bearer ${teacherAToken}`)
        .send({ courseTemplateId: courseTemplateAId, semesterId: semA2Id })
        .expect(201)
    ).body.id;

    await request(app.getHttpServer())
      .post('/chapters')
      .set('Authorization', `Bearer ${teacherAToken}`)
      .field('title', `${testKey}-chapter-a1`)
      .field('courseInstanceId', courseInstanceA1Id)
      .attach('file', Buffer.from('%PDF-1.4 test-a1'), 'chapter-a1.pdf')
      .expect(201);

    await request(app.getHttpServer())
      .post('/chapters')
      .set('Authorization', `Bearer ${teacherAToken}`)
      .field('title', `${testKey}-chapter-a2`)
      .field('courseInstanceId', courseInstanceA2Id)
      .attach('file', Buffer.from('%PDF-1.4 test-a2'), 'chapter-a2.pdf')
      .expect(201);
  });

  afterAll(async () => {
    if (!prisma) {
      if (app) {
        await app.close();
      }
      return;
    }
    await prisma.documentChunk.deleteMany({
      where: { chapter: { title: { startsWith: testKey } } },
    });
    await prisma.summary.deleteMany({
      where: { chapter: { title: { startsWith: testKey } } },
    });
    await prisma.quiz.deleteMany({
      where: { chapter: { title: { startsWith: testKey } } },
    });
    await prisma.chapter.deleteMany({
      where: { title: { startsWith: testKey } },
    });
    await prisma.courseInstance.deleteMany({
      where: { courseTemplate: { name: { startsWith: testKey } } },
    });
    await prisma.courseTemplate.deleteMany({
      where: { name: { startsWith: testKey } },
    });
    await prisma.user.deleteMany({
      where: { email: { startsWith: testKey } },
    });
    await prisma.semester.deleteMany({
      where: { name: { startsWith: testKey } },
    });
    await prisma.faculty.deleteMany({
      where: { name: { startsWith: testKey } },
    });

    await app.close();
  });

  it('enforces student isolation for course instances', async () => {
    const response = await request(app.getHttpServer())
      .get('/course-instances')
      .set('Authorization', `Bearer ${studentA1Token}`)
      .expect(200);

    const ids = response.body.map((item: { id: string }) => item.id);
    expect(ids).toContain(courseInstanceA1Id);
    expect(ids).not.toContain(courseInstanceA2Id);
  });

  it('enforces chain check for GET /chapters?courseInstanceId=... (student)', async () => {
    await request(app.getHttpServer())
      .get('/chapters')
      .query({ courseInstanceId: courseInstanceA2Id })
      .set('Authorization', `Bearer ${studentA1Token}`)
      .expect(403);
  });

  it('enforces faculty isolation for teacher create flows', async () => {
    await request(app.getHttpServer())
      .post('/course-templates')
      .set('Authorization', `Bearer ${teacherBToken}`)
      .send({ name: `${testKey}-Illegal-Template`, facultyId: facultyAId })
      .expect(403);

    await request(app.getHttpServer())
      .post('/course-instances')
      .set('Authorization', `Bearer ${teacherBToken}`)
      .send({ courseTemplateId: courseTemplateAId, semesterId: semA2Id })
      .expect(403);
  });

  it('enforces faculty/ownership isolation for chapter upload', async () => {
    await request(app.getHttpServer())
      .post('/chapters')
      .set('Authorization', `Bearer ${teacherBToken}`)
      .field('title', `${testKey}-illegal-chapter`)
      .field('courseInstanceId', courseInstanceA1Id)
      .attach('file', Buffer.from('%PDF-1.4 illegal'), 'illegal.pdf')
      .expect(403);
  });

  it('enforces role restrictions for student create actions', async () => {
    await request(app.getHttpServer())
      .post('/course-templates')
      .set('Authorization', `Bearer ${studentA1Token}`)
      .send({ name: `${testKey}-Student-Template`, facultyId: facultyAId })
      .expect(403);

    await request(app.getHttpServer())
      .post('/course-instances')
      .set('Authorization', `Bearer ${studentA1Token}`)
      .send({ courseTemplateId: courseTemplateAId, semesterId: semA1Id })
      .expect(403);

    await request(app.getHttpServer())
      .post('/chapters')
      .set('Authorization', `Bearer ${studentA1Token}`)
      .field('title', `${testKey}-student-chapter`)
      .field('courseInstanceId', courseInstanceA1Id)
      .attach('file', Buffer.from('%PDF-1.4 blocked'), 'blocked.pdf')
      .expect(403);
  });

  it('enforces internal-only chapter status endpoint', async () => {
    const chapter = await prisma.chapter.findFirstOrThrow({
      where: { title: `${testKey}-chapter-a1` },
      select: { id: true },
    });

    await request(app.getHttpServer())
      .patch(`/chapters/${chapter.id}/status`)
      .send({ status: 'COMPLETED' })
      .expect(403);

    await request(app.getHttpServer())
      .patch(`/chapters/${chapter.id}/status`)
      .set('x-internal-api-key', internalApiKey)
      .send({ status: 'COMPLETED' })
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/chapters/${chapter.id}/status`)
      .set('x-internal-api-key', internalApiKey)
      .send({ status: 'PROCESSING' })
      .expect(400);
  });

  async function registerAndLogin(payload: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    facultyId: string;
    semesterId?: string;
  }): Promise<AuthResult> {
    await request(app.getHttpServer()).post('/auth/register').send(payload).expect(201);

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: payload.email, password: payload.password })
      .expect(201);

    return loginResponse.body as AuthResult;
  }
});
