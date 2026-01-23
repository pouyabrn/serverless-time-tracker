import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

interface PixelHeaderProps {
    title: string;
}

export function PixelHeader({ title }: PixelHeaderProps) {
    return (
        <SafeAreaView edges={['top']} style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.windowHeader}>
                    <Text style={styles.title}>{title}</Text>
                    <View style={styles.windowControls}>
                        <View style={[styles.controlDot, { backgroundColor: theme.colors.error }]} />
                        <View style={[styles.controlDot, { backgroundColor: theme.colors.warning }]} />
                        <View style={[styles.controlDot, { backgroundColor: theme.colors.success }]} />
                    </View>
                </View>
                <View style={styles.decorationLine} />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        backgroundColor: theme.colors.surface,
        zIndex: 10,
    },
    container: {
        backgroundColor: theme.colors.surface,
        paddingTop: 10,
        paddingBottom: 0,
    },
    windowHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: theme.spacing.lg,
        paddingBottom: theme.spacing.sm,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: theme.colors.text,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    windowControls: {
        flexDirection: 'row',
        gap: 6,
        padding: 4,
        backgroundColor: theme.colors.surfaceAlt,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: theme.colors.border,
    },
    controlDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.1)',
    },
    decorationLine: {
        height: 4,
        backgroundColor: theme.colors.border,
        width: '100%',
        marginBottom: 4, // create double border effect
        borderBottomWidth: 2,
        borderBottomColor: theme.colors.text,
    },
});
