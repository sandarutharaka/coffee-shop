import bcrypt from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { connectToDatabase } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { signInSchema } from "@/lib/validations/auth";
import { User } from "@/models/User";
import type { UserRole } from "@/types/user";

class RateLimitSigninError extends CredentialsSignin {
  code = "rate_limited";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
  pages: {
    signIn: "/sign-in",
  },
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = signInSchema.safeParse({
          email: credentials?.email,
          password: credentials?.password,
        });

        if (!parsed.success) {
          return null;
        }

        const { email, password } = parsed.data;
        const clientIp = getClientIp(request);
        const rateLimit = checkRateLimit(
          `signin:${clientIp}:${email}`,
          10,
          15 * 60 * 1000
        );

        if (!rateLimit.allowed) {
          throw new RateLimitSigninError();
        }

        await connectToDatabase();

        const user = await User.findOne({ email }).select("+passwordHash");
        if (
          !user ||
          (user.role !== "admin" && user.role !== "customer")
        ) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
          return null;
        }

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          image: user.profilePicture ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? token.sub ?? "");
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },
});
