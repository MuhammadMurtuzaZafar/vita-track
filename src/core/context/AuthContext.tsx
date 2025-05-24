import React, { createContext, useContext, useMemo, useState } from 'react';

// Simple user type for mock authentication
interface User {
  id: string;
  phoneNumber: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  sendVerificationCode: (phoneNumber: string) => Promise<boolean>;
  verifyCode: (verificationCode: string) => Promise<User>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Store verification code for the mock system
  const [pendingPhoneNumber, setPendingPhoneNumber] = useState<string | null>(null);
  
  // Mock verification code - in a real app, this would be sent to the user's phone
  const mockVerificationCode = '123456';

  const sendVerificationCode = async (phoneNumber: string): Promise<boolean> => {
    try {
      // In a real app, this would send an SMS with a verification code
      console.log(`Mock: Sending verification code to ${phoneNumber}`);
      setPendingPhoneNumber(phoneNumber);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return true;
    } catch (error) {
      console.error('Error in sendVerificationCode:', error);
      return false;
    }
  };

  const verifyCode = async (verificationCode: string): Promise<User> => {
    console.log(`Mock: Verifying code ${verificationCode}`);
    // In a real app, this would verify the code with a backend service
    // if (!pendingPhoneNumber) {
    //   throw new Error('No pending phone verification');
    // }
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // For demo purposes, accept any 6-digit code or the mock code
    if (verificationCode === mockVerificationCode || 
        (verificationCode.length === 6 && /^\d+$/.test(verificationCode))) {
      
      const newUser = {
        id: `user-${Date.now()}`,
        phoneNumber: pendingPhoneNumber??""
      };
      
      setUser(newUser);
      setIsAuthenticated(true);
      setPendingPhoneNumber(null);
      
      return newUser;
    } else {
      throw new Error('Invalid verification code');
    }
  };

  const signOut = async () => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = useMemo(() => ({
    user,
    loading,
    sendVerificationCode,
    verifyCode,
    signOut,
    isAuthenticated,
  }), [user, loading, isAuthenticated]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
