import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_KEY = "registeredUser";
const SESSION_KEY = "loggedInUser";

export interface User {
  name: string;
  email: string;
  password: string;
}

export interface SessionUser {
  name: string;
  email: string;
}

export const signupUser = async (user: User) => {
  const existingUser = await AsyncStorage.getItem(USER_KEY);
  if (existingUser) {
    const parsedUser: User = JSON.parse(existingUser);
    if(
      parsedUser.email.toLowerCase() ===
      user.email.toLowerCase()
    ){
      throw new Error("Email is already registered");
    }
  }
  await AsyncStorage.setItem(
    USER_KEY,
    JSON.stringify(user)
  );
  return true;
};

export const loginUser = async (
  email: string,
  password: string
) => {
  const storedData = await AsyncStorage.getItem(USER_KEY);
  if (!storedData) {
    throw new Error("No account found. Please sign up.");
  }
  const registeredUser: User = JSON.parse(storedData);
  if (
    registeredUser.email.toLowerCase() !== email.trim().toLowerCase() ||
    registeredUser.password !== password
  ) {
    throw new Error("Invalid email or password.");
  }
  const session: SessionUser = {
    name: registeredUser.name,
    email: registeredUser.email
  };
  await AsyncStorage.setItem(
    SESSION_KEY,
    JSON.stringify(session)
  );
  return session;
};

export const getCurrentSession = async () => {
  const data = await AsyncStorage.getItem(SESSION_KEY);
  return data ? JSON.parse(data) as SessionUser : null;
};

export const logoutUser = async () => {
  await AsyncStorage.removeItem(SESSION_KEY);
};