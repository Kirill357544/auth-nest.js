import { createParamDecorator, ExecutionContext } from "@nestjs/common";

const getUserByContext = (context: ExecutionContext) =>
  context.switchToHttp().getRequest().user;

export const User = createParamDecorator(
  (_: unknown, context: ExecutionContext) =>
    getUserByContext(context),
);
