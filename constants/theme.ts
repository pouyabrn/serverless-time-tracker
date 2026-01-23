// Theme constants for the cute pixelated aesthetic
export const theme = {
    colors: {
        // Primary pastel palette
        primary: '#FFB6C1',       // Light pink
        primaryDark: '#FF91A4',   // Darker pink
        secondary: '#DDA0DD',     // Plum
        secondaryDark: '#C285C2', // Darker plum
        accent: '#87CEEB',        // Sky blue
        accentLight: '#B0E2FF',   // Light sky blue
        accentGreen: '#98FB98',   // Pale Green (Minty)
        accentGreenDark: '#32CD32', // Lime Green
        accentYellow: '#FFFACD',  // Lemon Chiffon

        // Background gradients
        backgroundStart: '#FFF0F5',  // Lavender blush
        backgroundMid: '#F8E8FF',    // Light lavender
        backgroundEnd: '#E6E6FA',    // Lavender

        // Surface colors
        surface: '#FFFFFF',
        surfaceAlt: '#FFF5F8',

        // Text
        text: '#4A4A6A',
        textLight: '#8888AA',
        textInverse: '#FFFFFF',

        // Borders & decorations
        border: '#D8BFD8',
        borderLight: '#F0E0F0',
        shadow: 'rgba(221, 160, 221, 0.3)',

        // Status colors
        success: '#98D8AA',
        warning: '#FFD89C',
        error: '#FF9999',

        // Timer states
        timerActive: '#FF91A4',
        timerInactive: '#DDD',
    },

    // Spacing scale (8px base)
    spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
        xxl: 48,
    },

    // Border radius
    radius: {
        sm: 4,
        md: 8,
        lg: 16,
        xl: 24,
        round: 9999,
    },

    // Shadows
    shadows: {
        pixel: {
            shadowColor: '#4A4A6A',
            shadowOffset: { width: 3, height: 3 },
            shadowOpacity: 0.2,
            shadowRadius: 0,
            elevation: 3,
        },
        soft: {
            shadowColor: '#DDA0DD',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 5,
        },
    },

    // Pixel border style helper
    pixelBorder: {
        borderWidth: 3,
        borderColor: '#4A4A6A',
        borderStyle: 'solid' as const,
    },
};

// Pastel color options for tasks
export const taskColors = [
    '#FFB6C1', // Light pink
    '#FFC0CB', // Pink
    '#DDA0DD', // Plum
    '#E6A8D7', // Orchid
    '#B8A9C9', // Lavender
    '#87CEEB', // Sky blue
    '#B0E2FF', // Light blue
    '#ADD8E6', // Light blue
    '#98D8AA', // Mint green
    '#90EE90', // Light green
    '#F0E68C', // Khaki
    '#FFD89C', // Peach
    '#FFA07A', // Light salmon
    '#FF7F50', // Coral
    '#F08080', // Light coral
    '#CD5C5C', // Indian red
    '#D2691E', // Chocolate
    '#808080', // Gray
];

// Icon options for tasks (phosphor icon names)
export const taskIcons = [
    'star',
    'heart',
    'book-open',
    'code',
    'game-controller',
    'music-note',
    'paint-brush',
    'camera',
    'coffee',
    'lightning',
    'moon',
    'sun',
    'fire',
    'flower',
    'house',
    'pencil',
];
