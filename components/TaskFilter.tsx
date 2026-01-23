import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Check, Funnel } from 'phosphor-react-native';
import { theme } from '../constants/theme';
import { Task } from '../lib/supabase';

interface TaskFilterProps {
    tasks: Task[];
    selectedTaskIds: number[];
    onToggleTask: (taskId: number) => void;
    taskTotals: Record<number, number>; // taskId -> totalSeconds
}

export function TaskFilter({ tasks, selectedTaskIds, onToggleTask, taskTotals }: TaskFilterProps) {
    const isSelected = (id: number) => selectedTaskIds.includes(id);

    const formatDuration = (seconds: number): string => {
        if (!seconds) return '0m';
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        if (hrs > 0) {
            return `${hrs}h ${mins}m`;
        }
        return `${mins}m`;
    };

    const grandTotal = Object.values(taskTotals).reduce((a, b) => a + b, 0);

    return (
        <View style={styles.container}>
            <View style={styles.labelRow}>
                <Funnel size={16} color={theme.colors.textLight} weight="fill" />
                <Text style={styles.label}>Filter by Task</Text>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <TouchableOpacity
                    style={[
                        styles.chip,
                        selectedTaskIds.length === 0 && styles.chipActive
                    ]}
                    onPress={() => selectedTaskIds.length > 0 && tasks.forEach(t => onToggleTask(t.taskId))}
                >
                    <Text style={[
                        styles.chipText,
                        selectedTaskIds.length === 0 && styles.chipTextActive
                    ]}>
                        All ({formatDuration(grandTotal)})
                    </Text>
                </TouchableOpacity>

                {tasks.map((task) => (
                    <TouchableOpacity
                        key={task.taskId}
                        style={[
                            styles.chip,
                            isSelected(task.taskId) && {
                                borderColor: task.taskColour,
                                backgroundColor: task.taskColour + '20', // 20% opacity
                            }
                        ]}
                        onPress={() => onToggleTask(task.taskId)}
                    >
                        <View
                            style={[
                                styles.colorDot,
                                { backgroundColor: task.taskColour }
                            ]}
                        />
                        <Text style={[
                            styles.chipText,
                            isSelected(task.taskId) && { color: theme.colors.text }
                        ]}>
                            {task.taskName}
                        </Text>

                        {/* Duration Badge */}
                        <View style={[
                            styles.durationBadge,
                            isSelected(task.taskId) ?
                                { backgroundColor: task.taskColour } :
                                { backgroundColor: theme.colors.border }
                        ]}>
                            <Text style={[
                                styles.durationText,
                                isSelected(task.taskId) && { color: theme.colors.textInverse }
                            ]}>
                                {formatDuration(taskTotals[task.taskId] || 0)}
                            </Text>
                        </View>

                        {isSelected(task.taskId) && (
                            <Check size={12} color={theme.colors.text} weight="bold" />
                        )}
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: theme.spacing.md,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
        paddingHorizontal: theme.spacing.lg,
    },
    label: {
        fontSize: 12,
        color: theme.colors.textLight,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    scrollContent: {
        paddingHorizontal: theme.spacing.lg,
        gap: 8,
        paddingBottom: 4, // for shadow
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface,
    },
    chipActive: {
        borderColor: theme.colors.primary,
        backgroundColor: theme.colors.primary + '20',
    },
    chipText: {
        fontSize: 13,
        color: theme.colors.textLight,
        fontWeight: '600',
    },
    chipTextActive: {
        color: theme.colors.primary,
    },
    colorDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    durationBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
        minWidth: 30,
        alignItems: 'center',
    },
    durationText: {
        fontSize: 10,
        fontWeight: '700',
        color: theme.colors.textLight,
    },
});
