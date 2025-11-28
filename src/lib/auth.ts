/**
 * Firebase Auth - Client-side authentication only
 * This file only contains authentication functions that must run on the client
 * All user profile operations are handled through the API
 */

import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  updateProfile,
} from 'firebase/auth';
import type { User, ConfirmationResult } from 'firebase/auth';
import { auth } from './firebase';
import { createUserProfile as createUserProfileApi } from './api';

// Email/Password Authentication
export async function signUpWithEmail(email: string, password: string, name: string): Promise<User> {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(userCredential.user, { displayName: name });
  
  // Create user profile through API
  await createUserProfileApi({
    email,
    displayName: name,
  });
  
  return userCredential.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function logout(): Promise<void> {
  await signOut(auth);
}

// Phone Authentication (WhatsApp-style OTP)
export function setupRecaptcha(containerId: string): RecaptchaVerifier {
  return new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
    callback: () => {
      console.log('reCAPTCHA verified');
    },
  });
}

export async function sendOTP(phoneNumber: string, recaptchaVerifier: RecaptchaVerifier): Promise<ConfirmationResult> {
  const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
  return await signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifier);
}

export async function verifyOTP(confirmationResult: ConfirmationResult, otp: string): Promise<User> {
  const result = await confirmationResult.confirm(otp);
  
  // Create user profile through API if it's a new user
  try {
    await createUserProfileApi({
      phone: result.user.phoneNumber || '',
    });
  } catch {
    // Profile might already exist, that's okay
  }
  
  return result.user;
}
