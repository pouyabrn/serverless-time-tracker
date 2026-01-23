import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { supabase, Task, Audit } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface TimerContextType {
    tasks: Task[];
    activeAudit: Audit | null;
    selectedTask: Task | null;
    elapsedTime: number;
    isRunning: boolean;
    isPaused: boolean;
    loadTasks: () => Promise<void>;
    createTask: (name: string, colour: string, icon: string) => Promise<Task | null>;
    selectTask: (task: Task | null) => void;
    startTimer: () => Promise<void>;
    pauseTimer: () => void;
    resumeTimer: () => void;
    stopTimer: () => Promise<'saved' | 'discarded' | 'error'>;
    resumeStoppedTimer: () => Promise<void>; // Undo stop and resume
    saveDetails: (details: string[]) => Promise<void>;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export function TimerProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [activeAudit, setActiveAudit] = useState<Audit | null>(null);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [startTime, setStartTime] = useState<Date | null>(null);
    const [pausedTime, setPausedTime] = useState(0); // Accumulated paused time

    // Load tasks from Supabase
    const loadTasks = useCallback(async () => {
        const { data, error } = await supabase
            .from('Tasks')
            .select('*')
            .order('taskId', { ascending: true });

        if (!error && data) {
            setTasks(data);
            if (!selectedTask && data.length > 0) {
                setSelectedTask(data[0]);
            }
        }
    }, [selectedTask]);

    // Create a new task
    const createTask = async (name: string, colour: string, icon: string): Promise<Task | null> => {
        const { data, error } = await supabase
            .from('Tasks')
            .insert({ taskName: name, taskColour: colour, taskIcon: icon })
            .select()
            .single();

        if (!error && data) {
            setTasks((prev) => [...prev, data]);
            return data;
        }
        return null;
    };

    // Select a task
    const selectTask = (task: Task | null) => {
        setSelectedTask(task);
    };

    // Start the timer
    const startTimer = async () => {
        if (!selectedTask || !user) return;

        const { data, error } = await supabase
            .from('Audit')
            .insert({
                taskId: selectedTask.taskId,
                authId: user.id,
            })
            .select()
            .single();

        if (!error && data) {
            setActiveAudit(data);
            setStartTime(new Date());
            setPausedTime(0);
            setIsRunning(true);
            setIsPaused(false);
        }
    };

    // Pause the timer
    const pauseTimer = () => {
        if (isRunning && !isPaused) {
            setIsPaused(true);
            // Store current elapsed time when pausing
            setPausedTime(elapsedTime);
        }
    };

    // Resume the timer
    const resumeTimer = () => {
        if (isRunning && isPaused) {
            setStartTime(new Date());
            setIsPaused(false);
        }
    };

    // Stop the timer
    const stopTimer = async (): Promise<'saved' | 'discarded' | 'error'> => {
        if (!activeAudit) return 'error';

        // Check for 5-minute threshold (300 seconds)
        // Check elapsed time state or calculate difference?
        // elapsedTime state is accurate enough for this check
        if (elapsedTime < 300) {
            // Discard
            const { error } = await supabase
                .from('Audit')
                .delete()
                .eq('auditId', activeAudit.auditId);

            if (!error) {
                setActiveAudit(null);
                setIsRunning(false);
                setIsPaused(false);
                setElapsedTime(0);
                setStartTime(null);
                setPausedTime(0);
                return 'discarded';
            }
            return 'error';
        }

        const finishedAt = new Date().toISOString();
        const { error } = await supabase
            .from('Audit')
            .update({ finished_at: finishedAt })
            .eq('auditId', activeAudit.auditId);

        if (!error) {
            setActiveAudit({ ...activeAudit, finished_at: finishedAt });
            setIsRunning(false);
            setIsPaused(false);
            return 'saved';
        }
        return 'error';
    };

    // Resume a stopped timer (undo the stop)
    const resumeStoppedTimer = async () => {
        if (!activeAudit) return;

        // Clear the finished_at timestamp
        const { error } = await supabase
            .from('Audit')
            .update({ finished_at: null })
            .eq('auditId', activeAudit.auditId);

        if (!error) {
            setActiveAudit({ ...activeAudit, finished_at: null });
            setIsRunning(true);
            setIsPaused(false);

            // We need to restore startTime to correctly calculate elapsed time
            // Since we rely on (now - startTime), we can reconstruct startTime 
            // based on the current elapsedTime we want to preserve.
            // But actually, elapsedTime is state. If the component unmounted it might be lost.
            // A safer bet: startTime = now - elapsedTime * 1000
            // This assumes we resume *immediately* without adding new time for the "stopped" period.
            // Which is correct for "undoing" a stop.

            const now = new Date();
            if (startTime) {
                // If startTime is still in memory, use it
                // But pauseTimer logic suggests we should treat the "stopped" time as paused time?
                // For now, let's just pretend we never stopped ticking (wait, no, that adds time)
                // Or pretend we paused? 
                // Let's reset start time so that (now - startTime) == current elapsedTime
                const restoredStartTime = new Date(now.getTime() - elapsedTime * 1000);
                setStartTime(restoredStartTime);
                setPausedTime(0); // Reset pause accumulator since we baked it into startTime
            } else {
                // If we lost state, rely on create_at? 
                // Best effort: set start time to maintain current display
                const restoredStartTime = new Date(now.getTime() - elapsedTime * 1000);
                setStartTime(restoredStartTime);
                setPausedTime(0);
            }
        }
    };

    // Save details for the audit
    const saveDetails = async (details: string[]) => {
        if (!activeAudit) return;

        const detailsToInsert = details
            .filter((d) => d.trim())
            .map((detText) => ({
                auditId: activeAudit.auditId,
                detText,
            }));

        if (detailsToInsert.length > 0) {
            await supabase.from('Details').insert(detailsToInsert);
        }

        // Reset after saving
        setActiveAudit(null);
        setElapsedTime(0);
        setStartTime(null);
        setPausedTime(0);
    };

    // Timer tick effect
    useEffect(() => {
        let interval: NodeJS.Timeout;

        if (isRunning && !isPaused && startTime) {
            interval = setInterval(() => {
                const now = new Date();
                const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000) + pausedTime;
                setElapsedTime(elapsed);
            }, 1000);
        }

        return () => clearInterval(interval);
    }, [isRunning, isPaused, startTime, pausedTime]);

    // Load tasks on mount
    useEffect(() => {
        if (user) {
            loadTasks();
        }
    }, [user, loadTasks]);

    return (
        <TimerContext.Provider
            value={{
                tasks,
                activeAudit,
                selectedTask,
                elapsedTime,
                isRunning,
                isPaused,
                loadTasks,
                createTask,
                selectTask,
                startTimer,
                pauseTimer,
                resumeTimer,
                stopTimer,
                resumeStoppedTimer,
                saveDetails,
            }}
        >
            {children}
        </TimerContext.Provider>
    );
}

export function useTimer() {
    const context = useContext(TimerContext);
    if (context === undefined) {
        throw new Error('useTimer must be used within a TimerProvider');
    }
    return context;
}
