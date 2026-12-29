// Tells the test version apart from the daily one.
import Constants from 'expo-constants';

/** True in Focus App Test. Developer buttons show only there. */
export const isTestVersion = Constants.expoConfig?.extra?.isTestVersion === true;
