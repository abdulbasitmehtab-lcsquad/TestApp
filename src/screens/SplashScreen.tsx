import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { COLORS } from '../constants/colors';
import { useDispatch, useSelector } from 'react-redux';
import { CommonActions } from '@react-navigation/native';
import { RootState } from '../redux/store';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { clearUser, setUser } from '../redux/slices/authSlice';

const SplashScreen = ({ navigation }: { navigation: any }) => {
  const dispatch = useDispatch();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const authState = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    console.log('Initial redux with state ==>> ', authState);

    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, async firebaseUser => {
      if (firebaseUser) {
        console.log('Firebase user found: ', firebaseUser);

        try {
          const userDoc = await firestore()
            .collection('users')
            .doc(firebaseUser.uid)
            .get();

          const userData = userDoc.exists() ? userDoc.data() : {};

          dispatch(
            setUser({
              email: firebaseUser.email,
              uid: firebaseUser.uid,
              displayName: userData?.name || null,
            }),
          );
        } catch (error) {
          console.error('Error fetching Firestore user data: ', error);

          dispatch(
            setUser({
              email: firebaseUser.email,
              uid: firebaseUser.uid,
              displayName: null,
            }),
          );
        }
      } else {
        console.log('No Firebase user found');
        dispatch(clearUser());
      }
      setIsCheckingAuth(false);
    });

    const timer = setTimeout(() => {
      if (!isCheckingAuth) {
        if (authState.isAuthenticated && authState.user) {
          navigation.replace('HomeStack');
        } else {
          navigation.replace('AuthStack');
        }
      }
    }, 2000);

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [navigation, isCheckingAuth]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.white} />
      <View style={{ marginTop: 15 }}>
        <Text style={styles.text}>Please wait...</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  text: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});

export default SplashScreen;
