import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, Button } from 'react-native';
// CHANGED: DeviceInfo is no longer needed as we are using a dummy ID.
// import DeviceInfo from 'react-native-device-info'; 
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CDRScreen = () => {
  // CHANGED: Initialized with a dummy UUID directly.
  const [deviceUUID, setDeviceUUID] = useState('dummy-uuid-for-testing-12345'); 
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [validationResponse, setValidationResponse] = useState('');
  const navigation = useNavigation();

  // CHANGED: The useEffect hook to get the real device ID has been removed
  // as we are now setting a dummy ID in the initial state.

  // Validate the device using the /api/users/device/validate endpoint
  useEffect(() => {
    if (deviceUUID) {
      const validateDevice = async () => {
        try {
          const accessToken = await AsyncStorage.getItem('accessToken');
          if (!accessToken) {
            Alert.alert('Error', 'No access token found.');
            setLoading(false);
            return;
          }

          const headers = {
            'Authorization': 'Bearer ' + accessToken,
          };

          // The API call is still made with the dummy UUID.
          const validationResponse = await axios.post(
            'http://139.59.243.2:8000/api/users/device/validate/',
            { device_id: deviceUUID },
            { headers }
          );

          console.log('API call was made. Forcing "alternate" device flow as requested.');
          
          // CHANGED: This section is hardcoded to force the "alternate device" flow.
          // We are ignoring the actual response from the server and proceeding as if it
          // returned "alternate: true".
          await AsyncStorage.setItem('alternate', 'true');
          await AsyncStorage.setItem('authorized', 'false');
          
          console.log('Set alternate=true and authorized=false in AsyncStorage.');

          setValidationResponse('Forcing alternate device flow for testing.');
          navigation.navigate('Home'); // Navigate to Home screen

        } catch (error) {
          // This error block will now catch issues with the API call itself (e.g., network error)
          // or if the forced "alternate" logic fails.
          console.error('API call failed or error during forced flow:', error);
          setApiError('Network error or server issue occurred.');
        } finally {
          setLoading(false); // Stop loading
        }
      };

      validateDevice();
    }
  }, [deviceUUID]); // This effect still runs when deviceUUID is available.

  // The registerDevice function is kept in case it's needed for other flows,
  // but it will not be called in the primary "alternate" flow we've forced.
  const registerDevice = async () => {
    try {
      const accessToken = await AsyncStorage.getItem('accessToken');
      if (!accessToken) {
        Alert.alert('Error', 'No access token found.');
        return;
      }

      const headers = {
        'Authorization': 'Bearer ' + accessToken,
      };

      const registerResponse = await axios.post(
        'http://139.59.243.2:8000/api/users/device/register/',
        // It will use the same dummy UUID for registration
        { device_id: deviceUUID, device_type: 'personal' }, 
        { headers }
      );

      if (registerResponse.status === 200 || registerResponse.status === 201) {
        Alert.alert('Success', 'Device registered successfully!');
        navigation.navigate('Home');
      } else {
        setApiError('Failed to register device.');
      }
    } catch (error) {
      setApiError('Network error or server issue during registration.');
    }
  };

  // Display loading screen
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Device Validation</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#1976d2" />
      ) : (
        <View style={styles.infoContainer}>
          <Text style={styles.validationResponse}>{validationResponse}</Text>
        </View>
      )}

      {apiError && <Text style={styles.errorText}>{apiError}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 40,
  },
  infoContainer: {
    marginBottom: 20,
    width: '100%',
    alignItems: 'center',
  },
  validationResponse: {
    fontSize: 16,
    color: '#333',
    marginTop: 10,
    fontWeight: 'normal',
    textAlign: 'center',
  },
  errorText: {
    marginTop: 20,
    fontSize: 16,
    color: 'red',
    fontWeight: 'bold',
  },
});

export default CDRScreen;