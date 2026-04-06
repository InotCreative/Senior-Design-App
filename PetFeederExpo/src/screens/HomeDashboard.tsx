import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions,
    Modal,
    Alert,
} from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../context/ThemeContext';
import { usePets } from '../context/PetContext';
import { api, FeederStats } from '../services/api';

const { width } = Dimensions.get('window');

interface HomeDashboardProps {
    onNavigate: (screen: string, params?: any) => void;
}

export default function HomeDashboard({ onNavigate }: HomeDashboardProps) {
    const { colors } = useTheme();
    const { pets, activePet, setActivePet, updatePetImage } = usePets();
    const [showFeedDialog, setShowFeedDialog] = useState(false);
    const [portion, setPortion] = useState(50);
    const [hasShownWelcome, setHasShownWelcome] = useState(false);
    const [feederStats, setFeederStats] = useState<FeederStats | null>(null);

    // Animation for welcome banner
    const headerOpacity = useSharedValue(1);
    const headerHeight = useSharedValue(80);

    useEffect(() => {
        // Only show welcome banner once
        if (!hasShownWelcome) {
            const timer = setTimeout(() => {
                headerOpacity.value = withTiming(0, { duration: 600 });
                headerHeight.value = withTiming(0, { duration: 600 });
                setHasShownWelcome(true);
            }, 4000);

            return () => clearTimeout(timer);
        } else {
            // If already shown, hide immediately
            headerOpacity.value = 0;
            headerHeight.value = 0;
        }
    }, [hasShownWelcome]);

    useEffect(() => {
        loadFeederStats();
        // Refresh stats every 30 seconds
        const interval = setInterval(loadFeederStats, 30000);
        return () => clearInterval(interval);
    }, [activePet]);

    const loadFeederStats = async () => {
        if (!activePet) return;

        try {
            const stats = await api.getFeederStats(activePet.id);
            setFeederStats(stats);
        } catch (error) {
            console.log('API not available, using mock data');
            // Mock data for development
            setFeederStats({
                lastFeeding: '2h ago',
                nextScheduled: '6:00 PM',
                foodRemaining: 65,
                feederStatus: 'online',
            });
        }
    };

    const headerAnimatedStyle = useAnimatedStyle(() => ({
        opacity: headerOpacity.value,
        height: headerHeight.value,
        overflow: 'hidden',
    }));

    const handleFeedNow = () => {
        setShowFeedDialog(false);
        Alert.alert(
            'Feeding Success!',
            `Dispensed ${portion}g of food for ${activePet?.name || 'your pet'}!`,
            [{ text: 'OK', style: 'default' }]
        );
        console.log(`API Call: Dispensing ${portion}g of food`);
    };

    const handleSettings = () => {
        onNavigate('settings');
    };

    const handleAddPet = () => {
        onNavigate('managePet');
    };

    const handleEditPet = () => {
        if (activePet) {
            onNavigate('managePet', { pet: activePet });
        }
    };

    const handleUpdatePetImage = async () => {
        if (!activePet) return;

        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Please grant camera roll permissions to upload a photo.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            await updatePetImage(activePet.id, result.assets[0].uri);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Animated Welcome Banner - Shows once */}
            <Animated.View style={headerAnimatedStyle}>
                <LinearGradient
                    colors={['#5C6BC0', '#7986CB']}
                    style={styles.welcomeBanner}>
                    <View style={styles.welcomeContent}>
                        <Text style={styles.greeting}>Hi, Welcome Back!</Text>
                        <Text style={styles.subGreeting}>
                            {activePet ? `${activePet.name}'s feeder is ready` : 'Add a pet to get started'}
                        </Text>
                    </View>
                </LinearGradient>
            </Animated.View>

            {/* Pet Tabs */}
            <View style={[styles.petTabsContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.petTabs}>
                    {pets.map((pet) => (
                        <TouchableOpacity
                            key={pet.id}
                            style={[
                                styles.petTab,
                                activePet?.id === pet.id && styles.petTabActive,
                                activePet?.id === pet.id && { borderBottomColor: colors.primary }
                            ]}
                            onPress={() => setActivePet(pet.id)}>
                            {pet.imageUri ? (
                                <Image source={{ uri: pet.imageUri }} style={styles.petTabImage} />
                            ) : (
                                <View style={[styles.petTabImagePlaceholder, { backgroundColor: colors.background }]}>
                                    <MaterialIcons name="pets" size={20} color={colors.textSecondary} />
                                </View>
                            )}
                            <Text style={[
                                styles.petTabName,
                                { color: activePet?.id === pet.id ? colors.primary : colors.textSecondary }
                            ]}>
                                {pet.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                    <TouchableOpacity style={styles.addPetTab} onPress={handleAddPet}>
                        <MaterialIcons name="add-circle-outline" size={24} color={colors.primary} />
                        <Text style={[styles.addPetText, { color: colors.primary }]}>Add Pet</Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>

            {/* Content */}
            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}>

                {/* Pet Profile Card */}
                {activePet && (
                    <View style={[styles.petProfileCard, { backgroundColor: colors.card }]}>
                        <TouchableOpacity onPress={handleUpdatePetImage} style={styles.petImageContainer}>
                            {activePet.imageUri ? (
                                <Image source={{ uri: activePet.imageUri }} style={styles.petProfileImage} />
                            ) : (
                                <View style={[styles.petImagePlaceholder, { backgroundColor: colors.background }]}>
                                    <MaterialIcons name="pets" size={40} color={colors.textSecondary} />
                                </View>
                            )}
                            <View style={[styles.editImageBadge, { backgroundColor: colors.primary }]}>
                                <MaterialIcons name="camera-alt" size={16} color="#FFFFFF" />
                            </View>
                        </TouchableOpacity>
                        <View style={styles.petInfo}>
                            <Text style={[styles.petName, { color: colors.text }]}>{activePet.name}</Text>
                            <Text style={[styles.petDetails, { color: colors.textSecondary }]}>
                                {activePet.type} • {activePet.breed}
                            </Text>
                            <Text style={[styles.petDetails, { color: colors.textSecondary }]}>
                                {activePet.age} • {activePet.weight}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={handleEditPet}>
                            <MaterialIcons name="edit" size={24} color={colors.primary} />
                        </TouchableOpacity>
                    </View>
                )}

                {/* Live Feed Card */}
                <View style={[styles.liveFeedCard, { backgroundColor: colors.card }]}>
                    <View style={styles.liveFeedContainer}>
                        {activePet?.imageUri ? (
                            <Image
                                source={{ uri: activePet.imageUri }}
                                style={styles.liveFeedImage}
                            />
                        ) : (
                            <View style={[styles.liveFeedPlaceholder, { backgroundColor: colors.background }]}>
                                <MaterialIcons name="pets" size={80} color={colors.textSecondary} />
                                <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>
                                    Add a photo to see your pet here
                                </Text>
                            </View>
                        )}
                        <View style={styles.liveIndicator}>
                            <View style={styles.liveDot} />
                            <Text style={styles.liveText}>LIVE</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.liveFeedOverlay}
                            onPress={() => Alert.alert('Live Feed', 'Camera feed will connect to your Python backend!')}>
                            <View style={styles.playButton}>
                                <MaterialIcons name="videocam" size={32} color="#5C6BC0" />
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Quick Stats */}
                <View style={styles.statsGrid}>
                    <TouchableOpacity
                        style={[styles.statCard, { backgroundColor: colors.card }]}
                        onPress={() => onNavigate('analytics')}>
                        <View style={[styles.statIcon, { backgroundColor: '#FFB74D20' }]}>
                            <MaterialIcons name="restaurant" size={24} color="#FFB74D" />
                        </View>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Last Feeding</Text>
                        <Text style={[styles.statValue, { color: colors.text }]}>
                            {feederStats?.lastFeeding || 'Loading...'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.statCard, { backgroundColor: colors.card }]}
                        onPress={() => onNavigate('schedule')}>
                        <View style={[styles.statIcon, { backgroundColor: '#5C6BC020' }]}>
                            <MaterialIcons name="schedule" size={24} color="#5C6BC0" />
                        </View>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Next Scheduled</Text>
                        <Text style={[styles.statValue, { color: colors.text }]}>
                            {feederStats?.nextScheduled || 'Loading...'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.statCard, { backgroundColor: colors.card }]}
                        onPress={() => Alert.alert('Food Level', `Food remaining: ${feederStats?.foodRemaining || 0}%`)}>
                        <View style={[styles.statIcon, { backgroundColor: '#81C78420' }]}>
                            <MaterialIcons name="trending-up" size={24} color="#81C784" />
                        </View>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Food Remaining</Text>
                        <Text style={[styles.statValue, { color: colors.text }]}>
                            {feederStats?.foodRemaining ? `${feederStats.foodRemaining}%` : 'Loading...'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.statCard, { backgroundColor: colors.card }]}
                        onPress={() => Alert.alert('Feeder Status', `Status: ${feederStats?.feederStatus || 'Unknown'}`)}>
                        <View style={[styles.statIcon, { backgroundColor: '#64B5F620' }]}>
                            <MaterialIcons name="wifi" size={24} color="#64B5F6" />
                        </View>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Feeder Status</Text>
                        <Text style={[styles.statValue, { color: colors.text }]}>
                            {feederStats?.feederStatus || 'Loading...'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Quick Actions */}
                <View style={styles.quickActions}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>

                    <TouchableOpacity
                        style={[styles.actionCard, { backgroundColor: colors.card }]}
                        onPress={() => onNavigate('schedule')}>
                        <View style={styles.actionContent}>
                            <View>
                                <Text style={[styles.actionTitle, { color: colors.text }]}>Schedule Next Meal</Text>
                                <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>Set a custom feeding time</Text>
                            </View>
                            <View style={[styles.actionButton, { borderColor: colors.primary }]}>
                                <Text style={[styles.actionButtonText, { color: colors.primary }]}>Schedule</Text>
                            </View>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionCard, { backgroundColor: colors.card }]}
                        onPress={() => onNavigate('analytics')}>
                        <View style={styles.actionContent}>
                            <View>
                                <Text style={[styles.actionTitle, { color: colors.text }]}>View Analytics</Text>
                                <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>Check feeding patterns</Text>
                            </View>
                            <View style={[styles.actionButton, { borderColor: colors.primary }]}>
                                <Text style={[styles.actionButtonText, { color: colors.primary }]}>View</Text>
                            </View>
                        </View>
                    </TouchableOpacity>

                    {/* Settings Card */}
                    <TouchableOpacity
                        style={[styles.actionCard, { backgroundColor: colors.card }]}
                        onPress={handleSettings}>
                        <View style={styles.actionContent}>
                            <View style={styles.settingsCardLeft}>
                                <View style={[styles.settingsIcon, { backgroundColor: `${colors.primary}20` }]}>
                                    <MaterialIcons name="settings" size={24} color={colors.primary} />
                                </View>
                                <View>
                                    <Text style={[styles.actionTitle, { color: colors.text }]}>Settings</Text>
                                    <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>App preferences & dark mode</Text>
                                </View>
                            </View>
                            <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
                        </View>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Floating Feed Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setShowFeedDialog(true)}>
                <MaterialIcons name="restaurant" size={28} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Feed Dialog */}
            <Modal
                visible={showFeedDialog}
                transparent
                animationType="slide"
                onRequestClose={() => setShowFeedDialog(false)}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>Feed Now</Text>
                        <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
                            Ready to dispense {portion}g of food for {activePet?.name || 'your pet'}!
                        </Text>

                        {/* Portion Selection */}
                        <View style={styles.portionContainer}>
                            <Text style={[styles.portionLabel, { color: colors.text }]}>Portion Size:</Text>
                            <View style={styles.portionButtons}>
                                {[25, 50, 75, 100].map((amount) => (
                                    <TouchableOpacity
                                        key={amount}
                                        style={[
                                            styles.portionButton,
                                            { borderColor: colors.border },
                                            portion === amount && { backgroundColor: colors.primary, borderColor: colors.primary }
                                        ]}
                                        onPress={() => setPortion(amount)}>
                                        <Text style={[
                                            styles.portionButtonText,
                                            { color: colors.textSecondary },
                                            portion === amount && { color: '#FFFFFF' }
                                        ]}>
                                            {amount}g
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton, { borderColor: colors.border }]}
                                onPress={() => setShowFeedDialog(false)}>
                                <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.feedButton, { backgroundColor: colors.primary }]}
                                onPress={handleFeedNow}>
                                <Text style={styles.feedButtonText}>Dispense Food</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    welcomeBanner: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 24,
    },
    welcomeContent: {
        alignItems: 'center',
    },
    greeting: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 4,
    },
    subGreeting: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    petTabsContainer: {
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    petTabs: {
        paddingHorizontal: 16,
        gap: 16,
    },
    petTab: {
        alignItems: 'center',
        paddingBottom: 8,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    petTabActive: {
        borderBottomWidth: 2,
    },
    petTabImage: {
        width: 48,
        height: 48,
        borderRadius: 24,
        marginBottom: 4,
    },
    petTabImagePlaceholder: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    petTabName: {
        fontSize: 12,
        fontWeight: '600',
    },
    addPetTab: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
    },
    addPetText: {
        fontSize: 12,
        fontWeight: '600',
        marginTop: 4,
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingBottom: 100,
    },
    petProfileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    petImageContainer: {
        position: 'relative',
        marginRight: 16,
    },
    petProfileImage: {
        width: 80,
        height: 80,
        borderRadius: 40,
    },
    petImagePlaceholder: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    editImageBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    petInfo: {
        flex: 1,
    },
    petName: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    petDetails: {
        fontSize: 14,
        marginBottom: 2,
    },
    liveFeedCard: {
        marginBottom: 24,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    liveFeedContainer: {
        position: 'relative',
        aspectRatio: 16 / 9,
    },
    liveFeedImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    liveFeedPlaceholder: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderText: {
        marginTop: 12,
        fontSize: 14,
        textAlign: 'center',
    },
    liveIndicator: {
        position: 'absolute',
        top: 16,
        left: 16,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FF5252',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    liveDot: {
        width: 8,
        height: 8,
        backgroundColor: '#FFFFFF',
        borderRadius: 4,
        marginRight: 8,
    },
    liveText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    liveFeedOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
    },
    playButton: {
        width: 64,
        height: 64,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 24,
    },
    statCard: {
        width: (width - 64) / 2,
        padding: 16,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    statLabel: {
        fontSize: 12,
        marginBottom: 4,
    },
    statValue: {
        fontSize: 16,
        fontWeight: '600',
    },
    quickActions: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    actionCard: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    actionContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    settingsCardLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    settingsIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    actionSubtitle: {
        fontSize: 14,
    },
    actionButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 16,
        borderWidth: 1,
    },
    actionButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    fab: {
        position: 'absolute',
        bottom: 100,
        right: 24,
        width: 56,
        height: 56,
        backgroundColor: '#FFB74D',
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    modalContent: {
        borderRadius: 24,
        padding: 24,
        width: '100%',
        maxWidth: 400,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
        textAlign: 'center',
    },
    modalSubtitle: {
        fontSize: 14,
        marginBottom: 24,
        textAlign: 'center',
    },
    portionContainer: {
        marginBottom: 24,
    },
    portionLabel: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 12,
    },
    portionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    portionButton: {
        flex: 1,
        paddingVertical: 12,
        marginHorizontal: 4,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
    },
    portionButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    modalButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 16,
        alignItems: 'center',
    },
    cancelButton: {
        borderWidth: 1,
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
    feedButton: {
        backgroundColor: '#5C6BC0',
    },
    feedButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
