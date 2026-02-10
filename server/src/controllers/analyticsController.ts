import { Request, Response } from 'express';
import prisma from '../config/prisma';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Calculate completed tasks
    const completedTasks = await prisma.task.count({
      where: {
        userId,
        status: 'COMPLETED',
      },
    });

    // Calculate pending tasks (TODO or IN_PROGRESS)
    const pendingTasks = await prisma.task.count({
      where: {
        userId,
        status: {
          in: ['TODO', 'IN_PROGRESS'],
        },
      },
    });

    // Get start of today (midnight)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Get start of this week (Monday at midnight)
    const startOfWeek = new Date();
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    // Calculate total time today
    const timeLogsToday = await prisma.timeLog.findMany({
      where: {
        startTime: {
          gte: startOfToday,
        },
        task: {
          userId,
        },
      },
      select: {
        duration: true,
      },
    });

    const totalTimeToday = timeLogsToday.reduce((sum, log) => sum + log.duration, 0);

    // Calculate total time this week
    const timeLogsWeek = await prisma.timeLog.findMany({
      where: {
        startTime: {
          gte: startOfWeek,
        },
        task: {
          userId,
        },
      },
      select: {
        duration: true,
      },
    });

    const totalTimeWeek = timeLogsWeek.reduce((sum, log) => sum + log.duration, 0);

    // Return stats
    res.status(200).json({
      completedTasks,
      pendingTasks,
      totalTimeToday,
      totalTimeWeek,
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
