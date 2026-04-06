import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { PetProvider } from './src/context/PetContext';
import SplashScreen from './src/screens/SplashScreen';
import OnboardingScreens from './src/screens/OnboardingScreens';
import LoginScreen from './src/screens/LoginScreen';
import HomeDashboard from './src/screens/HomeDashboard';
import SettingsScreen from './src/screens/SettingsScreen';
import ManagePetScreen from './src/screens/ManagePetScreen';
import ScheduleScreen from './src/screens/ScheduleScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';

function AppContent() {
  const [currentScreen, setCurrentScreen] = useState('splash');
  const [screenParams, setScreenParams] = useState<any>(null);
  const { isDark } = useTheme();

  const handleNavigate = (screen: string, params?: any) => {
    setCurrentScreen(screen);
    setScreenParams(params || null);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen onNavigate={handleNavigate} />;
      case 'onboarding':
        return <OnboardingScreens onNavigate={handleNavigate} />;
      case 'login':
        return <LoginScreen onNavigate={handleNavigate} />;
      case 'home':
        return <HomeDashboard onNavigate={handleNavigate} />;
      case 'settings':
        return <SettingsScreen onNavigate={handleNavigate} />;
      case 'managePet':
        return <ManagePetScreen navigation={{ goBack: () => setCurrentScreen('home') }} route={{ params: screenParams }} />;
      case 'schedule':
        return <ScheduleScreen navigation={{ goBack: () => setCurrentScreen('home') }} />;
      case 'analytics':
        return <AnalyticsScreen navigation={{ goBack: () => setCurrentScreen('home') }} />;
      default:
        return <SplashScreen onNavigate={handleNavigate} />;
    }
  };

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {renderScreen()}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PetProvider>
        <AppContent />
      </PetProvider>
    </ThemeProvider>
  );
}