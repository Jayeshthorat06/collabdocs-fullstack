export type Permission = "viewer" | "editor";
export interface AuthUser { id: string; name: string; email: string; }
export interface JwtPayload { sub: string; }
