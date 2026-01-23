import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { CaretLeft, CaretRight, CalendarBlank } from 'phosphor-react-native';
import { theme } from '../constants/theme';
import { PixelButton } from './PixelButton';

interface DateFilterProps {
    currentDate: Date;
    onDateChange: (date: Date) => void;
}

export function DateFilter({ currentDate, onDateChange }: DateFilterProps) {
    const [showPicker, setShowPicker] = useState(false);

    const handlePrevDay = () => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() - 1);
        onDateChange(newDate);
    };

    const handleNextDay = () => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() + 1);
        // Optional: Prevent future dates?
        onDateChange(newDate);
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
        });
    };

    // Improved visual design for date picker
    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={handlePrevDay} style={styles.arrowBtn}>
                <CaretLeft size={20} color={theme.colors.text} weight="bold" />
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.dateDisplay}
                onPress={() => setShowPicker(true)} // Future: Open full calendar
            >
                <CalendarBlank size={18} color={theme.colors.secondary} weight="fill" />
                <Text style={styles.dateText}>{formatDate(currentDate)}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleNextDay} style={styles.arrowBtn}>
                <CaretRight size={20} color={theme.colors.text} weight="bold" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: theme.spacing.sm,
        gap: 12,
    },
    arrowBtn: {
        width: 36,
        height: 36,
        backgroundColor: theme.colors.surface,
        borderWidth: 2,
        borderColor: theme.colors.border,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        // Pixel shadow
        shadowColor: theme.colors.text,
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 0,
        elevation: 2,
    },
    dateDisplay: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: theme.colors.surface,
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderWidth: 2,
        borderColor: theme.colors.secondary,
        borderRadius: 8,
        minWidth: 180,
        justifyContent: 'center',
        // Pixel shadow
        shadowColor: theme.colors.secondary,
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 0,
        elevation: 2,
    },
    dateText: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.text,
        letterSpacing: 0.5,
    },
});
