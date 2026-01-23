import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useTransition } from '../contexts/TransitionContext';
import { theme } from '../constants/theme';

export function PixelTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const { startTransition } = useTransition();

    return (
        <View style={styles.container}>
            <View style={styles.dock}>
                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const label =
                        options.tabBarLabel !== undefined
                            ? options.tabBarLabel
                            : options.title !== undefined
                                ? options.title
                                : route.name;

                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            // Trigger cloud transition before navigating
                            startTransition(() => {
                                navigation.navigate(route.name, route.params);
                            });
                        }
                    };

                    const onLongPress = () => {
                        navigation.emit({
                            type: 'tabLongPress',
                            target: route.key,
                        });
                    };

                    // Icon Renderer
                    const Icon = options.tabBarIcon;

                    return (
                        <TouchableOpacity
                            key={route.key}
                            accessibilityRole="button"
                            accessibilityState={isFocused ? { selected: true } : {}}
                            accessibilityLabel={options.tabBarAccessibilityLabel}
                            testID={options.tabBarTestID}
                            onPress={onPress}
                            onLongPress={onLongPress}
                            style={[
                                styles.tabBtn,
                                isFocused && styles.tabBtnActive
                            ]}
                        >
                            <View style={styles.iconContainer}>
                                {Icon && Icon({
                                    focused: isFocused,
                                    color: isFocused ? theme.colors.textInverse : theme.colors.text,
                                    size: 24
                                })}
                            </View>
                            {isFocused && (
                                <Text style={styles.label}>
                                    {typeof label === 'string' ? label : ''}
                                </Text>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: 'center',
        paddingBottom: 20, // Bottom safe area offset
    },
    dock: {
        flexDirection: 'row',
        backgroundColor: theme.colors.surface,
        borderRadius: 30, // Pill shape
        borderWidth: 3,
        borderColor: theme.colors.text,
        padding: 8,
        gap: 8,
        // Floating shadow
        shadowColor: theme.colors.text,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
    },
    tabBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        gap: 8,
    },
    tabBtnActive: {
        backgroundColor: theme.colors.primary,
        borderWidth: 2,
        borderColor: theme.colors.text,
        marginBottom: 4, // Pop up effect
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.textInverse,
        letterSpacing: 0.5,
    },
});
