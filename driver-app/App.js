import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { Provider } from 'react-redux';
import store from './src/store';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-native-native-stack';
import { StatusScreen } from './src/screens';
import { DashboardScreen } from './src/screens';
import { RideScreen } from './src/screens';

const App = () => {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <NativeStack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#222' },
            headerTintColor: '#fff',
          }}>
          <NativeStack.Screen name="Status" component={StatusScreen} options={{ title: 'Driver Status' }} />
          <NativeStack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Driver Dashboard' }} />
          <NativeStack.Screen name="Ride" component={RideScreen} options={{ title: 'Active Ride' }} />
        </NativeStack.Navigator>
      </NavigationContainer>
    </Provider>
  );
};

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});