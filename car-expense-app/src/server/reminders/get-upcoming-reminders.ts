import { prisma } from "@/lib/prisma";

export async function getUpcomingReminders(userId: string, limit = 5) {
  return prisma.reminder.findMany({
    where: {
      userId,
      isCompleted: false,
    },
    include: {
      car: {
        select: {
          brand: true,
          model: true,
          year: true,
        },
      },
    },
    orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
    take: limit,
  });
}
