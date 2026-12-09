import Constants from 'expo-constants';

/** True inside the Expo Go app, which lacks the native modules and fonts that the dev build has. */
export const isExpoGo = Constants.appOwnership === 'expo';
