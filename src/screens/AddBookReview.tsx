import React, { useState, useEffect } from 'react';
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
import DropDownPicker from 'react-native-dropdown-picker';
import firestore from '@react-native-firebase/firestore';
import database from '@react-native-firebase/database';

const AddBookReview = ({ navigation }) => {
  const [reviewData, setReviewData] = useState({
    bookId: '',
    bookTitle: '',
    comment: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(null);
  const [items, setItems] = useState([]);
  const auth = getAuth();
  const user = auth.currentUser;

  const handleSubmit = async () => {
    setIsLoading(true);

    if (!reviewData.bookId || !reviewData.comment) {
      setIsLoading(false);
      ToastAndroid.show('Please fill in all the fields', ToastAndroid.SHORT);
      return;
    }

    try {
      const newReviewRef = await database()
        .ref('bookReviews/' + reviewData.bookId)
        .push();

      await newReviewRef.set({
        ...reviewData,
        userId: user?.uid,
        timestamp: Date.now(),
        id: newReviewRef.key,
      });

      setIsLoading(false);
      ToastAndroid.show('Book review added successfully', ToastAndroid.SHORT);
      setReviewData({ bookId: '', comment: '' });
      setValue(null);

      navigation.navigate('RealtimeScreen');
    } catch (error) {
      setIsLoading(false);
      console.error('Error adding book review: ', error);
      ToastAndroid.show('Error adding book review', ToastAndroid.SHORT);
    }
  };

  const fetchBooks = async () => {
    const querySnapshot = await firestore().collection('books').get();

    const bookItems = querySnapshot.docs.map(doc => ({
      label: doc.data().title,
      value: doc.id,
    }));

    setItems(bookItems);
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  return (
    <View>
      <Header
        title="Add Book Review"
        isBack={true}
        onBackPress={() => navigation.navigate('RealtimeScreen')}
      />

      <View style={styles.subContainer}>
        <Text style={styles.label}>Select Book:</Text>
        <DropDownPicker
          open={open}
          value={value}
          items={items}
          setOpen={setOpen}
          setValue={setValue}
          setItems={setItems}
          style={{ marginBottom: 20 }}
          onSelectItem={item =>
            setReviewData({
              ...reviewData,
              bookId: item.value,
              bookTitle: item.label,
            })
          }
        />

        <Text style={styles.label}>Comments:</Text>
        <TextInput
          placeholder="Enter Comments"
          style={styles.commentInput}
          value={reviewData.comment}
          onChangeText={text => setReviewData({ ...reviewData, comment: text })}
          multiline
          numberOfLines={4}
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
  commentInput: {
    height: 100,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: COLORS.darkGray,
    paddingHorizontal: 10,
    marginBottom: 20,
    borderRadius: 5,
    color: COLORS.black,
    backgroundColor: COLORS.white,
  },
});

export default AddBookReview;
