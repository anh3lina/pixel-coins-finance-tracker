import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { admin } from './firebase';
import { PrismaService } from '../prisma/prisma.service';

export interface AuthRequest extends Request {
  user: { uid: string; email: string; displayName?: string };
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing token');
    }

    const token = authHeader.slice(7);

    let decoded: admin.auth.DecodedIdToken;
    try {
      decoded = await admin.auth().verifyIdToken(token);
    } catch {
      throw new UnauthorizedException('Invalid token');
    }

    // Upsert user on every request — keeps our DB in sync with Firebase
    await this.prisma.user.upsert({
      where: { id: decoded.uid },
      update: { email: decoded.email ?? '', displayName: decoded.name ?? null },
      create: {
        id: decoded.uid,
        email: decoded.email ?? '',
        displayName: decoded.name ?? null,
      },
    });

    req.user = {
      uid: decoded.uid,
      email: decoded.email ?? '',
      displayName: decoded.name,
    };

    return true;
  }
}
