import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const localeMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  if (request.nextUrl.pathname !== "/") return localeMiddleware(request);
  const url = request.nextUrl.clone();
  url.pathname = request.cookies.get("NEXT_LOCALE")?.value === "ar" ? "/ar" : "/en";
  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Vary", "Cookie");
  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|apple-touch-icon.png|.*\\..*).*)",
    "/",
    "/(ar|en)/:path*",
  ],
};
