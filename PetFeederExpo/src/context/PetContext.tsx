import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Pet {
  id: string;
  name: string;
  type: string;
  breed: string;
  age: string;
  weight: string;
  imageUri?: string;
  feedingSchedule: string[];
  lastFed?: string;
}

interface PetContextType {
  pets: Pet[];
  activePetId: string | null;
  activePet: Pet | null;
  addPet: (pet: Omit<Pet, 'id'>) => Promise<void>;
  updatePet: (id: string, updates: Partial<Pet>) => Promise<void>;
  deletePet: (id: string) => Promise<void>;
  setActivePet: (id: string) => void;
  updatePetImage: (id: string, imageUri: string) => Promise<void>;
}

const PetContext = createContext<PetContextType | undefined>(undefined);

const PETS_STORAGE_KEY = '@pet_feeder_pets';
const ACTIVE_PET_STORAGE_KEY = '@pet_feeder_active_pet';

export const PetProvider = ({ children }: { children: ReactNode }) => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [activePetId, setActivePetId] = useState<string | null>(null);

  useEffect(() => {
    loadPets();
  }, []);

  const loadPets = async () => {
    try {
      const [petsData, activePetData] = await Promise.all([
        AsyncStorage.getItem(PETS_STORAGE_KEY),
        AsyncStorage.getItem(ACTIVE_PET_STORAGE_KEY),
      ]);

      if (petsData) {
        const parsedPets = JSON.parse(petsData);
        setPets(parsedPets);
        
        if (activePetData) {
          setActivePetId(activePetData);
        } else if (parsedPets.length > 0) {
          setActivePetId(parsedPets[0].id);
        }
      } else {
        // Create default pet
        const defaultPet: Pet = {
          id: '1',
          name: 'Max',
          type: 'Dog',
          breed: 'Golden Retriever',
          age: '3 years',
          weight: '30 kg',
          feedingSchedule: ['08:00', '18:00'],
        };
        setPets([defaultPet]);
        setActivePetId(defaultPet.id);
        await AsyncStorage.setItem(PETS_STORAGE_KEY, JSON.stringify([defaultPet]));
        await AsyncStorage.setItem(ACTIVE_PET_STORAGE_KEY, defaultPet.id);
      }
    } catch (error) {
      console.error('Error loading pets:', error);
    }
  };

  const savePets = async (newPets: Pet[]) => {
    try {
      await AsyncStorage.setItem(PETS_STORAGE_KEY, JSON.stringify(newPets));
      setPets(newPets);
    } catch (error) {
      console.error('Error saving pets:', error);
    }
  };

  const addPet = async (petData: Omit<Pet, 'id'>) => {
    const newPet: Pet = {
      ...petData,
      id: Date.now().toString(),
    };
    const newPets = [...pets, newPet];
    await savePets(newPets);
    setActivePetId(newPet.id);
    await AsyncStorage.setItem(ACTIVE_PET_STORAGE_KEY, newPet.id);
  };

  const updatePet = async (id: string, updates: Partial<Pet>) => {
    const newPets = pets.map(pet => 
      pet.id === id ? { ...pet, ...updates } : pet
    );
    await savePets(newPets);
  };

  const deletePet = async (id: string) => {
    const newPets = pets.filter(pet => pet.id !== id);
    await savePets(newPets);
    
    if (activePetId === id && newPets.length > 0) {
      const newActivePetId = newPets[0].id;
      setActivePetId(newActivePetId);
      await AsyncStorage.setItem(ACTIVE_PET_STORAGE_KEY, newActivePetId);
    }
  };

  const setActivePet = async (id: string) => {
    setActivePetId(id);
    await AsyncStorage.setItem(ACTIVE_PET_STORAGE_KEY, id);
  };

  const updatePetImage = async (id: string, imageUri: string) => {
    await updatePet(id, { imageUri });
  };

  const activePet = pets.find(pet => pet.id === activePetId) || null;

  return (
    <PetContext.Provider
      value={{
        pets,
        activePetId,
        activePet,
        addPet,
        updatePet,
        deletePet,
        setActivePet,
        updatePetImage,
      }}>
      {children}
    </PetContext.Provider>
  );
};

export const usePets = () => {
  const context = useContext(PetContext);
  if (!context) {
    throw new Error('usePets must be used within PetProvider');
  }
  return context;
};
