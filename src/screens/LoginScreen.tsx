import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ToastAndroid,
} from 'react-native';
import Header from '../components/Header';
import { COLORS } from '../constants/colors';
import { CommonActions, useNavigation } from '@react-navigation/native';
import AppButton from '../components/AppButton';
import {
  getAuth,
  signInWithEmailAndPassword,
} from '@react-native-firebase/auth';
import { useDispatch } from 'react-redux';
import { setUser } from '../redux/slices/authSlice';

const LoginScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const onSubmit = async () => {
    setIsLoading(true);

    if (!email) {
      Alert.alert('Validation Error', 'Email is required.');
      setIsLoading(false);
      return;
    }

    if (!password) {
      Alert.alert('Validation Error', 'Password is required.');
      setIsLoading(false);
      return;
    }

    const auth = getAuth();

    try {
      const result = await signInWithEmailAndPassword(auth, email, password);

      console.log(
        'User signed in =======>>> ',
        JSON.stringify(result, null, 2),
      );

      if (result.user) {
        setIsLoading(false);

        dispatch(
          setUser({
            uid: result.user.uid,
            email: result.user.email,
            displayName: result.user.displayName,
          }),
        );

        setEmail('');
        setPassword('');

        ToastAndroid.show('User signed in successfully!', ToastAndroid.SHORT);

        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'HomeStack' as never }],
          }),
        );
      }
    } catch (error) {
      console.error('Login error:', error);
      setIsLoading(false);
    }
  };

  return (
    <>
      <Header title="Login" />
      <View style={styles.container}>
        <View style={styles.formContainer}>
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

          <AppButton title="Login" onPress={onSubmit} loading={isLoading} />

          <View style={styles.footerContainer}>
            <Text style={styles.signupPrompt}>Don't Have an account?</Text>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('Signup' as never);
              }}
            >
              <Text style={styles.signupLink}>Signup</Text>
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

export default LoginScreen;
