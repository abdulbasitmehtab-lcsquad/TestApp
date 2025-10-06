import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import Header from '../components/Header';
import AppButton from '../components/AppButton';
import { COLORS } from '../constants/colors';
import firestore from '@react-native-firebase/firestore';
import { getAuth } from '@react-native-firebase/auth';

const FirestoreScreen = ({ navigation }) => {
  const [bookData, setBookData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const auth = getAuth();
  const user = auth.currentUser;

  const renderBookItem = ({ item, index }) => {
    return (
      <TouchableOpacity style={styles.bookItem}>
        <View style={styles.dataRow}>
          <View style={{ width: '30%' }}>
            <Text style={styles.label}>Title:</Text>
          </View>
          <View style={{ width: '70%' }}>
            <Text>{item?.title}</Text>
          </View>
        </View>

        <View style={styles.dataRow}>
          <View style={{ width: '30%' }}>
            <Text style={styles.label}>Author:</Text>
          </View>
          <View style={{ width: '70%' }}>
            <Text>{item?.author}</Text>
          </View>
        </View>

        <View style={styles.dataRow}>
          <View style={{ width: '30%' }}>
            <Text style={styles.label}>ISBN:</Text>
          </View>
          <View style={{ width: '70%' }}>
            <Text>{item?.isbn}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const fetchBookData = async () => {
    setIsLoading(true);

    const querySnapshot = await firestore()
      .collection('books')
      .where('userId', '==', user.uid)
      .get();

    const books = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    setBookData(books);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchBookData();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <Header title="Firestore Data" />

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={fetchBookData} />
        }
      >
        <View style={styles.subContainer}>
          <AppButton
            title={'Add Book Data'}
            onPress={() => {
              navigation.navigate('AddBookScreen');
            }}
            loading={null}
          />

          <View style={{ marginTop: 30 }}>
            {isLoading ? (
              <ActivityIndicator size="large" color={COLORS.black} />
            ) : (
              <FlatList
                data={bookData}
                renderItem={renderBookItem}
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
              />
            )}
          </View>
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

export default FirestoreScreen;
