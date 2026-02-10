import { Request, Response } from 'express';
import prisma from '../config/prisma';

export const startTimeLog = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const taskId = req.params.taskId as string;

    // Check if task belongs to user
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    // Check if there's already a running timer for this task
    const runningLog = await prisma.timeLog.findFirst({
      where: {
        taskId,
        endTime: null,
      },
    });

    if (runningLog) {
      res.status(400).json({ error: 'Timer already running' });
      return;
    }

    // Create new time log
    const timeLog = await prisma.timeLog.create({
      data: {
        taskId,
        startTime: new Date(),
      },
    });

    res.status(201).json(timeLog);
  } catch (error) {
    console.error('Start time log error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const stopTimeLog = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const taskId = req.params.taskId as string;

    // Check if task belongs to user
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    // Find running time log for this task
    const runningLog = await prisma.timeLog.findFirst({
      where: {
        taskId,
        endTime: null,
      },
    });

    if (!runningLog) {
      res.status(400).json({ error: 'No running timer found' });
      return;
    }

    // Calculate duration in seconds
    const endTime = new Date();
    const duration = Math.floor((endTime.getTime() - runningLog.startTime.getTime()) / 1000);

    // Update time log
    const timeLog = await prisma.timeLog.update({
      where: {
        id: runningLog.id,
      },
      data: {
        endTime,
        duration,
      },
    });

    res.status(200).json(timeLog);
  } catch (error) {
    console.error('Stop time log error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTaskLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const taskId = req.params.taskId as string;

    // Check if task belongs to user
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    // Fetch all time logs for this task
    const timeLogs = await prisma.timeLog.findMany({
      where: {
        taskId,
      },
      orderBy: { startTime: 'desc' },
    });

    res.status(200).json(timeLogs);
  } catch (error) {
    console.error('Get task logs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
