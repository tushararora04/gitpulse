import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      githubUsername?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    githubUsername?: string | null;
    userId?: string;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      // GitHub now returns `iss` on the OAuth callback (RFC 9207); this next-auth
      // beta expects "https://authjs.dev" unless the real issuer is set.
      issuer: "https://github.com/login/oauth",
      authorization: {
        params: {
          scope: "read:user user:email read:org",
        },
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, account, profile, user }) {
      if (account && profile) {
        token.accessToken = account.access_token;
        const githubLogin = (profile as { login?: string }).login ?? null;
        token.githubUsername = githubLogin;

        if (user?.id && githubLogin) {
          await prisma.user.update({
            where: { id: user.id },
            data: { githubUsername: githubLogin },
          });
          token.userId = user.id;
        }
      }

      if (!token.userId && token.sub) {
        token.userId = token.sub;
      }

      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string | undefined;
      if (session.user) {
        session.user.id = (token.userId as string) || token.sub || "";
        session.user.githubUsername = (token.githubUsername as string | null) ?? null;
      }
      return session;
    },
  },
});
