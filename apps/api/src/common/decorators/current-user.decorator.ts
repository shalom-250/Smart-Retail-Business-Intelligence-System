import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserRole } from '@srbis/types';

export interface AuthenticatedUser {
  sub: string;
  tenantId: string;
  branchId: string | null;
  email: string;
  role: UserRole;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
