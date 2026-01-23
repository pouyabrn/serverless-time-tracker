import React from 'react';
import {
    TextInput,
    View,
    Text,
    StyleSheet,
    TextInputProps,
    ViewStyle,
} from 'react-native';
import { theme } from '../constants/theme';

interface PixelInputProps extends TextInputProps {
    label?: string;
    error?: string;
    containerStyle?: ViewStyle;
}

export function PixelInput({
    label,
    error,
    containerStyle,
    style,
    ...props
}: PixelInputProps) {
    return (
        <View style={[styles.container, containerStyle]}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View style={[styles.inputWrapper, error && styles.inputError]}>
                <TextInput
                    style={[styles.input, style]}
                    placeholderTextColor={theme.colors.textLight}
                    {...props}
                />
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: theme.spacing.md,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.text,
        marginBottom: theme.spacing.xs,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    inputWrapper: {
        borderWidth: 3,
        borderColor: theme.colors.border,
        borderRadius: 4,
        backgroundColor: theme.colors.surface,
        // Pixel shadow
        shadowColor: theme.colors.text,
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 0,
        elevation: 2,
    },
    inputError: {
        borderColor: theme.colors.error,
    },
    input: {
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.sm + 4,
        fontSize: 16,
        color: theme.colors.text,
    },
    errorText: {
        fontSize: 12,
        color: theme.colors.error,
        marginTop: theme.spacing.xs,
    },
});
