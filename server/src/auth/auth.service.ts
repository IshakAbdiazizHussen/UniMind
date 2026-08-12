import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { OAuth2Client } from 'google-auth-library';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { GoogleLoginDto } from './dto/google-login.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthUser } from './types/auth-user.type';

@Injectable()
export class AuthService {
  private readonly googleClient = new OAuth2Client();

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    await this.validateRegistrationContext(dto);

    const normalizedEmail = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException('Email is already in use');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName.trim(),
        avatarUrl: null,
        email: normalizedEmail,
        passwordHash,
        role: dto.role,
        facultyId: dto.facultyId,
        semesterId: dto.role === UserRole.STUDENT ? dto.semesterId : null,
      },
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        email: true,
        role: true,
        facultyId: true,
        semesterId: true,
      },
    });

    const accessToken = await this.signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      facultyId: user.facultyId,
      semesterId: user.semesterId,
    });

    return { user, accessToken };
  }

  async login(dto: LoginDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        email: true,
        role: true,
        facultyId: true,
        semesterId: true,
        passwordHash: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { passwordHash: _, ...safeUser } = user;
    const accessToken = await this.signAccessToken({
      sub: safeUser.id,
      email: safeUser.email,
      role: safeUser.role,
      facultyId: safeUser.facultyId,
      semesterId: safeUser.semesterId,
    });

    return { user: safeUser, accessToken };
  }

  async googleLogin(dto: GoogleLoginDto) {
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    if (!googleClientId) {
      throw new BadRequestException('GOOGLE_CLIENT_ID is not configured');
    }

    let payload: Awaited<ReturnType<typeof this.verifyGoogleToken>>;
    try {
      payload = await this.verifyGoogleToken(dto.idToken, googleClientId);
    } catch {
      throw new UnauthorizedException('Invalid Google token');
    }

    if (!payload || !payload.email || payload.email_verified !== true) {
      throw new UnauthorizedException('Google account email is not verified');
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        email: true,
        role: true,
        facultyId: true,
        semesterId: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException(
        'No UniMind account found for this Google email. Please register first.',
      );
    }

    const googlePicture = payload.picture?.trim();
    if (googlePicture && googlePicture !== user.avatarUrl) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { avatarUrl: googlePicture },
      });
      user.avatarUrl = googlePicture;
    }

    const accessToken = await this.signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      facultyId: user.facultyId,
      semesterId: user.semesterId,
    });

    return { user, accessToken };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        email: true,
        role: true,
        facultyId: true,
        semesterId: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      sub: user.id,
      id: user.id,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      email: user.email,
      role: user.role,
      facultyId: user.facultyId,
      semesterId: user.semesterId,
    };
  }

  private async validateRegistrationContext(dto: RegisterDto) {
    if (dto.role === UserRole.STUDENT && !dto.semesterId) {
      throw new BadRequestException('semesterId is required for STUDENT');
    }

    if (dto.role === UserRole.TEACHER && dto.semesterId) {
      throw new BadRequestException('semesterId must be null for TEACHER');
    }

    const faculty = await this.prisma.faculty.findUnique({
      where: { id: dto.facultyId },
      select: { id: true },
    });

    if (!faculty) {
      throw new BadRequestException('Invalid facultyId');
    }

    if (dto.semesterId) {
      const semester = await this.prisma.semester.findUnique({
        where: { id: dto.semesterId },
        select: { id: true, facultyId: true },
      });

      if (!semester) {
        throw new BadRequestException('Invalid semesterId');
      }

      if (semester.facultyId !== dto.facultyId) {
        throw new BadRequestException(
          'semesterId must belong to the provided facultyId',
        );
      }
    }
  }

  private signAccessToken(payload: AuthUser) {
    return this.jwtService.signAsync(payload);
  }

  private async verifyGoogleToken(idToken: string, googleClientId: string) {
    const ticket = await this.googleClient.verifyIdToken({
      idToken,
      audience: googleClientId,
    });
    return ticket.getPayload();
  }
}
