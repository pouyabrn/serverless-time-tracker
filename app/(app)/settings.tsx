import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Modal,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Plus, SignOut, Trash, Gear, Sparkle } from 'phosphor-react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useTimer } from '../../contexts/TimerContext';
import { PixelButton } from '../../components/PixelButton';
import { PixelInput } from '../../components/PixelInput';
import { theme, taskColors } from '../../constants/theme';
import { supabase } from '../../lib/supabase';

export default function SettingsScreen() {
    const { user, signOut } = useAuth();
    const { tasks, loadTasks, createTask } = useTimer();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newTaskName, setNewTaskName] = useState('');
    const [selectedColor, setSelectedColor] = useState(taskColors[0]);
    const [creating, setCreating] = useState(false);

    const handleCreateTask = async () => {
        if (!newTaskName.trim()) {
            Alert.alert('Missing Info', 'Please enter a task name');
            return;
        }

        setCreating(true);
        const task = await createTask(newTaskName.trim(), selectedColor, 'star');
        setCreating(false);

        if (task) {
            setShowCreateModal(false);
            setNewTaskName('');
            setSelectedColor(taskColors[0]);
        } else {
            Alert.alert('Error', 'Failed to create task');
        }
    };

    const handleDeleteTask = async (taskId: number, taskName: string) => {
        Alert.alert(
            'Delete Task',
            `Are you sure you want to delete "${taskName}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        await supabase.from('Tasks').delete().eq('taskId', taskId);
                        loadTasks();
                    },
                },
            ]
        );
    };

    const handleSignOut = () => {
        Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Sign Out', style: 'destructive', onPress: signOut },
        ]);
    };

    return (
        <LinearGradient
            colors={[theme.colors.backgroundStart, theme.colors.backgroundMid, theme.colors.backgroundEnd]}
            style={styles.container}
        >
            <SafeAreaView style={styles.safeArea}>
                <ScrollView contentContainerStyle={styles.content}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.titleRow}>
                            <Gear size={22} color={theme.colors.text} weight="fill" />
                            <Text style={styles.title}>Settings</Text>
                        </View>
                    </View>

                    {/* Tasks Section */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <View style={styles.sectionTitleRow}>
                                <Sparkle size={20} color={theme.colors.secondary} weight="fill" />
                                <Text style={styles.sectionTitle}>Your Tasks</Text>
                            </View>
                            <TouchableOpacity
                                style={styles.addBtn}
                                onPress={() => setShowCreateModal(true)}
                            >
                                <Plus size={20} color={theme.colors.textInverse} weight="bold" />
                            </TouchableOpacity>
                        </View>

                        {tasks.length === 0 ? (
                            <View style={styles.emptyTasks}>
                                <Text style={styles.emptyText}>No tasks yet!</Text>
                                <Text style={styles.emptySubtext}>Tap + to create one</Text>
                            </View>
                        ) : (
                            <View style={styles.taskList}>
                                {tasks.map((task) => (
                                    <View key={task.taskId} style={styles.taskItem}>
                                        <View
                                            style={[
                                                styles.taskColor,
                                                { backgroundColor: task.taskColour || theme.colors.primary },
                                            ]}
                                        />
                                        <Text style={styles.taskName}>{task.taskName}</Text>
                                        <TouchableOpacity
                                            onPress={() => handleDeleteTask(task.taskId, task.taskName)}
                                            style={styles.deleteBtn}
                                        >
                                            <Trash size={18} color={theme.colors.error} />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>

                    {/* Account Section */}
                    <View style={styles.section}>
                        <View style={styles.sectionTitleRow}>
                            <SignOut size={20} color={theme.colors.text} />
                            <Text style={styles.sectionTitle}>Account</Text>
                        </View>
                        <View style={styles.accountCard}>
                            <Text style={styles.email}>{user?.email}</Text>
                            <PixelButton
                                title="Sign Out"
                                onPress={handleSignOut}
                                variant="outline"
                                size="small"
                            />
                        </View>
                    </View>

                    {/* Version */}
                    <View style={styles.version}>
                        <Text style={styles.versionText}>v1.0.0</Text>
                    </View>
                </ScrollView>
            </SafeAreaView>

            {/* Create Task Modal */}
            <Modal
                visible={showCreateModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowCreateModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>New Task</Text>
                        </View>

                        <View style={styles.modalBody}>
                            <PixelInput
                                label="Task Name"
                                placeholder="What do you want to track?"
                                value={newTaskName}
                                onChangeText={setNewTaskName}
                            />

                            <Text style={styles.colorLabel}>Color</Text>
                            <View style={styles.colorGrid}>
                                {taskColors.map((color) => (
                                    <TouchableOpacity
                                        key={color}
                                        style={[
                                            styles.colorOption,
                                            { backgroundColor: color },
                                            selectedColor === color && styles.colorSelected,
                                        ]}
                                        onPress={() => setSelectedColor(color)}
                                    />
                                ))}
                            </View>

                            <View style={styles.modalActions}>
                                <PixelButton
                                    title="Cancel"
                                    onPress={() => setShowCreateModal(false)}
                                    variant="outline"
                                    size="small"
                                    style={styles.modalBtn}
                                />
                                <PixelButton
                                    title="Create"
                                    onPress={handleCreateTask}
                                    loading={creating}
                                    size="small"
                                    style={styles.modalBtn}
                                />
                            </View>
                        </View>
                    </View>
                </View>
            </Modal>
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
    content: {
        padding: theme.spacing.lg,
    },
    header: {
        marginBottom: theme.spacing.md,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: theme.colors.text,
    },
    section: {
        marginBottom: theme.spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.md,
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    addBtn: {
        backgroundColor: theme.colors.primary,
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: theme.colors.text,
    },
    emptyTasks: {
        backgroundColor: theme.colors.surface,
        borderWidth: 3,
        borderColor: theme.colors.border,
        borderRadius: 12,
        padding: theme.spacing.xl,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
    },
    emptySubtext: {
        fontSize: 14,
        color: theme.colors.textLight,
        marginTop: 4,
    },
    taskList: {
        backgroundColor: theme.colors.surface,
        borderWidth: 3,
        borderColor: theme.colors.border,
        borderRadius: 12,
        overflow: 'hidden',
    },
    taskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: theme.spacing.md,
        borderBottomWidth: 2,
        borderBottomColor: theme.colors.borderLight,
    },
    taskColor: {
        width: 24,
        height: 24,
        borderRadius: 12,
        marginRight: theme.spacing.md,
        borderWidth: 2,
        borderColor: theme.colors.text,
    },
    taskName: {
        flex: 1,
        fontSize: 16,
        color: theme.colors.text,
    },
    deleteBtn: {
        padding: 8,
    },
    accountCard: {
        backgroundColor: theme.colors.surface,
        borderWidth: 3,
        borderColor: theme.colors.border,
        borderRadius: 12,
        padding: theme.spacing.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: theme.spacing.md,
    },
    email: {
        fontSize: 14,
        color: theme.colors.text,
        flex: 1,
        marginRight: theme.spacing.md,
    },
    version: {
        alignItems: 'center',
        marginTop: theme.spacing.xl,
    },
    versionText: {
        fontSize: 12,
        color: theme.colors.textLight,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.lg,
    },
    modalContent: {
        backgroundColor: theme.colors.surface,
        borderWidth: 3,
        borderColor: theme.colors.text,
        borderRadius: 12,
        width: '100%',
        maxWidth: 340,
        overflow: 'hidden',
    },
    modalHeader: {
        backgroundColor: theme.colors.secondary,
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 2,
        borderBottomColor: theme.colors.text,
    },
    modalTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textInverse,
        textAlign: 'center',
    },
    modalBody: {
        padding: theme.spacing.lg,
    },
    colorLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.text,
        marginBottom: theme.spacing.sm,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: theme.spacing.lg,
    },
    colorOption: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: theme.colors.border,
    },
    colorSelected: {
        borderWidth: 4,
        borderColor: theme.colors.text,
    },
    modalActions: {
        flexDirection: 'row',
        gap: theme.spacing.md,
    },
    modalBtn: {
        flex: 1,
    },
});
