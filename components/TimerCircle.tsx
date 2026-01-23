import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    PanResponder,
    Dimensions,
} from 'react-native';
import { Play, Pause } from 'phosphor-react-native';
import { theme } from '../constants/theme';
import { Task } from '../lib/supabase';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const RADIAL_RADIUS = 120; // Distance from center to task items
const HOLD_DELAY = 400; // ms before radial menu appears

// Floating radial item with bobbing animation
interface FloatingRadialItemProps {
    task: Task;
    index: number;
    totalTasks: number;
    isHovered: boolean;
    isSelected: boolean;
    getTaskPosition: (index: number, total: number) => { x: number; y: number };
}

function FloatingRadialItem({ task, index, totalTasks, isHovered, isSelected, getTaskPosition }: FloatingRadialItemProps) {
    const floatAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Start floating animation with staggered timing
        const delay = index * 100;
        const duration = 800 + (index % 3) * 200; // Vary duration for natural feel

        const floatLoop = Animated.loop(
            Animated.sequence([
                Animated.timing(floatAnim, {
                    toValue: 1,
                    duration: duration,
                    useNativeDriver: true,
                }),
                Animated.timing(floatAnim, {
                    toValue: 0,
                    duration: duration,
                    useNativeDriver: true,
                }),
            ])
        );

        setTimeout(() => floatLoop.start(), delay);
        return () => floatLoop.stop();
    }, [index, floatAnim]);

    useEffect(() => {
        // Scale animation when hovered
        Animated.spring(scaleAnim, {
            toValue: isHovered ? 1.4 : 1,
            useNativeDriver: true,
            tension: 200,
            friction: 10,
        }).start();
    }, [isHovered, scaleAnim]);

    const pos = getTaskPosition(index, totalTasks);

    const floatOffset = floatAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -8],
    });

    return (
        <Animated.View
            style={[
                styles.radialItem,
                {
                    transform: [
                        { translateX: pos.x },
                        { translateY: Animated.add(pos.y, floatOffset) },
                        { scale: scaleAnim },
                    ],
                    backgroundColor: task.taskColour || theme.colors.primary,
                    borderWidth: isHovered ? 4 : (isSelected ? 3 : 2),
                    borderColor: isHovered ? theme.colors.text : (isSelected ? theme.colors.text : 'rgba(0,0,0,0.2)'),
                },
            ]}
        >
            <Text
                style={[
                    styles.radialItemText,
                    { fontSize: isHovered ? 11 : 9 }
                ]}
                numberOfLines={2}
            >
                {task.taskName}
            </Text>
        </Animated.View>
    );
}

interface TimerCircleProps {
    elapsedTime: number;
    isRunning: boolean;
    isPaused: boolean;
    tasks: Task[];
    selectedTask: Task | null;
    onTaskSelect: (task: Task) => void;
    onPress: () => void;
    onLongPress: () => void;
}

export function TimerCircle({
    elapsedTime,
    isRunning,
    isPaused,
    tasks,
    selectedTask,
    onTaskSelect,
    onPress,
    onLongPress,
}: TimerCircleProps) {
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const fillAnim = useRef(new Animated.Value(0)).current;
    const radialAnim = useRef(new Animated.Value(0)).current;

    const [isLongPressing, setIsLongPressing] = useState(false);
    const [showRadialMenu, setShowRadialMenu] = useState(false);
    const [hoveredTaskIndex, setHoveredTaskIndex] = useState<number>(-1);
    const [touchStart, setTouchStart] = useState({ x: 0, y: 0 });

    const holdTimer = useRef<NodeJS.Timeout | null>(null);

    // Use refs to avoid stale closures in PanResponder
    const tasksRef = useRef(tasks);
    const isRunningRef = useRef(isRunning);
    const selectedTaskRef = useRef(selectedTask);
    const showRadialMenuRef = useRef(showRadialMenu);

    // Keep refs up to date
    useEffect(() => { tasksRef.current = tasks; }, [tasks]);
    useEffect(() => { isRunningRef.current = isRunning; }, [isRunning]);
    useEffect(() => { selectedTaskRef.current = selectedTask; }, [selectedTask]);
    useEffect(() => { showRadialMenuRef.current = showRadialMenu; }, [showRadialMenu]);

    // Display task
    const displayTask = selectedTask;
    const displayColor = displayTask?.taskColour || theme.colors.primary;

    // Calculate task positions in a circle
    const getTaskPosition = (index: number, total: number) => {
        // Start from top (-90 degrees) and go clockwise
        const angleStep = (2 * Math.PI) / Math.max(total, 1);
        const angle = -Math.PI / 2 + angleStep * index;
        return {
            x: Math.cos(angle) * RADIAL_RADIUS,
            y: Math.sin(angle) * RADIAL_RADIUS,
            angle: angle,
        };
    };

    // Get which task is being hovered based on touch position
    const getHoveredTask = (dx: number, dy: number) => {
        if (tasks.length === 0) return -1;

        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 40) return -1; // Too close to center

        // Calculate angle from center
        let angle = Math.atan2(dy, dx);
        // Normalize to match task positions (starting from top)
        const angleStep = (2 * Math.PI) / tasks.length;
        const startAngle = -Math.PI / 2;

        // Find which segment the touch is in
        let normalizedAngle = angle - startAngle;
        if (normalizedAngle < 0) normalizedAngle += 2 * Math.PI;

        const index = Math.floor((normalizedAngle + angleStep / 2) / angleStep) % tasks.length;
        return index;
    };

    // Clear hold timer
    const clearHoldTimer = () => {
        if (holdTimer.current) {
            clearTimeout(holdTimer.current);
            holdTimer.current = null;
        }
    };

    // Pan responder for the radial menu interaction
    const panResponder = useMemo(() => PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,

        onPanResponderGrant: (evt) => {
            const { locationX, locationY } = evt.nativeEvent;
            setTouchStart({ x: locationX, y: locationY });

            if (isRunningRef.current) {
                // Timer running - start fill animation for stop
                setIsLongPressing(true);
                Animated.timing(fillAnim, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: false,
                }).start();
            } else if (tasksRef.current.length > 0) {
                // Timer not running - start hold timer for radial menu
                clearHoldTimer();
                holdTimer.current = setTimeout(() => {
                    setShowRadialMenu(true);
                    setHoveredTaskIndex(-1);
                    // Animate radial menu in
                    Animated.spring(radialAnim, {
                        toValue: 1,
                        useNativeDriver: true,
                        tension: 100,
                        friction: 8,
                    }).start();
                }, HOLD_DELAY);
            }
        },

        onPanResponderMove: (evt, gestureState) => {
            if (showRadialMenuRef.current) {
                // Calculate which task is being hovered
                const dx = gestureState.dx;
                const dy = gestureState.dy;
                const hovered = getHoveredTask(dx, dy);
                setHoveredTaskIndex(hovered);
            }
        },

        onPanResponderRelease: (evt, gestureState) => {
            clearHoldTimer();

            if (isRunningRef.current) {
                // Timer running
                setIsLongPressing(false);
                fillAnim.setValue(0);

                const touchDuration = evt.nativeEvent.timestamp - evt.nativeEvent.timestamp; // Approximate
                if (Math.abs(gestureState.dx) < 10 && Math.abs(gestureState.dy) < 10) {
                    // It was a tap - toggle pause
                    onPress();
                }
            } else if (showRadialMenuRef.current) {
                // Select hovered task if any
                const hovered = getHoveredTask(gestureState.dx, gestureState.dy);
                if (hovered >= 0 && hovered < tasksRef.current.length) {
                    onTaskSelect(tasksRef.current[hovered]);
                }

                // Close radial menu
                Animated.timing(radialAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }).start(() => {
                    setShowRadialMenu(false);
                    setHoveredTaskIndex(-1);
                });
            } else {
                // Short tap - start timer if task selected
                if (Math.abs(gestureState.dx) < 10 && Math.abs(gestureState.dy) < 10) {
                    onPress();
                }
            }
        },

        onPanResponderTerminate: () => {
            clearHoldTimer();
            setIsLongPressing(false);
            fillAnim.setValue(0);

            if (showRadialMenuRef.current) {
                Animated.timing(radialAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }).start(() => {
                    setShowRadialMenu(false);
                    setHoveredTaskIndex(-1);
                });
            }
        },
    }), [onPress, onTaskSelect, onLongPress, fillAnim, radialAnim]);

    // Long press handler for stopping timer
    useEffect(() => {
        if (isLongPressing && isRunning) {
            const timer = setTimeout(() => {
                setIsLongPressing(false);
                fillAnim.setValue(0);
                onLongPress();
            }, 800);
            return () => clearTimeout(timer);
        }
    }, [isLongPressing, isRunning, onLongPress, fillAnim]);

    // Pulse animation
    useEffect(() => {
        if (isRunning && !isPaused) {
            const pulse = Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.05,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                ])
            );
            pulse.start();
            return () => pulse.stop();
        } else {
            pulseAnim.setValue(1);
        }
    }, [isRunning, isPaused, pulseAnim]);

    const getTimeUnits = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return {
            hrs: hrs.toString().padStart(2, '0'),
            mins: mins.toString().padStart(2, '0'),
            secs: secs.toString().padStart(2, '0'),
        };
    };

    const getStatusText = () => {
        if (!isRunning) {
            if (!displayTask) return 'HOLD TO SELECT';
            return 'START';
        }
        if (isPaused) return 'RESUME';
        return 'PAUSE';
    };

    const getIcon = () => {
        if (!isRunning) return <Play size={28} color={theme.colors.text} weight="fill" />;
        if (isPaused) return <Play size={28} color={theme.colors.textInverse} weight="fill" />;
        return <Pause size={28} color={theme.colors.textInverse} weight="fill" />;
    };

    const fillScale = fillAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 15],
    });

    return (
        <View style={styles.container}>
            {/* Radial Menu */}
            {showRadialMenu && (
                <Animated.View
                    style={[
                        styles.radialContainer,
                        {
                            opacity: radialAnim,
                            transform: [{ scale: radialAnim }],
                        },
                    ]}
                >
                    {tasks.map((task, index) => (
                        <FloatingRadialItem
                            key={task.taskId}
                            task={task}
                            index={index}
                            totalTasks={tasks.length}
                            isHovered={index === hoveredTaskIndex}
                            isSelected={selectedTask?.taskId === task.taskId}
                            getTaskPosition={getTaskPosition}
                        />
                    ))}
                </Animated.View>
            )}

            {/* Long press fill effect */}
            {isLongPressing && (
                <Animated.View
                    style={[
                        styles.fillEffect,
                        {
                            backgroundColor: displayColor,
                            transform: [{ scale: fillScale }],
                        },
                    ]}
                />
            )}

            {/* Main circle with pan responder */}
            <Animated.View
                {...panResponder.panHandlers}
                style={[
                    styles.outerRing,
                    {
                        borderColor: isRunning ? displayColor : theme.colors.border,
                        transform: [{ scale: pulseAnim }],
                        opacity: showRadialMenu ? 0.3 : 1,
                    },
                ]}
            >
                <View
                    style={[
                        styles.circle,
                        {
                            backgroundColor: isRunning ? displayColor : theme.colors.surface,
                            borderColor: isRunning ? theme.colors.text : (displayTask ? displayColor : theme.colors.border),
                        },
                    ]}
                >
                    {/* Task name at top */}
                    {displayTask && (
                        <Text
                            style={[
                                styles.taskName,
                                { color: isRunning ? theme.colors.textInverse : displayColor },
                            ]}
                            numberOfLines={1}
                        >
                            {displayTask.taskName}
                        </Text>
                    )}

                    {/* Stacked Time Display */}
                    <View style={styles.timeDisplay}>
                        <View style={styles.timeUnit}>
                            <Text
                                style={[
                                    styles.timeNumber,
                                    { color: isRunning ? theme.colors.textInverse : theme.colors.text },
                                ]}
                            >
                                {getTimeUnits(elapsedTime).hrs}
                            </Text>
                            <Text
                                style={[
                                    styles.timeLabel,
                                    { color: isRunning ? 'rgba(255,255,255,0.7)' : theme.colors.textLight },
                                ]}
                            >
                                HRS
                            </Text>
                        </View>

                        <Text
                            style={[
                                styles.timeSeparator,
                                { color: isRunning ? theme.colors.textInverse : theme.colors.text },
                            ]}
                        >
                            :
                        </Text>

                        <View style={styles.timeUnit}>
                            <Text
                                style={[
                                    styles.timeNumber,
                                    { color: isRunning ? theme.colors.textInverse : theme.colors.text },
                                ]}
                            >
                                {getTimeUnits(elapsedTime).mins}
                            </Text>
                            <Text
                                style={[
                                    styles.timeLabel,
                                    { color: isRunning ? 'rgba(255,255,255,0.7)' : theme.colors.textLight },
                                ]}
                            >
                                MIN
                            </Text>
                        </View>

                        <Text
                            style={[
                                styles.timeSeparator,
                                { color: isRunning ? theme.colors.textInverse : theme.colors.text },
                            ]}
                        >
                            :
                        </Text>

                        <View style={styles.timeUnit}>
                            <Text
                                style={[
                                    styles.timeNumber,
                                    { color: isRunning ? theme.colors.textInverse : theme.colors.text },
                                ]}
                            >
                                {getTimeUnits(elapsedTime).secs}
                            </Text>
                            <Text
                                style={[
                                    styles.timeLabel,
                                    { color: isRunning ? 'rgba(255,255,255,0.7)' : theme.colors.textLight },
                                ]}
                            >
                                SEC
                            </Text>
                        </View>
                    </View>

                    <View style={styles.actionRow}>
                        {getIcon()}
                        <Text
                            style={[
                                styles.action,
                                { color: isRunning ? theme.colors.textInverse : theme.colors.text },
                            ]}
                        >
                            {getStatusText()}
                        </Text>
                    </View>

                    {isRunning && (
                        <Text style={styles.hint}>Hold to finish</Text>
                    )}
                </View>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    fillEffect: {
        position: 'absolute',
        width: 50,
        height: 50,
        borderRadius: 25,
        zIndex: 10,
    },
    radialContainer: {
        position: 'absolute',
        width: RADIAL_RADIUS * 2 + 100,
        height: RADIAL_RADIUS * 2 + 100,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 20,
    },
    radialItem: {
        position: 'absolute',
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    radialItemText: {
        color: theme.colors.textInverse,
        fontWeight: '700',
        textAlign: 'center',
    },
    outerRing: {
        width: 280,
        height: 280,
        borderRadius: 140,
        borderWidth: 4,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
    },
    circle: {
        width: 250,
        height: 250,
        borderRadius: 125,
        borderWidth: 4,
        alignItems: 'center',
        justifyContent: 'center',
    },
    taskName: {
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 8,
        maxWidth: 180,
        textAlign: 'center',
    },
    timeDisplay: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    timeUnit: {
        alignItems: 'center',
        minWidth: 48,
    },
    timeNumber: {
        fontSize: 32,
        fontWeight: '900',
        fontVariant: ['tabular-nums'],
    },
    timeLabel: {
        fontSize: 9,
        fontWeight: '600',
        letterSpacing: 1,
        marginTop: -2,
    },
    timeSeparator: {
        fontSize: 28,
        fontWeight: '800',
        marginTop: -12,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
        gap: 6,
    },
    action: {
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 2,
    },
    hint: {
        fontSize: 10,
        color: 'rgba(255,255,255,0.7)',
        marginTop: 6,
        letterSpacing: 1,
    },
});
