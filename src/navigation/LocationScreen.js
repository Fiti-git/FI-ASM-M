import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, PermissionsAndroid, Alert, ActivityIndicator, ImageBackground } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import Icon from 'react-native-vector-icons/FontAwesome';

const LocationScreen = ({ navigation }) => {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [dateTime, setDateTime] = useState(new Date());
  const [loadingLocation, setLoadingLocation] = useState(false);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'App needs access to your location for punch-in.',
          buttonPositive: 'OK',
        }
      );

      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        getCurrentLocation();
      } else {
        setErrorMsg('Location permission denied');
      }
    } catch (err) {
      setErrorMsg('Permission error: ' + err);
    }
  };

  const getCurrentLocation = () => {
    setLoadingLocation(true);
    Geolocation.getCurrentPosition(
      (position) => {
        setLocation(position.coords);
        setDateTime(new Date());
        setLoadingLocation(false);
      },
      (error) => {
        setErrorMsg('Location error: ' + error.message);
        setLoadingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const handleNext = () => {
    if (!location) {
      Alert.alert('Error', 'Location not available.');
      return;
    }
    navigation.navigate('Selfie', {
      location,
      dateTime: dateTime.toString(),
    });
  };

  return (
    <ImageBackground
      source={{
        uri: 'https://images.unsplash.com/photo-1600614550174-f85c0cbe6ee8?q=80&w=1972&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      }}
      style={styles.backgroundImage}
      imageStyle={styles.backgroundImageStyle}
    >
      <View style={styles.container}>
        {/* Title with blue line */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Location</Text>
          <View style={styles.underline} />
        </View>

        {errorMsg ? (
          <Text style={styles.error}>{errorMsg}</Text>
        ) : loadingLocation ? (
          <ActivityIndicator size="large" color="#3498db" />
        ) : location ? (
          <View>
            <Text style={styles.text}>
              Latitude: {location.latitude ? location.latitude : 'Fetching...'}
            </Text>
            <Text style={styles.text}>
              Longitude: {location.longitude ? location.longitude : 'Fetching...'}
            </Text>
            <Text style={styles.text}>Date & Time: {dateTime.toLocaleString()}</Text>
          </View>
        ) : (
          <Text style={styles.text}>Fetching location...</Text>
        )}

        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#3498db' ,width: '80%'}]}
          onPress={handleNext}
        >
          
          <Text style={styles.buttonText}>Next</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundImageStyle: {
    opacity: 0.9,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 20,
    width: '100%',
  },
  titleContainer: {
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: 300,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textTransform: 'uppercase',
    fontWeight: 'bold',
  },
  underline: {
    width: '50%',
    height: 2,
    backgroundColor: '#3498db',
    marginTop: 5,
  },
  text: {
    fontSize: 25,
    marginBottom: 8,
    color: '#fff',
     textTransform: 'uppercase',
  },
  error: {
    fontSize: 16,
    color: 'red',
    marginBottom: 8,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    padding: 15,
    marginTop: 20,
    justifyContent: 'center',
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    marginLeft: 10,
    textTransform: 'uppercase',
  },
});

export default LocationScreen;
