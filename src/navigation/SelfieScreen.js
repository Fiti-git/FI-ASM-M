import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Alert, PermissionsAndroid, ActivityIndicator, ImageBackground } from 'react-native';
import { launchCamera } from 'react-native-image-picker';
import ImageResizer from 'react-native-image-resizer';
import Icon from 'react-native-vector-icons/FontAwesome'; // FontAwesome for icons
import AsyncStorage from '@react-native-async-storage/async-storage'; // For storing data

const SelfieScreen = ({ route, navigation }) => {
  const { location, dateTime } = route.params;
  const [selfieUri, setSelfieUri] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(null); // State to hold the "authorized" status

  useEffect(() => {
    const checkAuthorization = async () => {
      const authorized = await AsyncStorage.getItem('authorized');
      if (authorized === 'true') {
        setIsAuthorized(true); // User is authorized, no need to take a selfie
        navigation.navigate('PunchIn', { location, dateTime, authorized: true });
      } else {
        setIsAuthorized(false); // User is not authorized, show the selfie button
      }
    };

    checkAuthorization();
  }, []);

  const requestCameraPermission = async () => {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'App needs camera permission to take a selfie.',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      Alert.alert('Permission Error', err.message);
      return false;
    }
  };

  const handleTakeSelfie = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    setLoading(true);

    launchCamera(
      {
        mediaType: 'photo',
        cameraType: 'front',
        includeBase64: false,
      },
      async (response) => {
        const asset = response?.assets?.[0];
        if (!asset?.uri) {
          Alert.alert('Error', 'Failed to capture selfie.');
          setLoading(false);
          return;
        }

        try {
          const resizedImage = await ImageResizer.createResizedImage(
            asset.uri,
            224,
            224,
            'JPEG',
            100
          );
          setSelfieUri(resizedImage.uri);
          setLoading(false);
        } catch (error) {
          Alert.alert('Error', 'Could not resize image');
          setLoading(false);
        }
      }
    );
  };

  const handleNext = () => {
    if (!selfieUri && isAuthorized === false) {
      Alert.alert('Error', 'Please take a selfie before proceeding.');
      return;
    }

    // Pass location, dateTime, and authorized status for both scenarios
    navigation.navigate('PunchIn', {
      location,
      dateTime,
      authorized: true, // If authorized, don't pass selfieUri, just authorized status
      selfieUri: isAuthorized ? undefined : selfieUri, // Pass selfieUri only if not authorized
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
        <Text style={styles.title}>SELFIE & PUNCH INFO</Text>

        <View style={styles.underline} />

        {/* Latitude */}
        <Text style={styles.text}>
          Latitude: {location?.latitude !== undefined ? location.latitude : 'Not available'}
        </Text>

        {/* Longitude */}
        <Text style={styles.text}>
          Longitude: {location?.longitude !== undefined ? location.longitude : 'Not available'}
        </Text>

        {/* Date & Time */}
        <Text style={styles.text}>
          Date & Time: {dateTime ? new Date(dateTime).toLocaleString() : 'Not available'}
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color="#3498db" />
        ) : (
          isAuthorized === false && (
            <TouchableOpacity
              style={styles.takeSelfieButton}
              onPress={handleTakeSelfie}
            >
              <Icon name="camera" size={24} color="white" />
              <Text style={styles.buttonText}>Take Selfie</Text>
            </TouchableOpacity>
          )
        )}

        {selfieUri && <Image source={{ uri: selfieUri }} style={styles.selfie} />}

        <View style={{ marginTop: 16 }}>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNext}
          >
            <Icon name="arrow-right" size={24} color="white" />
            <Text style={styles.buttonText}>Next</Text>
          </TouchableOpacity>
        </View>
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    width: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textTransform: 'uppercase', 
  },
  underline: {
    width: '100%',
    height: 1,
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  text: {
    fontSize: 16,
    marginBottom: 8,
    color: '#fff',
  },
  selfie: {
    width: 224,
    height: 224,
    borderRadius: 8,
    marginTop: 16,
    marginBottom: 16,
  },
  takeSelfieButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    padding: 15,
    justifyContent: 'center',
    elevation: 5,
    width: '80%',
    backgroundColor: '#3498db', 
    marginBottom: 20, 
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    padding: 15,
    justifyContent: 'normal',
    elevation: 5,
    width: '80%',
    backgroundColor: '#c0392b',
    marginBottom: 20, 
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    marginLeft: 10, 
  },
});

export default SelfieScreen;
