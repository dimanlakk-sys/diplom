import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/cars/:path*",
    "/expenses/:path*",
    "/profile/:path*",
    "/reports/:path*",
    "/reminders/:path*",
  ],
};
