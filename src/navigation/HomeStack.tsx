import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import HomeScreen from '../screens/HomeScreen';
import RealtimeScreen from '../screens/RealtimeScreen';
import FirestoreScreen from '../screens/FirestoreScreen';
import CustomDrawer from '../components/CustomDrawer';
import AddBookScreen from '../screens/AddBookScreen';
import AddBookReview from '../screens/AddBookReview';

const HomeStack = () => {
  const Drawer = createDrawerNavigator();

  return (
    <Drawer.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName="Home"
      drawerContent={props => <CustomDrawer {...props} />}
    >
      <Drawer.Screen name="Home" component={HomeScreen} />
      <Drawer.Screen name="RealtimeScreen" component={RealtimeScreen} />
      <Drawer.Screen name="FirestoreScreen" component={FirestoreScreen} />
      <Drawer.Screen name="AddBookScreen" component={AddBookScreen} />
      <Drawer.Screen name="AddBookReview" component={AddBookReview} />
    </Drawer.Navigator>
  );
};

export default HomeStack;
