import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Lightning } from 'phosphor-react-native';
import { useTimer } from '../../contexts/TimerContext';
import { TimerCircle } from '../../components/TimerCircle';
import { BulletInput } from '../../components/BulletInput';
import { Decorations } from '../../components/Decorations';
import { PixelHeader } from '../../components/PixelHeader';
import { theme } from '../../constants/theme';

export default function TimerScreen() {
    const {
        tasks,
        activeAudit,
        selectedTask,
        elapsedTime,
        isRunning,
        isPaused,
        selectTask,
        startTimer,
        pauseTimer,
        resumeTimer,
        stopTimer,
        resumeStoppedTimer,
        saveDetails,
    } = useTimer();

    const [showBulletInput, setShowBulletInput] = useState(false);

    const handleTimerPress = async () => {
        if (!isRunning) {
            if (!selectedTask) return;
            await startTimer();
        } else if (isPaused) {
            resumeTimer();
        } else {
            pauseTimer();
        }
    };

    const handleLongPress = async () => {
        if (isRunning) {
            const result = await stopTimer();

            if (result === 'saved') {
                setShowBulletInput(true);
            } else if (result === 'discarded') {
                Alert.alert('Too Short!', 'Tasks under 5 minutes are not saved.', [
                    { text: 'Okay', style: 'default' }
                ]);
            } else {
                // Error case
            }
        }
    };

    const handleSaveDetails = async (details: string[]) => {
        await saveDetails(details);
        setShowBulletInput(false);
    };

    const handleResume = async () => {
        await resumeStoppedTimer();
        setShowBulletInput(false);
    };

    const formatDuration = (seconds: number): string => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        if (hrs > 0) {
            return `${hrs}h ${mins}m`;
        }
        return `${mins}m`;
    };

    return (
        <LinearGradient
            colors={[theme.colors.backgroundStart, theme.colors.backgroundMid, theme.colors.backgroundEnd]}
            style={styles.container}
        >
            <Decorations />
            <PixelHeader title="Timer" />

            <View style={styles.content}>
                {showBulletInput && activeAudit ? (
                    <BulletInput
                        onSave={handleSaveDetails}
                        onCancel={handleResume}
                        taskName={selectedTask?.taskName}
                        duration={formatDuration(elapsedTime)}
                        taskColor={selectedTask?.taskColour || theme.colors.primary}
                    />
                ) : (
                    <>
                        {/* Timer Circle with swipe task selection */}
                        <View style={styles.timerContainer}>
                            <TimerCircle
                                elapsedTime={elapsedTime}
                                isRunning={isRunning}
                                isPaused={isPaused}
                                tasks={tasks}
                                selectedTask={selectedTask}
                                onTaskSelect={selectTask}
                                onPress={handleTimerPress}
                                onLongPress={handleLongPress}
                            />
                        </View>

                        {/* Hint */}
                        {tasks.length === 0 && (
                            <View style={styles.hint}>
                                <Lightning size={20} color={theme.colors.textLight} />
                                <Text style={styles.hintText}>
                                    Create a task in Settings to get started!
                                </Text>
                            </View>
                        )}
                    </>
                )}
            </View>
        </LinearGradient>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        padding: theme.spacing.md,
    },
    timerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    hint: {
        padding: theme.spacing.lg,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    hintText: {
        fontSize: 14,
        color: theme.colors.textLight,
        textAlign: 'center',
    },
});

