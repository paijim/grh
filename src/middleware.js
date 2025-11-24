import { NextResponse } from "next/server";

export function middleware(req) {
  const token = req.cookies.get("token")?.value;
  const url = req.nextUrl.clone();

  // 🚫 Si pas de token et tente d’accéder à / ou /app → redirige vers /login
  if (!token && (url.pathname === "/" || url.pathname.startsWith("/app"))) {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // ✅ Si connecté et tente d’aller sur /login → redirige vers /
  if (token && url.pathname === "/login") {
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  // ✅ Sinon, tout passe
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/app/:path*", "/login"], // adapte à tes routes protégées
};
