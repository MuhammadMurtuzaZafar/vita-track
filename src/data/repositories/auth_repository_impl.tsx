// src/data/repositories/auth_repository_impl.js
import { PhoneAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../../core/firebase/firebaseConfig';
import { AuthRepository } from '../../domain/repositories/auth_repository';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const firestore = getFirestore();

export class AuthRepositoryImpl implements AuthRepository {
  async sendOTP(phoneNumber: string, recaptchaVerifier: any): Promise<string> {
    const provider = new PhoneAuthProvider(auth);
    return await provider.verifyPhoneNumber(phoneNumber, recaptchaVerifier);
  }

  async verifyOTP(verificationId: string, code: string): Promise<void> {
    const credential = PhoneAuthProvider.credential(verificationId, code);
    await signInWithCredential(auth, credential);
  }

  async saveUserDetails(uid: string, details: { name: string; age: string; weight: string; phoneNumber: string }): Promise<void> {
    const userRef = doc(firestore, 'users', uid);
    await setDoc(userRef, details, { merge: true });
  }
}

