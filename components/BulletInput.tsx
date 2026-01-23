import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { Plus, X, NotePencil, ArrowCounterClockwise } from 'phosphor-react-native';
import { theme } from '../constants/theme';
import { PixelButton } from './PixelButton';

interface BulletInputProps {
    onSave: (details: string[]) => void;
    onCancel: () => void; // Used for "go back/resume" logic now
    taskName?: string;
    duration?: string;
    taskColor?: string; // New: Task color for theming
}

export function BulletInput({
    onSave,
    onCancel,
    taskName,
    duration,
    taskColor = theme.colors.primary,
}: BulletInputProps) {
    const [bullets, setBullets] = useState<string[]>(['']);

    const addBullet = () => {
        setBullets([...bullets, '']);
    };

    const updateBullet = (index: number, text: string) => {
        const newBullets = [...bullets];
        newBullets[index] = text;
        setBullets(newBullets);
    };

    const removeBullet = (index: number) => {
        if (bullets.length === 1) {
            setBullets(['']);
            return;
        }
        const newBullets = bullets.filter((_, i) => i !== index);
        setBullets(newBullets);
    };

    const handleSave = () => {
        const validBullets = bullets.filter((b) => b.trim());
        onSave(validBullets);
    };

    return (
        <View style={[styles.container, { borderColor: taskColor }]}>
            <View style={styles.header}>
                <View style={styles.titleRow}>
                    <NotePencil size={24} color={taskColor} weight="fill" />
                    <Text style={styles.title}>What did you do?</Text>
                </View>
                {taskName && (
                    <View style={styles.taskInfo}>
                        <View style={[styles.colorDot, { backgroundColor: taskColor }]} />
                        <Text style={[styles.taskName, { color: taskColor }]}>{taskName}</Text>
                        {duration && <Text style={styles.duration}>• {duration}</Text>}
                    </View>
                )}
            </View>

            <ScrollView style={styles.bulletList} showsVerticalScrollIndicator={false}>
                {bullets.map((bullet, index) => (
                    <View key={index} style={styles.bulletRow}>
                        <Text style={[styles.bulletPoint, { color: taskColor }]}>•</Text>
                        <TextInput
                            style={[styles.bulletInput, { borderBottomColor: taskColor + '40' }]} // 25% opacity
                            value={bullet}
                            onChangeText={(text) => updateBullet(index, text)}
                            placeholder="Add a note..."
                            placeholderTextColor={theme.colors.textLight}
                            multiline
                            autoFocus={index === bullets.length - 1}
                        />
                        <TouchableOpacity
                            onPress={() => removeBullet(index)}
                            style={styles.removeBtn}
                        >
                            <X size={18} color={theme.colors.textLight} />
                        </TouchableOpacity>
                    </View>
                ))}

                <TouchableOpacity style={styles.addBtn} onPress={addBullet}>
                    <Plus size={20} color={taskColor} />
                    <Text style={[styles.addBtnText, { color: taskColor }]}>Add bullet point</Text>
                </TouchableOpacity>
            </ScrollView>

            <View style={styles.footer}>
                {/* Undo Stop / Resume Button */}
                <TouchableOpacity style={styles.resumeLink} onPress={onCancel}>
                    <ArrowCounterClockwise size={16} color={theme.colors.textLight} />
                    <Text style={styles.resumeText}>Resume Tracking</Text>
                </TouchableOpacity>

                <View style={styles.actions}>
                    <PixelButton
                        title="Skip"
                        onPress={() => onSave([])}
                        variant="outline"
                        size="small"
                        style={styles.actionBtn}
                        color={taskColor} // Pass color to button if supported or just stick to theme? PixelButton might need update
                    />
                    <PixelButton
                        title="Save"
                        onPress={handleSave}
                        size="small"
                        style={styles.actionBtn}
                        color={taskColor} // Let's check PixelButton implementation
                    />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.surface,
        borderWidth: 3,
        borderRadius: 12,
        padding: theme.spacing.lg,
        margin: theme.spacing.lg,
        maxHeight: 500,
        shadowColor: theme.colors.text,
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 0,
        elevation: 4,
    },
    header: {
        marginBottom: theme.spacing.md,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginBottom: theme.spacing.sm,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.colors.text,
        textAlign: 'center',
        letterSpacing: 0.5,
    },
    taskInfo: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        backgroundColor: theme.colors.surfaceAlt,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 16,
        alignSelf: 'center',
    },
    colorDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    taskName: {
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    duration: {
        fontSize: 14,
        color: theme.colors.textLight,
        fontWeight: '500',
    },
    bulletList: {
        maxHeight: 250,
    },
    bulletRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: theme.spacing.sm,
    },
    bulletPoint: {
        fontSize: 20,
        marginRight: theme.spacing.sm,
        marginTop: 2,
    },
    bulletInput: {
        flex: 1,
        fontSize: 16,
        color: theme.colors.text,
        borderBottomWidth: 2,
        paddingVertical: 8,
        paddingRight: 8,
        minHeight: 40,
    },
    removeBtn: {
        padding: 8,
        marginTop: 4,
    },
    addBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: theme.spacing.md,
        gap: 8,
        marginTop: 4,
        opacity: 0.8,
    },
    addBtnText: {
        fontSize: 14,
        fontWeight: '600',
    },
    footer: {
        marginTop: theme.spacing.lg,
        gap: theme.spacing.md,
    },
    resumeLink: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: 8,
    },
    resumeText: {
        fontSize: 14,
        color: theme.colors.textLight,
        textDecorationLine: 'underline',
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: theme.spacing.md,
    },
    actionBtn: {
        flex: 1,
    },
});
