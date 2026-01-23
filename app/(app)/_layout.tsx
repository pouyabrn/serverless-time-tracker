import React, { useEffect } from 'react';
import { Tabs, router } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Clock, ListBullets, Gear } from 'phosphor-react-native';
import { useAuth } from '../../contexts/AuthContext';
import { TimerProvider } from '../../contexts/TimerContext';
import { TransitionProvider } from '../../contexts/TransitionContext';
import { CloudOverlay } from '../../components/CloudOverlay';
import { PixelTabBar } from '../../components/PixelTabBar';
import { PixelHeader } from '../../components/PixelHeader';
import { theme } from '../../constants/theme';

export default function AppLayout() {
    const { session, loading } = useAuth();

    useEffect(() => {
        if (!loading && !session) {
            router.replace('/');
        }
    }, [session, loading]);

    if (loading || !session) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <TransitionProvider>
            {/* Wrap everything in TransitionProvider so TabBar and Overlay can share state */}
            <TimerProvider>
                <CloudOverlay />
                <Tabs
                    tabBar={(props) => <PixelTabBar {...props} />}
                    screenOptions={{
                        header: ({ options }) => <PixelHeader title={options.title || ''} />,
                        headerShown: true, // Enable our custom header
                    }}
                >
                    <Tabs.Screen
                        name="index"
                        options={{
                            title: 'Timer',
                            headerShown: false, // Timer screen has its own internal header/layout usually, but user said "header is dull". 
                            // Actually, TimerScreen in index.tsx has a custom internal header. 
                            // Let's hide the global header for Timer if the internal one is better, OR replace it.
                            // The user said "header is dull and blunt". 
                            // My PixelHeader is nicer. Let's use it for History and Settings.
                            // For Timer, we might want to keep "headerShown: false" if the Timer screen UI requires full space or custom header.
                            // Looking at TimerScreen code: it uses SafeAreaView and has "Time Tracker" text.
                            // I'll leave it hidden for Timer (index) to avoid double headers, but use it for others?
                            // Or better: Use PixelHeader everywhere for consistency.
                            // Let's try hidden for index (Timer) first as it has specialized UI, 
                            // but show for History/Settings.
                            tabBarIcon: ({ color, size }) => (
                                <Clock size={size} color={color} weight="fill" />
                            ),
                        }}
                    />
                    <Tabs.Screen
                        name="history"
                        options={{
                            title: 'History',
                            tabBarIcon: ({ color, size }) => (
                                <ListBullets size={size} color={color} weight="fill" />
                            ),
                        }}
                    />
                    <Tabs.Screen
                        name="settings"
                        options={{
                            title: 'Settings',
                            tabBarIcon: ({ color, size }) => (
                                <Gear size={size} color={color} weight="fill" />
                            ),
                        }}
                    />
                </Tabs>
            </TimerProvider>
        </TransitionProvider>
    );
}

const styles = StyleSheet.create({
    loading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.backgroundStart,
    },
});
