import { supabase } from './supabase';
//import twilio from 'twilio';
export type AuthError = {
  message: string;
};

export async function signInWithLinkedIn() {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'linkedin',
      options: {
        redirectTo: `${window.location.origin}/auth`,
        scopes: 'r_liteprofile r_emailaddress',
      }
    });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    return { 
      data: null, 
      error: {
        message: error instanceof Error ? error.message : 'Failed to sign in with LinkedIn'
      } as AuthError 
    };
  }
}

export async function signUp(email: string, password: string, phone: string, fullName: string) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone
        }
      }
    });
    console.log(data,data);
    console.log(error,error);

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    return { 
      data: null, 
      error: {
        message: error instanceof Error ? error.message : 'Failed to sign up'
      } as AuthError 
    };
  }
}

export async function signIn(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
console.log("data",data);
console.log("error",error);
    if (error) {
      throw error;
    }

    return { data, error: null };
  } catch (error) {
    return { 
      data: null, 
      error: {
        message: error instanceof Error ? 
          error.message === 'Invalid login credentials' ? 
            'Invalid email or password' : 
            error.message : 
          'An error occurred during sign in'
      } as AuthError 
    };
  }
}




let otpStore: { [key: string]: { otp: number, expiresAt: number } } = {};

/* export async function sendOTPWithTwilio(phoneNumber: string) {
  try {
    // Générer un OTP à 6 chiffres
    const client = twilio('AC8a453959a6cb01cbbd1c819b00c5782f', '7ade91a170bff98bc625543287ee62c8');

    const otp = Math.floor(100000 + Math.random() * 900000);
    
    // Définir un délai d'expiration de 5 minutes (300 000 ms)
    const expiresAt = Date.now() + 300000;

    // Stocker l'OTP et son expiration dans la mémoire temporaire
    otpStore[phoneNumber] = { otp, expiresAt };
    
    // Envoyer l'OTP par SMS avec Twilio
    const message = await client.messages.create({
      body: `Your OTP code is: ${otp}`,
      to: phoneNumber,
      from: 'your_twilio_phone_number'
    });
console.log('message',message);
    console.log('OTP sent:', otp);
    return { error: null };
  } catch (error) {
    return { error: { message: 'Failed to send OTP' } };
  }
} */

export async function verifyOTPTwilio(phoneNumber: string, enteredOtp: number) {
  try {
    // Vérifier si un OTP existe pour ce numéro de téléphone
    const stored = otpStore[phoneNumber];

    if (!stored) {
      return { error: 'OTP not found. Please request a new one.' };
    }

    // Vérifier si l'OTP a expiré
    if (Date.now() > stored.expiresAt) {
      // Si l'OTP est expiré, le supprimer et renvoyer une erreur
      delete otpStore[phoneNumber];
      return { error: 'OTP has expired. Please request a new one.' };
    }

    // Comparer le code OTP entré avec celui stocké
    if (enteredOtp === stored.otp) {
      // Si le code est valide, supprimer l'OTP de la mémoire
      delete otpStore[phoneNumber];
      return { error: null };  // Succès
    } else {
      return { error: 'Invalid OTP. Please try again.' };
    }
  } catch (error) {
    return { error: 'Failed to verify OTP.' };
  }
}










export async function sendOTP(email: string) {
  try {
    // Clear any existing OTP sessions first
    await supabase.auth.signOut();
  // const { error } = await supabase.auth.sendOtp(email);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
        data: {
          type: 'login_otp'
        }
      }
    }); 
console.log("erreurotp",error);
    if (error) throw error;

    return { error: null };
  } catch (error) {
    return { 
      error: {
        message: error instanceof Error ? error.message : 'Failed to send verification code'
      } as AuthError 
    };
  }
}

export async function verifyOTP(email: string, token: string) {
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email'
    });

    if (error) {
      if (error.message.includes('Token has expired')) {
        throw new Error('Verification code has expired. Please request a new one.');
      }
      if (error.message.includes('Invalid token')) {
        throw new Error('Invalid verification code. Please try again.');
      }
      throw error;
    }

    return { data, error: null };
  } catch (error) {
    return { 
      data: null, 
      error: {
        message: error instanceof Error ? error.message : 'Invalid verification code'
      } as AuthError 
    };
  }
}

export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { error: null };
  } catch (error) {
    return { 
      error: {
        message: error instanceof Error ? error.message : 'Failed to sign out'
      } as AuthError 
    };
  }
}

export async function resetPassword(email: string) {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;
    return { error: null };
  } catch (error) {
    return { 
      error: {
        message: error instanceof Error ? error.message : 'Failed to reset password'
      } as AuthError 
    };
  }
}

export async function updatePassword(newPassword: string) {
  try {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    return { 
      data: null, 
      error: {
        message: error instanceof Error ? error.message : 'Failed to update password'
      } as AuthError 
    };
  }
}