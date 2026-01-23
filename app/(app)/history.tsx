import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    SectionList,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CalendarBlank, ClipboardText, Sparkle } from 'phosphor-react-native';
import { supabase, Audit, Task, Detail } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { theme } from '../../constants/theme';
import { DateFilter } from '../../components/DateFilter';
import { TaskFilter } from '../../components/TaskFilter';

interface AuditWithDetails extends Audit {
    task?: Task;
    details: Detail[];
}

interface DaySection {
    title: string;
    data: AuditWithDetails[];
}

export default function HistoryScreen() {
    const { user } = useAuth();
    const [sections, setSections] = useState<DaySection[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    // Filters
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);
    const [allTasks, setAllTasks] = useState<Task[]>([]);
    const [taskTotals, setTaskTotals] = useState<Record<number, number>>({});

    // Toggle task filter selection
    const handleToggleTask = (taskId: number) => {
        if (selectedTaskIds.includes(taskId)) {
            setSelectedTaskIds(selectedTaskIds.filter(id => id !== taskId));
        } else {
            setSelectedTaskIds([...selectedTaskIds, taskId]);
        }
    };

    const loadHistory = async () => {
        if (!user) return;
        setLoading(true);

        try {
            // 1. Get Tasks (for mapping and filter list)
            const { data: tasks } = await supabase.from('Tasks').select('*');
            if (tasks) setAllTasks(tasks);
            const taskMap = new Map(tasks?.map((t) => [t.taskId, t]) || []);

            // 2. Build Query
            const startOfDay = new Date(currentDate);
            startOfDay.setHours(0, 0, 0, 0);

            const endOfDay = new Date(currentDate);
            endOfDay.setHours(23, 59, 59, 999);

            // Fetch ALL audits for the day first to calculate totals correctly
            // (Even if we filter the list view, totals should probably reflect the day's reality?
            // Actually, user probably wants to filter the list but see totals for available tasks)

            let query = supabase
                .from('Audit')
                .select('*')
                .eq('authId', user.id)
                .gte('created_at', startOfDay.toISOString())
                .lte('created_at', endOfDay.toISOString())
                .not('finished_at', 'is', null)
                .order('created_at', { ascending: false });

            // We get all audits for the day to compute totals
            const { data: allDayAudits, error } = await query;

            if (error || !allDayAudits) {
                console.error('Error loading history:', error);
                setLoading(false);
                return;
            }

            // Calculate totals for the day
            const totals: Record<number, number> = {};
            allDayAudits.forEach(audit => {
                if (!audit.taskId || !audit.finished_at) return;
                const start = new Date(audit.created_at).getTime();
                const end = new Date(audit.finished_at).getTime();
                const durationSec = Math.floor((end - start) / 1000);
                totals[audit.taskId] = (totals[audit.taskId] || 0) + durationSec;
            });
            setTaskTotals(totals);


            // Now filter for display if needed
            let displayAudits = allDayAudits;
            if (selectedTaskIds.length > 0) {
                displayAudits = allDayAudits.filter(a => a.taskId && selectedTaskIds.includes(a.taskId));
            }

            // 3. Get Details
            const { data: details } = await supabase
                .from('Details')
                .select('*')
                .in(
                    'auditId',
                    displayAudits.map((a) => a.auditId)
                );

            // 4. Group by Day
            const dayKey = currentDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
            });

            const auditWithDetailsList: AuditWithDetails[] = displayAudits.map((audit) => {
                const auditDetails = details?.filter((d) => d.auditId === audit.auditId) || [];
                const task = taskMap.get(audit.taskId || 0);
                return {
                    ...audit,
                    task,
                    details: auditDetails,
                };
            });

            setSections([
                {
                    title: dayKey,
                    data: auditWithDetailsList,
                },
            ]);

        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHistory();
    }, [user, currentDate, selectedTaskIds]); // Reload when filters change

    const onRefresh = async () => {
        setRefreshing(true);
        await loadHistory();
        setRefreshing(false);
    };

    // Helper functions...
    const formatDuration = (start: string, end: string): string => {
        const startDate = new Date(start);
        const endDate = new Date(end);
        const diffMs = endDate.getTime() - startDate.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const hrs = Math.floor(diffMins / 60);
        const mins = diffMins % 60;

        if (hrs > 0) {
            return `${hrs}h ${mins}m`;
        }
        return `${mins}m`;
    };

    const formatTime = (date: string): string => {
        return new Date(date).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    };

    const renderItem = ({ item }: { item: AuditWithDetails }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View
                    style={[
                        styles.colorBar,
                        { backgroundColor: item.task?.taskColour || theme.colors.primary },
                    ]}
                />
                <View style={styles.cardInfo}>
                    <Text style={styles.taskName}>{item.task?.taskName || 'Unknown Task'}</Text>
                    <Text style={styles.timeRange}>
                        {formatTime(item.created_at)} - {formatTime(item.finished_at!)}
                    </Text>
                </View>
                <Text style={[styles.duration, { color: item.task?.taskColour || theme.colors.primary }]}>
                    {formatDuration(item.created_at, item.finished_at!)}
                </Text>
            </View>

            {item.details.length > 0 && (
                <View style={styles.details}>
                    {item.details.map((detail) => (
                        <View key={detail.detId} style={styles.detailRow}>
                            <Text style={[styles.bullet, { color: item.task?.taskColour || theme.colors.primary }]}>•</Text>
                            <Text style={styles.detailText}>{detail.detText}</Text>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );

    const renderSectionHeader = ({ section }: { section: DaySection }) => (
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
        </View>
    );

    return (
        <LinearGradient
            colors={[theme.colors.backgroundStart, theme.colors.backgroundMid, theme.colors.backgroundEnd]}
            style={styles.container}
        >
            <SafeAreaView style={styles.safeArea}>
                {/* Filters */}
                <DateFilter currentDate={currentDate} onDateChange={setCurrentDate} />
                <TaskFilter
                    tasks={allTasks}
                    selectedTaskIds={selectedTaskIds}
                    onToggleTask={handleToggleTask}
                    taskTotals={taskTotals} // Pass calculated totals
                />

                {loading ? (
                    <View style={styles.emptyState}>
                        <ActivityIndicator size="large" color={theme.colors.primary} />
                    </View>
                ) : sections.length === 0 || sections[0].data.length === 0 ? (
                    <View style={styles.emptyState}>
                        <ClipboardText size={48} color={theme.colors.textLight} />
                        <Text style={styles.emptyText}>No history for this day</Text>
                        <Text style={styles.emptySubtext}>
                            Change the date or filter
                        </Text>
                    </View>
                ) : (
                    <SectionList
                        sections={sections}
                        keyExtractor={(item) => item.auditId.toString()}
                        renderItem={renderItem}
                        renderSectionHeader={renderSectionHeader}
                        contentContainerStyle={styles.list}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                tintColor={theme.colors.primary}
                            />
                        }
                    />
                )}
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
    },
    header: {
        paddingHorizontal: theme.spacing.lg,
        paddingTop: theme.spacing.lg,
        paddingBottom: theme.spacing.md,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: theme.colors.text,
    },
    list: {
        padding: theme.spacing.lg,
        paddingTop: 0,
    },
    sectionHeader: {
        paddingVertical: theme.spacing.sm,
        marginTop: theme.spacing.sm,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.secondary,
        letterSpacing: 1,
        opacity: 0.8,
    },
    card: {
        backgroundColor: theme.colors.surface,
        borderWidth: 3,
        borderColor: theme.colors.border,
        borderRadius: 12,
        marginBottom: theme.spacing.sm,
        overflow: 'hidden',
        shadowColor: theme.colors.text,
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 0,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: theme.spacing.md,
    },
    colorBar: {
        width: 6,
        height: 40,
        borderRadius: 3,
        marginRight: theme.spacing.md,
    },
    cardInfo: {
        flex: 1,
    },
    taskName: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
    },
    timeRange: {
        fontSize: 12,
        color: theme.colors.textLight,
        marginTop: 2,
    },
    duration: {
        fontSize: 16,
        fontWeight: '700',
    },
    details: {
        borderTopWidth: 2,
        borderTopColor: theme.colors.borderLight,
        padding: theme.spacing.md,
        paddingTop: theme.spacing.sm,
    },
    detailRow: {
        flexDirection: 'row',
        marginBottom: 4,
    },
    bullet: {
        fontSize: 14,
        marginRight: 8,
    },
    detailText: {
        fontSize: 14,
        color: theme.colors.text,
        flex: 1,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.xl,
        gap: 12,
        marginTop: 40,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: theme.colors.text,
    },
    emptySubtext: {
        fontSize: 14,
        color: theme.colors.textLight,
    },
});
