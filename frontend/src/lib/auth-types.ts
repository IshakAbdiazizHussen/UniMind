export type UserRole = "STUDENT" | "TEACHER";

export type AuthUser = {
  sub: string;
  id?: string;
  fullName?: string;
  avatarUrl?: string | null;
  email: string;
  role: UserRole;
  facultyId: string;
  semesterId: string | null;
};

export type LoginResponse = {
  user: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
    email: string;
    role: UserRole;
    facultyId: string;
    semesterId: string | null;
  };
  accessToken: string;
};
