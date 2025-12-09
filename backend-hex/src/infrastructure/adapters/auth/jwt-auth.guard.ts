import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader =
      request.headers['authorization'] || request.headers.Authorization;

    console.log('====================================');
    console.log('authHeader: ', authHeader);
    console.log('====================================');
    if (!authHeader)
      throw new UnauthorizedException('Missing Authorization header');

    const [type, token] = authHeader.split(' ');
    if (type !== 'Bearer' || !token)
      throw new UnauthorizedException('Invalid Authorization format');
    
    console.log('🔐 TOKEN:', token.substring(0, 30) + '...');
    console.log('🔑 SECRET backend:', process.env.JWT_SECRET);

    try {
      // 🧩 Valida el token usando tu secreto (mismo que usas al generarlo)
      const secret = process.env.JWT_SECRET || 'secret-key-dev';
      const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });

      // Adjunta el usuario decodificado al request para usarlo en los endpoints
      request.user = decoded;
      return true;
    } catch (error) {
      console.error('❌ JWT validation error:', error.message);
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
