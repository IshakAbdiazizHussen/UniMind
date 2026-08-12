CREATE TABLE "CourseEnrollment" (
  "id" UUID NOT NULL,
  "studentId" UUID NOT NULL,
  "courseInstanceId" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "CourseEnrollment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CourseEnrollment_studentId_courseInstanceId_key"
ON "CourseEnrollment"("studentId", "courseInstanceId");

CREATE INDEX "CourseEnrollment_studentId_idx"
ON "CourseEnrollment"("studentId");

CREATE INDEX "CourseEnrollment_courseInstanceId_idx"
ON "CourseEnrollment"("courseInstanceId");

ALTER TABLE "CourseEnrollment"
ADD CONSTRAINT "CourseEnrollment_studentId_fkey"
FOREIGN KEY ("studentId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CourseEnrollment"
ADD CONSTRAINT "CourseEnrollment_courseInstanceId_fkey"
FOREIGN KEY ("courseInstanceId") REFERENCES "CourseInstance"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
