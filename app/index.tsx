import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Clock, Sparkle } from 'phosphor-react-native';
import { useAuth } from '../contexts/AuthContext';
import { PixelButton } from '../components/PixelButton';
import { PixelInput } from '../components/PixelInput';
import { theme } from '../constants/theme';

export default function LoginScreen() {
    const { signIn, signUp, session, loading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (session) {
            router.replace('/(app)');
        }
    }, [session]);

    const handleAuth = async () => {
        if (!email || !password) {
            Alert.alert('Missing Info', 'Please enter both email and password');
            return;
        }

        setIsLoading(true);
        try {
            if (isSignUp) {
                const { error, needsVerification } = await signUp(email, password);
                if (error) {
                    Alert.alert('Sign Up Failed', error.message);
                } else if (needsVerification) {
                    Alert.alert(
                        'Check Your Email',
                        'We sent you a verification link. Please check your inbox!'
                    );
                }
            } else {
                const { error } = await signIn(email, password);
                if (error) {
                    Alert.alert('Login Failed', error.message);
                }
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (loading) {
        return (
            <LinearGradient
                colors={[theme.colors.backgroundStart, theme.colors.backgroundMid, theme.colors.backgroundEnd]}
                style={styles.loadingContainer}
            >
                <Sparkle size={32} color={theme.colors.secondary} weight="fill" />
                <Text style={styles.loadingText}>Loading...</Text>
            </LinearGradient>
        );
    }

    return (
        <LinearGradient
            colors={[theme.colors.backgroundStart, theme.colors.backgroundMid, theme.colors.backgroundEnd]}
            style={styles.container}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.pixelWindow}>
                            <View style={styles.windowHeader}>
                                <View style={styles.windowButtons}>
                                    <View style={[styles.windowBtn, { backgroundColor: '#FF6B6B' }]} />
                                    <View style={[styles.windowBtn, { backgroundColor: '#FFE66D' }]} />
                                    <View style={[styles.windowBtn, { backgroundColor: '#4ECDC4' }]} />
                                </View>
                            </View>
                            <View style={styles.windowContent}>
                                <Clock size={48} color={theme.colors.primary} weight="fill" />
                                <Text style={styles.title}>Time Tracker</Text>
                                <Text style={styles.subtitle}>Track your time, cutely!</Text>
                            </View>
                        </View>
                    </View>

                    {/* Form */}
                    <View style={styles.formContainer}>
                        <View style={styles.form}>
                            <Text style={styles.formTitle}>
                                {isSignUp ? 'Create Account' : 'Welcome Back'}
                            </Text>

                            <PixelInput
                                label="Email"
                                placeholder="your@email.com"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoComplete="email"
                            />

                            <PixelInput
                                label="Password"
                                placeholder="••••••••"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                autoCapitalize="none"
                            />

                            <PixelButton
                                title={isSignUp ? 'Sign Up' : 'Log In'}
                                onPress={handleAuth}
                                loading={isLoading}
                                style={styles.authButton}
                            />

                            <PixelButton
                                title={isSignUp ? 'Already have an account?' : "Don't have an account?"}
                                onPress={() => setIsSignUp(!isSignUp)}
                                variant="outline"
                                size="small"
                                style={styles.switchButton}
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    loadingText: {
        fontSize: 18,
        color: theme.colors.text,
        fontWeight: '600',
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: theme.spacing.lg,
        paddingTop: 60,
        paddingBottom: theme.spacing.xl,
    },
    header: {
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    pixelWindow: {
        backgroundColor: theme.colors.surface,
        borderWidth: 3,
        borderColor: theme.colors.text,
        borderRadius: 8,
        overflow: 'hidden',
        width: '100%',
        maxWidth: 300,
    },
    windowHeader: {
        backgroundColor: theme.colors.secondary,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderBottomWidth: 2,
        borderBottomColor: theme.colors.text,
    },
    windowButtons: {
        flexDirection: 'row',
        gap: 6,
    },
    windowBtn: {
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: theme.colors.text,
    },
    windowContent: {
        padding: theme.spacing.lg,
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: theme.colors.text,
        letterSpacing: 2,
        textTransform: 'uppercase',
        marginTop: theme.spacing.sm,
    },
    subtitle: {
        fontSize: 14,
        color: theme.colors.textLight,
        marginTop: theme.spacing.xs,
    },
    formContainer: {
        alignItems: 'center',
    },
    form: {
        backgroundColor: theme.colors.surface,
        borderWidth: 3,
        borderColor: theme.colors.text,
        borderRadius: 8,
        padding: theme.spacing.lg,
        width: '100%',
        maxWidth: 340,
    },
    formTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
        textAlign: 'center',
        marginBottom: theme.spacing.lg,
    },
    authButton: {
        marginTop: theme.spacing.sm,
    },
    switchButton: {
        marginTop: theme.spacing.md,
    },
});
