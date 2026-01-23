import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { Cloud, Star, Sparkle, Heart, Flower, Moon, Sun, Diamond } from 'phosphor-react-native';
import { theme } from '../constants/theme';

const { width, height } = Dimensions.get('window');

// Main decoration items
const ITEMS = [
    // Clouds
    { type: 'cloud', top: 50, left: -60, size: 48, speed: 25000, delay: 0, color: theme.colors.surface },
    { type: 'cloud', top: 120, left: -60, size: 32, speed: 35000, delay: 5000, color: 'rgba(255,255,255,0.6)' },
    { type: 'cloud', top: 280, left: -60, size: 28, speed: 40000, delay: 12000, color: 'rgba(255,255,255,0.4)' },
    { type: 'cloud', top: 500, left: -60, size: 36, speed: 32000, delay: 8000, color: 'rgba(255,255,255,0.5)' },

    // Stars
    { type: 'star', top: 80, right: 40, size: 24, color: theme.colors.accentYellow },
    { type: 'star', top: 180, right: 100, size: 16, color: theme.colors.primary },
    { type: 'star', top: 320, left: 30, size: 14, color: theme.colors.accentYellow },
    { type: 'star', top: 420, right: 50, size: 18, color: theme.colors.secondary },
    { type: 'star', top: 550, left: 80, size: 12, color: theme.colors.accentYellow },
    { type: 'star', top: 620, right: 120, size: 16, color: theme.colors.primary },

    // Sparkles
    { type: 'sparkle', top: 200, left: 40, size: 20, color: theme.colors.accent },
    { type: 'sparkle', top: 350, right: 70, size: 16, color: theme.colors.accentLight },
    { type: 'sparkle', top: 500, left: 60, size: 14, color: theme.colors.primary },
    { type: 'sparkle', top: 580, right: 40, size: 18, color: theme.colors.secondary },

    // Hearts
    { type: 'heart', top: 150, right: 20, size: 12, color: theme.colors.primary },
    { type: 'heart', top: 380, left: 25, size: 10, color: theme.colors.secondary },
    { type: 'heart', top: 450, right: 30, size: 14, color: 'rgba(255,182,193,0.6)' },
    { type: 'heart', top: 600, left: 45, size: 11, color: theme.colors.primary },

    // Flowers
    { type: 'flower', top: 250, left: 15, size: 16, color: theme.colors.primary },
    { type: 'flower', top: 480, right: 25, size: 14, color: theme.colors.secondary },

    // Diamonds
    { type: 'diamond', top: 140, left: 70, size: 10, color: theme.colors.accentLight },
    { type: 'diamond', top: 400, right: 80, size: 12, color: theme.colors.accent },
    { type: 'diamond', top: 520, left: 45, size: 8, color: theme.colors.secondary },
];

// Small floating dots for ambient effect
const DOTS = [
    { top: '12%', left: '8%', size: 4, color: theme.colors.primary, delay: 0 },
    { top: '18%', right: '12%', size: 3, color: theme.colors.secondary, delay: 200 },
    { top: '25%', left: '92%', size: 4, color: theme.colors.accent, delay: 100 },
    { top: '32%', left: '5%', size: 5, color: theme.colors.accent, delay: 400 },
    { top: '38%', right: '8%', size: 3, color: theme.colors.primary, delay: 300 },
    { top: '45%', left: '12%', size: 4, color: theme.colors.accentLight, delay: 800 },
    { top: '52%', right: '15%', size: 3, color: theme.colors.secondary, delay: 600 },
    { top: '58%', left: '88%', size: 4, color: theme.colors.primary, delay: 500 },
    { top: '65%', left: '10%', size: 3, color: theme.colors.accent, delay: 700 },
    { top: '72%', right: '10%', size: 4, color: theme.colors.secondary, delay: 900 },
    { top: '78%', left: '6%', size: 3, color: theme.colors.primary, delay: 1100 },
    { top: '85%', right: '6%', size: 5, color: theme.colors.accent, delay: 1000 },
    { top: '22%', left: '50%', size: 3, color: theme.colors.accentYellow, delay: 150 },
    { top: '68%', left: '48%', size: 4, color: theme.colors.primary, delay: 650 },
];

// Floating ring decorations
const RINGS = [
    { top: '20%', left: '5%', size: 30, delay: 0 },
    { top: '70%', right: '8%', size: 25, delay: 500 },
    { top: '45%', left: '88%', size: 20, delay: 300 },
];

export function Decorations() {
    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {/* Subtle gradient orbs */}
            <View style={[styles.gradientOrb, styles.orb1]} />
            <View style={[styles.gradientOrb, styles.orb2]} />
            <View style={[styles.gradientOrb, styles.orb3]} />

            {/* Floating rings */}
            {RINGS.map((ring, index) => (
                <FloatingRing key={`ring-${index}`} {...ring} />
            ))}

            {/* Ambient floating dots */}
            {DOTS.map((dot, index) => (
                <FloatingDot key={`dot-${index}`} {...dot} />
            ))}

            {/* Main decoration items */}
            {ITEMS.map((item, index) => {
                if (item.type === 'cloud') {
                    return <MovingCloud key={index} {...item} />;
                }
                return <TwinklingItem key={index} {...item} />;
            })}

            {/* Corner decorations */}
            <View style={styles.cornerTopLeft}>
                <View style={[styles.cornerLine, styles.cornerLineHorizontal]} />
                <View style={[styles.cornerLine, styles.cornerLineVertical]} />
                <View style={styles.cornerDot} />
            </View>
            <View style={styles.cornerTopRight}>
                <View style={[styles.cornerLine, styles.cornerLineHorizontal]} />
                <View style={[styles.cornerLine, styles.cornerLineVertical]} />
                <View style={styles.cornerDot} />
            </View>
            <View style={styles.cornerBottomLeft}>
                <View style={[styles.cornerLine, styles.cornerLineHorizontal]} />
                <View style={[styles.cornerLine, styles.cornerLineVertical]} />
                <View style={styles.cornerDot} />
            </View>
            <View style={styles.cornerBottomRight}>
                <View style={[styles.cornerLine, styles.cornerLineHorizontal]} />
                <View style={[styles.cornerLine, styles.cornerLineVertical]} />
                <View style={styles.cornerDot} />
            </View>

            {/* Bottom wave decoration */}
            <View style={styles.bottomWave}>
                <View style={styles.wave1} />
                <View style={styles.wave2} />
            </View>
        </View>
    );
}

// Floating ring decoration
function FloatingRing({ top, left, right, size, delay }: any) {
    const floatAnim = useRef(new Animated.Value(0)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const floatLoop = Animated.loop(
            Animated.sequence([
                Animated.timing(floatAnim, {
                    toValue: 1,
                    duration: 3000,
                    useNativeDriver: true,
                }),
                Animated.timing(floatAnim, {
                    toValue: 0,
                    duration: 3000,
                    useNativeDriver: true,
                }),
            ])
        );

        const rotateLoop = Animated.loop(
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 15000,
                useNativeDriver: true,
            })
        );

        setTimeout(() => {
            floatLoop.start();
            rotateLoop.start();
        }, delay);

        return () => {
            floatLoop.stop();
            rotateLoop.stop();
        };
    }, []);

    const translateY = floatAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -15],
    });

    const rotate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <Animated.View
            style={{
                position: 'absolute',
                top,
                left,
                right,
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: 2,
                borderColor: theme.colors.border,
                opacity: 0.3,
                transform: [{ translateY }, { rotate }],
            }}
        />
    );
}

// Small floating dot with gentle bobbing animation
function FloatingDot({ top, left, right, size, color, delay }: any) {
    const floatAnim = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(0.4)).current;

    useEffect(() => {
        const floatLoop = Animated.loop(
            Animated.sequence([
                Animated.timing(floatAnim, {
                    toValue: 1,
                    duration: 2000 + Math.random() * 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(floatAnim, {
                    toValue: 0,
                    duration: 2000 + Math.random() * 1000,
                    useNativeDriver: true,
                }),
            ])
        );

        const pulseLoop = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 0.8,
                    duration: 1500,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 0.4,
                    duration: 1500,
                    useNativeDriver: true,
                }),
            ])
        );

        setTimeout(() => {
            floatLoop.start();
            pulseLoop.start();
        }, delay);

        return () => {
            floatLoop.stop();
            pulseLoop.stop();
        };
    }, []);

    const translateY = floatAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -10],
    });

    return (
        <Animated.View
            style={{
                position: 'absolute',
                top,
                left,
                right,
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: color,
                opacity: pulseAnim,
                transform: [{ translateY }],
            }}
        />
    );
}

function MovingCloud({ top, size, speed, delay, color }: any) {
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.timing(animatedValue, {
                toValue: 1,
                duration: speed,
                useNativeDriver: true,
                delay: delay,
            })
        );
        animation.start();
        return () => animation.stop();
    }, []);

    const translateX = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [-100, width + 100],
    });

    return (
        <Animated.View
            style={{
                position: 'absolute',
                top,
                transform: [{ translateX }],
                opacity: 0.8,
            }}
        >
            <Cloud size={size} color={color} weight="fill" />
        </Animated.View>
    );
}

function TwinklingItem({ type, top, left, right, size, color }: any) {
    const animatedValue = useRef(new Animated.Value(0)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const floatAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Twinkle animation
        const twinkleLoop = Animated.loop(
            Animated.sequence([
                Animated.timing(animatedValue, {
                    toValue: 1,
                    duration: 1500 + Math.random() * 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(animatedValue, {
                    toValue: 0,
                    duration: 1500 + Math.random() * 1000,
                    useNativeDriver: true,
                }),
            ])
        );

        // Gentle rotation
        const rotateLoop = Animated.loop(
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 8000 + Math.random() * 4000,
                useNativeDriver: true,
            })
        );

        // Gentle float
        const floatLoop = Animated.loop(
            Animated.sequence([
                Animated.timing(floatAnim, {
                    toValue: 1,
                    duration: 2500 + Math.random() * 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(floatAnim, {
                    toValue: 0,
                    duration: 2500 + Math.random() * 1000,
                    useNativeDriver: true,
                }),
            ])
        );

        twinkleLoop.start();
        if (type === 'sparkle' || type === 'diamond') rotateLoop.start();
        floatLoop.start();

        return () => {
            twinkleLoop.stop();
            rotateLoop.stop();
            floatLoop.stop();
        };
    }, []);

    const opacity = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 1],
    });

    const scale = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0.8, 1.2],
    });

    const rotate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    const translateY = floatAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -5],
    });

    const Icon = type === 'star' ? Star :
        type === 'heart' ? Heart :
            type === 'flower' ? Flower :
                type === 'diamond' ? Diamond :
                    Sparkle;

    return (
        <Animated.View
            style={{
                position: 'absolute',
                top,
                left,
                right,
                opacity,
                transform: [{ scale }, { rotate }, { translateY }],
            }}
        >
            <Icon size={size} color={color} weight="fill" />
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    gradientOrb: {
        position: 'absolute',
        borderRadius: 999,
        opacity: 0.15,
    },
    orb1: {
        width: 200,
        height: 200,
        top: -50,
        right: -50,
        backgroundColor: theme.colors.primary,
    },
    orb2: {
        width: 150,
        height: 150,
        bottom: 100,
        left: -50,
        backgroundColor: theme.colors.secondary,
    },
    orb3: {
        width: 120,
        height: 120,
        top: '40%',
        right: -30,
        backgroundColor: theme.colors.accent,
    },
    cornerTopLeft: {
        position: 'absolute',
        top: 100,
        left: 16,
    },
    cornerTopRight: {
        position: 'absolute',
        top: 100,
        right: 16,
        transform: [{ scaleX: -1 }],
    },
    cornerBottomLeft: {
        position: 'absolute',
        bottom: 100,
        left: 16,
        transform: [{ scaleY: -1 }],
    },
    cornerBottomRight: {
        position: 'absolute',
        bottom: 100,
        right: 16,
        transform: [{ scale: -1 }],
    },
    cornerLine: {
        backgroundColor: theme.colors.border,
        opacity: 0.4,
    },
    cornerLineHorizontal: {
        width: 24,
        height: 2,
    },
    cornerLineVertical: {
        width: 2,
        height: 24,
    },
    cornerDot: {
        position: 'absolute',
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: theme.colors.primary,
        opacity: 0.5,
        top: -2,
        left: -2,
    },
    bottomWave: {
        position: 'absolute',
        bottom: 80,
        left: 0,
        right: 0,
        height: 30,
        overflow: 'hidden',
    },
    wave1: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 20,
        backgroundColor: theme.colors.border,
        opacity: 0.1,
        borderTopLeftRadius: 100,
        borderTopRightRadius: 100,
    },
    wave2: {
        position: 'absolute',
        bottom: -5,
        left: 20,
        right: 20,
        height: 15,
        backgroundColor: theme.colors.secondary,
        opacity: 0.08,
        borderTopLeftRadius: 80,
        borderTopRightRadius: 80,
    },
});
