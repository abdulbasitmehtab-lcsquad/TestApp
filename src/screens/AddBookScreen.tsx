import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  ToastAndroid,
} from 'react-native';
import Header from '../components/Header';
import { COLORS } from '../constants/colors';
import AppButton from '../components/AppButton';
import { getAuth } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const AddBookScreen = ({ navigation }) => {
  const [bookData, setBookData] = useState({
    title: '',
    isbn: '',
    author: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const auth = getAuth();
  const user = auth.currentUser;

  const handleSubmit = async () => {
    setIsLoading(true);

    if (!bookData.title || !bookData.isbn || !bookData.author) {
      setIsLoading(false);
      ToastAndroid.show('Please fill in all the fields', ToastAndroid.SHORT);
      return;
    }

    try {
      await firestore()
        .collection('books')
        .add({
          ...bookData,
          userId: user?.uid,
        });
      setIsLoading(false);
      ToastAndroid.show('Book added successfully', ToastAndroid.SHORT);
      setBookData({ title: '', isbn: '', author: '' });
      navigation.navigate('FirestoreScreen');
    } catch (error) {
      setIsLoading(false);
      console.error('Error adding book: ', error);
      ToastAndroid.show('Error adding book', ToastAndroid.SHORT);
    }
  };

  return (
    <View>
      <Header
        title="Add Book"
        isBack={true}
        onBackPress={() => navigation.navigate('FirestoreScreen')}
      />

      <View style={styles.subContainer}>
        <Text style={styles.label}>Book Title:</Text>
        <TextInput
          placeholder="Enter Book Title"
          style={styles.input}
          value={bookData.title}
          onChangeText={text => setBookData({ ...bookData, title: text })}
        />

        <Text style={styles.label}>Book ISBN:</Text>
        <TextInput
          placeholder="Enter ISBN"
          style={styles.input}
          value={bookData.isbn}
          onChangeText={text => setBookData({ ...bookData, isbn: text })}
        />

        <Text style={styles.label}>Book Author:</Text>
        <TextInput
          placeholder="Enter Author Name"
          style={styles.input}
          value={bookData.author}
          onChangeText={text => setBookData({ ...bookData, author: text })}
        />
        <View style={{ marginTop: 20 }}>
          <AppButton
            title={'Submit'}
            onPress={handleSubmit}
            loading={isLoading}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    marginTop: 20,
    paddingHorizontal: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.darkGray,
    padding: 10,
    marginBottom: 20,
    borderRadius: 5,
  },
});

export default AddBookScreen;
