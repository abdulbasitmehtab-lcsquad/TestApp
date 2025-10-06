import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import Header from '../components/Header';
import { COLORS } from '../constants/colors';
import AppButton from '../components/AppButton';
import database, { set } from '@react-native-firebase/database';
import moment from 'moment';
import AntDesign from '@react-native-vector-icons/ant-design';

const RealtimeScreen = ({ navigation }) => {
  const [bookReviews, setBookReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  console.log('bookReviews ===>>', bookReviews);

  const handleDeleteReview = item => {
    database()
      .ref('bookReviews/' + item.bookId + '/' + item.id)
      .remove()
      .then(() => {
        setBookReviews(prev =>
          prev.filter(
            review => !(review.bookId === item.bookId && review.id === item.id),
          ),
        );
      })
      .catch(error => {
        console.log('Error deleting review: ', error);
      });
  };

  const renderReviewItem = ({ item, index }) => {
    return (
      <View style={styles.bookItem}>
        <View style={styles.dataRow}>
          <View style={{ width: '30%' }}>
            <Text style={styles.label}>Book Title:</Text>
          </View>
          <View style={{ width: '70%' }}>
            <Text>{item?.bookTitle}</Text>
          </View>
        </View>

        <View style={styles.dataRow}>
          <View style={{ width: '30%' }}>
            <Text style={styles.label}>Review Time:</Text>
          </View>
          <View style={{ width: '70%' }}>
            <Text>{moment(item?.timestamp).format('YYYY-MM-DD hh:mm a')}</Text>
          </View>
        </View>

        <View style={styles.dataRow}>
          <View style={{ width: '30%' }}>
            <Text style={styles.label}>Comment:</Text>
          </View>
          <View style={{ width: '70%' }}>
            <Text>{item?.comment}</Text>
          </View>
        </View>

        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <TouchableOpacity
            onPress={() => handleDeleteReview(item)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
          >
            <AntDesign name="delete" size={24} color="red" />
            <Text style={{ color: 'red', fontSize: 16 }}>DELETE</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const fetchBookReviewData = async () => {
    setIsLoading(true);

    try {
      const snapshot = await database().ref('bookReviews').once('value');

      const allReviewsData = snapshot.val();

      if (allReviewsData) {
        const reviewsArray = [];

        Object.keys(allReviewsData).forEach(bookId => {
          Object.values(allReviewsData[bookId]).forEach(review => {
            reviewsArray.push(review);
          });
        });

        setBookReviews(reviewsArray);
      }

      return [];
    } catch (error) {
      console.log('Error retrieving book reviews: ', error);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookReviewData();

    const ref = database().ref('bookReviews');
    ref.on('value', snapshot => {
      const newData = snapshot.val();

      if (newData) {
        const reviewsArray = [];

        Object.keys(newData).forEach(bookId => {
          Object.values(newData[bookId]).forEach(review => {
            reviewsArray.push(review);
          });
        });

        setBookReviews(reviewsArray);
      }
    });

    return () => {
      database().ref('bookReviews').off();
      ref.off();
    };
  }, []);

  return (
    <View>
      <Header title="Realtime Data" />

      <ScrollView>
        <View style={styles.subContainer}>
          <AppButton
            title={'Add Book Review'}
            onPress={() => {
              navigation.navigate('AddBookReview');
            }}
            loading={null}
          />
        </View>

        <View style={{ marginTop: 30 }}>
          {isLoading ? (
            <ActivityIndicator size="large" color={COLORS.black} />
          ) : (
            <FlatList
              data={bookReviews}
              renderItem={renderReviewItem}
              keyExtractor={item => item.id.toString()}
              ListEmptyComponent={() => {
                return (
                  <View style={{ alignItems: 'center', marginTop: 50 }}>
                    <Text style={{ color: COLORS.darkGray, fontSize: 16 }}>
                      No Book Data Found
                    </Text>
                  </View>
                );
              }}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: 70,
                paddingHorizontal: 15,
              }}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: COLORS.darkGray,
    padding: 10,
    margin: 10,
    borderRadius: 5,
  },
  subContainer: {
    marginTop: 20,
    paddingHorizontal: 15,
  },
  bookItem: {
    borderColor: COLORS.darkGray,
    borderWidth: 1,
    padding: 15,
    borderRadius: 5,
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
});

export default RealtimeScreen;
