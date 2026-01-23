import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Modal,
    FlatList,
    StyleSheet,
} from 'react-native';
import { CaretDown, Check } from 'phosphor-react-native';
import { theme } from '../constants/theme';
import { Task } from '../lib/supabase';

interface TaskSelectorProps {
    tasks: Task[];
    selectedTask: Task | null;
    onSelect: (task: Task) => void;
    disabled?: boolean;
}

export function TaskSelector({
    tasks,
    selectedTask,
    onSelect,
    disabled = false,
}: TaskSelectorProps) {
    const [modalVisible, setModalVisible] = useState(false);

    const handleSelect = (task: Task) => {
        onSelect(task);
        setModalVisible(false);
    };

    return (
        <>
            <TouchableOpacity
                style={[styles.selector, disabled && styles.selectorDisabled]}
                onPress={() => !disabled && setModalVisible(true)}
                disabled={disabled}
            >
                {selectedTask ? (
                    <View style={styles.selectedTask}>
                        <View
                            style={[
                                styles.colorDot,
                                { backgroundColor: selectedTask.taskColour || theme.colors.primary },
                            ]}
                        />
                        <Text style={styles.taskText} numberOfLines={1}>
                            {selectedTask.taskName}
                        </Text>
                    </View>
                ) : (
                    <Text style={styles.placeholder}>Select a task...</Text>
                )}
                <CaretDown size={20} color={theme.colors.textLight} />
            </TouchableOpacity>

            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setModalVisible(false)}
                >
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>✨ Select Task ✨</Text>
                        </View>

                        {tasks.length === 0 ? (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No tasks yet!</Text>
                                <Text style={styles.emptySubtext}>
                                    Create one in Settings 💖
                                </Text>
                            </View>
                        ) : (
                            <FlatList
                                data={tasks}
                                keyExtractor={(item) => item.taskId.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={[
                                            styles.taskItem,
                                            selectedTask?.taskId === item.taskId && styles.taskItemSelected,
                                        ]}
                                        onPress={() => handleSelect(item)}
                                    >
                                        <View
                                            style={[
                                                styles.taskColorBar,
                                                { backgroundColor: item.taskColour || theme.colors.primary },
                                            ]}
                                        />
                                        <Text style={styles.taskItemText}>{item.taskName}</Text>
                                        {selectedTask?.taskId === item.taskId && (
                                            <Check size={20} color={theme.colors.primary} weight="bold" />
                                        )}
                                    </TouchableOpacity>
                                )}
                                style={styles.taskList}
                            />
                        )}
                    </View>
                </TouchableOpacity>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    selector: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: theme.colors.surface,
        borderWidth: 3,
        borderColor: theme.colors.border,
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginHorizontal: theme.spacing.lg,
        // Pixel shadow
        shadowColor: theme.colors.text,
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 0,
        elevation: 3,
    },
    selectorDisabled: {
        opacity: 0.6,
    },
    selectedTask: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    colorDot: {
        width: 16,
        height: 16,
        borderRadius: 8,
        marginRight: 12,
        borderWidth: 2,
        borderColor: theme.colors.text,
    },
    taskText: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
        flex: 1,
    },
    placeholder: {
        fontSize: 16,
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
        maxHeight: 400,
        overflow: 'hidden',
        // Pixel shadow
        shadowColor: theme.colors.text,
        shadowOffset: { width: 5, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 0,
        elevation: 8,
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
    taskList: {
        padding: 8,
    },
    taskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderRadius: 8,
        marginBottom: 4,
    },
    taskItemSelected: {
        backgroundColor: theme.colors.backgroundStart,
    },
    taskColorBar: {
        width: 8,
        height: 32,
        borderRadius: 4,
        marginRight: 14,
    },
    taskItemText: {
        fontSize: 16,
        color: theme.colors.text,
        flex: 1,
    },
    emptyState: {
        padding: 40,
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
        marginTop: 8,
    },
});
