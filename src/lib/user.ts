import { prisma } from "./prisma";

export async function getOrCreateDefaultUser() {
  try {
    let user = await prisma.user.findUnique({
      where: { email: "alex@serene.app" },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: "alex@serene.app",
          name: "Alex",
        },
      });
    }

    return user;
  } catch (error) {
    console.error("Error in getOrCreateDefaultUser:", error);
    // Return a mock user object with a static UUID if DB connection fails
    return {
      id: "00000000-0000-0000-0000-000000000000",
      email: "alex@serene.app",
      name: "Alex",
      createdAt: new Date(),
    };
  }
}
