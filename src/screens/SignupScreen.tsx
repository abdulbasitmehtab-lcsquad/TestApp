import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ToastAndroid,
  Keyboard,
} from 'react-native';
import Header from '../components/Header';
import { COLORS } from '../constants/colors';
import { useNavigation, CommonActions } from '@react-navigation/native';
import AppButton from '../components/AppButton';
import {
  getAuth,
  createUserWithEmailAndPassword,
} from '@react-native-firebase/auth';
import { useDispatch } from 'react-redux';
import { setUser } from '../redux/slices/authSlice';
import firestore from '@react-native-firebase/firestore';

const SignupScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const toggleShowConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const onSubmit = async () => {
    Keyboard.dismiss();
    setIsLoading(true);

    if (!email) {
      ToastAndroid.show('Email is required.', ToastAndroid.SHORT);
      setIsLoading(false);
      return;
    }

    if (!password) {
      ToastAndroid.show('Password is required.', ToastAndroid.SHORT);
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      ToastAndroid.show('Passwords do not match.', ToastAndroid.SHORT);
      setIsLoading(false);
      return;
    }

    try {
      const result = await createUserWithEmailAndPassword(
        getAuth(),
        email,
        password,
      );

      if (result.user) {
        console.log(
          'User account created & signed in! ====>>>> ',
          JSON.stringify(result, null, 2),
        );

        setIsLoading(false);

        dispatch(
          setUser({
            email: result.user.email,
            uid: result.user.uid,
            displayName: name || null,
          }),
        );

        await firestore().collection('users').doc(result.user.uid).set({
          email: result.user.email,
          uid: result.user.uid,
          name: name,
          createdAt: firestore.FieldValue.serverTimestamp(),
        });

        console.log(
          '================>>>>> User added to Firestore with UID  <<<<<================',
          result.user.uid,
        );

        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');

        ToastAndroid.show('User account created', ToastAndroid.SHORT);

        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'HomeStack' as never }],
          }),
        );
      }
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        ToastAndroid.show(
          'That email address is already in use!',
          ToastAndroid.SHORT,
        );
      }

      if (error.code === 'auth/invalid-email') {
        console.log('That email address is invalid!');
        ToastAndroid.show('That email address is invalid!', ToastAndroid.SHORT);
      }

      console.error(error);
      setIsLoading(false);
    }
  };

  return (
    <>
      <Header title="Sign Up" />
      <View style={styles.container}>
        <View style={styles.formContainer}>
          <Text style={styles.label}>Full Name</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            value={name}
            onChangeText={text => setName(text)}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            value={email}
            onChangeText={text => setEmail(text)}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Enter your password"
              value={password}
              onChangeText={text => setPassword(text)}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity
              style={styles.toggleButton}
              onPress={toggleShowPassword}
            >
              <Text style={styles.toggleText}>
                {showPassword ? 'Hide' : 'Show'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Confirm Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Confirm your password"
              value={confirmPassword}
              onChangeText={text => setConfirmPassword(text)}
              secureTextEntry={!showConfirmPassword}
            />
            <TouchableOpacity
              style={styles.toggleButton}
              onPress={toggleShowConfirmPassword}
            >
              <Text style={styles.toggleText}>
                {showConfirmPassword ? 'Hide' : 'Show'}
              </Text>
            </TouchableOpacity>
          </View>

          <AppButton title="Signup" onPress={onSubmit} loading={isLoading} />

          <View style={styles.footerContainer}>
            <Text style={styles.signupPrompt}>Already have an account?</Text>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('Login' as never);
              }}
            >
              <Text style={styles.signupLink}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formContainer: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    height: 40,
    color: COLORS.black,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 20,
    backgroundColor: '#fff',
  },
  passwordContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    paddingRight: 60,
  },
  toggleButton: {
    position: 'absolute',
    right: 10,
    top: 8,
    padding: 5,
  },
  toggleText: {
    color: '#007AFF',
    fontSize: 13,
    textTransform: 'uppercase',
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  signupPrompt: {
    color: '#333',
    fontSize: 14,
  },
  signupLink: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 5,
  },
});

export default SignupScreen;
