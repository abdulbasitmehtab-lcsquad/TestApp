import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { COLORS } from '../constants/colors';
import AntDesign from '@react-native-vector-icons/ant-design';
import { menuItems } from '../constants/appData';
import { getAuth, signOut } from '@react-native-firebase/auth';
import { clearUser } from '../redux/slices/authSlice';
import { useDispatch } from 'react-redux';

const CustomDrawer = (props: any) => {
  const dispatch = useDispatch();
  const navigation = props.navigation;
  const handleLogout = async () => {
    console.log('Logout pressed');

    const auth = getAuth();
    try {
      await signOut(auth);

      dispatch(clearUser());

      navigation.replace('AuthStack');
    } catch (error) {
      console.error('Error signing out: ', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => props.navigation.closeDrawer()}
        >
          <AntDesign name="close" size={24} color={COLORS.black} />
        </TouchableOpacity>
      </View>

      <View>
        {menuItems.map(item => {
          return (
            <TouchableOpacity
              onPress={() => props.navigation.navigate(item?.route)}
              key={item?.id}
            >
              <Text style={styles.menuItemName}>{item?.name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        onPress={() => {
          Alert.alert('Logout', 'Are you sure you want to logout?', [
            {
              text: 'Yes',
              onPress: () => handleLogout(),
            },
            {
              text: 'No',
              style: 'cancel',
            },
          ]);
        }}
        style={styles.logoutMenuItem}
      >
        <Text
          style={[
            styles.menuItemName,
            { color: '#f53f3fff', fontWeight: '700' },
          ]}
        >
          Logout
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    padding: 20,
  },
  topSection: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  menuItemName: {
    fontSize: 18,
    color: COLORS.black,
    marginVertical: 10,
  },
  logoutMenuItem: {
    position: 'absolute',
    bottom: 30,
    padding: 20,
  },
});

export default CustomDrawer;
