import { prisma } from "@/lib/prisma";

export async function getCached<T = unknown>(
  userId: string,
  cacheKey: string
): Promise<T | null> {
  const record = await prisma.gitHubCache.findUnique({
    where: {
      userId_cacheKey: {
        userId,
        cacheKey,
      },
    },
  });

  if (!record) return null;

  if (record.expiresAt.getTime() < Date.now()) {
    return null;
  }

  return record.data as T;
}

export async function setCached(
  userId: string,
  cacheKey: string,
  data: unknown,
  ttlMinutes: number = 60
): Promise<void> {
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  await prisma.gitHubCache.upsert({
    where: {
      userId_cacheKey: {
        userId,
        cacheKey,
      },
    },
    update: {
      data: data as object,
      expiresAt,
    },
    create: {
      userId,
      cacheKey,
      data: data as object,
      expiresAt,
    },
  });
}

export async function invalidateCache(userId: string, cacheKey?: string): Promise<void> {
  if (cacheKey) {
    await prisma.gitHubCache.deleteMany({
      where: { userId, cacheKey },
    });
  } else {
    await prisma.gitHubCache.deleteMany({
      where: { userId },
    });
  }
}
