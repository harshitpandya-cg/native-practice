import * as LocalAuthentication from "expo-local-authentication";

export const checkBiometricHardware = async () => {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  return hasHardware;
};

export const checkBiometricEnrollment = async () => {
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  return isEnrolled;
};

export const getBiometricTypes = async () => {
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  return types;
}

export const getBiometricSecurityLevel = async () => {
  const level = await LocalAuthentication.getEnrolledLevelAsync();
  return level;
};

export const authenticateBiometric = async () => {
  const result =
    await LocalAuthentication.authenticateAsync({
      promptMessage: "Unlock your confidential data",
      cancelLabel: "Cancel",
      fallbackLabel: "Use device passcode",
      disableDeviceFallback: true
    });
    
  return result;
};