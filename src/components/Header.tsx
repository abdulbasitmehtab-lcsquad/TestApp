import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/colors';
import { HeaderProps } from '../types/HeaderProps';
import AntDesignIcon from '@react-native-vector-icons/ant-design';
import { DrawerActions, useNavigation } from '@react-navigation/native';

const Header = ({ title, isBack, onBackPress }: HeaderProps) => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.leftContainer}>
        {isBack ? (
          <TouchableOpacity
            onPress={
              onBackPress
                ? onBackPress
                : () => {
                    navigation.goBack();
                  }
            }
          >
            <AntDesignIcon name="arrow-left" size={24} color={COLORS.black} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => {
              navigation.dispatch(DrawerActions.toggleDrawer());
            }}
          >
            <AntDesignIcon name="menu" size={24} color={COLORS.black} />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.centerContainer}>
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.rightContainer}></View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 60,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leftContainer: {
    width: '10%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContainer: {
    width: '80%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightContainer: {
    width: '10%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: COLORS.black,
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default Header;
